package main

import "fmt"

func scan(matrix [][]int, top, left, bottom, right int) int {
	total := 0
	for r := top; r <= bottom; r++ {
		for c := left; c <= right; c++ {
			total += matrix[r][c]
		}
	}
	return total
}

type NumMatrix struct{ prefix [][]int }

func newNumMatrix(matrix [][]int) NumMatrix {
	rows, cols := len(matrix), len(matrix[0])
	p := make([][]int, rows+1)
	for r := range p {
		p[r] = make([]int, cols+1)
	}
	for r := 1; r <= rows; r++ {
		rowSum := 0
		for c := 1; c <= cols; c++ {
			rowSum += matrix[r-1][c-1]
			p[r][c] = p[r-1][c] + rowSum
		}
	}
	return NumMatrix{p}
}

func (matrix NumMatrix) sumRegion(top, left, bottom, right int) int {
	p := matrix.prefix
	return p[bottom+1][right+1] - p[top][right+1] - p[bottom+1][left] + p[top][left]
}

func main() {
	matrix := [][]int{{2, -1, 4}, {3, 5, -2}, {-4, 6, 1}}
	tests := [][5]int{{1, 1, 2, 2, 10}, {0, 0, 2, 2, 14}, {0, 0, 0, 2, 5},
		{0, 2, 2, 2, 3}, {2, 0, 2, 0, -4}, {1, 0, 1, 1, 8}}
	table := newNumMatrix(matrix)
	for _, t := range tests {
		if scan(matrix, t[0], t[1], t[2], t[3]) != t[4] || table.sumRegion(t[0], t[1], t[2], t[3]) != t[4] {
			panic(fmt.Sprintf("failed: %v", t))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(tests), len(tests))
}
