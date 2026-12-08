// LeetCode 918: Maximum Sum Circular Subarray. Chạy: go run solution.go
package main

import (
	"fmt"
	"math"
)

// BEGIN SOLUTION
// Cách 1: vét cạn. Thử mọi điểm đầu, kéo dài tối đa n phần tử, đi vòng bằng % n.
func bruteForce(nums []int) int {
	n := len(nums)
	best := math.MinInt
	for start := 0; start < n; start++ {
		sum := 0
		for length := 1; length <= n; length++ {
			sum += nums[(start+length-1)%n]
			best = max(best, sum)
		}
	}
	return best
}

// Cách 2: tiền tố + hậu tố. Đoạn vòng = một hậu tố [j..n-1] nối với một tiền tố [0..i], i < j.
func prefixSuffix(nums []int) int {
	n := len(nums)
	run, best := nums[0], nums[0] // Kadane thường cho đoạn không vòng
	for _, x := range nums[1:] {
		if run < 0 {
			run = x
		} else {
			run += x
		}
		best = max(best, run)
	}
	leftMax := make([]int, n) // leftMax[i] = tổng tiền tố lớn nhất trong nums[0..i]
	prefix := nums[0]
	leftMax[0] = prefix
	for i := 1; i < n; i++ {
		prefix += nums[i]
		leftMax[i] = max(leftMax[i-1], prefix)
	}
	suffix := 0
	for j := n - 1; j >= 1; j-- {
		suffix += nums[j] // tổng nums[j..n-1]
		best = max(best, suffix+leftMax[j-1])
	}
	return best
}

// Cách 3: Kadane hai chiều. Đoạn vòng tốt nhất = tổng cả mảng trừ đoạn liền tệ nhất.
func maxSubarraySumCircular(nums []int) int {
	total := 0
	curMax, bestMax := 0, nums[0]
	curMin, bestMin := 0, nums[0]
	for _, x := range nums {
		curMax = max(curMax+x, x)
		bestMax = max(bestMax, curMax)
		curMin = min(curMin+x, x)
		bestMin = min(bestMin, curMin)
		total += x
	}
	// Toàn số âm: bestMin là cả mảng, total - bestMin = 0 ứng với đoạn rỗng, không hợp lệ.
	if bestMax < 0 {
		return bestMax
	}
	return max(bestMax, total-bestMin)
}

// END SOLUTION

// ---- kiểm tra
func main() {
	cases := []struct {
		nums     []int
		expected int
	}{
		{[]int{1, -2, 3, -2}, 3},
		{[]int{5, -3, 5}, 10},
		{[]int{-3, -2, -3}, -2},
		{[]int{3, -1, 2, -1}, 4},
		{[]int{3, -2, 2, -3}, 3},
		{[]int{-2}, -2},
		{[]int{8, -1, -9, 4, 5}, 17},
	}
	ok := 0
	for _, c := range cases {
		a, b, d := bruteForce(c.nums), prefixSuffix(c.nums), maxSubarraySumCircular(c.nums)
		if a == c.expected && b == c.expected && d == c.expected {
			ok++
		} else {
			fmt.Println("sai ở", c.nums, a, b, d)
		}
	}
	// Ca 8: ba cách khớp nhau trên 500 mảng ngẫu nhiên (sinh số giả ngẫu nhiên cố định).
	seed := 12345
	rand := func() int { seed = seed * 48271 % 2147483647; return seed } // Park-Miller
	agree := true
	for t := 0; t < 500; t++ {
		n := 1 + rand()%12
		nums := make([]int, n)
		for i := range nums {
			nums[i] = rand()%21 - 10
		}
		r := bruteForce(nums)
		if prefixSuffix(nums) != r || maxSubarraySumCircular(nums) != r {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
