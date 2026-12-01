package main

import "fmt"

func singleByScan(nums []int) int {
	for i, value := range nums {
		paired := false
		for j, other := range nums {
			if i != j && value == other {
				paired = true
				break
			}
		}
		if !paired {
			return value
		}
	}
	panic("Expected one unpaired value")
}

func singleBySet(nums []int) int {
	unpaired := make(map[int]struct{})
	for _, value := range nums {
		if _, ok := unpaired[value]; ok {
			delete(unpaired, value)
		} else {
			unpaired[value] = struct{}{}
		}
	}
	for value := range unpaired {
		return value
	}
	panic("Expected one unpaired value")
}

func singleNumber(nums []int) int {
	remaining := 0
	for _, value := range nums {
		remaining ^= value
	}
	return remaining
}

func main() {
	cases := []struct {
		nums     []int
		expected int
	}{
		{[]int{-7}, -7},
		{[]int{0, 6, 6}, 0},
		{[]int{11, -4, 11, 5, 5}, -4},
		{[]int{-2, -2, 9, 3, 3}, 9},
		{[]int{1, -30000, 1}, -30000},
		{[]int{-30000, 0, 30000, 0, -30000}, 30000},
	}
	for _, c := range cases {
		for _, solve := range []func([]int) int{singleByScan, singleBySet, singleNumber} {
			if solve(c.nums) != c.expected {
				panic(fmt.Sprintf("Case failed: %v", c.nums))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
