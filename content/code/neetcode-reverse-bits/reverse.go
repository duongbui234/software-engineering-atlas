package main

import (
	"fmt"
	"strconv"
)

func reverseString(n int) int {
	digits := []byte(fmt.Sprintf("%032b", n))
	for i, j := 0, len(digits)-1; i < j; i, j = i+1, j-1 {
		digits[i], digits[j] = digits[j], digits[i]
	}
	reversed, err := strconv.ParseUint(string(digits), 2, 32)
	if err != nil {
		panic(err)
	}
	return int(reversed)
}

func reverseBits(n int) int {
	word, reversed := uint32(n), uint32(0)
	for step := 0; step < 32; step++ {
		reversed = (reversed << 1) | (word & 1)
		word >>= 1
	}
	return int(reversed)
}

func reverseGroups(n int) int {
	word := uint32(n)
	word = ((word >> 1) & 0x55555555) | ((word & 0x55555555) << 1)
	word = ((word >> 2) & 0x33333333) | ((word & 0x33333333) << 2)
	word = ((word >> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4)
	word = ((word >> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8)
	return int((word >> 16) | (word << 16))
}

func main() {
	cases := [][2]int{
		{0, 0}, {2, 0x40000000}, {6, 0x60000000},
		{0x40000000, 2}, {0x7ffffffe, 0x7ffffffe},
		{0x01020304, 0x20c04080}, {0x55555554, 0x2aaaaaaa},
	}
	for _, c := range cases {
		for method, solve := range []func(int) int{reverseString, reverseBits, reverseGroups} {
			if got := solve(c[0]); got != c[1] {
				panic(fmt.Sprintf("method %d, input %d: %d != %d", method, c[0], got, c[1]))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
