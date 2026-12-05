// LeetCode 64. Minimum Path Sum: tổng nhỏ nhất từ góc trên trái tới góc dưới phải.
package main

import (
	"fmt"
	"math"
	"slices"
)

// ---- lời giải
func minMemo(grid [][]int) int {
	m, n := len(grid), len(grid[0])
	cache := make([]int, m*n)
	for i := range cache {
		cache[i] = -1
	}
	var cost func(r, c int) int
	cost = func(r, c int) int {
		if r == m-1 && c == n-1 {
			return grid[r][c]
		}
		if cache[r*n+c] >= 0 {
			return cache[r*n+c]
		}
		best := math.MaxInt
		if r+1 < m {
			best = min(best, cost(r+1, c))
		}
		if c+1 < n {
			best = min(best, cost(r, c+1))
		}
		cache[r*n+c] = grid[r][c] + best
		return cache[r*n+c]
	}
	return cost(0, 0)
}

func minRow(grid [][]int) int {
	n := len(grid[0])
	row := make([]int, n)
	for c := 1; c < n; c++ {
		row[c] = math.MaxInt / 2
	}
	for _, line := range grid {
		row[0] += line[0]
		for c := 1; c < n; c++ {
			row[c] = min(row[c], row[c-1]) + line[c]
		}
	}
	return row[n-1]
}

// ---- hết lời giải

func minInPlace(grid [][]int) int {
	m, n := len(grid), len(grid[0])
	for r := 0; r < m; r++ {
		for c := 0; c < n; c++ {
			switch {
			case r == 0 && c == 0:
			case r == 0:
				grid[r][c] += grid[r][c-1]
			case c == 0:
				grid[r][c] += grid[r-1][c]
			default:
				grid[r][c] += min(grid[r-1][c], grid[r][c-1])
			}
		}
	}
	return grid[m-1][n-1]
}

func minBrute(grid [][]int, r, c int) int {
	m, n := len(grid), len(grid[0])
	if r == m-1 && c == n-1 {
		return grid[r][c]
	}
	best := math.MaxInt
	if r+1 < m {
		best = min(best, minBrute(grid, r+1, c))
	}
	if c+1 < n {
		best = min(best, minBrute(grid, r, c+1))
	}
	return grid[r][c] + best
}

// ---- kiểm tra
func filled(m, n, v int) [][]int {
	g := make([][]int, m)
	for r := range g {
		g[r] = make([]int, n)
		for c := range g[r] {
			g[r][c] = v
		}
	}
	return g
}

func clone(g [][]int) [][]int {
	out := make([][]int, len(g))
	for r := range g {
		out[r] = slices.Clone(g[r])
	}
	return out
}

func equal(a, b [][]int) bool {
	return slices.EqualFunc(a, b, func(x, y []int) bool { return slices.Equal(x, y) })
}

var seed int64 = 20261205

func rand() float64 {
	seed = seed * 48271 % 2147483647
	return float64(seed) / 2147483647
}

func main() {
	type tc struct {
		grid [][]int
		want int
	}
	cases := []tc{
		{[][]int{{2, 4, 1}, {1, 7, 3}, {5, 1, 2}}, 11},
		{[][]int{{1, 2, 9}, {5, 9, 9}, {1, 1, 1}}, 9},
		{[][]int{{0}}, 0},
		{[][]int{{3, 1, 4, 1, 5}}, 14},
		{[][]int{{3}, {1}, {4}}, 8},
		{filled(200, 200, 200), 79800},
		{filled(200, 200, 0), 0},
		{[][]int{{1, 9, 9, 9}, {1, 9, 1, 1}, {1, 1, 1, 9}, {9, 9, 1, 1}}, 7},
	}
	ok := 0
	for _, t := range cases {
		before := clone(t.grid)
		if minMemo(t.grid) == t.want && minRow(t.grid) == t.want && minInPlace(clone(t.grid)) == t.want && equal(t.grid, before) {
			ok++
		}
	}
	agree := true
	for t := 0; t < 300; t++ {
		m, n := 1+int(rand()*7), 1+int(rand()*7)
		g := filled(m, n, 0)
		for r := range g {
			for c := range g[r] {
				g[r][c] = int(rand() * 10)
			}
		}
		want := minBrute(g, 0, 0)
		if minMemo(g) != want || minRow(g) != want || minInPlace(clone(g)) != want {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
