package main

import "fmt"

func scan(nums []int, k int) int {
	count := 0
	for lo := range nums {
		sum := 0
		for hi := lo; hi < len(nums); hi++ {
			sum += nums[hi]
			if sum == k {
				count++
			}
		}
	}
	return count
}

func subarraySum(nums []int, k int) int {
	freq := map[int]int{0: 1}
	prefix, count := 0, 0
	for _, value := range nums {
		prefix += value
		count += freq[prefix-k]
		freq[prefix]++
	}
	return count
}

func main() {
	tests := []struct {
		nums        []int
		k, expected int
	}{
		{[]int{2, -2, 2}, 2, 3}, {[]int{0, 0, 0}, 0, 6}, {[]int{7}, 0, 0},
		{[]int{-2, 0, -2}, -2, 4}, {[]int{7}, 7, 1}, {[]int{0, 1, 0, 1}, 1, 6},
	}
	for _, t := range tests {
		if scan(t.nums, t.k) != t.expected || subarraySum(t.nums, t.k) != t.expected {
			panic(fmt.Sprintf("failed: %v", t))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(tests), len(tests))
}
