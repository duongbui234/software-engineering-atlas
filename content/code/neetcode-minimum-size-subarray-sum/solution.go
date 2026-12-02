package main

import "fmt"

func scan(target int, a []int) int {
	best := len(a) + 1
	for left := range a {
		sum := 0
		for right := left; right < len(a); right++ {
			sum += a[right]
			if sum >= target {
				best = min(best, right-left+1)
				break
			}
		}
	}
	if best > len(a) {
		return 0
	}
	return best
}

func prefixSearch(target int, a []int) int {
	n := len(a)
	prefix := make([]int, n+1)
	for i, x := range a {
		prefix[i+1] = prefix[i] + x
	}
	best := n + 1
	for left := range a {
		lo, hi := left+1, n+1
		need := prefix[left] + target
		for lo < hi {
			mid := lo + (hi-lo)/2
			if prefix[mid] < need {
				lo = mid + 1
			} else {
				hi = mid
			}
		}
		if lo <= n {
			best = min(best, lo-left)
		}
	}
	if best > n {
		return 0
	}
	return best
}

func window(target int, a []int) int {
	left, sum, best := 0, 0, len(a)+1
	for right, x := range a {
		sum += x
		for sum >= target {
			best = min(best, right-left+1)
			sum -= a[left]
			left++
		}
	}
	if best > len(a) {
		return 0
	}
	return best
}

func main() {
	cases := []struct {
		target   int
		a        []int
		expected int
	}{
		{7, []int{2, 1, 5, 2, 3, 2}, 2},
		{15, []int{5, 5, 5}, 3},
		{16, []int{5, 5, 5}, 0},
		{9, []int{1, 9, 1}, 1},
		{5, []int{1, 1, 1, 1, 1, 1}, 5},
		{6, []int{1, 2, 3, 4, 5}, 2},
		{1000000000, []int{10000, 10000, 10000}, 0},
		{3, []int{1, 1, 1, 4}, 1},
	}
	for i, c := range cases {
		for _, solve := range []func(int, []int) int{scan, prefixSearch, window} {
			if got := solve(c.target, c.a); got != c.expected {
				panic(fmt.Sprintf("ca %d: got %v, want %v", i+1, got, c.expected))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
