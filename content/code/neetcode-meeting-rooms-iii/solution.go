package main

import (
	"container/heap"
	"fmt"
	"slices"
	"sort"
)

type item struct {
	time int64
	id   int
}

type minHeap []item

func (h minHeap) Len() int      { return len(h) }
func (h minHeap) Swap(i, j int) { h[i], h[j] = h[j], h[i] }
func (h minHeap) Less(i, j int) bool {
	a, b := h[i], h[j]
	return a.time < b.time || (a.time == b.time && a.id < b.id)
}
func (h *minHeap) Push(x any) { *h = append(*h, x.(item)) }
func (h *minHeap) Pop() any {
	last := len(*h) - 1
	x := (*h)[last]
	*h = (*h)[:last]
	return x
}

type meeting [2]int64

func sortedMeetings(meetings []meeting) []meeting {
	ordered := slices.Clone(meetings)
	sort.Slice(ordered, func(i, j int) bool { return ordered[i][0] < ordered[j][0] })
	return ordered
}

func mostUsed(counts []int) int {
	best := 0
	for room, count := range counts {
		if count > counts[best] {
			best = room
		}
	}
	return best
}

func scanRooms(n int, meetings []meeting) int {
	finish := make([]int64, n)
	counts := make([]int, n)
	for _, m := range sortedMeetings(meetings) {
		start, end := m[0], m[1]
		best := 0
		for room := 0; room < n; room++ {
			if finish[room] <= start {
				best = room
				break
			}
			if finish[room] < finish[best] {
				best = room
			}
		}
		finish[best] = max(start, finish[best]) + (end - start)
		counts[best]++
	}
	return mostUsed(counts)
}

func heapRooms(n int, meetings []meeting) int {
	free, busy := &minHeap{}, &minHeap{}
	for room := 0; room < n; room++ {
		heap.Push(free, item{id: room})
	}
	counts := make([]int, n)
	for _, m := range sortedMeetings(meetings) {
		start, end := m[0], m[1]
		for busy.Len() > 0 && (*busy)[0].time <= start {
			released := heap.Pop(busy).(item)
			heap.Push(free, item{id: released.id})
		}
		var room int
		if free.Len() > 0 {
			room = heap.Pop(free).(item).id
		} else {
			booking := heap.Pop(busy).(item)
			room, end = booking.id, booking.time+(end-start)
		}
		heap.Push(busy, item{time: end, id: room})
		counts[room]++
	}
	return mostUsed(counts)
}

func main() {
	longQueue := make([]meeting, 11_000)
	for i := range longQueue {
		s := int64(i)
		longQueue[i] = meeting{s, s + 400_000}
	}
	longQueue[0][1] = 500_000
	cases := []struct {
		n        int
		meetings []meeting
		want     int
	}{
		{1, []meeting{{4, 6}, {1, 3}}, 0},
		{2, []meeting{{9, 19}, {11, 17}, {17, 18}, {19, 32}}, 0},
		{2, []meeting{{0, 12}, {3, 6}, {4, 9}, {18, 19}}, 0},
		{2, []meeting{{5, 18}, {0, 13}, {4, 11}, {3, 6}}, 0},
		{2, []meeting{{0, 15}, {1, 3}, {2, 4}, {4, 6}}, 1},
		{2, longQueue, 0},
	}
	for _, c := range cases {
		if scanRooms(c.n, c.meetings) != c.want || heapRooms(c.n, c.meetings) != c.want {
			panic("Kết quả sai")
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
