// Meeting Rooms II (LeetCode 253): vét cạn, min-heap giờ kết thúc, hai mảng đã sắp (quét), danh sách sự kiện +1/−1
// Cuộc họp là khoảng nửa mở [start, end): họp xong lúc 10 thì cuộc bắt đầu lúc 10 dùng lại được phòng đó
// Chạy: go run rooms.go
package main

import (
	"container/heap"
	"fmt"
	"slices"
	"sort"
	"time"
)

// Vét cạn: lúc đông nhất luôn rơi vào giờ bắt đầu của một cuộc họp, nên đếm số cuộc đang diễn ra ở từng giờ bắt đầu
func roomsBrute(meetings [][]int, steps *int64) int {
	best := 0
	for _, m := range meetings {
		t := m[0]
		live := 0
		for _, o := range meetings {
			if o[0] <= t && t < o[1] { // nửa mở: cuộc kết thúc đúng lúc t không còn chiếm phòng
				live++
			}
			*steps++
		}
		best = max(best, live)
	}
	return best
}

// IntHeap: min-heap cho container/heap, phải viết đủ Len, Less, Swap, Push, Pop
type IntHeap []int

func (h IntHeap) Len() int           { return len(h) }
func (h IntHeap) Less(i, j int) bool { return h[i] < h[j] }
func (h IntHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *IntHeap) Push(x any)        { *h = append(*h, x.(int)) }
func (h *IntHeap) Pop() any {
	old := *h
	x := old[len(old)-1]
	*h = old[:len(old)-1]
	return x
}

// Heap: sắp theo giờ bắt đầu, heap giữ giờ kết thúc của các phòng đang dùng; phòng rảnh sớm nhất nằm ở đỉnh
func roomsHeap(meetings [][]int) int {
	sorted := slices.Clone(meetings)
	sort.Slice(sorted, func(i, j int) bool { return sorted[i][0] < sorted[j][0] })
	ends := &IntHeap{}
	for _, m := range sorted {
		if ends.Len() > 0 && (*ends)[0] <= m[0] {
			heap.Pop(ends) // phòng đó đã trống: dùng lại
		}
		heap.Push(ends, m[1]) // gọi heap.Push, không gọi ends.Push: bản sau chỉ append, không vun lên
	}
	return ends.Len() // mỗi cuộc pop tối đa một lần nên heap không bao giờ co lại: cỡ cuối là cỡ lớn nhất
}

// Cách chính: hai mảng giờ bắt đầu và giờ kết thúc đã sắp, quét bằng hai con trỏ
func minMeetingRooms(meetings [][]int) int {
	starts := make([]int, len(meetings))
	ends := make([]int, len(meetings))
	for i, m := range meetings {
		starts[i], ends[i] = m[0], m[1]
	}
	slices.Sort(starts)
	slices.Sort(ends)
	rooms, j := 0, 0 // ends[j] là cuộc họp sớm kết thúc nhất chưa trả phòng
	for _, s := range starts {
		if s >= ends[j] {
			j++ // có cuộc đã xong trước hoặc đúng lúc s: lấy lại phòng của nó
		} else {
			rooms++ // mọi phòng đều bận: mở thêm một phòng
		}
	}
	return rooms
}

// Sự kiện: +1 ở giờ bắt đầu, −1 ở giờ kết thúc; cùng giờ thì kết thúc trước
func roomsEvents(meetings [][]int, endFirst bool) int {
	ev := make([][2]int, 0, 2*len(meetings))
	for _, m := range meetings {
		ev = append(ev, [2]int{m[0], 1}, [2]int{m[1], -1})
	}
	sort.Slice(ev, func(i, j int) bool {
		if ev[i][0] != ev[j][0] {
			return ev[i][0] < ev[j][0]
		}
		if endFirst {
			return ev[i][1] < ev[j][1]
		}
		return ev[i][1] > ev[j][1]
	})
	live, best := 0, 0
	for _, e := range ev {
		live += e[1]
		best = max(best, live)
	}
	return best
}

func main() {
	cases := []struct {
		ms   [][]int
		want int
	}{
		{[][]int{{3, 8}}, 1},
		{[][]int{{1, 4}, {4, 6}}, 1},
		{[][]int{{1, 5}, {2, 6}, {3, 7}}, 3},
		{[][]int{{1, 3}, {5, 8}, {10, 12}}, 1},
		{[][]int{{9, 12}, {1, 4}, {2, 10}, {5, 7}}, 2},
		{[][]int{{0, 10}, {1, 2}, {3, 4}, {5, 6}, {7, 8}}, 2},
		{[][]int{{2, 5}, {2, 5}, {2, 5}}, 3},
		{[][]int{{1, 10}, {2, 3}, {3, 4}, {4, 5}, {9, 12}, {10, 11}}, 2},
	}
	var dummy int64
	ok := 0
	for _, c := range cases {
		got := []int{roomsBrute(c.ms, &dummy), roomsHeap(c.ms), minMeetingRooms(c.ms), roomsEvents(c.ms, true)}
		all := true
		for _, g := range got {
			if g != c.want {
				all = false
			}
		}
		if all {
			ok++
		} else {
			fmt.Println("sai ở", c.ms, got)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))

	// Đối chiếu: mọi danh sách 1–4 cuộc họp lấy từ 10 khoảng [s, e) với 0 ≤ s < e ≤ 4
	spans := [][]int{}
	for s := 0; s <= 4; s++ {
		for e := s + 1; e <= 4; e++ {
			spans = append(spans, []int{s, e})
		}
	}
	total, good, wrong := 0, 0, 0
	var walk func(ms [][]int)
	walk = func(ms [][]int) {
		if len(ms) > 0 {
			total++
			b := roomsBrute(ms, &dummy)
			if b == roomsHeap(ms) && b == minMeetingRooms(ms) && b == roomsEvents(ms, true) {
				good++
			}
			if b != roomsEvents(ms, false) {
				wrong++
			}
		}
		if len(ms) == 4 {
			return
		}
		for _, sp := range spans {
			walk(append(slices.Clone(ms), sp))
		}
	}
	walk([][]int{})
	fmt.Printf("%d/%d ca đúng (đối chiếu vét cạn)\n", good, total)
	fmt.Printf("Cùng giờ mà xếp bắt đầu trước kết thúc: sai %d/%d ca\n", wrong, total)

	// Đo: n = 5000 cuộc họp, start = (i·7919) mod 100000, dài 1 + (i·104729) mod 2000
	n := 5000
	big := make([][]int, n)
	for i := 0; i < n; i++ {
		s := (i * 7919) % 100000
		big[i] = []int{s, s + 1 + (i*104729)%2000}
	}
	var bs int64
	t0 := time.Now()
	rb := roomsBrute(big, &bs)
	bruteMs := float64(time.Since(t0).Microseconds()) / 1000
	t0 = time.Now()
	rh := roomsHeap(big)
	heapMs := float64(time.Since(t0).Microseconds()) / 1000
	t0 = time.Now()
	rs := minMeetingRooms(big)
	sweepMs := float64(time.Since(t0).Microseconds()) / 1000
	match := "lệch"
	if rb == rh && rh == rs {
		match = "khớp"
	}
	fmt.Printf("n = %d, %d phòng (%s): vét cạn %d phép so (%.1f ms), heap %.2f ms, quét %.2f ms\n", n, rs, match, bs, bruteMs, heapMs, sweepMs)
}
