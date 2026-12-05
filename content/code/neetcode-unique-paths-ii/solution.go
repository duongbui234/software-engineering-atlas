// LeetCode 63. Unique Paths II: đếm đường đi qua lưới có vật cản.
package main

import "fmt"

// ---- lời giải
func pathsMemo(grid [][]int) int {
	m, n := len(grid), len(grid[0])
	cache := make([]int, m*n)
	for i := range cache {
		cache[i] = -1
	}
	var walk func(r, c int) int
	walk = func(r, c int) int {
		if r >= m || c >= n || grid[r][c] == 1 {
			return 0
		}
		if r == m-1 && c == n-1 {
			return 1
		}
		if cache[r*n+c] >= 0 {
			return cache[r*n+c]
		}
		cache[r*n+c] = walk(r+1, c) + walk(r, c+1)
		return cache[r*n+c]
	}
	return walk(0, 0)
}

func pathsRow(grid [][]int) int {
	n := len(grid[0])
	row := make([]int, n)
	row[0] = 1
	for _, line := range grid {
		for c := 0; c < n; c++ {
			if line[c] == 1 {
				row[c] = 0
			} else if c > 0 {
				row[c] += row[c-1]
			}
		}
	}
	return row[n-1]
}

// ---- hết lời giải

func pathsTable(grid [][]int) int {
	m, n := len(grid), len(grid[0])
	ways := make([][]int, m)
	for r := range ways {
		ways[r] = make([]int, n)
	}
	for r := 0; r < m; r++ {
		for c := 0; c < n; c++ {
			if grid[r][c] == 1 {
				continue
			}
			if r == 0 && c == 0 {
				ways[r][c] = 1
				continue
			}
			if r > 0 {
				ways[r][c] += ways[r-1][c]
			}
			if c > 0 {
				ways[r][c] += ways[r][c-1]
			}
		}
	}
	return ways[m-1][n-1]
}

func pathsBrute(grid [][]int, r, c int) int {
	m, n := len(grid), len(grid[0])
	if r >= m || c >= n || grid[r][c] == 1 {
		return 0
	}
	if r == m-1 && c == n-1 {
		return 1
	}
	return pathsBrute(grid, r+1, c) + pathsBrute(grid, r, c+1)
}

// ---- kiểm tra
func filled(m, n int) [][]int {
	g := make([][]int, m)
	for r := range g {
		g[r] = make([]int, n)
	}
	return g
}

var seed int64 = 20261205

func rand() float64 {
	seed = seed * 48271 % 2147483647
	return float64(seed) / 2147483647
}

func main() {
	walled := filled(100, 100)
	for r := 1; r < 100; r++ {
		walled[r][98] = 1
	}
	type tc struct {
		grid [][]int
		want int
	}
	cases := []tc{
		{[][]int{{0, 0, 0}, {0, 1, 0}, {0, 0, 0}}, 2},
		{[][]int{{0, 1}, {0, 0}}, 1},
		{[][]int{{1}}, 0},
		{[][]int{{0}}, 1},
		{[][]int{{0, 0}, {0, 1}}, 0},
		{[][]int{{0, 1, 0, 0}}, 0},
		{[][]int{{0}, {0}, {1}, {0}}, 0},
		{filled(17, 18), 1166803110},
		{walled, 1},
	}
	ok := 0
	for _, t := range cases {
		if pathsMemo(t.grid) == t.want && pathsRow(t.grid) == t.want && pathsTable(t.grid) == t.want {
			ok++
		}
	}
	agree := true
	for t := 0; t < 300; t++ {
		m, n := 1+int(rand()*8), 1+int(rand()*8)
		g := filled(m, n)
		for r := range g {
			for c := range g[r] {
				if rand() < 0.25 {
					g[r][c] = 1
				}
			}
		}
		want := pathsBrute(g, 0, 0)
		if pathsMemo(g) != want || pathsRow(g) != want || pathsTable(g) != want {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
