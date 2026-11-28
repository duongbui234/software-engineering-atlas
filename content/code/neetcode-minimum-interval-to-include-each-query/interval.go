// Minimum Interval to Include Each Query (LeetCode 1851): khoảng [left, right] đóng, trả lời offline theo truy vấn tăng dần
// Với mỗi truy vấn q, trả về kích thước (right - left + 1) của khoảng nhỏ nhất chứa q, hoặc -1 nếu không khoảng nào chứa q
// Chạy: go run interval.go
package main

import (
	"container/heap"
	"fmt"
	"slices"
	"sort"
	"time"
)

// Vét cạn: với mỗi truy vấn, quét hết khoảng, giữ kích thước nhỏ nhất trong số khoảng chứa truy vấn đó
func bruteMinInterval(intervals [][2]int, queries []int) []int {
	out := make([]int, len(queries))
	for qi, q := range queries {
		best := -1
		for _, iv := range intervals {
			l, r := iv[0], iv[1]
			if l <= q && q <= r { // đóng cả hai đầu: chạm biên vẫn tính là chứa
				size := r - l + 1
				if best == -1 || size < best {
					best = size
				}
			}
		}
		out[qi] = best
	}
	return out
}

// Pair: cặp [khóa, giá trị kèm theo] cho container/heap, so theo cả cặp như tuple (khóa trước, hòa thì so giá trị kèm theo)
// — giống cách Python so sánh tuple — để kết quả của biến thể sai không phụ thuộc cách mỗi ngôn ngữ phá hòa
type Pair [2]int
type PairHeap []Pair

func (h PairHeap) Len() int { return len(h) }
func (h PairHeap) Less(i, j int) bool {
	if h[i][0] != h[j][0] {
		return h[i][0] < h[j][0]
	}
	return h[i][1] < h[j][1]
}
func (h PairHeap) Swap(i, j int)       { h[i], h[j] = h[j], h[i] }
func (h *PairHeap) Push(x any)         { *h = append(*h, x.(Pair)) }
func (h *PairHeap) Pop() any {
	old := *h
	n := len(old)
	x := old[n-1]
	*h = old[:n-1]
	return x
}

// Cách chính: sắp truy vấn tăng dần (nhớ chỉ số gốc để trả lời đúng thứ tự), sắp khoảng theo điểm trái,
// mở khoảng vào heap theo kích thước khi điểm trái của nó không vượt q, bỏ khoảng đã hết hạn (điểm phải < q)
func minInterval(intervals [][2]int, queries []int) []int {
	order := make([]int, len(queries))
	for i := range order {
		order[i] = i
	}
	sort.Slice(order, func(a, b int) bool { return queries[order[a]] < queries[order[b]] })
	sorted := slices.Clone(intervals)
	sort.Slice(sorted, func(a, b int) bool { return sorted[a][0] < sorted[b][0] })
	answer := make([]int, len(queries))
	for i := range answer {
		answer[i] = -1
	}
	h := &PairHeap{} // mỗi phần tử Pair{kích thước, điểm phải} của một khoảng đang mở
	i := 0
	for _, idx := range order {
		q := queries[idx]
		for i < len(sorted) && sorted[i][0] <= q {
			l, r := sorted[i][0], sorted[i][1]
			heap.Push(h, Pair{r - l + 1, r}) // mở khoảng này: ghi kích thước (khóa so sánh) và điểm phải
			i++
		}
		for h.Len() > 0 && (*h)[0][1] < q { // hết hạn: điểm phải đã lùi lại sau truy vấn
			heap.Pop(h)
		}
		if h.Len() > 0 {
			answer[idx] = (*h)[0][0]
		}
	}
	return answer
}

// Biến thể sai: heap theo điểm phải (end) thay vì kích thước — đỉnh là khoảng hết hạn sớm nhất, không phải khoảng nhỏ nhất
func minIntervalWrongKey(intervals [][2]int, queries []int) []int {
	order := make([]int, len(queries))
	for i := range order {
		order[i] = i
	}
	sort.Slice(order, func(a, b int) bool { return queries[order[a]] < queries[order[b]] })
	sorted := slices.Clone(intervals)
	sort.Slice(sorted, func(a, b int) bool { return sorted[a][0] < sorted[b][0] })
	answer := make([]int, len(queries))
	for i := range answer {
		answer[i] = -1
	}
	h := &PairHeap{} // giờ phần tử là Pair{điểm phải, kích thước} -> so sai theo điểm phải
	i := 0
	for _, idx := range order {
		q := queries[idx]
		for i < len(sorted) && sorted[i][0] <= q {
			l, r := sorted[i][0], sorted[i][1]
			heap.Push(h, Pair{r, r - l + 1}) // sai: khóa so sánh là điểm phải, không phải kích thước
			i++
		}
		for h.Len() > 0 && (*h)[0][0] < q {
			heap.Pop(h)
		}
		if h.Len() > 0 {
			answer[idx] = (*h)[0][1]
		}
	}
	return answer
}

func eq(a, b []int) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

func main() {
	type testCase struct {
		intervals [][2]int
		queries   []int
		want      []int
	}
	cases := []testCase{
		{[][2]int{{1, 4}, {2, 4}, {3, 6}, {4, 4}}, []int{2, 3, 4, 5}, []int{3, 3, 1, 4}},
		{[][2]int{{2, 3}, {2, 5}, {1, 8}, {20, 25}}, []int{2, 19, 5, 22}, []int{2, -1, 4, 6}},
		{[][2]int{{5, 5}}, []int{5}, []int{1}},
		{[][2]int{{1, 2}, {8, 10}}, []int{5}, []int{-1}},
		{[][2]int{{1, 10}, {1, 10}, {1, 5}}, []int{3}, []int{5}},
		{[][2]int{{1, 10}}, []int{9, 1, 10, 11}, []int{10, 10, 10, -1}},
		{[][2]int{{1, 4}, {4, 8}}, []int{4}, []int{4}},
		{[][2]int{{1, 5}, {2, 3}}, []int{2, 2, 2}, []int{2, 2, 2}},
	}
	ok := 0
	for _, c := range cases {
		got := minInterval(c.intervals, c.queries)
		if eq(got, c.want) {
			ok++
		} else {
			fmt.Println("sai ở", c.intervals, c.queries, got)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))

	// Đối chiếu: nhiều bộ (khoảng, truy vấn) nhỏ sinh ngẫu nhiên bằng một LCG (Park-Miller) để mọi ngôn ngữ ra cùng dữ liệu
	seed := int64(12345)
	rnd := func() int64 {
		seed = (seed * 48271) % 2147483647
		return seed
	}
	rndRange := func(n int64) int { return int(rnd() % n) }

	trials := 2000
	good, wrongKeyBad := 0, 0
	for t := 0; t < trials; t++ {
		numIntervals := 1 + rndRange(30)
		numQueries := 1 + rndRange(30)
		intervals := make([][2]int, numIntervals)
		for k := range intervals {
			l := 1 + rndRange(50)
			sz := 1 + rndRange(20)
			intervals[k] = [2]int{l, l + sz - 1}
		}
		queries := make([]int, numQueries)
		for k := range queries {
			queries[k] = 1 + rndRange(70)
		}
		brute := bruteMinInterval(intervals, queries)
		got := minInterval(intervals, queries)
		if eq(got, brute) {
			good++
		}
		wrongGot := minIntervalWrongKey(intervals, queries)
		if !eq(wrongGot, brute) {
			wrongKeyBad++
		}
	}
	fmt.Printf("%d/%d ca đúng (đối chiếu vét cạn)\n", good, trials)
	fmt.Printf("Heap theo điểm phải thay vì kích thước: sai %d/%d ca\n", wrongKeyBad, trials)

	// Đo: n = 100 000 khoảng, q = 100 000 truy vấn (đúng cỡ giới hạn đề), sinh có công thức để các ngôn ngữ ra cùng một ca
	n, qn := 100000, 100000
	bigIntervals := make([][2]int, n)
	for i := 0; i < n; i++ {
		l := 1 + (i*9973)%9000000
		sz := 1 + (i*7919)%1000
		bigIntervals[i] = [2]int{l, l + sz - 1}
	}
	bigQueries := make([]int, qn)
	for j := 0; j < qn; j++ {
		bigQueries[j] = 1 + (j*15485)%9500000
	}
	t0 := time.Now()
	bigAnswer := minInterval(bigIntervals, bigQueries)
	ms := float64(time.Since(t0).Microseconds()) / 1000
	unmatched, sumValid := 0, 0
	for _, a := range bigAnswer {
		if a == -1 {
			unmatched++
		} else {
			sumValid += a
		}
	}
	fmt.Printf("n = %d, q = %d: heap %.2f ms (trên máy mình), %d truy vấn không khớp khoảng nào, tổng kích thước hợp lệ %d\n", n, qn, ms, unmatched, sumValid)
}
