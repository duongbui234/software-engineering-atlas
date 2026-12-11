// LeetCode 877. Stone Game: ba cách tính hiệu điểm, cộng lập luận chẵn lẻ.
// Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1, minimax thuần: thử cả hai đầu ở mọi lượt, không nhớ gì. O(2^n).
// Hàm trả về hiệu điểm của người đang đi trên đoạn piles[l..r].
func diffNaive(piles []int, l, r int) int {
	if l > r {
		return 0
	}
	takeLeft := piles[l] - diffNaive(piles, l+1, r)
	takeRight := piles[r] - diffNaive(piles, l, r-1)
	return max(takeLeft, takeRight)
}

// Cách 2, DP khoảng: dp[l][r] là hiệu điểm của người đi trước trên đoạn [l, r].
// Đoạn ngắn tính trước, đoạn dài dùng lại. O(n²) thời gian, O(n²) bộ nhớ.
func diffTable(piles []int) int {
	n := len(piles)
	dp := make([][]int, n)
	for i := range dp {
		dp[i] = make([]int, n)
		dp[i][i] = piles[i]
	}
	for length := 2; length <= n; length++ {
		for l := 0; l+length-1 < n; l++ {
			r := l + length - 1
			dp[l][r] = max(piles[l]-dp[l+1][r], piles[r]-dp[l][r-1])
		}
	}
	return dp[0][n-1]
}

// Cách 3, cùng công thức nhưng một hàng: khi xét độ dài length,
// dp[l] đang giữ đáp án cho đoạn [l, l+length-2] và dp[l+1] cho [l+1, l+length-1].
// O(n²) thời gian, O(n) bộ nhớ.
func diffRow(piles []int) int {
	n := len(piles)
	dp := append([]int(nil), piles...)
	for length := 2; length <= n; length++ {
		for l := 0; l+length-1 < n; l++ {
			r := l + length - 1
			dp[l] = max(piles[l]-dp[l+1], piles[r]-dp[l])
		}
	}
	return dp[0]
}

// Cách 4, chẵn lẻ: số đống chẵn và tổng lẻ thì người đi trước luôn thắng. O(1).
func stoneGame(piles []int) bool {
	return true
}

// END SOLUTION

var ok, total int

func check(cond bool) {
	total++
	if cond {
		ok++
	}
}

var seed int64 = 877

func rand(k int) int {
	seed = seed * 48271 % 2147483647 // Park–Miller
	return int(seed % int64(k))
}

func randomPiles(n, maxV int) []int {
	p := make([]int, n)
	sum := 0
	for i := range p {
		p[i] = 1 + rand(maxV)
		sum += p[i]
	}
	if sum%2 == 0 {
		p[rand(n)]++ // ép tổng lẻ
	}
	return p
}

func main() {
	// Ca viết tay: hiệu điểm mong đợi tính bằng tay.
	hand := []struct {
		piles []int
		want  int
	}{
		{[]int{1, 2}, 1},
		{[]int{3, 7, 2, 4}, 6},
		{[]int{2, 9, 4, 3}, 6},
		{[]int{3, 3}, 0},     // tổng chẵn, ngoài đề: hai bên hòa, nên đề phải ép tổng lẻ
		{[]int{1, 5, 1}, -3}, // số đống lẻ, ngoài đề: người đi trước thua, lập luận chẵn lẻ không áp dụng
	}
	for _, c := range hand {
		check(diffNaive(c.piles, 0, len(c.piles)-1) == c.want && diffTable(c.piles) == c.want && diffRow(c.piles) == c.want)
	}
	// Ca ngẫu nhiên nhỏ: so ba cách với nhau, và kiểm hiệu điểm > 0 khi đúng điều kiện đề.
	for round := 0; round < 10; round++ {
		good := true
		for t := 0; t < 100; t++ {
			n := 2 * (1 + rand(7))
			p := randomPiles(n, 20)
			d := diffNaive(p, 0, n-1)
			if d != diffTable(p) || d != diffRow(p) || (d > 0) != stoneGame(p) {
				good = false
			}
		}
		check(good)
	}
	// Ca ngẫu nhiên lớn, tới 500 đống: chỉ so hai bản DP.
	for round := 0; round < 4; round++ {
		good := true
		for t := 0; t < 20; t++ {
			n := 2 * (1 + rand(250))
			p := randomPiles(n, 500)
			d := diffTable(p)
			if d != diffRow(p) || d <= 0 {
				good = false
			}
		}
		check(good)
	}
	// Ba ca cuối: minimax thuần với DP một hàng trên 10, 12, 14 đống.
	for _, n := range []int{10, 12, 14} {
		p := randomPiles(n, 500)
		check(diffNaive(p, 0, n-1) == diffRow(p))
	}
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
