package main

import (
	"fmt"
)

func scan(a []int, x int) int {
	for i, value := range a {
		if value >= x {
			return i
		}
	}
	return len(a)
}

func lowerBound(a []int, x int) int {
	lo, hi := 0, len(a)
	for lo < hi {
		mid := lo + (hi-lo)/2
		if a[mid] < x {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	return lo
}

func main() {
	cases := []struct {
		a        []int
		x        int
		expected int
	}{
		{[]int{-8, -2, 4, 11}, 4, 2},
		{[]int{-8, -2, 4, 11}, 0, 2},
		{[]int{-8, -2, 4, 11}, -10, 0},
		{[]int{-8, -2, 4, 11}, 20, 4},
		{[]int{3}, 2, 0},
		{[]int{3}, 4, 1},
	}
	for i, c := range cases {
		if scan(c.a, c.x) != c.expected || lowerBound(c.a, c.x) != c.expected {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
