// LeetCode 895: Maximum Frequency Stack. Chạy: go run solution.go
package main

import (
	"container/heap"
	"fmt"
	"slices"
)

// BEGIN SOLUTION
// Mỗi kiểu có Push(val) và Pop() như đề: Pop lấy ra giá trị xuất hiện nhiều nhất,
// hòa thì lấy giá trị được đẩy vào gần đây nhất.

// Cách 1: giữ nguyên ngăn xếp và bảng đếm, Pop quét từ đỉnh xuống. O(n) mỗi Pop.
type ScanFreqStack struct {
	items []int
	count map[int]int
}

func NewScanFreqStack() *ScanFreqStack { return &ScanFreqStack{count: map[int]int{}} }

func (s *ScanFreqStack) Push(val int) {
	s.items = append(s.items, val)
	s.count[val]++
}

func (s *ScanFreqStack) Pop() int {
	maxF := 0
	for _, c := range s.count {
		maxF = max(maxF, c)
	}
	// phần tử gần đỉnh nhất có tần suất maxF chính là đáp án
	i := len(s.items) - 1
	for s.count[s.items[i]] != maxF {
		i--
	}
	val := s.items[i]
	s.items = slices.Delete(s.items, i, i+1) // dời mọi phần tử phía sau: O(n)
	if s.count[val]--; s.count[val] == 0 {
		delete(s.count, val)
	}
	return val
}

// Cách 2: heap lớn nhất theo (tần suất lúc đẩy, thứ tự đẩy). O(log n) mỗi thao tác.
type entry struct{ freq, seq, val int }
type maxHeap []entry

func (h maxHeap) Len() int { return len(h) }
func (h maxHeap) Less(i, j int) bool {
	if h[i].freq != h[j].freq {
		return h[i].freq > h[j].freq
	}
	return h[i].seq > h[j].seq
}
func (h maxHeap) Swap(i, j int) { h[i], h[j] = h[j], h[i] }
func (h *maxHeap) Push(x any)   { *h = append(*h, x.(entry)) }
func (h *maxHeap) Pop() any {
	old := *h
	e := old[len(old)-1]
	*h = old[:len(old)-1]
	return e
}

type HeapFreqStack struct {
	h     maxHeap
	count map[int]int
	seq   int
}

func NewHeapFreqStack() *HeapFreqStack { return &HeapFreqStack{count: map[int]int{}} }

func (s *HeapFreqStack) Push(val int) {
	s.count[val]++
	heap.Push(&s.h, entry{s.count[val], s.seq, val})
	s.seq++
}

func (s *HeapFreqStack) Pop() int {
	e := heap.Pop(&s.h).(entry)
	s.count[e.val] = e.freq - 1 // bản sao ở tần suất thấp hơn vẫn nằm trong heap
	return e.val
}

// Cách 3: một ngăn xếp cho mỗi tần suất. O(1) mỗi thao tác.
// Giá trị có tần suất f nằm trong cả f ngăn xếp 1, 2, …, f.
type FreqStack struct {
	freq    map[int]int
	group   [][]int // group[f]: các giá trị lúc chạm tần suất f, theo thứ tự đẩy
	maxFreq int
}

func NewFreqStack() *FreqStack { return &FreqStack{freq: map[int]int{}, group: [][]int{nil}} }

func (s *FreqStack) Push(val int) {
	s.freq[val]++
	f := s.freq[val]
	if f > s.maxFreq {
		s.maxFreq = f
		s.group = append(s.group, nil)
	}
	s.group[f] = append(s.group[f], val) // phải gán lại: append có thể trả về mảng mới
}

func (s *FreqStack) Pop() int {
	top := s.group[s.maxFreq]
	val := top[len(top)-1]
	s.group[s.maxFreq] = top[:len(top)-1]
	s.freq[val]--
	// val vẫn còn một bản ở group[maxFreq-1], nên maxFreq chỉ cần giảm 1
	if len(s.group[s.maxFreq]) == 0 {
		s.group = s.group[:s.maxFreq]
		s.maxFreq--
	}
	return val
}

// END SOLUTION

type fs interface {
	Push(int)
	Pop() int
}

var makers = []func() fs{
	func() fs { return NewScanFreqStack() },
	func() fs { return NewHeapFreqStack() },
	func() fs { return NewFreqStack() },
}

const P = -1 // một lần pop (giá trị thật luôn ≥ 0)

// Đáp án mẫu: đếm lại từ đầu mỗi lần pop, viết thẳng theo định nghĩa.
func reference(ops []int) []int {
	var items, out []int
	for _, op := range ops {
		if op != P {
			items = append(items, op)
			continue
		}
		cnt := map[int]int{}
		for _, v := range items {
			cnt[v]++
		}
		best := -1
		for i := len(items) - 1; i >= 0; i-- {
			if best < 0 || cnt[items[i]] > cnt[items[best]] {
				best = i
			}
		}
		out = append(out, items[best])
		items = slices.Delete(items, best, best+1)
	}
	return out
}

func run(make func() fs, ops []int) []int {
	s := make()
	out := []int{}
	for _, op := range ops {
		if op == P {
			out = append(out, s.Pop())
		} else {
			s.Push(op)
		}
	}
	return out
}

var seed uint32 = 895

func rnd(n int) int {
	seed = seed*1103515245 + 12345
	return int(seed>>8) % n
}

func main() {
	hand := []struct{ ops, want []int }{
		{[]int{4, 7, 4, 9, 7, 4, P, P, P, P, P, P}, []int{4, 7, 4, 9, 7, 4}},
		{[]int{1, 1, P, 2, P, P}, []int{1, 2, 1}},
		{[]int{5, 5, 5, P, P, P}, []int{5, 5, 5}},
		{[]int{0, 1_000_000_000, 0, P, P, P}, []int{0, 1_000_000_000, 0}},
	}
	ok, total := 0, 0
	check := func(ops, want []int) bool {
		for _, mk := range makers {
			if !slices.Equal(run(mk, ops), want) {
				return false
			}
		}
		return true
	}
	for _, c := range hand {
		total++
		if check(c.ops, c.want) {
			ok++
		} else {
			fmt.Println("sai ở ca viết tay", total)
		}
	}
	for t := 0; t < 10; t++ {
		ops, size := []int{}, 0
		for i := 0; i < 2000; i++ {
			if size > 0 && rnd(10) < 4 {
				ops = append(ops, P)
				size--
			} else {
				ops = append(ops, rnd(6))
				size++
			}
		}
		total++
		if check(ops, reference(ops)) {
			ok++
		} else {
			fmt.Println("sai ở ca ngẫu nhiên", t)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
