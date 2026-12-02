package main

import "fmt"

func scan(a []int, k int) bool {
	for i, x := range a {
		for j := max(0, i-k); j < i; j++ {
			if a[j] == x {
				return true
			}
		}
	}
	return false
}

func lastIndex(a []int, k int) bool {
	last := make(map[int]int)
	for i, x := range a {
		if p, ok := last[x]; ok && i-p <= k {
			return true
		}
		last[x] = i
	}
	return false
}

func window(a []int, k int) bool {
	seen := make(map[int]bool)
	for i, x := range a {
		if i > k {
			delete(seen, a[i-k-1])
		}
		if seen[x] {
			return true
		}
		seen[x] = true
	}
	return false
}

func main() {
	cases := []struct {
		a        []int
		k        int
		expected bool
	}{
		{[]int{7, -2, 7}, 2, true},
		{[]int{7, -2, 7}, 1, false},
		{[]int{9, 9}, 0, false},
		{[]int{0, 4, 0, 0}, 1, true},
		{[]int{-1000000000, 1000000000, -1000000000}, 4, true},
		{[]int{5}, 25, false},
		{[]int{6, 1, 4, 6}, 3, true},
		{[]int{6, 1, 4, 6}, 2, false},
	}
	for i, c := range cases {
		for _, solve := range []func([]int, int) bool{scan, lastIndex, window} {
			if got := solve(c.a, c.k); got != c.expected {
				panic(fmt.Sprintf("ca %d: got %v, want %v", i+1, got, c.expected))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
