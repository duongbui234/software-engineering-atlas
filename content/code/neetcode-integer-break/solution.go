// LeetCode 343: Integer Break. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
func bruteForce(n int) int {
	best := 0
	for j := 1; j < n; j++ {
		best = max(best, j*max(n-j, bruteForce(n-j)))
	}
	return best
}

// Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
// Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
func integerBreakDp(n int) int {
	dp := make([]int, n+1)
	for i := 2; i <= n; i++ {
		for j := 1; j < i; j++ {
			dp[i] = max(dp[i], j*max(i-j, dp[i-j]))
		}
	}
	return dp[n]
}

// Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
func integerBreak(n int) int {
	if n <= 3 {
		return n - 1 // bắt buộc cắt ít nhất một lần
	}
	q, r := n/3, n%3
	power := func(k int) int { // Go không có toán tử lũy thừa cho số nguyên
		p := 1
		for ; k > 0; k-- {
			p *= 3
		}
		return p
	}
	switch r {
	case 0:
		return power(q)
	case 1:
		return power(q-1) * 4 // đổi 3 + 1 thành 2 + 2
	default:
		return power(q) * 2
	}
}
// END SOLUTION

// ---- kiểm tra
func main() {
	cases := [][2]int{{2, 1}, {3, 2}, {4, 4}, {8, 18}, {10, 36}, {58, 1549681956}}
	ok := 0
	for _, cs := range cases {
		n, expected := cs[0], cs[1]
		good := integerBreakDp(n) == expected && integerBreak(n) == expected
		if n <= 20 && bruteForce(n) != expected {
			good = false
		}
		if good {
			ok++
		} else {
			fmt.Println("sai ở n =", n)
		}
	}
	// Ca 7: DP và công thức khớp nhau trên cả miền 2..58, vét cạn khớp tới 20.
	agree := true
	for n := 2; n <= 58; n++ {
		r := integerBreakDp(n)
		if integerBreak(n) != r || (n <= 20 && bruteForce(n) != r) {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
