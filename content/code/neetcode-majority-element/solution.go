package main

import "fmt"

func brute(nums []int) int {
	for _, candidate := range nums {
		count := 0
		for _, value := range nums {
			if value == candidate {
				count++
			}
		}
		if count*2 > len(nums) {
			return candidate
		}
	}
	panic("missing majority")
}

func frequency(nums []int) int {
	counts := make(map[int]int)
	for _, value := range nums {
		counts[value]++
	}
	for value, count := range counts {
		if count*2 > len(nums) {
			return value
		}
	}
	panic("missing majority")
}

func vote(nums []int) int {
	candidate, balance := 0, 0
	for _, value := range nums {
		if balance == 0 {
			candidate = value
		}
		if value == candidate {
			balance++
		} else {
			balance--
		}
	}
	return candidate
}

func main() {
	cases := []struct {
		value    []int
		expected int
	}{
		{[]int{7}, 7},
		{[]int{0, -1, 0, -1, -1}, -1},
		{[]int{9, 8, 7, 9, 9}, 9},
		{[]int{2, 1, 1, 2, 2, 2}, 2},
		{[]int{1000000000, -1000000000, 1000000000}, 1000000000},
	}
	for _, solve := range []func([]int) int{brute, frequency, vote} {
		for _, c := range cases {
			got := solve(c.value)
			if got != c.expected {
				panic(fmt.Sprint(c.value, got))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
