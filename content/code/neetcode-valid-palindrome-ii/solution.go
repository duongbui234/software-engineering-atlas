package main

import "fmt"

func isPalindrome(s string, left, right int) bool {
	for left < right {
		if s[left] != s[right] {
			return false
		}
		left++
		right--
	}
	return true
}

func brute(s string) bool {
	if isPalindrome(s, 0, len(s)-1) {
		return true
	}
	for i := 0; i < len(s); i++ {
		shorter := s[:i] + s[i+1:]
		if isPalindrome(shorter, 0, len(shorter)-1) {
			return true
		}
	}
	return false
}

func validPalindrome(s string) bool {
	left, right := 0, len(s)-1
	for left < right && s[left] == s[right] {
		left++
		right--
	}
	return left >= right || isPalindrome(s, left+1, right) || isPalindrome(s, left, right-1)
}

func main() {
	cases := []struct {
		value    string
		expected bool
	}{
		{"x", true},
		{"abba", true},
		{"abxba", true},
		{"baa", true},
		{"aabb", false},
		{"raceacar", true},
		{"aab", true},
		{"aebadda", false},
		{"abbad", true},
		{"abddbaq", true},
	}
	for _, solve := range []func(string) bool{brute, validPalindrome} {
		for _, c := range cases {
			got := solve(c.value)
			if got != c.expected {
				panic(fmt.Sprint(c.value, got))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
