package main

import (
	"fmt"
	"slices"
)

func deduplicateByShift(nums []int) int {
	read, end := 1, len(nums)
	for read < end {
		if nums[read] != nums[read-1] {
			read++
			continue
		}
		for i := read + 1; i < end; i++ {
			nums[i-1] = nums[i]
		}
		end--
	}
	return end
}

func removeDuplicates(nums []int) int {
	write := 0
	for _, value := range nums {
		if write == 0 || value != nums[write-1] {
			nums[write] = value
			write++
		}
	}
	return write
}

func main() {
	cases := []struct{ input, want []int }{
		{[]int{7}, []int{7}},
		{[]int{-8, -8, -5, -5, 6}, []int{-8, -5, 6}},
		{[]int{7, 7, 7, 7}, []int{7}},
		{[]int{-2, -1, 0, 1}, []int{-2, -1, 0, 1}},
		{[]int{-100, -100, 0, 100, 100}, []int{-100, 0, 100}},
		{[]int{1, 1, 1, 2, 2, 3}, []int{1, 2, 3}},
	}
	for _, solve := range []func([]int) int{deduplicateByShift, removeDuplicates} {
		for i, tc := range cases {
			nums := slices.Clone(tc.input)
			k := solve(nums)
			if k != len(tc.want) || !slices.Equal(nums[:k], tc.want) {
				panic(fmt.Sprintf("case %d: %v", i, nums))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases)*2, len(cases)*2)
}
