package main

import (
	"fmt"
	"slices"
	"strings"
)

func reverseWithCopy(s []byte) {
	original := slices.Clone(s)
	for i := range s {
		s[i] = original[len(s)-1-i]
	}
}

func reverseString(s []byte) {
	left, right := 0, len(s)-1
	for left < right {
		s[left], s[right] = s[right], s[left]
		left++
		right--
	}
}

func main() {
	cases := [][2]string{
		{"r", "r"}, {"zx", "xz"}, {"atlas", "salta"}, {"AaBb", "bBaA"},
		{"A 9!", "!9 A"}, {"aaaa", "aaaa"},
		{strings.Repeat("a", 50000) + strings.Repeat("B", 50000), strings.Repeat("B", 50000) + strings.Repeat("a", 50000)},
	}
	for i, c := range cases {
		for _, solve := range []func([]byte){reverseWithCopy, reverseString} {
			s := []byte(c[0])
			solve(s)
			if string(s) != c[1] {
				panic(fmt.Sprintf("case %d", i+1))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
