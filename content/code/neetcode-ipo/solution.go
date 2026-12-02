package main

import (
	"cmp"
	"container/heap"
	"fmt"
	"slices"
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

func brute(k, w int, profits, capital []int) int {
	used := make([]bool, len(profits))
	var visit func(remaining, funds int) int
	visit = func(remaining, funds int) int {
		best := funds
		if remaining == 0 {
			return best
		}
		for i, profit := range profits {
			if used[i] || capital[i] > funds {
				continue
			}
			used[i] = true
			best = max(best, visit(remaining-1, funds+profit))
			used[i] = false
		}
		return best
	}
	return visit(min(k, len(profits)), w)
}

func byScan(k, w int, profits, capital []int) int {
	used := make([]bool, len(profits))
	for round := 0; round < k; round++ {
		best := -1
		for i, profit := range profits {
			if !used[i] && capital[i] <= w && (best < 0 || profit > profits[best]) {
				best = i
			}
		}
		if best < 0 || profits[best] == 0 {
			break
		}
		used[best] = true
		w += profits[best]
	}
	return w
}

func byHeap(k, w int, profits, capital []int) int {
	type project struct{ required, profit int }
	projects := make([]project, len(profits))
	for i, profit := range profits {
		projects[i] = project{capital[i], profit}
	}
	slices.SortFunc(projects, func(a, b project) int { return cmp.Compare(a.required, b.required) })
	ready := maxHeap{}
	next := 0
	for round := 0; round < k; round++ {
		for next < len(projects) && projects[next].required <= w {
			heap.Push(&ready, entry{projects[next].profit, next})
			next++
		}
		if ready.Len() == 0 {
			break
		}
		profit := heap.Pop(&ready).(entry).count
		if profit == 0 {
			break
		}
		w += profit
	}
	return w
}

func main() {
	cases := []struct {
		k, w             int
		profits, capital []int
		expected         int
	}{
		{2, 1, []int{2, 8, 4}, []int{1, 3, 2}, 11}, {1, 3, []int{7, 4}, []int{3, 0}, 10},
		{4, 0, []int{2, 8}, []int{1, 2}, 0}, {5, 0, []int{0, 8}, []int{0, 1}, 0},
		{5, 4, []int{1, 2}, []int{4, 4}, 7}, {2, 0, []int{2, 2, 9}, []int{0, 0, 2}, 11},
		{1, 1000000000, []int{10000}, []int{1000000000}, 1000010000},
		{3, 2, []int{1, 1, 6, 10}, []int{2, 3, 4, 9}, 10},
	}
	for _, c := range cases {
		for _, solve := range []func(int, int, []int, []int) int{brute, byScan, byHeap} {
			if solve(c.k, c.w, c.profits, c.capital) != c.expected {
				panic("Sai kết quả")
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
