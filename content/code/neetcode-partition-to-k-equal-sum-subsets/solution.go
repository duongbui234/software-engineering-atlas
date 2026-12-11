// LeetCode 698: Partition to K Equal Sum Subsets. Chạy: go run solution.go
package main

import (
	"fmt"
	"math/rand"
	"slices"
)

// BEGIN SOLUTION
func sum(nums []int) int {
	s := 0
	for _, x := range nums {
		s += x
	}
	return s
}

// Cách 1, đổ vào giỏ ngây thơ: lần lượt từng số, thử bỏ vào mọi giỏ còn chỗ. Tệ nhất k^n nhánh.
func naive(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	load := make([]int, k)
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(nums) {
			return true // tổng là k·target và không giỏ nào vượt, nên mọi giỏ đều bằng target
		}
		for b := 0; b < k; b++ {
			if load[b]+nums[i] > target {
				continue
			}
			load[b] += nums[i]
			if place(i + 1) {
				return true
			}
			load[b] -= nums[i] // gỡ lựa chọn
		}
		return false
	}
	return place(0)
}

// Cách 2, đổ vào giỏ có cắt nhánh: số lớn trước, bỏ giỏ trùng tải, chỉ thử một giỏ rỗng.
func pruned(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	xs := slices.Clone(nums) // sắp trên bản sao, không đụng mảng của người gọi
	slices.SortFunc(xs, func(a, b int) int { return b - a })
	if xs[0] > target {
		return false
	}
	load := make([]int, k)
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(xs) {
			return true
		}
		x := xs[i]
		for b := 0; b < k; b++ {
			if load[b]+x > target {
				continue
			}
			if b > 0 && load[b] == load[b-1] {
				continue // cùng tải với giỏ trước: nhánh y hệt đã thử
			}
			load[b] += x
			if place(i + 1) {
				return true
			}
			load[b] -= x
			if load[b] == 0 {
				break // vừa thử một giỏ rỗng mà hỏng: mọi giỏ rỗng khác cũng hỏng
			}
		}
		return false
	}
	return place(0)
}

// Cách 3, lấp từng giỏ một trên mặt nạ "số nào đã dùng", nhớ các mặt nạ đã biết là bế tắc.
func byMask(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	if slices.Max(nums) > target {
		return false
	}
	n := len(nums)
	full := 1<<n - 1
	dead := make([]bool, 1<<n)
	// cur luôn bằng tổng(mask) % target nên mask đủ làm khóa nhớ.
	var fill func(mask, cur int) bool
	fill = func(mask, cur int) bool {
		if mask == full {
			return true
		}
		if dead[mask] {
			return false
		}
		for i := 0; i < n; i++ {
			if mask&(1<<i) != 0 || cur+nums[i] > target {
				continue
			}
			next := cur + nums[i]
			if next == target {
				next = 0 // giỏ đầy thì mở giỏ mới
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

// Cách 4, DP trên tập con: dp[mask] = tải giỏ đang mở, -1 nếu không xếp được.
func subsetDp(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	n := len(nums)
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
			if s := dp[mask] + nums[i]; s <= target {
				dp[mask|1<<i] = s % target
			}
		}
	}
	return dp[1<<n-1] == 0
}

// END SOLUTION

// Đáp án mẫu: thử mọi cách gán mỗi số vào một trong k giỏ, chỉ dùng cho n nhỏ.
func reference(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	ways := 1
	for range nums {
		ways *= k
	}
	for code := 0; code < ways; code++ {
		load := make([]int, k)
		c := code
		for _, x := range nums {
			load[c%k] += x
			c /= k
		}
		all := true
		for _, l := range load {
			if l != total/k {
				all = false
			}
		}
		if all {
			return true
		}
	}
	return false
}

func main() {
	methods := []func([]int, int) bool{naive, pruned, byMask, subsetDp}
	ok, total := 0, 0
	hand := []struct {
		nums []int
		k    int
		want bool
	}{
		{[]int{5, 3, 2, 4, 1, 5}, 4, true},
		{[]int{6, 6, 6, 2}, 2, false},
		{[]int{2, 2, 3}, 2, false},
		{[]int{10, 1, 1}, 2, false},
		{[]int{9}, 1, true},
		{[]int{1, 1, 1, 1}, 4, true},
	}
	for _, h := range hand {
		total++
		good := reference(h.nums, h.k) == h.want
		for _, f := range methods {
			if f(h.nums, h.k) != h.want {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Println("sai:", h.nums, h.k)
		}
	}
	for round := 0; round < 10; round++ { // 10 lượt x 300 bộ nhỏ, so với đáp án mẫu
		total++
		good := true
		for t := 0; t < 300 && good; t++ {
			n := 1 + rand.Intn(8)
			k := 1 + rand.Intn(min(n, 4))
			nums := make([]int, n)
			for i := range nums {
				nums[i] = 1 + rand.Intn(6)
			}
			want := reference(nums, k)
			for _, f := range methods {
				if f(nums, k) != want {
					good = false
					fmt.Println("sai:", nums, k)
					break
				}
			}
		}
		if good {
			ok++
		}
	}
	for round := 0; round < 2; round++ { // 2 lượt bộ lớn n = 16: ba cách nhanh phải khớp nhau
		total++
		good := true
		for t := 0; t < 20 && good; t++ {
			k := 2 + rand.Intn(4)
			var nums []int
			if t%2 == 0 { // dựng sẵn từ k giỏ tổng 40
				for b := 0; b < k; b++ {
					left := 40
					for left > 0 && len(nums) < 16 {
						x := min(left, 1+rand.Intn(15))
						nums = append(nums, x)
						left -= x
					}
					if left > 0 {
						nums = nil
						break
					}
				}
			}
			built := len(nums) > 0
			if !built {
				for len(nums) < 16 {
					nums = append(nums, 1+rand.Intn(30))
				}
			}
			a, b, c := pruned(nums, k), byMask(nums, k), subsetDp(nums, k)
			if a != b || b != c || (built && !a) {
				good = false
				fmt.Println("sai:", nums, k)
			}
		}
		if good {
			ok++
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
