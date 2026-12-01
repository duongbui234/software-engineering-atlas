package main

import (
	"fmt"
	"math/bits"
	"slices"
)

func countBitsByShift(n int) []int {
	counts := make([]int, n+1)
	for i := 1; i <= n; i++ {
		for remaining := i; remaining != 0; remaining >>= 1 {
			counts[i] += remaining & 1
		}
	}
	return counts
}

func countBits(n int) []int {
	counts := make([]int, n+1)
	for i := 1; i <= n; i++ {
		counts[i] = counts[i>>1] + (i & 1)
	}
	return counts
}

func main() {
	cases := []int{0, 1, 3, 6, 7, 8, 16, 100000}
	for _, n := range cases {
		expected := make([]int, n+1)
		for i := range expected {
			expected[i] = bits.OnesCount(uint(i))
		}
		if !slices.Equal(countBitsByShift(n), expected) ||
			!slices.Equal(countBits(n), expected) {
			panic(fmt.Sprintf("n = %d", n))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
