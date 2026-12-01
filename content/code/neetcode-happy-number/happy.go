package main

import "fmt"

func digitSquareSum(n int) int {
	sum := 0
	for n > 0 {
		digit := n % 10
		sum += digit * digit
		n /= 10
	}
	return sum
}

func happySet(n int) bool {
	seen := make(map[int]bool)
	for n != 1 && !seen[n] {
		seen[n] = true
		n = digitSquareSum(n)
	}
	return n == 1
}

func happyFloyd(n int) bool {
	slow := digitSquareSum(n)
	fast := digitSquareSum(slow)
	for slow != fast {
		slow = digitSquareSum(slow)
		fast = digitSquareSum(digitSquareSum(fast))
	}
	return slow == 1
}

func main() {
	cases := []struct {
		n    int
		want bool
	}{{1, true}, {7, true}, {23, true}, {4, false}, {11, false}, {2147483647, false}}
	for _, tc := range cases {
		if happySet(tc.n) != tc.want || happyFloyd(tc.n) != tc.want {
			panic(tc.n)
		}
	}
	for n := 1; n <= 10000; n++ {
		if happySet(n) != happyFloyd(n) {
			panic(n)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
