// LeetCode 1631 · Path With Minimum Effort
// Ba cách: Dijkstra minimax, tìm nhị phân trên ngưỡng + BFS, Kruskal + Union-Find.
// Chạy: go run solution.go
package main

import (
	"container/heap"
	"fmt"
	"sort"
)

var dirs = [4][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}

func abs(x int) int {
	if x < 0 {
		return -x
	}
	return x
}

// BEGIN SOLUTION
type item struct{ effort, cell int }
type minHeap []item

func (h minHeap) Len() int           { return len(h) }
func (h minHeap) Less(i, j int) bool { return h[i].effort < h[j].effort }
func (h minHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *minHeap) Push(x any)        { *h = append(*h, x.(item)) }
func (h *minHeap) Pop() any {
	old := *h
	x := old[len(old)-1]
	*h = old[:len(old)-1]
	return x
}

func minimumEffortDijkstra(heights [][]int) int {
	rows, cols := len(heights), len(heights[0])
	best := make([]int, rows*cols)
	for i := range best {
		best[i] = 1 << 30
	}
	best[0] = 0
	h := &minHeap{{0, 0}}
	for h.Len() > 0 {
		cur := heap.Pop(h).(item)
		if cur.effort > best[cur.cell] {
			continue // bản ghi cũ
		}
		if cur.cell == rows*cols-1 {
			return cur.effort
		}
		r, c := cur.cell/cols, cur.cell%cols
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if nr < 0 || nr >= rows || nc < 0 || nc >= cols {
				continue
			}
			next := max(cur.effort, abs(heights[nr][nc]-heights[r][c]))
			if next < best[nr*cols+nc] {
				best[nr*cols+nc] = next
				heap.Push(h, item{next, nr*cols + nc})
			}
		}
	}
	return 0
}

func minimumEffortBinarySearch(heights [][]int) int {
	lo, hi := 0, 1_000_000
	for lo < hi {
		mid := (lo + hi) / 2
		if reachable(heights, mid) {
			hi = mid
		} else {
			lo = mid + 1
		}
	}
	return lo
}

func reachable(heights [][]int, limit int) bool {
	rows, cols := len(heights), len(heights[0])
	seen := make([]bool, rows*cols)
	seen[0] = true
	queue := []int{0}
	for head := 0; head < len(queue); head++ {
		cell := queue[head]
		if cell == rows*cols-1 {
			return true
		}
		r, c := cell/cols, cell%cols
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if nr < 0 || nr >= rows || nc < 0 || nc >= cols {
				continue
			}
			id := nr*cols + nc
			if seen[id] || abs(heights[nr][nc]-heights[r][c]) > limit {
				continue
			}
			seen[id] = true
			queue = append(queue, id)
		}
	}
	return false
}

func minimumEffortKruskal(heights [][]int) int {
	rows, cols := len(heights), len(heights[0])
	last := rows*cols - 1
	if last == 0 {
		return 0
	}
	edges := [][3]int{}
	for r := 0; r < rows; r++ {
		for c := 0; c < cols; c++ {
			if c+1 < cols {
				edges = append(edges, [3]int{abs(heights[r][c] - heights[r][c+1]), r*cols + c, r*cols + c + 1})
			}
			if r+1 < rows {
				edges = append(edges, [3]int{abs(heights[r][c] - heights[r+1][c]), r*cols + c, (r+1)*cols + c})
			}
		}
	}
	sort.Slice(edges, func(i, j int) bool { return edges[i][0] < edges[j][0] })
	parent := make([]int, rows*cols)
	for i := range parent {
		parent[i] = i
	}
	var find func(int) int
	find = func(x int) int {
		for parent[x] != x {
			parent[x] = parent[parent[x]]
			x = parent[x]
		}
		return x
	}
	for _, e := range edges {
		parent[find(e[1])] = find(e[2])
		if find(0) == find(last) {
			return e[0]
		}
	}
	return 0
}

// END SOLUTION

var seed = 2026

func rand(n int) int {
	seed = seed * 48271 % 2147483647
	return seed % n
}

func main() {
	cases := []struct {
		grid [][]int
		want int
	}{
		{[][]int{{5}}, 0},
		{[][]int{{1, 10, 1}, {1, 10, 1}, {1, 1, 1}}, 0},
		{[][]int{{1, 3}, {6, 2}}, 2},
		{[][]int{{1, 9, 1, 2, 3}, {2, 9, 2, 9, 4}, {3, 4, 3, 9, 5}}, 1},
		{[][]int{{1, 4, 2, 8}}, 6},
		{[][]int{{3}, {3}, {10}}, 7},
	}
	solvers := []func([][]int) int{minimumEffortDijkstra, minimumEffortBinarySearch, minimumEffortKruskal}
	ok := 0
	for _, tc := range cases {
		good := true
		for _, f := range solvers {
			if f(tc.grid) != tc.want {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Println("sai:", tc.grid)
		}
	}
	agree := true
	for t := 0; t < 300; t++ {
		rows, cols := 1+rand(6), 1+rand(6)
		grid := make([][]int, rows)
		for r := range grid {
			grid[r] = make([]int, cols)
			for c := range grid[r] {
				grid[r][c] = 1 + rand(20)
			}
		}
		a := minimumEffortDijkstra(grid)
		if minimumEffortBinarySearch(grid) != a || minimumEffortKruskal(grid) != a {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
