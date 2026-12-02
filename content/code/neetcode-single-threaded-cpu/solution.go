package main

import (
	"container/heap"
	"fmt"
	"math"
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

type task [2]int64

func scanOrder(tasks []task) []int {
	done := make([]bool, len(tasks))
	order := make([]int, 0, len(tasks))
	var now int64
	for len(order) < len(tasks) {
		best := -1
		nextArrival := int64(math.MaxInt64)
		for id, t := range tasks {
			if done[id] {
				continue
			}
			if t[0] > now {
				nextArrival = min(nextArrival, t[0])
			} else if best < 0 || t[1] < tasks[best][1] {
				best = id
			}
		}
		if best < 0 {
			now = nextArrival
			continue
		}
		now += tasks[best][1]
		done[best] = true
		order = append(order, best)
	}
	return order
}

func heapOrder(tasks []task) []int {
	arrivals := make([]item, len(tasks))
	for id, t := range tasks {
		arrivals[id] = item{time: t[0], id: id}
	}
	sort.Slice(arrivals, func(i, j int) bool { return arrivals[i].time < arrivals[j].time })

	ready := &minHeap{}
	order := make([]int, 0, len(tasks))
	var now int64
	next := 0
	for len(order) < len(tasks) {
		if ready.Len() == 0 {
			now = max(now, arrivals[next].time)
		}
		for next < len(arrivals) && arrivals[next].time <= now {
			id := arrivals[next].id
			heap.Push(ready, item{time: tasks[id][1], id: id})
			next++
		}
		current := heap.Pop(ready).(item)
		order = append(order, current.id)
		now += current.time
	}
	return order
}

func main() {
	cases := []struct {
		tasks []task
		want  []int
	}{
		{[]task{{4, 6}}, []int{0}},
		{[]task{{8, 2}, {1, 3}, {1, 3}, {4, 1}, {3, 4}}, []int{1, 3, 2, 0, 4}},
		{[]task{{2, 5}, {3, 1}, {7, 1}, {1, 1}}, []int{3, 0, 1, 2}},
		{[]task{{50, 1}, {1, 1}, {20, 2}}, []int{1, 2, 0}},
		{[]task{{1, 1_000_000_000}, {2, 1_000_000_000}, {3, 1_000_000_000}, {1_000_000_000, 1}}, []int{0, 3, 1, 2}},
		{[]task{{6, 4}, {6, 2}, {6, 2}, {6, 1}}, []int{3, 1, 2, 0}},
	}
	for _, c := range cases {
		if !slices.Equal(scanOrder(c.tasks), c.want) || !slices.Equal(heapOrder(c.tasks), c.want) {
			panic("Kết quả sai")
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
