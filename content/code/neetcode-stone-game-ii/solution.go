// LeetCode 1140. Stone Game II: đệ quy trên trạng thái (i, M), nhớ kết quả, và bảng tính từ cuối.
// Chạy: go run solution.go
package main

import (
	"fmt"
	"math"
)

// BEGIN SOLUTION
// suffix[i] = tổng số đá từ đống i tới hết. Người đang đi ở vị trí i, khi đối thủ
// chơi tối ưu, lấy được suffix[i] trừ đi phần tốt nhất mà đối thủ lấy từ chỗ còn lại.
func suffixSums(piles []int) []int {
	suffix := make([]int, len(piles)+1)
	for i := len(piles) - 1; i >= 0; i-- {
		suffix[i] = suffix[i+1] + piles[i]
	}
	return suffix
}

// Cách 1, đệ quy thuần: thử mọi X từ 1 tới 2M, không nhớ gì. Số lần gọi tăng theo hàm mũ.
func stonesNaive(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	var best func(i, m int) int
	best = func(i, m int) int {
		if i+2*m >= n { // lấy hết phần còn lại được thì lấy hết
			return suffix[i]
		}
		res := 0
		for x := 1; x <= 2*m; x++ {
			res = max(res, suffix[i]-best(i+x, max(m, x)))
		}
		return res
	}
	return best(0, 1)
}

// Cách 2, đệ quy có nhớ: trạng thái (i, M) chỉ có n · n giá trị vì i + 2M ≥ n thì lấy hết được.
// memo là slice hai chiều, 0 nghĩa là chưa tính (đáp án ở đây luôn ≥ 1).
// O(n²) trạng thái, mỗi trạng thái thử tới 2M lựa chọn: O(n³) thời gian, O(n²) bộ nhớ.
func stonesMemo(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	memo := make([][]int, n)
	for i := range memo {
		memo[i] = make([]int, n+1)
	}
	var best func(i, m int) int
	best = func(i, m int) int {
		if i+2*m >= n {
			return suffix[i]
		}
		if memo[i][m] != 0 {
			return memo[i][m]
		}
		res := 0
		for x := 1; x <= 2*m; x++ {
			res = max(res, suffix[i]-best(i+x, max(m, x)))
		}
		memo[i][m] = res
		return res
	}
	return best(0, 1)
}

// Cách 3, bảng tính từ cuối: dp[i][m] chỉ cần các dp[j][·] với j > i, nên đi i từ n - 1 về 0.
// Không đệ quy. O(n³) thời gian, O(n²) bộ nhớ.
func stonesTable(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	dp := make([][]int, n+1)
	for i := range dp {
		dp[i] = make([]int, n+1)
	}
	for i := n - 1; i >= 0; i-- {
		for m := 1; m <= n; m++ {
			if i+2*m >= n {
				dp[i][m] = suffix[i]
				continue
			}
			res := 0
			for x := 1; x <= 2*m; x++ {
				res = max(res, suffix[i]-dp[i+x][max(m, x)])
			}
			dp[i][m] = res
		}
	}
	return dp[0][1]
}

// Cách 4, viết theo hiệu điểm: diff(i, M) = lợi thế của người đang đi so với đối thủ.
// Alice lấy (tổng + hiệu) / 2. Hiệu có thể âm hoặc 0, nên đánh dấu "đã tính" bằng mảng bool riêng.
func stonesByDiff(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	memo := make([][]int, n)
	seen := make([][]bool, n)
	for i := range memo {
		memo[i] = make([]int, n+1)
		seen[i] = make([]bool, n+1)
	}
	var diff func(i, m int) int
	diff = func(i, m int) int {
		if i >= n {
			return 0
		}
		if seen[i][m] {
			return memo[i][m]
		}
		res := math.MinInt
		for x := 1; x <= 2*m && i+x <= n; x++ {
			res = max(res, suffix[i]-suffix[i+x]-diff(i+x, max(m, x)))
		}
		memo[i][m], seen[i][m] = res, true
		return res
	}
	return (suffix[0] + diff(0, 1)) / 2
}

// END SOLUTION

var ok, total int

func check(cond bool) {
	total++
	if cond {
		ok++
	}
}

var seed int64 = 1140

func rand(k int) int {
	seed = seed * 48271 % 2147483647 // Park–Miller
	return int(seed % int64(k))
}

func randomPiles(n, maxV int) []int {
	p := make([]int, n)
	for i := range p {
		p[i] = 1 + rand(maxV)
	}
	return p
}

func main() {
	// Ca viết tay: số đá Alice lấy được, tính bằng tay.
	hand := []struct {
		piles []int
		want  int
	}{
		{[]int{1}, 1},
		{[]int{3, 1}, 4}, // M = 1 cho phép lấy tới 2 đống: lấy hết
		{[]int{1, 2, 3}, 3},
		{[]int{10, 1, 1, 10}, 20},
		{[]int{4, 6, 2, 8, 5}, 14},
	}
	for _, c := range hand {
		p := c.piles
		check(stonesNaive(p) == c.want && stonesMemo(p) == c.want && stonesTable(p) == c.want && stonesByDiff(p) == c.want)
	}
	// Ca ngẫu nhiên nhỏ: bốn cách phải cùng kết quả.
	for round := 0; round < 10; round++ {
		good := true
		for t := 0; t < 100; t++ {
			p := randomPiles(1+rand(12), 50)
			a := stonesNaive(p)
			if a != stonesMemo(p) || a != stonesTable(p) || a != stonesByDiff(p) {
				good = false
			}
		}
		check(good)
	}
	// Ca ngẫu nhiên lớn, tới 100 đống và 10^4 đá mỗi đống: ba cách có nhớ.
	for round := 0; round < 4; round++ {
		good := true
		for t := 0; t < 10; t++ {
			p := randomPiles(1+rand(100), 10000)
			a := stonesMemo(p)
			if a != stonesTable(p) || a != stonesByDiff(p) {
				good = false
			}
		}
		check(good)
	}
	// Ba ca cuối: đệ quy thuần với đệ quy có nhớ trên 14, 16, 18 đống.
	for _, n := range []int{14, 16, 18} {
		p := randomPiles(n, 10000)
		check(stonesNaive(p) == stonesMemo(p))
	}
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
