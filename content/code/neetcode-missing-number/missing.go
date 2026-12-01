package main

import "fmt"

func missingByScan(nums []int) int {
	for candidate := 0; candidate <= len(nums); candidate++ {
		found := false
		for _, value := range nums {
			if candidate == value {
				found = true
				break
			}
		}
		if !found {
			return candidate
		}
	}
	panic("Expected one missing value")
}

func missingByMarker(nums []int) int {
	seen := make([]bool, len(nums)+1)
	for _, value := range nums {
		seen[value] = true
	}
	for candidate, found := range seen {
		if !found {
			return candidate
		}
	}
	panic("Expected one missing value")
}

func missingBySum(nums []int) int {
	n := len(nums)
	remaining := n * (n + 1) / 2
	for _, value := range nums {
		remaining -= value
	}
	return remaining
}

func missingNumber(nums []int) int {
	remaining := len(nums)
	for i, value := range nums {
		remaining ^= i ^ value
	}
	return remaining
}

func main() {
	cases := []struct {
		nums     []int
		expected int
	}{
		{[]int{0}, 1},
		{[]int{1}, 0},
		{[]int{4, 2, 1, 0}, 3},
		{[]int{3, 2, 1}, 0},
		{[]int{4, 2, 0, 1, 3}, 5},
		{[]int{5, 6, 0, 2, 1, 4}, 3},
		{[]int{2, 0}, 1},
	}
	for _, c := range cases {
		for _, solve := range []func([]int) int{missingByScan, missingByMarker, missingBySum, missingNumber} {
			if solve(c.nums) != c.expected {
				panic(fmt.Sprintf("Case failed: %v", c.nums))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
