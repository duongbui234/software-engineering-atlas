// Ga MISC-09: Quay lui chia nhóm.
// 698. Partition to K Equal Sum Subsets (bài neo) và 473. Matchsticks to Square (k = 4).
// Chạy: go run station.go
package main

import (
	"fmt"
	"slices"
	"sort"
)

// BEGIN SOLUTION
// 698. Partition to K Equal Sum Subsets: đổ từng vật vào một trong k giỏ.
func canPartitionKSubsets(nums []int, k int) bool {
	total := 0
	for _, x := range nums {
		total += x
	}
	if total%k != 0 {
		return false // tổng không chia hết cho k: loại ngay
	}
	target := total / k
	items := slices.Clone(nums)
	sort.Sort(sort.Reverse(sort.IntSlice(items))) // xếp vật lớn trước
	if items[0] > target {
		return false // một vật đã lớn hơn mục tiêu mỗi giỏ
	}

	loads := make([]int, k)
	var place func(i int) bool
	place = func(i int) bool {
		// Đặt hết vật mà không giỏ nào vượt target, tổng lại bằng k * target: mọi giỏ đều đầy.
		if i == len(items) {
			return true
		}
		x := items[i]
		for b := 0; b < k; b++ {
			if loads[b]+x > target {
				continue // giỏ này sẽ tràn
			}
			if slices.Index(loads, loads[b]) < b {
				continue // một giỏ trước có cùng tải: nhánh này đã thử rồi
			}
			loads[b] += x
			if place(i + 1) {
				return true
			}
			loads[b] -= x
			if loads[b] == 0 {
				break // giỏ rỗng đầu tiên thất bại thì mọi giỏ rỗng khác cũng vậy
			}
		}
		return false
	}
	return place(0)
}

// 473. Matchsticks to Square: bốn cạnh bằng nhau là bốn giỏ, mục tiêu = chu vi / 4.
func makesquare(matchsticks []int) bool {
	return canPartitionKSubsets(matchsticks, 4)
}

// END SOLUTION

type opts struct{ sort, empty, same bool }

// Cùng phép tìm, bật tắt từng cách cắt nhánh để đếm số nút (số lần gọi place).
func countNodes(nums []int, k int, o opts) (bool, int) {
	total := 0
	for _, x := range nums {
		total += x
	}
	target := total / k
	items := slices.Clone(nums)
	if o.sort {
		sort.Sort(sort.Reverse(sort.IntSlice(items)))
	}
	loads := make([]int, k)
	nodes := 0
	var place func(i int) bool
	place = func(i int) bool {
		nodes++
		if i == len(items) {
			return true
		}
		for b := 0; b < k; b++ {
			if loads[b]+items[i] > target {
				continue
			}
			if o.same && slices.Index(loads, loads[b]) < b {
				continue
			}
			loads[b] += items[i]
			if place(i + 1) {
				return true
			}
			loads[b] -= items[i]
			if o.empty && loads[b] == 0 {
				break
			}
		}
		return false
	}
	return place(0), nodes
}

func withRejects(nums []int, k int, o opts) bool {
	total := 0
	for _, x := range nums {
		total += x
	}
	if total%k != 0 || slices.Max(nums) > total/k {
		return false
	}
	r, _ := countNodes(nums, k, o)
	return r
}

// DP trên tập con: dp[mask] = tải của giỏ đang đổ dở sau khi đã dùng các vật trong mask, -1 nếu không tới được.
func bitmaskDP(nums []int, k int) bool {
	total := 0
	for _, x := range nums {
		total += x
	}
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
			if mask&(1<<i) != 0 || dp[mask]+nums[i] > target {
				continue
			}
			dp[mask|1<<i] = (dp[mask] + nums[i]) % target
		}
	}
	return dp[1<<n-1] == 0
}

// Đáp án mẫu: thử mọi cách gán mỗi vật vào một trong k giỏ (k^n cách), chỉ dùng cho n nhỏ.
func brute(nums []int, k int) bool {
	loads := make([]int, k)
	var gofn func(i int) bool
	gofn = func(i int) bool {
		if i == len(nums) {
			for _, x := range loads {
				if x != loads[0] {
					return false
				}
			}
			return true
		}
		for b := 0; b < k; b++ {
			loads[b] += nums[i]
			if gofn(i + 1) {
				return true
			}
			loads[b] -= nums[i]
		}
		return false
	}
	return gofn(0)
}

var variants = []opts{{false, false, false}, {true, false, false}, {true, true, false}, {true, true, true}}

func allAgree(nums []int, k int, want bool) bool {
	if canPartitionKSubsets(nums, k) != want || bitmaskDP(nums, k) != want {
		return false
	}
	for _, o := range variants {
		if withRejects(nums, k, o) != want {
			return false
		}
	}
	return true
}

func repeat(v, n int) []int {
	s := make([]int, n)
	for i := range s {
		s[i] = v
	}
	return s
}

func main() {
	ok, total := 0, 0
	check := func(cond bool) {
		total++
		if cond {
			ok++
		}
	}

	type case698 struct {
		nums []int
		k    int
		want bool
	}
	hand698 := []case698{
		{[]int{6, 1, 5, 2, 4, 3}, 3, true},
		{[]int{5, 2, 5, 2, 5, 2, 5, 2}, 4, true},
		{[]int{8, 1, 1, 1, 1}, 2, false},    // 8 lớn hơn mục tiêu 6
		{[]int{3, 3, 3, 4}, 2, false},       // tổng 13 lẻ
		{[]int{3, 3, 3, 3, 4, 4}, 4, false}, // mục tiêu 5, không vật nào ghép được với 3
		{[]int{7, 2, 9}, 1, true},
		{repeat(1, 16), 16, true},
		{[]int{9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9}, 4, false},
	}
	for _, c := range hand698 {
		check(allAgree(c.nums, c.k, c.want))
	}

	type case473 struct {
		sticks []int
		want   bool
	}
	hand473 := []case473{
		{[]int{1, 1, 2, 2, 2}, true},
		{[]int{3, 3, 3, 3, 4}, false},
		{repeat(100000000, 4), true},
		{[]int{5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3}, true},
		{repeat(1, 15), false}, // chu vi 15 không chia hết cho 4
	}
	for _, c := range hand473 {
		check(makesquare(c.sticks) == c.want && allAgree(c.sticks, 4, c.want))
	}

	// Ngẫu nhiên: minstd (seed * 48271 mod 2^31 - 1), giống nhau ở cả bảy ngôn ngữ.
	seed := 2026
	rnd := func(m int) int {
		seed = seed * 48271 % 2147483647
		return seed % m
	}
	for round := 0; round < 12; round++ {
		good := true
		for t := 0; t < 200; t++ {
			n := 1 + rnd(7)
			k := 1 + rnd(min(4, n))
			nums := make([]int, n)
			for i := range nums {
				nums[i] = 1 + rnd(6)
			}
			if !allAgree(nums, k, brute(nums, k)) {
				good = false
			}
		}
		check(good)
	}

	fixed := []int{9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9}
	counts := make([]int, len(variants))
	for i, o := range variants {
		_, counts[i] = countNodes(fixed, 4, o)
	}
	fmt.Println("nums cố định 12 số, k = 4, mục tiêu 13, không chia được:")
	fmt.Printf("không sắp xếp, không cắt nhánh: %d nút\n", counts[0])
	fmt.Printf("xếp vật lớn trước: %d nút\n", counts[1])
	fmt.Printf("+ cắt nhánh giỏ rỗng: %d nút\n", counts[2])
	fmt.Printf("+ bỏ giỏ cùng tải: %d nút\n", counts[3])
	check(slices.Equal(counts, []int{447777, 18713, 782, 295}))

	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
