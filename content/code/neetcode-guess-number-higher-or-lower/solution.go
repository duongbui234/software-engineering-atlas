package main

import (
	"cmp"
	"fmt"
)

func linearGuess(n int32, guess func(int32) int) int32 {
	for i := int32(1); i <= n; i++ {
		if guess(i) == 0 {
			return i
		}
	}
	panic("No match")
}

func guessNumber(n int32, guess func(int32) int) int32 {
	lo, hi := int32(1), n
	for lo <= hi {
		mid := lo + (hi-lo)/2
		response := guess(mid)
		if response == 0 {
			return mid
		}
		if response > 0 {
			lo = mid + 1
		} else {
			hi = mid - 1
		}
	}
	panic("No match")
}

func main() {
	cases := [][2]int32{{1, 1}, {2, 2}, {9, 1}, {9, 9}, {11, 6}, {1000, 1000}, {2147483647, 2147483646}, {2147483647, 2147483647}}
	for _, c := range cases {
		n, pick := c[0], c[1]
		calls := 0
		judge := func(mid int32) int {
			if mid < 1 || mid > n {
				panic("Out of range")
			}
			calls++
			return cmp.Compare(pick, mid)
		}
		if guessNumber(n, judge) != pick || calls > 31 {
			panic(c)
		}
		if n <= 1000 {
			calls = 0
			if linearGuess(n, judge) != pick || calls != int(pick) {
				panic(c)
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
