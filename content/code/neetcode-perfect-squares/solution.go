package main

import (
	"fmt"
	"math"
)

// Cách 1: ba lô không giới hạn, tìm số món ít nhất. best[i] = 1 + min(best[i - k²]).
func numSquaresDp(n int) int {
	best := make([]int, n+1)
	for i := 1; i <= n; i++ {
		best[i] = math.MaxInt
		for k := 1; k*k <= i; k++ {
			best[i] = min(best[i], best[i-k*k]+1)
		}
	}
	return best[n]
}

// Cách 2: BFS trên phần còn thiếu. Tầng thứ d là các số còn lại sau d số chính phương.
func numSquaresBfs(n int) int {
	seen := make([]bool, n+1)
	seen[n] = true
	level := []int{n}
	for depth := 1; ; depth++ {
		var next []int
		for _, rest := range level {
			for k := 1; k*k <= rest; k++ {
				left := rest - k*k
				if left == 0 {
					return depth
				}
				if !seen[left] {
					seen[left] = true
					next = append(next, left)
				}
			}
		}
		level = next
	}
}

// Cách 3: toán. Lagrange: mọi số là tổng tối đa 4 số chính phương.
// Legendre: cần đúng 4 khi và chỉ khi n = 4^a (8b + 7).
func isSquare(x int) bool {
	r := int(math.Sqrt(float64(x)))
	for r*r > x {
		r--
	}
	for (r+1)*(r+1) <= x {
		r++
	}
	return r*r == x
}

func numSquaresMath(n int) int {
	if isSquare(n) {
		return 1
	}
	m := n
	for m%4 == 0 {
		m /= 4
	}
	if m%8 == 7 {
		return 4
	}
	for k := 1; k*k <= n; k++ {
		if isSquare(n - k*k) {
			return 2
		}
	}
	return 3
}

func main() {
	cases := [][2]int{{1, 1}, {2, 2}, {3, 3}, {4, 1}, {7, 4}, {12, 3}, {13, 2},
		{43, 3}, {9999, 4}, {10000, 1}, {9975, 4}, {7168, 4}}
	ok := 0
	for _, c := range cases {
		if numSquaresDp(c[0]) == c[1] && numSquaresBfs(c[0]) == c[1] && numSquaresMath(c[0]) == c[1] {
			ok++
		} else {
			fmt.Println("sai:", c[0])
		}
	}
	// Ca cuối: cách toán khớp với một bảng DP dùng chung cho mọi n từ 1 đến 10 000.
	table := make([]int, 10001)
	for i := 1; i <= 10000; i++ {
		table[i] = math.MaxInt
		for k := 1; k*k <= i; k++ {
			table[i] = min(table[i], table[i-k*k]+1)
		}
	}
	all := true
	for n := 1; n <= 10000; n++ {
		if numSquaresMath(n) != table[n] {
			all = false
		}
	}
	if all {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
