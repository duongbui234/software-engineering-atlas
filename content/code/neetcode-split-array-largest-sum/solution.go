package main

import (
	"fmt"
	"math"
)

func prefixSums(nums []int) []int {
	prefix := make([]int, len(nums)+1)
	for i, value := range nums {
		prefix[i+1] = prefix[i] + value
	}
	return prefix
}

func splitBrute(nums []int, k int) int {
	n := len(nums)
	prefix := prefixSums(nums)
	var solve func(start, groups int) int
	solve = func(start, groups int) int {
		if groups == 1 {
			return prefix[n] - prefix[start]
		}
		best := math.MaxInt
		for end := start + 1; end <= n-groups+1; end++ {
			head := prefix[end] - prefix[start]
			best = min(best, max(head, solve(end, groups-1)))
		}
		return best
	}
	return solve(0, k)
}

func splitDp(nums []int, k int) int {
	n := len(nums)
	prefix := prefixSums(nums)
	previous := prefix
	for groups := 2; groups <= k; groups++ {
		current := make([]int, n+1)
		for end := groups; end <= n; end++ {
			current[end] = math.MaxInt
			for cut := groups - 1; cut < end; cut++ {
				last := prefix[end] - prefix[cut]
				current[end] = min(current[end], max(previous[cut], last))
			}
		}
		previous = current
	}
	return previous[n]
}

func fits(nums []int, k, limit int) bool {
	groups, sum := 1, 0
	for _, value := range nums {
		if sum+value > limit {
			groups++
			if groups > k {
				return false
			}
			sum = 0
		}
		sum += value
	}
	return true
}

func splitArray(nums []int, k int) int {
	lo, hi := 0, 0
	for _, value := range nums {
		lo = max(lo, value)
		hi += value
	}
	for lo < hi {
		mid := lo + (hi-lo)/2
		if fits(nums, k, mid) {
			hi = mid
		} else {
			lo = mid + 1
		}
	}
	return lo
}

func main() {
	cases := []struct {
		nums     []int
		k        int
		expected int
	}{
		{[]int{7, 0, 4, 5, 2}, 4, 7}, {[]int{8, 2, 5, 3}, 2, 10}, {[]int{0, 0, 0}, 3, 0},
		{[]int{7}, 1, 7}, {[]int{1, 2, 6, 1}, 2, 7}, {[]int{5, 1, 0, 4, 2}, 1, 12},
		{[]int{5, 1, 0, 4, 2}, 5, 5}, {[]int{2, 2, 2, 2, 2}, 2, 6},
	}
	for _, test := range cases {
		if splitBrute(test.nums, test.k) != test.expected ||
			splitDp(test.nums, test.k) != test.expected ||
			splitArray(test.nums, test.k) != test.expected {
			panic(fmt.Sprintf("%+v", test))
		}
	}
	large := make([]int, 1000)
	for i := range large {
		large[i] = 1_000_000
	}
	if splitArray(large, 50) != 20_000_000 {
		panic("wrong maximum-length split")
	}
	count := len(cases) + 1
	fmt.Printf("%d/%d ca đúng\n", count, count)
}
