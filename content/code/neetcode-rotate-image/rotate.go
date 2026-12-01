// Rotate Image (LeetCode 48): ma trận vuông n x n, xoay 90° theo chiều kim đồng hồ, tại chỗ
// Quy ước của đề: 1 <= n <= 20, -1000 <= matrix[i][j] <= 1000, không được cấp phát ma trận thứ hai
// Chạy: go run rotate.go
package main

import "fmt"

// Cách chính: lật qua đường chéo chính (transpose, chỉ nửa trên tam giác), rồi đảo từng hàng — O(n²) thời gian, O(1) bộ nhớ phụ
func rotate(matrix [][]int, swaps *int64) {
	n := len(matrix)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j] // tráo a[i][j] và a[j][i], chỉ nửa tam giác trên
			*swaps++
		}
	}
	for i := 0; i < n; i++ {
		for lo, hi := 0, n-1; lo < hi; lo, hi = lo+1, hi-1 {
			matrix[i][lo], matrix[i][hi] = matrix[i][hi], matrix[i][lo] // đảo hàng i
			*swaps++
		}
	}
}

// Vét cạn: dựng ma trận mới theo new[j][n-1-i] = old[i][j], rồi copy lại vào matrix — O(n²) thời gian, O(n²) bộ nhớ phụ
func rotateBrute(matrix [][]int, writes *int64) {
	n := len(matrix)
	out := make([][]int, n)
	for i := range out {
		out[i] = make([]int, n)
	}
	for i := 0; i < n; i++ {
		for j := 0; j < n; j++ {
			out[j][n-1-i] = matrix[i][j]
			*writes++
		}
	}
	for i := 0; i < n; i++ {
		for j := 0; j < n; j++ {
			matrix[i][j] = out[i][j]
			*writes++
		}
	}
}

func cloneMat(m [][]int) [][]int {
	out := make([][]int, len(m))
	for i, row := range m {
		out[i] = append([]int(nil), row...)
	}
	return out
}

func matEq(a, b [][]int) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if len(a[i]) != len(b[i]) {
			return false
		}
		for j := range a[i] {
			if a[i][j] != b[i][j] {
				return false
			}
		}
	}
	return true
}

// Bộ sinh ngẫu nhiên Park-Miller (MINSTD): cùng công thức ở cả bảy ngôn ngữ nên số ca đối chiếu ra giống nhau
type rng struct{ state int64 }

func (r *rng) next() int64 {
	r.state = (r.state * 48271) % 2147483647
	return r.state
}

func (r *rng) rangeInt(lo, hi int64) int64 {
	v := float64(r.next()) / 2147483647
	return lo + int64(v*float64(hi-lo+1))
}

func randomMat(r *rng, n int) [][]int {
	m := make([][]int, n)
	for i := range m {
		m[i] = make([]int, n)
		for j := range m[i] {
			m[i][j] = int(r.rangeInt(-1000, 1000))
		}
	}
	return m
}

type testCase struct {
	input, expected [][]int
}

func cases() []testCase {
	return []testCase{
		{[][]int{{7}}, [][]int{{7}}},
		{[][]int{{1, 2}, {3, 4}}, [][]int{{3, 1}, {4, 2}}},
		{[][]int{{2, 4, 6}, {8, 10, 12}, {14, 16, 18}}, [][]int{{14, 8, 2}, {16, 10, 4}, {18, 12, 6}}},
		{
			[][]int{{-5, 0, 3, 10}, {2, -8, 7, 1}, {9, 4, -1, 6}, {0, 5, 8, -3}},
			[][]int{{0, 9, 2, -5}, {5, 4, -8, 0}, {8, -1, 7, 3}, {-3, 6, 1, 10}},
		},
		{[][]int{{1, 1}, {1, 1}}, [][]int{{1, 1}, {1, 1}}},
		{
			[][]int{{-1000, 1, 2, 3, 4}, {5, 6, 7, 8, 9}, {10, 11, 12, 13, 14}, {15, 16, 17, 18, 1000}, {19, 20, 21, 22, 23}},
			[][]int{{19, 15, 10, 5, -1000}, {20, 16, 11, 6, 1}, {21, 17, 12, 7, 2}, {22, 18, 13, 8, 3}, {23, 1000, 14, 9, 4}},
		},
	}
}

func runCases() (int, int) {
	ok, total := 0, 0
	var s int64

	for _, c := range cases() {
		total++
		m := cloneMat(c.input)
		rotate(m, &s)
		if matEq(m, c.expected) {
			ok++
		}
	}

	// xoay 90° bốn lần phải quay lại đúng ma trận gốc (360°)
	total++
	{
		original := [][]int{{-5, 0, 3, 10}, {2, -8, 7, 1}, {9, 4, -1, 6}, {0, 5, 8, -3}}
		m := cloneMat(original)
		for k := 0; k < 4; k++ {
			rotate(m, &s)
		}
		if matEq(m, original) {
			ok++
		}
	}

	// cách chính và vét cạn phải khớp nhau trên một ma trận 6x6 không nằm trong các ca trên
	total++
	{
		m6 := make([][]int, 6)
		for i := range m6 {
			m6[i] = make([]int, 6)
			for j := range m6[i] {
				m6[i][j] = i*6 + j - 18
			}
		}
		a, b := cloneMat(m6), cloneMat(m6)
		rotate(a, &s)
		rotateBrute(b, &s)
		if matEq(a, b) {
			ok++
		}
	}

	return ok, total
}

func crossCheck(trials int) (int, int) {
	r := &rng{state: 20261128}
	ok := 0
	var s int64
	for t := 0; t < trials; t++ {
		n := int(r.rangeInt(1, 8))
		m := randomMat(r, n)
		a, b := cloneMat(m), cloneMat(m)
		rotate(a, &s)
		rotateBrute(b, &s)
		if matEq(a, b) {
			ok++
		}
	}
	return ok, trials
}

func measure(n int) (swaps, writes, cells int64) {
	m := make([][]int, n)
	for i := range m {
		m[i] = make([]int, n)
		for j := range m[i] {
			m[i][j] = (i*n+j)%2001 - 1000
		}
	}
	a, b := cloneMat(m), cloneMat(m)
	rotate(a, &swaps)
	rotateBrute(b, &writes)
	if !matEq(a, b) {
		panic("rotate và rotateBrute lệch nhau ở phép đo")
	}
	return swaps, writes, int64(n * n)
}

func main() {
	ok, total := runCases()
	fmt.Printf("%d/%d ca đúng\n", ok, total)

	okCross, totalCross := crossCheck(3000)
	fmt.Printf("%d/%d ca đúng (đối chiếu vét cạn)\n", okCross, totalCross)

	swaps, writes, cells := measure(50)
	fmt.Printf("n = 50: tại chỗ %d phép tráo, bộ nhớ phụ 0 ô; vét cạn %d lần viết, bộ nhớ phụ %d ô (ma trận mới)\n", swaps, writes, cells)
}
