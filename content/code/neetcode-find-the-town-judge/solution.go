// LC 997 Find the Town Judge: ba cách, cùng chạy trên một bộ ca.
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: thử từng người làm thẩm phán, mỗi lần quét cả danh sách tin. O(n·T).
func findJudgeBrute(n int, trust [][]int) int {
	for p := 1; p <= n; p++ {
		trustsSomeone, trustedBy := false, 0
		for _, t := range trust {
			if t[0] == p {
				trustsSomeone = true
			}
			if t[1] == p {
				trustedBy++
			}
		}
		if !trustsSomeone && trustedBy == n-1 {
			return p
		}
	}
	return -1
}

// Cách 2: đếm bậc vào (được tin) và bậc ra (tin người khác). O(n + T).
func findJudgeDegrees(n int, trust [][]int) int {
	inDeg := make([]int, n+1)
	outDeg := make([]int, n+1)
	for _, t := range trust {
		outDeg[t[0]]++
		inDeg[t[1]]++
	}
	for p := 1; p <= n; p++ {
		if outDeg[p] == 0 && inDeg[p] == n-1 {
			return p
		}
	}
	return -1
}

// Cách 3: một mảng điểm = bậc vào − bậc ra. Chỉ thẩm phán đạt n − 1.
func findJudge(n int, trust [][]int) int {
	score := make([]int, n+1)
	for _, t := range trust {
		score[t[0]]--
		score[t[1]]++
	}
	for p := 1; p <= n; p++ {
		if score[p] == n-1 {
			return p
		}
	}
	return -1
}

// END SOLUTION

var seed int64 = 20261205

func rand(n int) int {
	seed = seed * 48271 % 2147483647
	return int(seed % int64(n))
}

// Thị trấn n người: thẩm phán 777, mọi người khác tin 777, thêm cạnh ngẫu nhiên tới đủ 10⁴ cạnh.
func bigTown(n, judge, edges int) [][]int {
	seen := map[[2]int]bool{}
	trust := [][]int{}
	add := func(a, b int) {
		if a != b && !seen[[2]int{a, b}] {
			seen[[2]int{a, b}] = true
			trust = append(trust, []int{a, b})
		}
	}
	for p := 1; p <= n; p++ {
		add(p, judge)
	}
	for len(trust) < edges {
		a := 1 + rand(n)
		if a != judge {
			add(a, 1+rand(n))
		}
	}
	return trust
}

func main() {
	solvers := []func(int, [][]int) int{findJudgeBrute, findJudgeDegrees, findJudge}
	type tc struct {
		n        int
		trust    [][]int
		expected int
	}
	cases := []tc{
		{1, [][]int{}, 1},
		{2, [][]int{}, -1},
		{4, [][]int{{1, 3}, {2, 3}, {4, 3}}, 3},
		{4, [][]int{{1, 3}, {2, 3}, {4, 3}, {3, 2}}, -1},
		{4, [][]int{{1, 3}, {2, 3}}, -1},
		{3, [][]int{{1, 2}, {2, 1}, {3, 1}, {3, 2}}, -1},
		{5, [][]int{{1, 5}, {2, 5}, {3, 5}, {4, 5}, {5, 1}}, -1},
		{1000, bigTown(1000, 777, 10000), 777},
	}
	ok := 0
	for _, c := range cases {
		good := true
		for _, solve := range solvers {
			if solve(c.n, c.trust) != c.expected {
				good = false
			}
		}
		if good {
			ok++
		}
	}

	// Ca 9: 300 thị trấn ngẫu nhiên (nửa số có cài sẵn thẩm phán), ba cách phải ra cùng đáp án.
	randomOk := true
	for t := 0; t < 300; t++ {
		n := 1 + rand(8)
		trust := [][]int{}
		for a := 1; a <= n; a++ {
			for b := 1; b <= n; b++ {
				if a != b && rand(3) == 0 {
					trust = append(trust, []int{a, b})
				}
			}
		}
		if t%2 == 0 {
			judge := 1 + rand(n)
			kept := [][]int{}
			has := map[int]bool{}
			for _, e := range trust {
				if e[0] != judge {
					kept = append(kept, e)
					if e[1] == judge {
						has[e[0]] = true
					}
				}
			}
			for p := 1; p <= n; p++ {
				if p != judge && !has[p] {
					kept = append(kept, []int{p, judge})
				}
			}
			trust = kept
			if findJudge(n, trust) != judge {
				randomOk = false
			}
		}
		first := solvers[0](n, trust)
		for _, solve := range solvers[1:] {
			if solve(n, trust) != first {
				randomOk = false
			}
		}
	}
	if randomOk {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
