package main

import (
	"fmt"
	"slices"
)

func brute(nums []int, target int) [][4]int {
	a := slices.Clone(nums)
	slices.Sort(a)
	distinct := make(map[[4]int]struct{})
	for i := 0; i < len(a)-3; i++ {
		for j := i + 1; j < len(a)-2; j++ {
			for lo := j + 1; lo < len(a)-1; lo++ {
				for hi := lo + 1; hi < len(a); hi++ {
					sum := int64(a[i]) + int64(a[j]) + int64(a[lo]) + int64(a[hi])
					if sum == int64(target) {
						distinct[[4]int{a[i], a[j], a[lo], a[hi]}] = struct{}{}
					}
				}
			}
		}
	}
	out := make([][4]int, 0, len(distinct))
	for q := range distinct {
		out = append(out, q)
	}
	return out
}

func fourSum(nums []int, target int) [][4]int {
	a := slices.Clone(nums)
	slices.Sort(a)
	out := make([][4]int, 0)
	for i := 0; i < len(a)-3; i++ {
		if i > 0 && a[i] == a[i-1] {
			continue
		}
		for j := i + 1; j < len(a)-2; j++ {
			if j > i+1 && a[j] == a[j-1] {
				continue
			}
			lo, hi := j+1, len(a)-1
			for lo < hi {
				sum := int64(a[i]) + int64(a[j]) + int64(a[lo]) + int64(a[hi])
				if sum < int64(target) {
					lo++
				} else if sum > int64(target) {
					hi--
				} else {
					out = append(out, [4]int{a[i], a[j], a[lo], a[hi]})
					lo++
					hi--
					for lo < hi && a[lo] == a[lo-1] {
						lo++
					}
					for lo < hi && a[hi] == a[hi+1] {
						hi--
					}
				}
			}
		}
	}
	return out
}

func same(got, expected [][4]int) bool {
	if len(got) != len(expected) {
		return false
	}
	seen := make(map[[4]int]bool, len(got))
	for _, q := range got {
		seen[q] = true
	}
	for _, q := range expected {
		if !seen[q] {
			return false
		}
	}
	return true
}

func main() {
	tests := []struct {
		nums     []int
		target   int
		expected [][4]int
	}{
		{[]int{3, 0, 1, -1, 2, -2}, 2, [][4]int{{-2, -1, 2, 3}, {-2, 0, 1, 3}, {-1, 0, 1, 2}}},
		{[]int{1, 1, 1, 1, 1}, 4, [][4]int{{1, 1, 1, 1}}},
		{[]int{1, 2, 3}, 6, [][4]int{}},
		{[]int{1000000000, 1000000000, 1000000000, 1000000000}, -294967296, [][4]int{}},
		{[]int{-1000000000, -1000000000, -1000000000, -1000000000}, 294967296, [][4]int{}},
		{[]int{-1000000000, 1000000000, -1000000000, 1000000000}, 0, [][4]int{{-1000000000, -1000000000, 1000000000, 1000000000}}},
		{[]int{1, 1, 2, 2, 3, 3}, 8, [][4]int{{1, 1, 3, 3}, {1, 2, 2, 3}}},
	}
	for _, t := range tests {
		if !same(brute(t.nums, t.target), t.expected) || !same(fourSum(t.nums, t.target), t.expected) {
			panic(fmt.Sprintf("failed: %v", t))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(tests), len(tests))
}
