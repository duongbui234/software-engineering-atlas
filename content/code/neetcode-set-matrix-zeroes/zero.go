// Set Matrix Zeroes (LeetCode 73): vét cạn O(mn·(m+n)), cờ hàng/cột O(m+n), marker hàng 0/cột 0 O(1)
// Quy ước: nếu matrix[i][j] == 0 thì cả hàng i và cả cột j phải hoá 0, làm tại chỗ (in place)
// Chạy: go run zero.go
package main

import (
	"fmt"
	"time"
)

type Mat [][]int

func cloneMat(m Mat) Mat {
	out := make(Mat, len(m))
	for i, row := range m {
		out[i] = append([]int(nil), row...) // chép từng hàng: := m chỉ chép tiêu đề slice, dùng chung mảng nền
	}
	return out
}

func matEq(a, b Mat) bool {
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

// Vét cạn: dò lại cả hàng và cột của ma trận GỐC cho từng ô. O(mn·(m+n)) thời gian, O(mn) bộ nhớ cho bản sao để đọc.
func zeroesBrute(matrix Mat) Mat {
	src := cloneMat(matrix)
	m, n := len(src), len(src[0])
	out := cloneMat(src)
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			zero := false
			for k := 0; k < n && !zero; k++ {
				if src[i][k] == 0 {
					zero = true
				}
			}
			for k := 0; k < m && !zero; k++ {
				if src[k][j] == 0 {
					zero = true
				}
			}
			if zero {
				out[i][j] = 0
			}
		}
	}
	return out
}

// Cờ hàng/cột: quét lượt 1 ghi nhớ hàng/cột nào có 0, quét lượt 2 áp dụng. O(mn) thời gian, O(m + n) bộ nhớ.
func zeroesFlags(matrix Mat) Mat {
	m, n := len(matrix), len(matrix[0])
	zeroRow := make([]bool, m)
	zeroCol := make([]bool, n)
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			if matrix[i][j] == 0 {
				zeroRow[i] = true
				zeroCol[j] = true
			}
		}
	}
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			if zeroRow[i] || zeroCol[j] {
				matrix[i][j] = 0
			}
		}
	}
	return matrix
}

// Cách chính: dùng hàng 0 và cột 0 của chính ma trận làm nơi ghi dấu, O(1) bộ nhớ phụ.
// - Chụp firstRowZero trước khi hàng 0 bị ghi đè.
// - Chỉ quét từ hàng 1 để ghi dấu (hàng 0 không phải nguồn đánh dấu, chỉ là nơi chứa dấu cho các cột).
// - Ô (0,0) cuối cùng mang nghĩa "cột 0 có cần hoá 0 không", KHÔNG mang nghĩa "hàng 0 có 0 không" — hai việc đó phải
//   tách bằng firstRowZero, nếu không cột 0 sẽ bị hoá 0 sai khi chỉ hàng 0 có số 0 (xem Hiểu lầm và bẫy trên trang bài).
func setZeroes(matrix Mat) Mat {
	m, n := len(matrix), len(matrix[0])
	firstRowZero := false
	for j := 0; j < n; j++ {
		if matrix[0][j] == 0 {
			firstRowZero = true
		}
	}
	for i := 1; i < m; i++ {
		for j := 0; j < n; j++ {
			if matrix[i][j] == 0 {
				matrix[i][0] = 0
				matrix[0][j] = 0 // j = 0: tự ghi dấu cột 0 vào góc (0,0)
			}
		}
	}
	for i := 1; i < m; i++ {
		for j := 1; j < n; j++ {
			if matrix[i][0] == 0 || matrix[0][j] == 0 {
				matrix[i][j] = 0
			}
		}
	}
	if matrix[0][0] == 0 { // góc (0,0) báo cột 0 cần hoá 0
		for i := 0; i < m; i++ {
			matrix[i][0] = 0
		}
	}
	if firstRowZero {
		for j := 0; j < n; j++ {
			matrix[0][j] = 0
		}
	}
	return matrix
}

// Bản sai thường gặp: quét một lượt, hễ gặp 0 thì HOÁ 0 NGAY cả hàng cả cột. Số 0 mới tạo ra lại bị coi là 0 "gốc"
// ở các bước sau trong CÙNG lượt quét, nên lan rộng hơn đáp án đúng.
func zeroesNaiveBug(matrix Mat) Mat {
	m, n := len(matrix), len(matrix[0])
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			if matrix[i][j] == 0 {
				for k := 0; k < n; k++ {
					matrix[i][k] = 0
				}
				for k := 0; k < m; k++ {
					matrix[k][j] = 0
				}
			}
		}
	}
	return matrix
}

func main() {
	type tc struct {
		in, want Mat
	}
	cases := []tc{
		{Mat{{0}}, Mat{{0}}},
		{Mat{{5}}, Mat{{5}}},
		{Mat{{1, 0, 3}}, Mat{{0, 0, 0}}},
		{Mat{{1}, {0}, {3}}, Mat{{0}, {0}, {0}}},
		{Mat{{0, 2, 3}, {4, 5, 6}, {7, 8, 9}}, Mat{{0, 0, 0}, {0, 5, 6}, {0, 8, 9}}},
		{Mat{{1, 2}, {3, 4}}, Mat{{1, 2}, {3, 4}}},
		{Mat{{0, 0}, {0, 0}}, Mat{{0, 0}, {0, 0}}},
		{Mat{{1, 2, 3, 4}, {5, 0, 7, 8}}, Mat{{1, 0, 3, 4}, {0, 0, 0, 0}}},
		{Mat{{-1, 0, -3}, {4, 5, 6}}, Mat{{0, 0, 0}, {4, 0, 6}}},
		{Mat{{1, 2, 3}, {4, 5, 6}, {7, 8, 0}}, Mat{{1, 2, 0}, {4, 5, 0}, {0, 0, 0}}},
		{Mat{{1, 0, 1}, {1, 1, 1}, {1, 1, 1}}, Mat{{0, 0, 0}, {1, 0, 1}, {1, 0, 1}}},
		{Mat{{1, 1, 1}, {0, 1, 1}, {1, 1, 1}}, Mat{{0, 1, 1}, {0, 0, 0}, {0, 1, 1}}},
	}
	ok := 0
	for _, c := range cases {
		brute := zeroesBrute(c.in)
		flags := zeroesFlags(cloneMat(c.in))
		opt := setZeroes(cloneMat(c.in))
		if matEq(brute, c.want) && matEq(flags, c.want) && matEq(opt, c.want) {
			ok++
		} else {
			fmt.Println("sai ở", c.in, brute, flags, opt, c.want)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))

	// Đối chiếu vét cạn: mọi ma trận nhị phân (0/1) với m, n từ 1 đến 4
	total, good, wrongNaive := 0, 0, 0
	for m := 1; m <= 4; m++ {
		for n := 1; n <= 4; n++ {
			cells := m * n
			for mask := 0; mask < 1<<cells; mask++ {
				mat := make(Mat, m)
				for i := 0; i < m; i++ {
					mat[i] = make([]int, n)
					for j := 0; j < n; j++ {
						mat[i][j] = (mask >> (i*n + j)) & 1
					}
				}
				total++
				ref := zeroesBrute(mat)
				flags := zeroesFlags(cloneMat(mat))
				opt := setZeroes(cloneMat(mat))
				if matEq(flags, ref) && matEq(opt, ref) {
					good++
				}
				naive := zeroesNaiveBug(cloneMat(mat))
				if !matEq(naive, ref) {
					wrongNaive++
				}
			}
		}
	}
	fmt.Printf("%d/%d ca đúng (đối chiếu vét cạn)\n", good, total)
	fmt.Printf("Quét một lượt, hoá 0 ngay khi gặp: sai %d/%d ca\n", wrongNaive, total)

	// Đo: m = n = 200 (biên trên của đề), rắc 0 theo công thức cố định
	M, N := 200, 200
	big := make(Mat, M)
	for i := 0; i < M; i++ {
		big[i] = make([]int, N)
		for j := 0; j < N; j++ {
			if (i*37+j*11)%23 == 0 {
				big[i][j] = 0
			} else {
				big[i][j] = i*N + j + 1
			}
		}
	}
	t0 := time.Now()
	rb := zeroesBrute(big)
	bruteMs := time.Since(t0).Seconds() * 1000
	t0 = time.Now()
	rf := zeroesFlags(cloneMat(big))
	flagsMs := time.Since(t0).Seconds() * 1000
	t0 = time.Now()
	ro := setZeroes(cloneMat(big))
	optMs := time.Since(t0).Seconds() * 1000
	match := "khớp"
	if !matEq(rb, rf) || !matEq(rf, ro) {
		match = "lệch"
	}
	fmt.Printf("m = n = %d, ba cách %s: vét cạn %.2f ms, cờ hàng/cột %.2f ms, marker %.2f ms\n", M, match, bruteMs, flagsMs, optMs)
}
