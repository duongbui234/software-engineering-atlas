// LeetCode 705: Design HashSet. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Khóa nằm trong [0, 10^6]. Mỗi kiểu có Add, Remove, Contains như đề.

// Cách 1: một slice, quét từng phần tử. O(n) mỗi thao tác.
type ListSet struct{ items []int }

func (s *ListSet) index(key int) int {
	for i, v := range s.items {
		if v == key {
			return i
		}
	}
	return -1
}
func (s *ListSet) Add(key int) {
	if s.index(key) < 0 {
		s.items = append(s.items, key)
	}
}
func (s *ListSet) Remove(key int) {
	if i := s.index(key); i >= 0 {
		last := len(s.items) - 1
		s.items[i] = s.items[last] // đổi với phần tử cuối rồi cắt bỏ cuối
		s.items = s.items[:last]
	}
}
func (s *ListSet) Contains(key int) bool { return s.index(key) >= 0 }

// Cách 2: địa chỉ trực tiếp, 1 byte mỗi ô (bool trong Go chiếm 1 byte).
type BoolSet struct{ seen [1_000_001]bool }

func (s *BoolSet) Add(key int)           { s.seen[key] = true }
func (s *BoolSet) Remove(key int)        { s.seen[key] = false }
func (s *BoolSet) Contains(key int) bool { return s.seen[key] }

// Cách 2b: mỗi khóa 1 bit, 15 626 từ 64 bit.
type BitSet struct{ words [(1_000_001 + 63) / 64]uint64 }

func (s *BitSet) Add(key int)           { s.words[key>>6] |= 1 << (key & 63) }
func (s *BitSet) Remove(key int)        { s.words[key>>6] &^= 1 << (key & 63) }
func (s *BitSet) Contains(key int) bool { return s.words[key>>6]>>(key&63)&1 == 1 }

// Cách 3: xâu chuỗi. Mỗi ô là một slice các khóa có cùng key % m. Bắt đầu m = 769
// (số nguyên tố); khi số khóa vượt 0,75 · m thì đổi sang 2m + 1 ô và rải lại.
type ChainSet struct {
	buckets [][]int
	size    int
}

func NewChainSet() *ChainSet { return &ChainSet{buckets: make([][]int, 769)} }

func (s *ChainSet) Add(key int) {
	h := key % len(s.buckets)
	for _, v := range s.buckets[h] {
		if v == key {
			return
		}
	}
	s.buckets[h] = append(s.buckets[h], key) // phải gán lại: append có thể trả về mảng mới
	s.size++
	if s.size*4 > 3*len(s.buckets) {
		s.grow()
	}
}
func (s *ChainSet) Remove(key int) {
	h := key % len(s.buckets)
	b := s.buckets[h]
	for i, v := range b {
		if v == key {
			b[i] = b[len(b)-1]
			s.buckets[h] = b[:len(b)-1] // cắt b cục bộ thôi thì ô h vẫn dài như cũ
			s.size--
			return
		}
	}
}
func (s *ChainSet) Contains(key int) bool {
	for _, v := range s.buckets[key%len(s.buckets)] {
		if v == key {
			return true
		}
	}
	return false
}
func (s *ChainSet) grow() {
	old := s.buckets
	s.buckets = make([][]int, 2*len(old)+1)
	for _, b := range old {
		for _, key := range b {
			h := key % len(s.buckets)
			s.buckets[h] = append(s.buckets[h], key)
		}
	}
}

// Cách 4: địa chỉ mở, dò tuyến tính, xóa bằng bia mộ tomb.
// Giữ (khóa + bia mộ) ≤ nửa mảng; khi vượt thì dựng lại mảng và bỏ hết bia mộ.
const (
	empty = -1
	tomb  = -2
)

type ProbeSet struct {
	slots       []int
	size, tombs int
}

func NewProbeSet() *ProbeSet { return &ProbeSet{slots: filled(17)} }

func filled(n int) []int {
	a := make([]int, n)
	for i := range a {
		a[i] = empty
	}
	return a
}
func (s *ProbeSet) find(key int) int {
	n := len(s.slots)
	for i := key % n; s.slots[i] != empty; i = (i + 1) % n { // bia mộ không dừng vòng dò
		if s.slots[i] == key {
			return i
		}
	}
	return -1
}
func (s *ProbeSet) Add(key int) {
	if s.find(key) >= 0 {
		return
	}
	if (s.size+s.tombs+1)*2 > len(s.slots) {
		n := len(s.slots)
		if s.size*4 > n {
			n = 2*n + 1
		}
		s.rebuild(n)
	}
	n := len(s.slots)
	i := key % n
	for s.slots[i] != empty && s.slots[i] != tomb {
		i = (i + 1) % n
	}
	if s.slots[i] == tomb {
		s.tombs-- // tái dùng bia mộ đầu tiên gặp
	}
	s.slots[i] = key
	s.size++
}
func (s *ProbeSet) Remove(key int) {
	if i := s.find(key); i >= 0 {
		s.slots[i] = tomb
		s.size--
		s.tombs++
	}
}
func (s *ProbeSet) Contains(key int) bool { return s.find(key) >= 0 }
func (s *ProbeSet) rebuild(n int) {
	old := s.slots
	s.slots, s.size, s.tombs = filled(n), 0, 0
	for _, key := range old {
		if key >= 0 {
			s.Add(key)
		}
	}
}

// END SOLUTION

type hashSet interface {
	Add(int)
	Remove(int)
	Contains(int) bool
}

type op struct {
	kind byte // 'a' thêm, 'r' xóa, 'c' tra
	key  int
	want bool
}

func main() {
	names := []string{"danh sách", "mảng bool", "mảng bit", "xâu chuỗi", "dò tuyến tính"}
	makeAll := func() []hashSet {
		return []hashSet{&ListSet{}, &BoolSet{}, &BitSet{}, NewChainSet(), NewProbeSet()}
	}
	a := func(k int) op { return op{'a', k, false} }
	r := func(k int) op { return op{'r', k, false} }
	c := func(k int, w bool) op { return op{'c', k, w} }
	big := []op{}
	for i := 0; i < 1000; i++ {
		big = append(big, a(i*7))
	}
	for i := 0; i < 500; i++ {
		big = append(big, r(i*14))
	}
	big = append(big, c(7, true), c(14, false), c(6993, true), c(6986, false))
	cases := [][]op{
		{a(1), a(2), c(1, true), c(3, false), a(2), c(2, true), r(2), c(2, false)},
		{a(0), a(1_000_000), c(0, true), c(1_000_000, true), c(999_999, false)},
		{r(5), c(5, false), a(5), a(5), a(5), r(5), c(5, false)},
		{a(3), a(3 + 769), a(3 + 2*769), a(3 + 17), r(3 + 769), c(3, true), c(3+2*769, true), c(3+769, false), c(3+17, true)},
		{a(4), a(21), a(38), r(4), c(21, true), c(38, true), a(4), c(4, true)},
		big,
	}
	ok, total := 0, 0
	for _, ops := range cases {
		total++
		good := true
		for i, s := range makeAll() {
			for _, o := range ops {
				switch o.kind {
				case 'a':
					s.Add(o.key)
				case 'r':
					s.Remove(o.key)
				default:
					if s.Contains(o.key) != o.want {
						good = false
						fmt.Printf("sai ở %s: Contains(%d) phải là %v\n", names[i], o.key, o.want)
					}
				}
			}
		}
		if good {
			ok++
		}
	}
	seed := int64(705)
	rand := func(m int) int { seed = seed * 48271 % 2147483647; return int(seed % int64(m)) }
	for _, rng := range []int{300, 1_000_001} {
		total++
		sets := makeAll()
		oracle := map[int]struct{}{}
		good := true
		for t := 0; t < 20000 && good; t++ {
			kind, key := rand(3), rand(rng)
			switch kind {
			case 0:
				oracle[key] = struct{}{}
				for _, s := range sets {
					s.Add(key)
				}
			case 1:
				delete(oracle, key)
				for _, s := range sets {
					s.Remove(key)
				}
			default:
				_, want := oracle[key]
				for i, s := range sets {
					if s.Contains(key) != want {
						good = false
						fmt.Printf("lệch ở %s, khóa %d\n", names[i], key)
					}
				}
			}
		}
		if good {
			ok++
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
