// Ga DP-08: DP trò chơi. Hai người chơi tối ưu, mình lưu HIỆU ĐIỂM (người đang đi trừ đối thủ)
// thay vì điểm của từng người, nên mỗi trạng thái chỉ cần một con số.
package main

import (
	"fmt"
	"math"
)

// 1406. Stone Game III (bài neo): mỗi lượt lấy 1, 2 hoặc 3 đống đầu dãy còn lại.
// diff[i] = hiệu điểm tốt nhất mà người đang đi đạt được trên phần dãy từ i tới hết.
func stoneGameIII(values []int) string {
	n := len(values)
	diff := make([]int, n+1) // diff[n] = 0: hết đá, hòa
	for i := n - 1; i >= 0; i-- {
		best := math.MinInt
		taken := 0
		for k := 1; k <= 3 && i+k <= n; k++ {
			taken += values[i+k-1]
			// mình lấy `taken`, rồi đổi vai: đối thủ đạt hiệu diff[i+k] trên phần còn lại
			best = max(best, taken-diff[i+k])
		}
		diff[i] = best
	}
	if diff[0] > 0 {
		return "Alice"
	}
	if diff[0] < 0 {
		return "Bob"
	}
	return "Tie"
}

// 877. Stone Game: lấy một đống ở đầu hoặc ở cuối. Số đống chẵn, tổng lẻ.
// Bảng khoảng: d[l][r] = hiệu điểm tốt nhất của người đang đi trên đoạn l..r.
func stoneGameDiff(piles []int) int {
	n := len(piles)
	d := make([][]int, n)
	for i := range d {
		d[i] = make([]int, n)
		d[i][i] = piles[i]
	}
	for length := 2; length <= n; length++ {
		for l := 0; l+length-1 < n; l++ {
			r := l + length - 1
			d[l][r] = max(piles[l]-d[l+1][r], piles[r]-d[l][r-1])
		}
	}
	return d[0][n-1]
}

// Chiến lược chẵn lẻ: người đi trước luôn lấy được mọi đống chỉ số chẵn, hoặc mọi đống chỉ số lẻ.
// Tổng lẻ nên hai nhóm không bằng nhau, người đi trước chọn nhóm lớn hơn và luôn thắng.
func stoneGame(piles []int) bool {
	return true
}

// 1140. Stone Game II: trạng thái (i, M), được lấy X đống đầu với 1 ≤ X ≤ 2M, rồi M = max(M, X).
// best(i, M) = số đá nhiều nhất người đang đi lấy được từ phần còn lại = suffix[i] − phần đối thủ lấy.
func stoneGameII(piles []int) int {
	n := len(piles)
	suffix := make([]int, n+1)
	for i := n - 1; i >= 0; i-- {
		suffix[i] = suffix[i+1] + piles[i]
	}
	memo := map[[2]int]int{}
	var best func(i, m int) int
	best = func(i, m int) int {
		if i+2*m >= n {
			return suffix[i] // lấy được hết phần còn lại
		}
		if v, ok := memo[[2]int{i, m}]; ok {
			return v
		}
		res := 0
		for x := 1; x <= 2*m; x++ {
			res = max(res, suffix[i]-best(i+x, max(m, x)))
		}
		memo[[2]int{i, m}] = res
		return res
	}
	return best(0, 1)
}

// ---------- Đáp án mẫu: minimax đầy đủ, không nhớ gì, tính điểm của từng người ----------

func bruteIII(values []int, i int) (int, int) {
	if i == len(values) {
		return 0, 0
	}
	found := false
	bestMe, bestOther := 0, 0
	taken := 0
	for k := 1; k <= 3 && i+k <= len(values); k++ {
		taken += values[i+k-1]
		oppMe, oppOther := bruteIII(values, i+k)
		me, other := taken+oppOther, oppMe
		if !found || me-other > bestMe-bestOther {
			found = true
			bestMe, bestOther = me, other
		}
	}
	return bestMe, bestOther
}

func bruteI(piles []int, l, r int) int {
	if l > r {
		return 0
	}
	return max(piles[l]-bruteI(piles, l+1, r), piles[r]-bruteI(piles, l, r-1))
}

func bruteII(piles []int, i, m int) (int, int) {
	if i == len(piles) {
		return 0, 0
	}
	bestMe, bestOther := -1, 0
	taken := 0
	for x := 1; x <= 2*m && i+x <= len(piles); x++ {
		taken += piles[i+x-1]
		oppMe, oppOther := bruteII(piles, i+x, max(m, x))
		if taken+oppOther > bestMe {
			bestMe, bestOther = taken+oppOther, oppMe
		}
	}
	return bestMe, bestOther
}

// ---------- Đếm số lời gọi: đệ quy trơn so với có nhớ ----------

var calls = 0

func plainIII(values []int, i int) int {
	calls++
	if i == len(values) {
		return 0
	}
	best := math.MinInt
	taken := 0
	for k := 1; k <= 3 && i+k <= len(values); k++ {
		taken += values[i+k-1]
		best = max(best, taken-plainIII(values, i+k))
	}
	return best
}

func memoIII(values []int, i int, memo map[int]int) int {
	calls++
	if i == len(values) {
		return 0
	}
	if v, ok := memo[i]; ok {
		return v
	}
	best := math.MinInt
	taken := 0
	for k := 1; k <= 3 && i+k <= len(values); k++ {
		taken += values[i+k-1]
		best = max(best, taken-memoIII(values, i+k, memo))
	}
	memo[i] = best
	return best
}

// ---------- Bộ sinh số giả ngẫu nhiên cố định (giống nhau ở mọi ngôn ngữ) ----------

var seed int64 = 12345

func rnd(mod int) int {
	seed = (seed * 48271) % 2147483647 // Park–Miller
	return int(seed % int64(mod))
}

var ok, total int

func check(cond bool, label string) {
	total++
	if cond {
		ok++
	} else {
		fmt.Println("SAI:", label)
	}
}

func main() {
	// Ca viết tay
	check(stoneGameIII([]int{4, -2, 7, 1}) == "Alice", "III [4,-2,7,1]")
	check(stoneGameIII([]int{1, 2, 3, 7}) == "Bob", "III [1,2,3,7]")
	check(stoneGameIII([]int{-1, -2, -3}) == "Tie", "III [-1,-2,-3]")
	check(stoneGameIII([]int{-3}) == "Bob", "III [-3]")
	check(stoneGameIII([]int{6, 1, 1, 1, -9, 8}) == "Alice", "III [6,1,1,1,-9,8]")
	check(stoneGame([]int{3, 9, 1, 2}) && stoneGameDiff([]int{3, 9, 1, 2}) > 0, "I [3,9,1,2]")
	check(stoneGameDiff([]int{8, 1, 1, 7}) == 1, "I diff [8,1,1,7]")
	check(stoneGameII([]int{5, 3, 4, 8, 2}) == 15, "II [5,3,4,8,2]")
	check(stoneGameII([]int{7}) == 7, "II [7]")
	check(stoneGameII([]int{1, 1, 100}) == 2, "II [1,1,100]")

	// Ca ngẫu nhiên: so với minimax đầy đủ
	for round := 0; round < 4; round++ {
		good := true
		for t := 0; t < 200; t++ {
			n := 1 + rnd(12)
			v := make([]int, n)
			for i := range v {
				v[i] = rnd(21) - 10
			}
			a, b := bruteIII(v, 0)
			want := "Tie"
			if a > b {
				want = "Alice"
			} else if a < b {
				want = "Bob"
			}
			if stoneGameIII(v) != want {
				good = false
			}
		}
		check(good, fmt.Sprint("III ngẫu nhiên lượt ", round))
	}
	for round := 0; round < 4; round++ {
		good := true
		for t := 0; t < 200; t++ {
			n := 2 * (1 + rnd(6))
			p := make([]int, n)
			sum := 0
			for i := range p {
				p[i] = 1 + rnd(20)
				sum += p[i]
			}
			if stoneGameDiff(p) != bruteI(p, 0, n-1) {
				good = false
			}
			if sum%2 == 1 && stoneGameDiff(p) <= 0 {
				good = false // tổng lẻ thì người đi trước thắng
			}
		}
		check(good, fmt.Sprint("I ngẫu nhiên lượt ", round))
	}
	for round := 0; round < 4; round++ {
		good := true
		for t := 0; t < 200; t++ {
			n := 1 + rnd(12)
			p := make([]int, n)
			for i := range p {
				p[i] = 1 + rnd(30)
			}
			if me, _ := bruteII(p, 0, 1); stoneGameII(p) != me {
				good = false
			}
		}
		check(good, fmt.Sprint("II ngẫu nhiên lượt ", round))
	}

	// Đếm lời gọi trên 24 đống
	big := make([]int, 24)
	for i := range big {
		big[i] = (i*7)%11 - 5
	}
	calls = 0
	plainAns := plainIII(big, 0)
	plainCalls := calls
	calls = 0
	memoAns := memoIII(big, 0, map[int]int{})
	memoCalls := calls
	check(plainAns == memoAns, "đệ quy trơn và có nhớ cùng kết quả")
	fmt.Printf("24 đống, Stone Game III: đệ quy trơn %d lời gọi, có nhớ %d lời gọi\n", plainCalls, memoCalls)

	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
