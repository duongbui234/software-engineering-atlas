// LeetCode 1406: Stone Game III. Chạy: go run solution.go
package main

import (
	"fmt"
	"math"
)

// BEGIN SOLUTION
// Hiệu điểm khi còn các viên từ i trở đi: điểm người sắp đi trừ điểm đối thủ, cả hai chơi tối ưu.
// Tổng tuyệt đối tối đa 5·10⁴ · 1000 = 5·10⁷, vừa trong int.

// Cách 1, minimax đầy đủ, không nhớ gì: thử lấy 1, 2 hoặc 3 viên rồi đổi vai. O(3^n).
func diffBrute(v []int, i int) int {
	if i >= len(v) {
		return 0
	}
	best := math.MinInt // phải là âm vô cùng: có thể mọi lựa chọn đều âm
	taken := 0
	for k := 0; k < 3 && i+k < len(v); k++ {
		taken += v[i+k]
		best = max(best, taken-diffBrute(v, i+k+1))
	}
	return best
}

// Cách 2, đệ quy có nhớ: mỗi i chỉ tính một lần. O(n) thời gian, O(n) bộ nhớ và độ sâu đệ quy n.
func diffMemo(v []int) int {
	memo := make([]int, len(v))
	seen := make([]bool, len(v))
	var goFrom func(i int) int
	goFrom = func(i int) int {
		if i >= len(v) {
			return 0
		}
		if seen[i] {
			return memo[i]
		}
		best := math.MinInt
		taken := 0
		for k := 0; k < 3 && i+k < len(v); k++ {
			taken += v[i+k]
			best = max(best, taken-goFrom(i+k+1))
		}
		memo[i], seen[i] = best, true
		return best
	}
	return goFrom(0)
}

// Cách 3, lập bảng từ cuối lên: dp[i] chỉ cần dp[i + 1..i + 3]. O(n) thời gian, O(n) bộ nhớ.
func diffTable(v []int) int {
	n := len(v)
	dp := make([]int, n+1) // dp[n] = 0: hết đá, hiệu điểm 0
	for i := n - 1; i >= 0; i-- {
		best := math.MinInt
		taken := 0
		for k := 0; k < 3 && i+k < n; k++ {
			taken += v[i+k]
			best = max(best, taken-dp[i+k+1])
		}
		dp[i] = best
	}
	return dp[0]
}

// Cách 4, chỉ giữ 4 ô: dp[i] nằm ở ô i % 4. O(n) thời gian, O(1) bộ nhớ.
func diffRolling(v []int) int {
	n := len(v)
	var dp [4]int
	for i := n - 1; i >= 0; i-- {
		best := math.MinInt
		taken := 0
		for k := 0; k < 3 && i+k < n; k++ {
			taken += v[i+k]
			best = max(best, taken-dp[(i+k+1)%4])
		}
		dp[i%4] = best
	}
	return dp[0]
}

func stoneGameIII(stoneValue []int) string {
	d := diffRolling(stoneValue)
	if d > 0 {
		return "Alice"
	} else if d < 0 {
		return "Bob"
	}
	return "Tie"
}

// END SOLUTION

// Đáp án mẫu viết theo kiểu khác hẳn: theo dõi điểm thật của Alice.
// Alice chọn để điểm mình lớn nhất, Bob chọn để điểm Alice nhỏ nhất (tổng điểm cố định).
func aliceScore(v []int, i int, aliceTurn bool) int {
	if i >= len(v) {
		return 0
	}
	best := math.MaxInt
	if aliceTurn {
		best = math.MinInt
	}
	taken := 0
	for k := 0; k < 3 && i+k < len(v); k++ {
		taken += v[i+k]
		rest := aliceScore(v, i+k+1, !aliceTurn)
		if aliceTurn {
			best = max(best, taken+rest)
		} else {
			best = min(best, rest)
		}
	}
	return best
}

func referenceDiff(v []int) int {
	total := 0
	for _, x := range v {
		total += x
	}
	a := aliceScore(v, 0, true)
	return a - (total - a)
}

// Hai bản sai để thấy bẫy.
func diffZeroInit(v []int) int {
	n := len(v)
	dp := make([]int, n+1)
	for i := n - 1; i >= 0; i-- {
		best := 0 // SAI: bỏ qua trường hợp mọi lựa chọn đều âm
		taken := 0
		for k := 0; k < 3 && i+k < n; k++ {
			taken += v[i+k]
			best = max(best, taken-dp[i+k+1])
		}
		dp[i] = best
	}
	return dp[0]
}

func diffGreedy(v []int) int {
	// SAI: mỗi lượt lấy phần đầu (1 tới 3 viên) có tổng lớn nhất, không nhìn trước.
	i, turn, diff := 0, 1, 0
	for i < len(v) {
		bestK, bestSum, s := 0, math.MinInt, 0
		for k := 0; k < 3 && i+k < len(v); k++ {
			s += v[i+k]
			if s > bestSum {
				bestSum, bestK = s, k+1
			}
		}
		diff += turn * bestSum
		turn = -turn
		i += bestK
	}
	return diff
}

func label(d int) string {
	if d > 0 {
		return "Alice"
	} else if d < 0 {
		return "Bob"
	}
	return "Tie"
}

var seed int64 = 1406

func rand01() float64 {
	seed = (seed*1103515245 + 12345) % 2147483648
	return float64(seed) / 2147483648
}

func randomStones(n, lo, hi int) []int {
	v := make([]int, n)
	for i := range v {
		v[i] = lo + int(rand01()*float64(hi-lo+1))
	}
	return v
}

func main() {
	type tc struct {
		name string
		run  func() bool
	}
	var cases []tc
	hand := []struct {
		v    []int
		want string
	}{
		{[]int{5}, "Alice"},
		{[]int{-2}, "Bob"},
		{[]int{0}, "Tie"},
		{[]int{1, 1, 1, 9}, "Bob"},
		{[]int{2, -10, 5}, "Alice"},
		{[]int{-1, -2, -3}, "Tie"},
	}
	for _, h := range hand {
		h := h
		cases = append(cases, tc{fmt.Sprint(h.v), func() bool {
			ds := []int{diffBrute(h.v, 0), diffMemo(h.v), diffTable(h.v), diffRolling(h.v), referenceDiff(h.v)}
			for _, d := range ds {
				if d != ds[0] {
					return false
				}
			}
			return stoneGameIII(h.v) == h.want
		}})
	}
	for r := 0; r < 12; r++ {
		cases = append(cases, tc{fmt.Sprintf("ngẫu nhiên %d", r), func() bool {
			for t := 0; t < 300; t++ {
				v := randomStones(1+int(rand01()*12), -5, 5)
				want := referenceDiff(v)
				if diffBrute(v, 0) != want || diffMemo(v) != want || diffTable(v) != want || diffRolling(v) != want {
					return false
				}
				if stoneGameIII(v) != label(want) {
					return false
				}
			}
			return true
		}})
	}
	cases = append(cases, tc{"n = 50000", func() bool {
		v := randomStones(50000, -1000, 1000)
		return diffTable(v) == diffRolling(v)
	}})

	fmt.Printf("khởi tạo best = 0 với [-2]: %s (đúng là %s)\n", label(diffZeroInit([]int{-2})), label(diffTable([]int{-2})))
	greedyCase := []int{-3, 4, -2, -3}
	fmt.Printf("tham lam với %v: %s (đúng là %s)\n", greedyCase, label(diffGreedy(greedyCase)), label(diffTable(greedyCase)))
	big := randomStones(50000, -1000, 1000)
	if diffMemo(big) == diffTable(big) {
		fmt.Println("n=50000: đệ quy có nhớ chạy xong")
	}

	ok := 0
	for _, c := range cases {
		if c.run() {
			ok++
		} else {
			fmt.Println("SAI:", c.name)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
