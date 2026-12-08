// LeetCode 867: Transpose Matrix. Chạy: go run solution.go
package main

import (
	"fmt"
	"reflect"
)

// BEGIN SOLUTION
// Cách 1: ma trận mới n × m. Ô (i, j) của bản gốc sang ô (j, i) của bản mới.
func transpose(matrix [][]int) [][]int {
	m, n := len(matrix), len(matrix[0])
	// make([][]int, n) chỉ tạo n hàng nil; mỗi hàng phải được cấp riêng
	res := make([][]int, n)
	for j := range res {
		res[j] = make([]int, m)
	}
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			res[j][i] = matrix[i][j]
		}
	}
	return res
}

// Cách 2: chỉ khi m = n. Tráo a[i][j] với a[j][i] ở nửa trên đường chéo, ngay trên bản gốc.
func transposeSquareInPlace(a [][]int) {
	n := len(a)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			a[i][j], a[j][i] = a[j][i], a[i][j]
		}
	}
}

// Cách 3: ma trận chữ nhật nằm phẳng trong một mảng (hàng nối hàng).
// Ô ở vị trí p = i·n + j phải sang vị trí j·m + i. Phép chuyển chỗ này tách thành
// các vòng; đi hết từng vòng, mỗi bước đặt phần tử đang cầm vào chỗ mới.
func transposeFlatInPlace(buf []int, m, n int) {
	size := m * n
	done := make([]bool, size)
	for start := 1; start < size-1; start++ { // ô đầu và ô cuối không đổi chỗ
		if done[start] {
			continue
		}
		p, carry := start, buf[start]
		for {
			next := (p%n)*m + p/n
			buf[next], carry = carry, buf[next]
			done[next] = true
			p = next
			if p == start {
				break
			}
		}
	}
}

// END SOLUTION

func allAgree(a, expected [][]int) bool {
	m, n := len(a), len(a[0])
	if !reflect.DeepEqual(transpose(a), expected) {
		return false
	}
	buf := []int{}
	for _, row := range a {
		buf = append(buf, row...)
	}
	transposeFlatInPlace(buf, m, n)
	back := make([][]int, n)
	for j := range back {
		back[j] = buf[j*m : (j+1)*m]
	}
	if !reflect.DeepEqual(back, expected) {
		return false
	}
	if m == n {
		cp := make([][]int, m)
		for i := range a {
			cp[i] = append([]int(nil), a[i]...)
		}
		transposeSquareInPlace(cp)
		if !reflect.DeepEqual(cp, expected) {
			return false
		}
	}
	return true
}

var seed int64 = 2024

func rand(k int64) int {
	seed = seed * 48271 % 2147483647
	return int(seed % k)
}

func main() {
	cases := [][2][][]int{
		{{{1, 2, 3}, {4, 5, 6}}, {{1, 4}, {2, 5}, {3, 6}}},
		{{{1, 2}, {3, 4}}, {{1, 3}, {2, 4}}},
		{{{7}}, {{7}}},
		{{{1, 2, 3, 4}}, {{1}, {2}, {3}, {4}}},
		{{{1}, {2}, {3}}, {{1, 2, 3}}},
		{{{-1e9, 5}, {0, 1e9}, {3, -3}}, {{-1e9, 0, 3}, {5, 1e9, -3}}},
		{{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}}, {{1, 4, 7}, {2, 5, 8}, {3, 6, 9}}},
	}
	ok := 0
	for _, c := range cases {
		if allAgree(c[0], c[1]) {
			ok++
		} else {
			fmt.Println("sai ở", c[0])
		}
	}
	// Ca 8: 200 ma trận ngẫu nhiên tới 7 × 7 (bộ sinh Park-Miller cố định):
	// ba cách khớp với định nghĩa, và transpose hai lần trả lại bản gốc.
	agree := true
	for t := 0; t < 200; t++ {
		m := 1 + rand(7)
		n := 1 + rand(7)
		a := make([][]int, m)
		for i := range a {
			a[i] = make([]int, n)
			for j := range a[i] {
				a[i][j] = rand(100) - 50
			}
		}
		expected := make([][]int, n)
		for j := range expected {
			expected[j] = make([]int, m)
			for i := 0; i < m; i++ {
				expected[j][i] = a[i][j]
			}
		}
		if !allAgree(a, expected) || !reflect.DeepEqual(transpose(transpose(a)), a) {
			agree = false
			fmt.Println("lệch ở", a)
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
