package main

import (
	"fmt"
	"slices"
)

func distance(value, x int) int {
	delta := value - x
	if delta < 0 {
		return -delta
	}
	return delta
}

func rank(a []int, k, x int) []int {
	best := slices.Clone(a)
	slices.SortFunc(best, func(u, v int) int {
		diff := distance(u, x) - distance(v, x)
		if diff != 0 {
			return diff
		}
		return u - v
	})
	best = best[:k]
	slices.Sort(best)
	return best
}

func trim(a []int, k, x int) []int {
	lo, hi := 0, len(a)-1
	for hi-lo+1 > k {
		if x-a[lo] <= a[hi]-x {
			hi--
		} else {
			lo++
		}
	}
	return slices.Clone(a[lo : hi+1])
}

func windowSearch(a []int, k, x int) []int {
	lo, hi := 0, len(a)-k
	for lo < hi {
		mid := lo + (hi-lo)/2
		if x-a[mid] > a[mid+k]-x {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	return slices.Clone(a[lo : lo+k])
}

func main() {
	cases := []struct {
		a        []int
		k, x     int
		expected []int
	}{
		{[]int{-3, -1, 1, 3, 5}, 2, 0, []int{-1, 1}},
		{[]int{1, 2, 4, 5, 6, 7}, 3, 5, []int{4, 5, 6}},
		{[]int{2, 3, 3, 3, 8}, 3, 4, []int{3, 3, 3}},
		{[]int{1, 1, 7, 11}, 1, 9, []int{7}},
		{[]int{-8, -3, -3, 2}, 2, -10, []int{-8, -3}},
		{[]int{-8, -3, -3, 2}, 2, 20, []int{-3, 2}},
		{[]int{2, 2, 4}, 3, 0, []int{2, 2, 4}},
	}
	for i, c := range cases {
		if !slices.Equal(rank(c.a, c.k, c.x), c.expected) || !slices.Equal(trim(c.a, c.k, c.x), c.expected) || !slices.Equal(windowSearch(c.a, c.k, c.x), c.expected) {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
