package main

import (
	"fmt"
	"slices"
)

func brute(nums []int) []int {
	result := []int{}
	for _, candidate := range nums {
		if slices.Contains(result, candidate) {
			continue
		}
		count := 0
		for _, value := range nums {
			if value == candidate {
				count++
			}
		}
		if count*3 > len(nums) {
			result = append(result, candidate)
		}
	}
	return result
}

func frequency(nums []int) []int {
	counts := make(map[int]int)
	for _, value := range nums {
		counts[value]++
	}
	result := []int{}
	for value, count := range counts {
		if count*3 > len(nums) {
			result = append(result, value)
		}
	}
	return result
}

func vote(nums []int) []int {
	first, second, a, b := 0, 0, 0, 0
	for _, value := range nums {
		switch {
		case a > 0 && value == first:
			a++
		case b > 0 && value == second:
			b++
		case a == 0:
			first, a = value, 1
		case b == 0:
			second, b = value, 1
		default:
			a--
			b--
		}
	}
	firstCount, secondCount := 0, 0
	for _, value := range nums {
		if a > 0 && value == first {
			firstCount++
		} else if b > 0 && value == second {
			secondCount++
		}
	}
	result := []int{}
	if firstCount*3 > len(nums) {
		result = append(result, first)
	}
	if secondCount*3 > len(nums) {
		result = append(result, second)
	}
	return result
}

func main() {
	cases := []struct {
		value    []int
		expected []int
	}{
		{[]int{0}, []int{0}},
		{[]int{0, -4}, []int{-4, 0}},
		{[]int{5, 6, 7}, []int{}},
		{[]int{1, 2, 3, 4, 5, 6, 7}, []int{}},
		{[]int{2, 2, 1, 7, 8, 9}, []int{}},
		{[]int{0, 1, 3, 0, 1, 0, 1}, []int{0, 1}},
		{[]int{-6, -6, 8, 3, 4, 1, 2, -6}, []int{-6}},
		{[]int{5, 5, 6, 7, 6, 8}, []int{}},
	}
	for _, solve := range []func([]int) []int{brute, frequency, vote} {
		for _, c := range cases {
			got := solve(c.value)
			slices.Sort(got)
			if !slices.Equal(got, c.expected) {
				panic(fmt.Sprint(c.value, got))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
