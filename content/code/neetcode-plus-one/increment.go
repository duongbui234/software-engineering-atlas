package main

import (
	"fmt"
	"slices"
)

func plusOneFull(digits []int) []int {
	result := make([]int, len(digits)+1)
	carry := 1
	for i := len(digits) - 1; i >= 0; i-- {
		sum := digits[i] + carry
		result[i+1] = sum % 10
		carry = sum / 10
	}
	if carry == 0 {
		return result[1:]
	}
	result[0] = carry
	return result
}

func plusOne(digits []int) []int {
	for i := len(digits) - 1; i >= 0; i-- {
		if digits[i] < 9 {
			digits[i]++
			return digits
		}
		digits[i] = 0
	}
	result := make([]int, len(digits)+1)
	result[0] = 1
	return result
}

func main() {
	allNines := slices.Repeat([]int{9}, 100)
	powerOfTen := make([]int, 100)
	powerOfTen[0] = 1
	afterPower := slices.Clone(powerOfTen)
	afterPower[99] = 1
	nextPower := make([]int, 101)
	nextPower[0] = 1
	cases := []struct{ digits, want []int }{
		{[]int{0}, []int{1}},
		{[]int{8}, []int{9}},
		{[]int{1, 2, 9, 9}, []int{1, 3, 0, 0}},
		{[]int{9, 0, 9}, []int{9, 1, 0}},
		{[]int{9}, []int{1, 0}},
		{allNines, nextPower},
		{powerOfTen, afterPower},
	}
	for _, tc := range cases {
		for _, solve := range []func([]int) []int{plusOneFull, plusOne} {
			if !slices.Equal(solve(slices.Clone(tc.digits)), tc.want) {
				panic(tc.digits)
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
