package main

import (
	"fmt"
	"strings"
)

func reverseText(x int32) int32 {
	text := fmt.Sprint(x)
	negative := x < 0
	digits := []byte(strings.TrimPrefix(text, "-"))
	for left, right := 0, len(digits)-1; left < right; left, right = left+1, right-1 {
		digits[left], digits[right] = digits[right], digits[left]
	}
	result := strings.TrimLeft(string(digits), "0")
	limit := "2147483647"
	if negative {
		limit = "2147483648"
	}
	if result == "" || (len(result) == len(limit) && result > limit) {
		return 0
	}
	var acc int32
	for _, ch := range result {
		digit := int32(ch - '0')
		if negative {
			digit = -digit
		}
		acc = acc*10 + digit
	}
	return acc
}

func reverseDigits(x int32) int32 {
	var acc int32
	for x != 0 {
		digit := x % 10
		x /= 10
		if acc > 214748364 || (acc == 214748364 && digit > 7) {
			return 0
		}
		if acc < -214748364 || (acc == -214748364 && digit < -8) {
			return 0
		}
		acc = acc*10 + digit
	}
	return acc
}

func main() {
	cases := [][2]int32{
		{72, 27},
		{-907, -709},
		{32000, 23},
		{-4600, -64},
		{0, 0},
		{-2147483648, 0},
		{2147483647, 0},
		{1463847412, 2147483641},
		{-1463847412, -2147483641},
		{1563847412, 0},
		{-1563847412, 0},
		{1000000003, 0},
	}
	for _, pair := range cases {
		x, want := pair[0], pair[1]
		if reverseText(x) != want || reverseDigits(x) != want {
			panic(fmt.Sprintf("Sai ở đầu vào %d", x))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
