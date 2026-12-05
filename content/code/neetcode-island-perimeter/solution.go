// LeetCode 463. Island Perimeter: ba cách đếm chu vi của một hòn đảo.
// Chạy: go run solution.go
package main

import "fmt"

var dirs = [4][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}

// Cách 1: mỗi ô đất góp 4 cạnh, mỗi cặp ô đất kề nhau xóa 2 cạnh.
func perimeterByCount(grid [][]int) int {
	perimeter := 0
	for r := range grid {
		for c := range grid[r] {
			if grid[r][c] != 1 {
				continue
			}
			perimeter += 4
			if r > 0 && grid[r-1][c] == 1 { // cặp với ô phía trên
				perimeter -= 2
			}
			if c > 0 && grid[r][c-1] == 1 { // cặp với ô bên trái
				perimeter -= 2
			}
		}
	}
	return perimeter
}

func isWater(grid [][]int, r, c int) bool {
	return r < 0 || r >= len(grid) || c < 0 || c >= len(grid[0]) || grid[r][c] == 0
}

// Cách 2: với mỗi ô đất, đếm mặt nhìn ra nước hoặc ra ngoài lưới.
func perimeterBySides(grid [][]int) int {
	perimeter := 0
	for r := range grid {
		for c := range grid[r] {
			if grid[r][c] != 1 {
				continue
			}
			for _, d := range dirs {
				if isWater(grid, r+d[0], c+d[1]) {
					perimeter++
				}
			}
		}
	}
	return perimeter
}

// Cách 3: tô vùng từ ô đất đầu tiên bằng ngăn xếp tự quản lý.
func perimeterByDfs(grid [][]int) int {
	rows, cols := len(grid), len(grid[0])
	seen := make([]bool, rows*cols)
	start := -1
	for i := 0; i < rows*cols && start < 0; i++ {
		if grid[i/cols][i%cols] == 1 {
			start = i
		}
	}
	if start < 0 {
		return 0
	}
	stack := []int{start}
	seen[start] = true
	perimeter := 0
	for len(stack) > 0 {
		cell := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		r, c := cell/cols, cell%cols
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if isWater(grid, nr, nc) {
				perimeter++
			} else if !seen[nr*cols+nc] {
				seen[nr*cols+nc] = true // đánh dấu khi đưa vào ngăn xếp
				stack = append(stack, nr*cols+nc)
			}
		}
	}
	return perimeter
}

// Hàng chẵn toàn đất, hàng lẻ chỉ một ô nối ở hai mép xen kẽ.
func snakeGrid(n int) [][]int {
	grid := make([][]int, n)
	for r := range grid {
		grid[r] = make([]int, n)
		if r%2 == 0 {
			for c := range grid[r] {
				grid[r][c] = 1
			}
		} else if r%4 == 1 {
			grid[r][n-1] = 1
		} else {
			grid[r][0] = 1
		}
	}
	return grid
}

var seed int64 = 463

func nextRand() int64 {
	seed = seed * 48271 % 2147483647
	return seed
}

func main() {
	type tc struct {
		name string
		grid [][]int
		want int
	}
	cases := []tc{
		{"một ô", [][]int{{1}}, 4},
		{"một ô cạnh nước", [][]int{{1, 0}}, 4},
		{"khối 2 × 2", [][]int{{1, 1}, {1, 1}}, 8},
		{"dấu cộng", [][]int{{0, 1, 0}, {1, 1, 1}, {0, 1, 0}}, 12},
		{"một hàng 4 ô", [][]int{{1, 1, 1, 1}}, 10},
		{"chữ L", [][]int{{1, 0}, {1, 0}, {1, 1}}, 10},
		{"rắn 100 × 100", snakeGrid(100), 10102},
	}
	ok, total := 0, len(cases)+1
	for _, t := range cases {
		a, b, c := perimeterByCount(t.grid), perimeterBySides(t.grid), perimeterByDfs(t.grid)
		if a == t.want && b == t.want && c == t.want {
			ok++
		} else {
			fmt.Printf("SAI %s: muốn %d, được %d, %d, %d\n", t.name, t.want, a, b, c)
		}
	}
	randomOk := true
	for t := 0; t < 200; t++ {
		rows, cols := 1+int(nextRand()%12), 1+int(nextRand()%12)
		grid := make([][]int, rows)
		for r := range grid {
			grid[r] = make([]int, cols)
			for c := range grid[r] {
				if nextRand()%100 < 45 {
					grid[r][c] = 1
				}
			}
		}
		if perimeterByCount(grid) != perimeterBySides(grid) {
			randomOk = false
		}
	}
	if randomOk {
		ok++
	} else {
		fmt.Println("SAI: 200 lưới ngẫu nhiên")
	}
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
