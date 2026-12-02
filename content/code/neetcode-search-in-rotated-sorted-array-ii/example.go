package main

import (
	"fmt"
	"slices"
)

func scan(a []int, x int) bool {
	return slices.Contains(a, x)
}

func search(a []int, x int) bool {
	lo, hi := 0, len(a)-1
	for lo <= hi {
		mid := lo + (hi-lo)/2
		if a[mid] == x {
			return true
		}
		if a[lo] == a[mid] && a[mid] == a[hi] {
			lo++
			hi--
		} else if a[lo] <= a[mid] {
			if a[lo] <= x && x < a[mid] {
				hi = mid - 1
			} else {
				lo = mid + 1
			}
		} else if a[mid] < x && x <= a[hi] {
			lo = mid + 1
		} else {
			hi = mid - 1
		}
	}
	return false
}

func main() {
	cases := []struct {
		a        []int
		x        int
		expected bool
	}{
		{[]int{5, 5, 6, 7, 0, 1, 5}, 0, true},
		{[]int{5, 5, 6, 7, 0, 1, 5}, 3, false},
		{[]int{3, 1, 3, 3, 3}, 1, true},
		{[]int{3, 3, 3, 1, 3}, 1, true},
		{[]int{6}, 6, true},
		{[]int{6}, 3, false},
		{[]int{1, 1, 1, 1, 1}, 2, false},
		{[]int{0, 2, 2, 4, 7}, 7, true},
	}
	for i, c := range cases {
		if scan(c.a, c.x) != c.expected || search(c.a, c.x) != c.expected {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
