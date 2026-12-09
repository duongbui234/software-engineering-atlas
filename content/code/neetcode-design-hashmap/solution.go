// LeetCode 706: Design HashMap. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: mảng địa chỉ trực tiếp. Khóa và giá trị nằm trong [0, 10⁶], nên ô thứ key
// giữ luôn giá trị, và -1 (không bao giờ là giá trị thật) nghĩa là "chưa có".
type DirectMap struct{ slots []int32 }

func NewDirectMap() *DirectMap {
	s := make([]int32, 1_000_001)
	for i := range s {
		s[i] = -1 // make cho toàn số 0, mà 0 là một giá trị hợp lệ
	}
	return &DirectMap{s}
}

func (m *DirectMap) Put(key, value int) { m.slots[key] = int32(value) }
func (m *DirectMap) Get(key int) int    { return int(m.slots[key]) }
func (m *DirectMap) Remove(key int)     { m.slots[key] = -1 }

// Cách 2 và 3: separate chaining. Mỗi ô là một danh sách liên kết có nút giả ở đầu,
// nên xóa nút đầu chuỗi cũng giống xóa nút giữa: luôn sửa prev.next.
type chainNode struct {
	key, value int
	next       *chainNode
}

type ChainMap struct {
	buckets  []chainNode // mỗi phần tử là nút giả đầu chuỗi
	capacity int
	size     int
	resize   bool // false giữ nguyên số ô (cách 2); true gấp đôi khi tải vượt 0,75 (cách 3)
	moved    int  // số nút đã chuyển khi rehash, để đo chi phí khấu hao
}

func NewChainMap(capacity int, resize bool) *ChainMap {
	return &ChainMap{buckets: make([]chainNode, capacity), capacity: capacity, resize: resize}
}

// Trả về nút đứng ngay trước nút có key, hoặc nút cuối chuỗi nếu không có key.
func (m *ChainMap) findPrev(key int) *chainNode {
	prev := &m.buckets[key%m.capacity]
	for prev.next != nil && prev.next.key != key {
		prev = prev.next
	}
	return prev
}

func (m *ChainMap) Put(key, value int) {
	prev := m.findPrev(key)
	if prev.next != nil {
		prev.next.value = value // khóa đã có: sửa giá trị, không nối thêm nút trùng
		return
	}
	prev.next = &chainNode{key, value, nil}
	m.size++
	if m.resize && 4*m.size > 3*m.capacity {
		m.grow()
	}
}

func (m *ChainMap) Get(key int) int {
	if node := m.findPrev(key).next; node != nil {
		return node.value
	}
	return -1
}

func (m *ChainMap) Remove(key int) {
	prev := m.findPrev(key)
	if prev.next != nil {
		prev.next = prev.next.next
		m.size--
	}
}

// Gấp đôi số ô rồi chuyển từng nút sang ô mới của nó (key % capacity mới).
func (m *ChainMap) grow() {
	old := m.buckets
	m.capacity *= 2
	m.buckets = make([]chainNode, m.capacity)
	for i := range old {
		for node := old[i].next; node != nil; {
			next := node.next
			dst := &m.buckets[node.key%m.capacity]
			node.next = dst.next
			dst.next = node
			m.moved++
			node = next
		}
	}
}

func (m *ChainMap) longestChain() int {
	best := 0
	for i := range m.buckets {
		n := 0
		for node := m.buckets[i].next; node != nil; node = node.next {
			n++
		}
		best = max(best, n)
	}
	return best
}

// Cách 4: open addressing, dò tuyến tính. Ô bị xóa được đánh dấu bia mộ (tomb)
// để chuỗi dò đi qua nó không bị đứt; lần ghi sau có thể dùng lại ô đó.
const (
	empty = -1
	tomb  = -2
)

type ProbeMap struct {
	keys, vals []int
	capacity   int // luôn là lũy thừa của 2
	size       int // số khóa đang sống
	used       int // khóa sống + bia mộ, tức số ô không còn empty
}

func NewProbeMap(capacity int) *ProbeMap {
	m := &ProbeMap{keys: make([]int, capacity), vals: make([]int, capacity), capacity: capacity}
	for i := range m.keys {
		m.keys[i] = empty
	}
	return m
}

func (m *ProbeMap) find(key int) int {
	mask := m.capacity - 1
	for i := key & mask; m.keys[i] != empty; i = (i + 1) & mask {
		if m.keys[i] == key {
			return i
		}
	}
	return -1
}

func (m *ProbeMap) Put(key, value int) {
	mask := m.capacity - 1
	i, firstTomb := key&mask, -1
	for ; m.keys[i] != empty; i = (i + 1) & mask {
		if m.keys[i] == key {
			m.vals[i] = value
			return
		}
		if m.keys[i] == tomb && firstTomb < 0 {
			firstTomb = i
		}
	}
	if firstTomb >= 0 {
		i = firstTomb // dùng lại bia mộ đầu tiên trên đường dò
	} else {
		m.used++
	}
	m.keys[i], m.vals[i] = key, value
	m.size++
	// Giữ ít nhất một nửa số ô empty để mọi vòng dò đều dừng.
	if m.used*2 > m.capacity {
		newCap := m.capacity
		if m.size*4 > m.capacity {
			newCap *= 2
		}
		m.rehash(newCap)
	}
}

func (m *ProbeMap) Get(key int) int {
	if i := m.find(key); i >= 0 {
		return m.vals[i]
	}
	return -1
}

func (m *ProbeMap) Remove(key int) {
	if i := m.find(key); i >= 0 {
		m.keys[i] = tomb // không đặt empty: sẽ cắt đứt chuỗi dò của khóa phía sau
		m.size--
	}
}

// Xây lại bảng chỉ với khóa sống; bia mộ biến mất.
func (m *ProbeMap) rehash(newCap int) {
	oldKeys, oldVals := m.keys, m.vals
	*m = *NewProbeMap(newCap)
	for i, k := range oldKeys {
		if k >= 0 {
			m.Put(k, oldVals[i])
		}
	}
}

// END SOLUTION

type hashMap interface {
	Put(key, value int)
	Get(key int) int
	Remove(key int)
}

type maker struct {
	name string
	make func() hashMap
}

var makers = []maker{
	{"mảng trực tiếp", func() hashMap { return NewDirectMap() }},
	{"chaining 1009 ô cố định", func() hashMap { return NewChainMap(1009, false) }},
	{"chaining tự giãn", func() hashMap { return NewChainMap(16, true) }},
	{"dò tuyến tính", func() hashMap { return NewProbeMap(16) }},
}

// op: kind 'p' = put(a, b), 'g' = get(a) phải trả về b, 'r' = remove(a)
type op struct {
	kind byte
	a, b int
}

var seed int64 = 706

func rnd(m int) int {
	seed = seed * 48271 % 2147483647
	return int(seed % int64(m))
}

func main() {
	var many []op
	for k := 0; k < 1000; k++ {
		many = append(many, op{'p', k, 2 * k})
	}
	for k := 0; k < 1000; k += 2 {
		many = append(many, op{'r', k, 0})
	}
	for k := 0; k < 1000; k++ {
		want := 2 * k
		if k%2 == 0 {
			want = -1
		}
		many = append(many, op{'g', k, want})
	}
	cases := [][]op{
		// thêm, đọc, sửa, xóa
		{{'p', 5, 50}, {'p', 7, 70}, {'g', 5, 50}, {'g', 9, -1}, {'p', 7, 71}, {'g', 7, 71}, {'r', 7, 0}, {'g', 7, -1}},
		// put cùng khóa hai lần rồi xóa: nếu nối thêm nút trùng, bản cũ sẽ hiện lại
		{{'p', 3, 1}, {'p', 3, 2}, {'g', 3, 2}, {'r', 3, 0}, {'g', 3, -1}},
		// các khóa cùng ô (bội của 16 và của 1009), xóa nút giữa chuỗi
		{{'p', 0, 1}, {'p', 16, 2}, {'p', 32, 3}, {'p', 1009, 4}, {'p', 2018, 5},
			{'r', 16, 0}, {'g', 0, 1}, {'g', 16, -1}, {'g', 32, 3}, {'r', 0, 0}, {'g', 32, 3}, {'g', 2018, 5}},
		// xóa khóa không có, xóa hai lần
		{{'r', 42, 0}, {'g', 42, -1}, {'p', 42, 0}, {'r', 42, 0}, {'r', 42, 0}, {'g', 42, -1}},
		// biên: khóa 0, giá trị 0, khóa và giá trị 10⁶
		{{'p', 0, 0}, {'g', 0, 0}, {'p', 1000000, 1000000}, {'g', 1000000, 1000000}, {'g', 999999, -1}},
		// bia mộ: xóa khóa đứng giữa chuỗi dò, khóa phía sau vẫn tìm được, rồi ghi lại khóa đã xóa
		{{'p', 1, 10}, {'p', 17, 20}, {'p', 33, 30}, {'r', 17, 0}, {'g', 33, 30}, {'p', 17, 21}, {'g', 17, 21}, {'g', 1, 10}},
		// 1000 khóa, đủ để giãn nhiều lần, rồi xóa các khóa chẵn
		many,
	}

	ok := 0
	for _, ops := range cases {
		pass := true
		for _, mk := range makers {
			m := mk.make()
			for _, o := range ops {
				switch o.kind {
				case 'p':
					m.Put(o.a, o.b)
				case 'r':
					m.Remove(o.a)
				default:
					if got := m.Get(o.a); got != o.b {
						pass = false
						fmt.Printf("%s: get(%d) = %d, cần %d\n", mk.name, o.a, got, o.b)
					}
				}
			}
		}
		if pass {
			ok++
		}
	}

	// Ca cuối: 20 000 thao tác ngẫu nhiên (bộ sinh Park-Miller cố định), so với map có sẵn.
	impls := make([]hashMap, len(makers))
	for i, mk := range makers {
		impls[i] = mk.make()
	}
	oracle := map[int]int{}
	agree := true
	for t := 0; t < 20000; t++ {
		kind, key := rnd(3), rnd(2000)
		switch kind {
		case 0:
			value := rnd(1000001)
			oracle[key] = value
			for _, m := range impls {
				m.Put(key, value)
			}
		case 1:
			delete(oracle, key)
			for _, m := range impls {
				m.Remove(key)
			}
		default:
			want, found := oracle[key]
			if !found {
				want = -1
			}
			for _, m := range impls {
				if m.Get(key) != want {
					agree = false
				}
			}
		}
	}
	if agree {
		ok++
	} else {
		fmt.Println("lệch với map ở chuỗi ngẫu nhiên")
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
