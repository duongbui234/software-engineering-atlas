package main

import (
	"container/heap"
	"fmt"
	"slices"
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

func histogram(s string) (left [26]int) {
	for i := range s {
		left[s[i]-'a']++
	}
	return left
}

func brute(s string) string {
	left := histogram(s)
	path := make([]byte, 0, len(s))
	var visit func(last int) bool
	visit = func(last int) bool {
		if len(path) == len(s) {
			return true
		}
		for i, n := range left {
			if n == 0 || i == last {
				continue
			}
			left[i]--
			path = append(path, 'a'+byte(i))
			if visit(i) {
				return true
			}
			path = path[:len(path)-1]
			left[i]++
		}
		return false
	}
	if visit(-1) {
		return string(path)
	}
	return ""
}

func byHeap(s string) string {
	queue := maxHeap{}
	for i, n := range histogram(s) {
		if n > 0 {
			queue = append(queue, entry{n, i})
		}
	}
	heap.Init(&queue)
	out := make([]byte, 0, len(s))
	held := entry{0, -1}
	for queue.Len() > 0 {
		chosen := heap.Pop(&queue).(entry)
		out = append(out, 'a'+byte(chosen.id))
		if held.count > 0 {
			heap.Push(&queue, held)
		}
		held = entry{chosen.count - 1, chosen.id}
	}
	if held.count > 0 {
		return ""
	}
	return string(out)
}

func bySlots(s string) string {
	left := histogram(s)
	most := slices.Index(left[:], slices.Max(left[:]))
	if left[most] > (len(s)+1)/2 {
		return ""
	}
	out := make([]byte, len(s))
	slot := 0
	place := func(i int) {
		for copies := 0; copies < left[i]; copies++ {
			if slot >= len(out) {
				slot = 1
			}
			out[slot] = 'a' + byte(i)
			slot += 2
		}
	}
	place(most)
	for i := range left {
		if i != most {
			place(i)
		}
	}
	return string(out)
}

func main() {
	cases := []struct {
		s        string
		possible bool
	}{
		{"g", true}, {"kkjkj", true}, {"vvvvx", false}, {"aabbcc", true},
		{"bbbddd", true}, {"xxxxxyyyyyz", true}, {strings.Repeat("z", 251) + strings.Repeat("a", 249), false},
		{strings.Repeat("m", 250) + strings.Repeat("n", 250), true},
	}
	for _, c := range cases {
		outputs := []string{byHeap(c.s), bySlots(c.s)}
		if len(c.s) <= 12 {
			outputs = append(outputs, brute(c.s))
		}
		for _, out := range outputs {
			if (out != "") != c.possible || (c.possible && histogram(out) != histogram(c.s)) {
				panic("Sai kết quả")
			}
			for i := 1; i < len(out); i++ {
				if out[i] == out[i-1] {
					panic("Hai chữ liền nhau")
				}
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
