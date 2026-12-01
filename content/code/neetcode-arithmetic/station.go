package main

import (
	"fmt"
	"slices"
	"strings"
)

func digitSquareSum(n int) int {
	sum := 0
	for n > 0 {
		digit := n % 10
		sum += digit * digit
		n /= 10
	}
	return sum
}

func isHappy(n int) bool {
	slow, fast := n, n
	for {
		slow = digitSquareSum(slow)
		fast = digitSquareSum(digitSquareSum(fast))
		if slow == fast {
			return slow == 1
		}
	}
}

func plusOne(digits []int) []int {
	for i := len(digits) - 1; i >= 0; i-- {
		if digits[i] < 9 {
			digits[i]++
			return digits
		}
		digits[i] = 0
	}
	return append([]int{1}, digits...)
}

func power(base float64, n int32) float64 {
	exponent := int64(n)
	if exponent < 0 {
		base = 1 / base
		exponent = -exponent
	}
	result := 1.0
	for exponent > 0 {
		if exponent%2 == 1 {
			result *= base
		}
		exponent /= 2
		if exponent > 0 {
			base *= base
		}
	}
	return result
}

func multiply(a, b string) string {
	columns := make([]int, len(a)+len(b))
	for i := range a {
		for j := range b {
			columns[i+j+1] += int(a[i]-'0') * int(b[j]-'0')
		}
	}
	for i := len(columns) - 1; i > 0; i-- {
		columns[i-1] += columns[i] / 10
		columns[i] %= 10
	}
	var result strings.Builder
	for _, digit := range columns {
		if digit != 0 || result.Len() > 0 {
			result.WriteByte(byte(digit) + '0')
		}
	}
	if result.Len() == 0 {
		return "0"
	}
	return result.String()
}

func reverse(n int32) int32 {
	var result int32
	for n != 0 {
		digit := n % 10
		n /= 10
		if result > 214748364 || (result == 214748364 && digit > 7) ||
			result < -214748364 || (result == -214748364 && digit < -8) {
			return 0
		}
		result = result*10 + digit
	}
	return result
}

func main() {
	cases := []bool{
		isHappy(7),
		!isHappy(2),
		slices.Equal(plusOne([]int{2, 9, 9}), []int{3, 0, 0}),
		slices.Equal(plusOne([]int{9, 9}), []int{1, 0, 0}),
		power(2, -3) == 0.125,
		power(-1, -2147483648) == 1,
		multiply("23", "47") == "1081",
		multiply("0", "88") == "0",
		reverse(-1200) == -21,
		reverse(1534236469) == 0,
		reverse(-2147483412) == -2143847412,
	}
	for i, passed := range cases {
		if !passed {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
