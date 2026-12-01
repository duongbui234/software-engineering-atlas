// Spiral Matrix (LeetCode 54): ma trận m×n, không nhất thiết vuông, đi theo chiều kim đồng hồ
// Quy ước: hàng trên → cột phải → hàng dưới → cột trái, mỗi lần đi hết một cạnh thì co biên đó vào
// Chạy: go run spiral.go
package main

import (
	"fmt"
	"math"
)

// Trọng tài: mô phỏng bốn hướng phải/xuống/trái/lên bằng ma trận visited, đổi hướng khi ô kế tiếp
// ra ngoài biên hoặc đã đi qua. Cách viết độc lập với cách chính, dùng để đối chiếu.
func spiralOrderSim(matrix [][]int) []int {
	m, n := len(matrix), len(matrix[0])
	visited := make([][]bool, m)
	for i := range visited {
		visited[i] = make([]bool, n)
	}
	dirs := [4][2]int{{0, 1}, {1, 0}, {0, -1}, {-1, 0}} // phải, xuống, trái, lên
	res := make([]int, 0, m*n)
	row, col, d := 0, 0, 0
	for step := 0; step < m*n; step++ {
		res = append(res, matrix[row][col])
		visited[row][col] = true
		nr, nc := row+dirs[d][0], col+dirs[d][1]
		if nr < 0 || nr >= m || nc < 0 || nc >= n || visited[nr][nc] {
			d = (d + 1) % 4
		}
		row += dirs[d][0]
		col += dirs[d][1]
	}
	return res
}

// Cách chính: bốn biên top/bottom/left/right, không cần ma trận phụ nào
func spiralOrder(matrix [][]int) []int {
	res := []int{}
	top, bottom := 0, len(matrix)-1
	left, right := 0, len(matrix[0])-1
	for top <= bottom && left <= right {
		for col := left; col <= right; col++ {
			res = append(res, matrix[top][col])
		}
		top++
		if top > bottom {
			break // ma trận chỉ còn 1 hàng: đừng đi lại hàng đó theo cột phải
		}
		for row := top; row <= bottom; row++ {
			res = append(res, matrix[row][right])
		}
		right--
		if left > right {
			break // chỉ còn 1 cột: đừng đi lại theo hàng dưới
		}
		for col := right; col >= left; col-- {
			res = append(res, matrix[bottom][col])
		}
		bottom--
		if top > bottom {
			break
		}
		for row := bottom; row >= top; row-- {
			res = append(res, matrix[row][left])
		}
		left++
	}
	return res
}

// Sai lầm A: giả định ma trận vuông, lấy luôn số hàng làm số cột
func spiralOrderSquareBug(matrix [][]int) []float64 {
	res := []float64{}
	size := len(matrix) // BUG: bỏ qua số cột thật của matrix[0]
	get := func(r, c int) float64 {
		if r >= 0 && r < len(matrix) && c >= 0 && c < len(matrix[r]) {
			return float64(matrix[r][c])
		}
		return math.NaN()
	}
	top, bottom := 0, size-1
	left, right := 0, size-1
	for top <= bottom && left <= right {
		for col := left; col <= right; col++ {
			res = append(res, get(top, col))
		}
		top++
		if top > bottom {
			break
		}
		for row := top; row <= bottom; row++ {
			res = append(res, get(row, right))
		}
		right--
		if left > right {
			break
		}
		for col := right; col >= left; col-- {
			res = append(res, get(bottom, col))
		}
		bottom--
		if top > bottom {
			break
		}
		for row := bottom; row >= top; row-- {
			res = append(res, get(row, left))
		}
		left++
	}
	return res
}

// Sai lầm B: thiếu hai lần kiểm tra biên giữa các cạnh
func spiralOrderNoCheckBug(matrix [][]int) []int {
	res := []int{}
	top, bottom := 0, len(matrix)-1
	left, right := 0, len(matrix[0])-1
	for top <= bottom && left <= right {
		for col := left; col <= right; col++ {
			res = append(res, matrix[top][col])
		}
		top++
		for row := top; row <= bottom; row++ {
			res = append(res, matrix[row][right])
		}
		right--
		for col := right; col >= left; col-- {
			res = append(res, matrix[bottom][col])
		}
		bottom--
		for row := bottom; row >= top; row-- {
			res = append(res, matrix[row][left])
		}
		left++
	}
	return res
}

func eqInt(a, b []int) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

func eqFloat(a []float64, b []int) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != float64(b[i]) {
			return false
		}
	}
	return true
}

func buildMatrix(m, n, v int) [][]int {
	res := make([][]int, m)
	for i := 0; i < m; i++ {
		res[i] = make([]int, n)
		for j := 0; j < n; j++ {
			res[i][j] = ((v*97+m*31+n*19+i*13+j*7)%201 + 201) % 201 - 100
		}
	}
	return res
}

func main() {
	type hardCase struct {
		matrix   [][]int
		expected []int
	}
	hardCases := []hardCase{
		{[][]int{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}, []int{1, 2, 3, 6, 9, 8, 7, 4, 5}},
		{[][]int{{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}}, []int{1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7}},
		{[][]int{{7}}, []int{7}},
		{[][]int{{1, 2, 3, 4, 5}}, []int{1, 2, 3, 4, 5}},
		{[][]int{{1}, {2}, {3}, {4}}, []int{1, 2, 3, 4}},
		{[][]int{{1, 2}, {3, 4}}, []int{1, 2, 4, 3}},
		{[][]int{{1, 2, 3}, {4, 5, 6}}, []int{1, 2, 3, 6, 5, 4}},
		{[][]int{{1, 2}, {3, 4}, {5, 6}}, []int{1, 2, 4, 6, 5, 3}},
		{[][]int{{-1, -2}, {-3, -4}}, []int{-1, -2, -4, -3}},
	}
	ok := 0
	for _, c := range hardCases {
		if eqInt(spiralOrder(c.matrix), c.expected) {
			ok++
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(hardCases))

	total, okMain, failSquare, failNoCheck := 0, 0, 0, 0
	for m := 1; m <= 8; m++ {
		for n := 1; n <= 8; n++ {
			for v := 0; v < 3; v++ {
				matrix := buildMatrix(m, n, v)
				total++
				ref := spiralOrderSim(matrix)
				if eqInt(spiralOrder(matrix), ref) {
					okMain++
				}
				if !eqFloat(spiralOrderSquareBug(matrix), ref) {
					failSquare++
				}
				if !eqInt(spiralOrderNoCheckBug(matrix), ref) {
					failNoCheck++
				}
			}
		}
	}
	fmt.Printf("%d/%d ca đúng (đối chiếu mô phỏng bốn hướng)\n", okMain, total)
	fmt.Printf("Giả định ma trận vuông: sai %d/%d ca\n", failSquare, total)
	fmt.Printf("Thiếu kiểm tra biên giữa các cạnh: sai %d/%d ca\n", failNoCheck, total)
}
