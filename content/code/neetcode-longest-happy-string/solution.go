package main

import (
	"container/heap"
	"fmt"
	"strings"
)

type entry struct{ count, id int }
type maxHeap []entry

func (h maxHeap) Len() int           { return len(h) }
func (h maxHeap) Less(i, j int) bool { return h[i].count > h[j].count }
func (h maxHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *maxHeap) Push(x any)        { *h = append(*h, x.(entry)) }
func (h *maxHeap) Pop() any {
	last := len(*h) - 1
	x := (*h)[last]
	*h = (*h)[:last]
	return x
}

func blocked(out []byte, i int) bool {
	n := len(out)
	ch := 'a' + byte(i)
	return n >= 2 && out[n-1] == ch && out[n-2] == ch
}

func bruteLength(left [3]int) int {
	path := []byte{}
	var visit func() int
	visit = func() int {
		best := len(path)
		for i, n := range left {
			if n == 0 || blocked(path, i) {
				continue
			}
			left[i]--
			path = append(path, 'a'+byte(i))
			best = max(best, visit())
			path = path[:len(path)-1]
			left[i]++
		}
		return best
	}
	return visit()
}

func byScan(left [3]int) string {
	out := []byte{}
	for {
		best := -1
		for i, n := range left {
			if n > 0 && !blocked(out, i) && (best < 0 || n > left[best]) {
				best = i
			}
		}
		if best < 0 {
			return string(out)
		}
		out = append(out, 'a'+byte(best))
		left[best]--
	}
}

func byHeap(inventory [3]int) string {
	queue := maxHeap{}
	for i, n := range inventory {
		if n > 0 {
			queue = append(queue, entry{n, i})
		}
	}
	heap.Init(&queue)
	out := []byte{}
	for queue.Len() > 0 {
		first := heap.Pop(&queue).(entry)
		chosen := first
		if blocked(out, first.id) {
			if queue.Len() == 0 {
				break
			}
			chosen = heap.Pop(&queue).(entry)
			heap.Push(&queue, first)
		}
		out = append(out, 'a'+byte(chosen.id))
		if chosen.count > 1 {
			heap.Push(&queue, entry{chosen.count - 1, chosen.id})
		}
	}
	return string(out)
}

func main() {
	cases := []struct {
		inventory [3]int
		expected  int
	}{
		{[3]int{0, 0, 4}, 2}, {[3]int{5, 0, 1}, 5}, {[3]int{2, 2, 2}, 6}, {[3]int{8, 1, 2}, 11},
		{[3]int{12, 2, 1}, 11}, {[3]int{1, 3, 5}, 9}, {[3]int{100, 0, 0}, 2}, {[3]int{100, 100, 100}, 300},
	}
	for _, c := range cases {
		a, b, z := c.inventory[0], c.inventory[1], c.inventory[2]
		if a+b+z <= 15 && bruteLength(c.inventory) != c.expected {
			panic("Sai độ dài")
		}
		for _, out := range []string{byScan(c.inventory), byHeap(c.inventory)} {
			if len(out) != c.expected {
				panic("Sai độ dài")
			}
			for i, n := range c.inventory {
				ch := string('a' + byte(i))
				if strings.Contains(out, strings.Repeat(ch, 3)) || strings.Count(out, ch) > n {
					panic("Sai ràng buộc")
				}
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
