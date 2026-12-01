package main

import (
	"fmt"
	"slices"
)

func removeByShift(nums []int, val int) int {
	read, end := 0, len(nums)
	for read < end {
		if nums[read] != val {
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

func removeElement(nums []int, val int) int {
	write := 0
	for _, value := range nums {
		if value != val {
			nums[write] = value
			write++
		}
	}
	return write
}

func removeByTail(nums []int, val int) int {
	read, end := 0, len(nums)
	for read < end {
		if nums[read] == val {
			end--
			nums[read] = nums[end]
		} else {
			read++
		}
	}
	return end
}

func main() {
	cases := []struct {
		input []int
		val   int
		want  []int
	}{
		{[]int{}, 3, []int{}},
		{[]int{4, 2, 4, 6, 4}, 4, []int{2, 6}},
		{[]int{5, 5, 5}, 5, []int{}},
		{[]int{3, 1, 3}, 100, []int{3, 1, 3}},
		{[]int{7, 4, 4}, 4, []int{7}},
		{[]int{4, 9, 9}, 4, []int{9, 9}},
		{[]int{2, 4, 4, 1}, 4, []int{2, 1}},
	}
	for method, solve := range []func([]int, int) int{removeByShift, removeElement, removeByTail} {
		for i, tc := range cases {
			nums := slices.Clone(tc.input)
			k := solve(nums, tc.val)
			want := slices.Clone(tc.want)
			if k != len(want) {
				panic(fmt.Sprintf("case %d: length %d", i, k))
			}
			if method == 2 {
				slices.Sort(nums[:k])
				slices.Sort(want)
			}
			if !slices.Equal(nums[:k], want) {
				panic(fmt.Sprintf("case %d: %v", i, nums[:k]))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases)*3, len(cases)*3)
}
