package main

import "fmt"

func linearSqrt(x int) int {
	root := 0
	for root+1 <= x/(root+1) {
		root++
	}
	return root
}

func integerSqrt(x int) int {
	lo, hi := 0, x
	for lo < hi {
		gap := hi - lo
		mid := lo + gap/2 + gap%2
		if mid <= x/mid {
			lo = mid
		} else {
			hi = mid - 1
		}
	}
	return lo
}

func main() {
	cases := [][2]int{
		{0, 0}, {1, 1}, {2, 1}, {15, 3}, {16, 4}, {17, 4},
		{123456789, 11111}, {2147395599, 46339}, {2147395600, 46340}, {2147483647, 46340},
	}
	for _, test := range cases {
		x, expected := test[0], test[1]
		if linearSqrt(x) != expected || integerSqrt(x) != expected {
			panic(fmt.Sprintf("x=%d, expected %d", x, expected))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
