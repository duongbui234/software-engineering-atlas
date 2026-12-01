package main

import (
	"fmt"
	"slices"
)

func mergeBySorting(a []int, m int, b []int, n int) {
	copy(a[m:m+n], b[:n])
	slices.Sort(a)
}

func mergeWithBuffer(a []int, m int, b []int, n int) {
	left := slices.Clone(a[:m])
	i, j := 0, 0
	for write := 0; write < m+n; write++ {
		if i < m && (j == n || left[i] <= b[j]) {
			a[write] = left[i]
			i++
		} else {
			a[write] = b[j]
			j++
		}
	}
}

func merge(a []int, m int, b []int, n int) {
	i, j, write := m, n, m+n
	for j > 0 {
		write--
		if i > 0 && a[i-1] > b[j-1] {
			i--
			a[write] = a[i]
		} else {
			j--
			a[write] = b[j]
		}
	}
}

func main() {
	cases := []struct {
		input   []int
		m       int
		b, want []int
	}{
		{[]int{3, 8, 0, 0}, 2, []int{1, 10}, []int{1, 3, 8, 10}},
		{[]int{0, 0}, 0, []int{-2, 0}, []int{-2, 0}},
		{[]int{-2, 8}, 2, []int{}, []int{-2, 8}},
		{[]int{-6, 0, 0, 0}, 2, []int{-5, 0}, []int{-6, -5, 0, 0}},
		{[]int{9, 12, 0, 0}, 2, []int{-2, 3}, []int{-2, 3, 9, 12}},
		{[]int{1, 2, 0, 0}, 2, []int{3, 4}, []int{1, 2, 3, 4}},
		{[]int{-1000000000, 0, 0}, 1, []int{2, 1000000000}, []int{-1000000000, 2, 1000000000}},
	}
	for _, solve := range []func([]int, int, []int, int){mergeBySorting, mergeWithBuffer, merge} {
		for i, tc := range cases {
			a := slices.Clone(tc.input)
			solve(a, tc.m, tc.b, len(tc.b))
			if !slices.Equal(a, tc.want) {
				panic(fmt.Sprintf("case %d: %v", i, a))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases)*3, len(cases)*3)
}
