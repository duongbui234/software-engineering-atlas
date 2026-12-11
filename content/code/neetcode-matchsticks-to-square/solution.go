// LeetCode 473: Matchsticks to Square. Chạy: go run solution.go
package main

import (
	"fmt"
	"math/rand"
	"slices"
)

// BEGIN SOLUTION
// Ba phép loại sớm chung: ít hơn 4 que, chu vi không chia hết cho 4, có que dài hơn một cạnh.
func sideLength(sticks []int) int {
	if len(sticks) < 4 {
		return -1
	}
	perimeter := 0
	for _, x := range sticks {
		perimeter += x
	}
	if perimeter%4 != 0 || slices.Max(sticks) > perimeter/4 {
		return -1
	}
	return perimeter / 4
}

// Cách 1, đổ que vào 4 cạnh, ngây thơ: mỗi que thử cả 4 cạnh còn chỗ. Tệ nhất 4^n nhánh.
func naive(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	var length [4]int
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(sticks) {
			return true // chu vi = 4·side và không cạnh nào vượt: cả 4 cạnh đều đủ
		}
		for s := 0; s < 4; s++ {
			if length[s]+sticks[i] > side {
				continue
			}
			length[s] += sticks[i]
			if place(i + 1) {
				return true
			}
			length[s] -= sticks[i] // gỡ lựa chọn
		}
		return false
	}
	return place(0)
}

// Cách 2, có cắt nhánh: que dài trước, bỏ cạnh trùng độ dài với cạnh trước, chỉ thử một cạnh rỗng.
func pruned(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	xs := slices.Clone(sticks) // sắp trên bản sao: slice chung mảng nền với người gọi
	slices.SortFunc(xs, func(a, b int) int { return b - a })
	var length [4]int
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(xs) {
			return true
		}
		for s := 0; s < 4; s++ {
			if length[s]+xs[i] > side {
				continue
			}
			if s > 0 && length[s] == length[s-1] {
				continue // cùng độ dài với cạnh trước: nhánh y hệt
			}
			length[s] += xs[i]
			if place(i + 1) {
				return true
			}
			length[s] -= xs[i]
			if length[s] == 0 {
				break // một cạnh rỗng hỏng thì mọi cạnh rỗng khác cũng hỏng
			}
		}
		return false
	}
	return place(0)
}

// Cách 3, ghép xong từng cạnh một trên mặt nạ "que nào đã dùng", nhớ các mặt nạ bế tắc.
func byMask(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	n := len(sticks)
	dead := make([]bool, 1<<n)
	// cur luôn bằng tổng(mask) % side nên mask đủ làm khóa nhớ.
	var fill func(mask, cur int) bool
	fill = func(mask, cur int) bool {
		if mask == 1<<n-1 {
			return true
		}
		if dead[mask] {
			return false
		}
		for i := 0; i < n; i++ {
			if mask&(1<<i) != 0 || cur+sticks[i] > side {
				continue
			}
			next := cur + sticks[i]
			if next == side {
				next = 0 // đủ cạnh thì sang cạnh mới
			}
			if fill(mask|1<<i, next) {
				return true
			}
		}
		dead[mask] = true
		return false
	}
	return fill(0, 0)
}

// Cách 4, DP trên tập con: dp[mask] = độ dài cạnh đang ghép dở, -1 nếu không ghép được.
func subsetDp(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	n := len(sticks)
	dp := make([]int, 1<<n)
	for i := range dp {
		dp[i] = -1
	}
	dp[0] = 0
	for mask := 0; mask < 1<<n; mask++ {
		if dp[mask] < 0 {
			continue
		}
		for i := 0; i < n; i++ {
			if mask&(1<<i) != 0 {
				continue
			}
			if s := dp[mask] + sticks[i]; s <= side {
				dp[mask|1<<i] = s % side
			}
		}
	}
	return dp[1<<n-1] == 0
}

// END SOLUTION

// Đáp án mẫu: thử mọi cách gán mỗi que vào một trong 4 cạnh, chỉ dùng cho n nhỏ.
func reference(sticks []int) bool {
	perimeter := 0
	for _, x := range sticks {
		perimeter += x
	}
	if len(sticks) < 4 || perimeter%4 != 0 {
		return false
	}
	ways := 1 << (2 * len(sticks))
	for code := 0; code < ways; code++ {
		var length [4]int
		c := code
		for _, x := range sticks {
			length[c%4] += x
			c /= 4
		}
		if length[0] == perimeter/4 && length[1] == perimeter/4 && length[2] == perimeter/4 {
			return true // cạnh thứ tư tự đủ vì tổng là chu vi
		}
	}
	return false
}

// Cắt một cạnh dài total thành parts que, mỗi que dài ít nhất 1.
func cut(total, parts int) []int {
	var pieces []int
	left := total
	for p := 1; p < parts; p++ {
		x := 1 + rand.Intn(left-(parts-p))
		pieces = append(pieces, x)
		left -= x
	}
	return append(pieces, left)
}

func main() {
	methods := []func([]int) bool{naive, pruned, byMask, subsetDp}
	ok, total := 0, 0
	hand := []struct {
		sticks []int
		want   bool
	}{
		{[]int{3, 3, 2, 2, 2, 2, 1, 1}, true},
		{[]int{4, 4, 4}, false},
		{[]int{5, 5, 5, 5, 1}, false},
		{[]int{8, 1, 1, 1, 1, 4, 4}, false},
		{[]int{2, 2, 2, 2, 2, 2}, false},
		{[]int{100000000, 100000000, 100000000, 100000000}, true},
	}
	for _, h := range hand {
		total++
		good := reference(h.sticks) == h.want
		for _, f := range methods {
			if f(h.sticks) != h.want {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Println("sai:", h.sticks)
		}
	}
	for round := 0; round < 10; round++ { // 10 lượt x 300 bộ nhỏ, so với đáp án mẫu
		total++
		good := true
		for t := 0; t < 300 && good; t++ {
			sticks := make([]int, 1+rand.Intn(8))
			for i := range sticks {
				sticks[i] = 1 + rand.Intn(6)
			}
			want := reference(sticks)
			for _, f := range methods {
				if f(sticks) != want {
					good = false
					fmt.Println("sai:", sticks)
					break
				}
			}
		}
		if good {
			ok++
		}
	}
	for round := 0; round < 2; round++ { // 2 lượt bộ lớn n = 15: ba cách nhanh phải khớp nhau
		total++
		good := true
		for t := 0; t < 20 && good; t++ {
			built := t%2 == 0
			var sticks []int
			if built {
				for _, parts := range []int{4, 4, 4, 3} {
					sticks = append(sticks, cut(60, parts)...)
				}
				rand.Shuffle(len(sticks), func(i, j int) { sticks[i], sticks[j] = sticks[j], sticks[i] })
			} else {
				for len(sticks) < 15 {
					sticks = append(sticks, 1+rand.Intn(100))
				}
			}
			a, b, c := pruned(sticks), byMask(sticks), subsetDp(sticks)
			if a != b || b != c || (built && !a) {
				good = false
				fmt.Println("sai:", sticks)
			}
		}
		if good {
			ok++
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
