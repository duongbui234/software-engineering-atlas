package main

import "fmt"

func sumOneBitAtATime(a, b int) int {
	leftWord, rightWord := int32(a), int32(b)
	var out, carry int32
	for flag := int32(1); flag != 0; flag <<= 1 {
		var left, right int32
		if leftWord&flag != 0 {
			left = 1
		}
		if rightWord&flag != 0 {
			right = 1
		}
		different := left ^ right
		if different^carry != 0 {
			out |= flag
		}
		carry = (left & right) | (different & carry)
	}
	return int(out)
}

func getSum(a, b int) int {
	left, right := int32(a), int32(b)
	for right != 0 {
		carry := (left & right) << 1
		left ^= right
		right = carry
	}
	return int(left)
}

func main() {
	cases := [][3]int{
		{0, 0, 0}, {5, 3, 8}, {18, 9, 27}, {-1, 1, 0},
		{-9, 4, -5}, {-6, -13, -19}, {-1000, -1000, -2000},
		{1000, 1000, 2000}, {511, 1, 512}, {0, -23, -23},
	}
	for _, c := range cases {
		for method, solve := range []func(int, int) int{sumOneBitAtATime, getSum} {
			if got := solve(c[0], c[1]); got != c[2] {
				panic(fmt.Sprintf("method %d, inputs %d,%d: %d != %d",
					method, c[0], c[1], got, c[2]))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
