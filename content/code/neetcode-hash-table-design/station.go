// Ga ARR-09: thiết kế bảng băm. Bảng tự dựng trên slice, không dùng map có sẵn cho chính bảng.
package main

import (
	"fmt"
	"time"
)

// Băm Fibonacci: nhân với 0x9E3779B1 ≈ 2^32 / φ trên uint32 (tràn số là cố ý), rồi lấy `bits` bit cao.
func fibSlot(key int, bits uint) int {
	return int((uint32(key) * 0x9E3779B1) >> (32 - bits))
}

type chainNode struct {
	key, value int
	next       *chainNode
}

// 706. Design HashMap (bài neo): mỗi ô giữ một chuỗi nút (separate chaining).
type MyHashMap struct {
	bits  uint // 2^3 = 8 ô lúc đầu
	heads []*chainNode
	size  int
	slot  func(key int, bits uint) int // chọn ô; phép đo thay bằng maskSlot
}

func NewMyHashMap() *MyHashMap {
	return &MyHashMap{bits: 3, heads: make([]*chainNode, 8), slot: fibSlot}
}

func (m *MyHashMap) Put(key, value int) {
	i := m.slot(key, m.bits)
	for n := m.heads[i]; n != nil; n = n.next {
		if n.key == key {
			n.value = value // khóa đã có: ghi đè
			return
		}
	}
	m.heads[i] = &chainNode{key, value, m.heads[i]} // thêm vào đầu chuỗi
	m.size++
	if m.size*4 > len(m.heads)*3 { // load factor > 0,75
		m.grow()
	}
}

func (m *MyHashMap) Get(key int) int {
	for n := m.heads[m.slot(key, m.bits)]; n != nil; n = n.next {
		if n.key == key {
			return n.value
		}
	}
	return -1
}

func (m *MyHashMap) Remove(key int) {
	// Con trỏ tới chỗ đang giữ nút: xóa nút đầu chuỗi và nút giữa chuỗi bằng cùng một phép gán.
	for p := &m.heads[m.slot(key, m.bits)]; *p != nil; p = &(*p).next {
		if (*p).key == key {
			*p = (*p).next
			m.size--
			return
		}
	}
}

// Gấp đôi số ô rồi băm lại mọi nút: chỉ số ô phụ thuộc vào bits nên không giữ nguyên chỗ cũ được.
func (m *MyHashMap) grow() {
	old := m.heads
	m.bits++
	m.heads = make([]*chainNode, 1<<m.bits)
	for _, n := range old {
		for n != nil {
			next := n.next
			j := m.slot(n.key, m.bits)
			n.next = m.heads[j]
			m.heads[j] = n
			n = next
		}
	}
}

func (m *MyHashMap) longestChain() int {
	best := 0
	for _, n := range m.heads {
		length := 0
		for ; n != nil; n = n.next {
			length++
		}
		best = max(best, length)
	}
	return best
}

const (
	empty = -1 // ô chưa từng dùng: dừng dò
	tomb  = -2 // ô từng có khóa đã xóa: dò tiếp, nhưng được phép ghi đè
)

// 705. Design HashSet: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ.
type MyHashSet struct {
	bits uint
	keys []int
	used int // khóa sống + bia mộ: số ô không còn empty
	size int // chỉ khóa sống
}

func filled(n int) []int {
	s := make([]int, n)
	for i := range s {
		s[i] = empty
	}
	return s
}

func NewMyHashSet() *MyHashSet {
	return &MyHashSet{bits: 3, keys: filled(8)}
}

func (s *MyHashSet) Add(key int) {
	mask := len(s.keys) - 1
	i := fibSlot(key, s.bits)
	firstTomb := -1
	for s.keys[i] != empty {
		if s.keys[i] == key {
			return
		}
		if s.keys[i] == tomb && firstTomb < 0 {
			firstTomb = i
		}
		i = (i + 1) & mask
	}
	if firstTomb >= 0 {
		i = firstTomb // dùng lại bia mộ đầu tiên, used không đổi
	} else {
		s.used++
	}
	s.keys[i] = key
	s.size++
	if s.used*2 > len(s.keys) { // giữ ít nhất một nửa số ô empty
		s.rebuild()
	}
}

func (s *MyHashSet) Contains(key int) bool { return s.find(key) >= 0 }

func (s *MyHashSet) Remove(key int) {
	i := s.find(key)
	if i < 0 {
		return
	}
	s.keys[i] = tomb // không ghi empty: sẽ cắt đứt đường dò của các khóa phía sau
	s.size--
}

func (s *MyHashSet) find(key int) int {
	mask := len(s.keys) - 1
	for i := fibSlot(key, s.bits); s.keys[i] != empty; i = (i + 1) & mask {
		if s.keys[i] == key {
			return i
		}
	}
	return -1
}

// Dựng lại bảng với số ô ít nhất gấp 4 lần số khóa sống; bia mộ biến mất.
func (s *MyHashSet) rebuild() {
	old := s.keys
	s.bits = 3
	for 1<<s.bits < 4*s.size {
		s.bits++
	}
	s.keys = filled(1 << s.bits)
	s.used = s.size
	mask := len(s.keys) - 1
	for _, k := range old {
		if k < 0 {
			continue
		}
		i := fibSlot(k, s.bits)
		for s.keys[i] != empty {
			i = (i + 1) & mask
		}
		s.keys[i] = k
	}
}

// Bản sai để đo: lấy bit THẤP của khóa làm chỉ số ô.
func maskSlot(key int, bits uint) int { return key & (1<<bits - 1) }

// Sinh số giả ngẫu nhiên có hạt giống để mỗi lần chạy giống nhau.
func rng(seed uint32) func() int {
	x := seed
	return func() int {
		x = x*1103515245 + 12345
		return int(x >> 1)
	}
}

// Khóa trong [0, 10^6]: nửa nhỏ để đụng nhau nhiều, nửa là bội của 1024.
func randomKey(r func() int) int {
	if r()%2 == 0 {
		return r() % 3000
	}
	return (r() % 977) * 1024
}

func randomMapRun(seed uint32) bool {
	r := rng(seed)
	mine, oracle := NewMyHashMap(), map[int]int{}
	for step := 0; step < 20000; step++ {
		key := randomKey(r)
		switch r() % 3 {
		case 0:
			v := r() % 1000001
			mine.Put(key, v)
			oracle[key] = v
		case 1:
			mine.Remove(key)
			delete(oracle, key)
		default:
			want, has := oracle[key]
			if !has {
				want = -1
			}
			if mine.Get(key) != want {
				return false
			}
		}
	}
	return mine.size == len(oracle)
}

func randomSetRun(seed uint32) bool {
	r := rng(seed)
	mine, oracle := NewMyHashSet(), map[int]bool{}
	for step := 0; step < 20000; step++ {
		key := randomKey(r)
		switch r() % 3 {
		case 0:
			mine.Add(key)
			oracle[key] = true
		case 1:
			mine.Remove(key)
			delete(oracle, key)
		default:
			if mine.Contains(key) != oracle[key] {
				return false
			}
		}
	}
	return mine.size == len(oracle)
}

type testCase struct {
	name string
	run  func() bool
}

func main() {
	cases := []testCase{
		{"706 ghi, đọc, ghi đè, xóa", func() bool {
			m := NewMyHashMap()
			m.Put(5, 50)
			m.Put(13, 130)
			ok := m.Get(5) == 50 && m.Get(7) == -1
			m.Put(13, 7)
			ok = ok && m.Get(13) == 7
			m.Remove(13)
			return ok && m.Get(13) == -1
		}},
		{"706 khóa 0, khóa 10^6, giá trị 0", func() bool {
			m := NewMyHashMap()
			m.Put(0, 0)
			m.Put(1000000, 1000000)
			return m.Get(0) == 0 && m.Get(1000000) == 1000000
		}},
		{"706 xóa khóa không có", func() bool {
			m := NewMyHashMap()
			m.Put(1, 1)
			m.Remove(2)
			return m.Get(1) == 1 && m.size == 1
		}},
		{"706 nới bảng 1000 khóa", func() bool {
			m := NewMyHashMap()
			for k := 0; k < 1000; k++ {
				m.Put(k*7, k)
			}
			for k := 0; k < 1000; k++ {
				if m.Get(k*7) != k {
					return false
				}
			}
			return m.size == 1000
		}},
		{"705 thêm, hỏi, xóa", func() bool {
			s := NewMyHashSet()
			s.Add(4)
			s.Add(9)
			ok := s.Contains(4) && !s.Contains(3)
			s.Add(9)
			s.Remove(9)
			return ok && !s.Contains(9) && s.size == 1
		}},
		{"705 xóa giữa một cụm rồi thêm lại", func() bool {
			// Sáu khóa này cùng rơi vào ô 0 khi bảng có 32 ô, nên nằm liền nhau thành một cụm.
			cluster := []int{0, 34, 68, 89, 123, 178}
			s := NewMyHashSet()
			for _, k := range cluster {
				s.Add(k)
			}
			s.Remove(68)
			for _, k := range cluster {
				if s.Contains(k) != (k != 68) { // dò phải vượt qua bia mộ
					return false
				}
			}
			s.Add(68)
			return s.Contains(68) && s.size == 6
		}},
		{"705 nhiều bia mộ", func() bool {
			s := NewMyHashSet()
			for round := 0; round < 50; round++ {
				for k := 0; k < 100; k++ {
					s.Add(round*100 + k)
				}
				for k := 0; k < 100; k++ {
					s.Remove(round*100 + k)
				}
			}
			return !s.Contains(123) && s.size == 0
		}},
	}
	for seed := uint32(1); seed <= 5; seed++ {
		seed := seed
		cases = append(cases, testCase{fmt.Sprintf("706 ngẫu nhiên, hạt %d", seed), func() bool { return randomMapRun(seed) }})
	}
	for seed := uint32(1); seed <= 5; seed++ {
		seed := seed
		cases = append(cases, testCase{fmt.Sprintf("705 ngẫu nhiên, hạt %d", seed), func() bool { return randomSetRun(seed) }})
	}

	ok := 0
	for _, c := range cases {
		if c.run() {
			ok++
		} else {
			fmt.Println("sai:", c.name)
		}
	}

	// Đo: 20 000 khóa đều là bội của 1024. Bit thấp của chúng toàn 0.
	measure := func(name string, m *MyHashMap) {
		start := time.Now()
		for k := 0; k < 20000; k++ {
			m.Put(k*1024, k)
		}
		for k := 0; k < 20000; k++ {
			m.Get(k * 1024)
		}
		fmt.Printf("%s: %.1f ms, chuỗi dài nhất %d\n", name, float64(time.Since(start).Microseconds())/1000, m.longestChain())
	}
	masked := NewMyHashMap()
	masked.slot = maskSlot
	measure("20000 khóa bội 1024, lấy bit thấp", masked)
	measure("20000 khóa bội 1024, băm Fibonacci", NewMyHashMap())
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
