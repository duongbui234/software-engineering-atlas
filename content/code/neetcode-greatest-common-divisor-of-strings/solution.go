// LeetCode 1071: Greatest Common Divisor of Strings. Chạy: go run solution.go
package main

import (
	"fmt"
	"strings"
)

// BEGIN SOLUTION
// Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
// và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
func gcdOfStringsBrute(str1, str2 string) string {
	for k := min(len(str1), len(str2)); k >= 1; k-- {
		if len(str1)%k != 0 || len(str2)%k != 0 {
			continue
		}
		base := str1[:k]
		if strings.Repeat(base, len(str1)/k) == str1 && strings.Repeat(base, len(str2)/k) == str2 {
			return base
		}
	}
	return ""
}

// Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
// cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
func gcdOfStringsEuclid(str1, str2 string) string {
	a, b := str1, str2
	for len(a) > 0 && len(b) > 0 {
		if len(a) < len(b) {
			a, b = b, a
		}
		if !strings.HasPrefix(a, b) {
			return ""
		}
		a = a[len(b):] // cắt chuỗi trong Go không chép, chỉ dời vị trí đầu
	}
	if len(a) > 0 {
		return a
	}
	return b
}

// Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
// Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
func gcdOfStrings(str1, str2 string) string {
	if str1+str2 != str2+str1 {
		return ""
	}
	x, y := len(str1), len(str2)
	for y != 0 {
		x, y = y, x%y
	}
	return str1[:x]
}

// END SOLUTION

var seed = 2024

func rand(m int) int {
	seed = seed * 48271 % 2147483647
	return seed % m
}

func main() {
	cases := []struct{ s1, s2, expected string }{
		{"ABCABC", "ABC", "ABC"},
		{"ABABAB", "ABAB", "AB"},
		{"LEET", "CODE", ""},
		{"A", "A", "A"},
		{"AAAA", "AA", "AA"},
		{"ABAB", "ABA", ""},
		{strings.Repeat("TAUXX", 5), strings.Repeat("TAUXX", 9), "TAUXX"},
		{"ABCDEF", "ABC", ""},
		{"AB", "ABAB", "AB"},
		{"ABCABCABC", "ABCABC", "ABC"},
	}
	ok := 0
	for _, tc := range cases {
		a, b, c := gcdOfStringsBrute(tc.s1, tc.s2), gcdOfStringsEuclid(tc.s1, tc.s2), gcdOfStrings(tc.s1, tc.s2)
		if a == tc.expected && b == tc.expected && c == tc.expected {
			ok++
		} else {
			fmt.Printf("sai ở %s, %s: %q %q %q\n", tc.s1, tc.s2, a, b, c)
		}
	}
	// Ca 11: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định): lặp cùng một gốc,
	// một phần ba số cặp bị đổi một chữ trong chuỗi thứ hai. Ba cách phải khớp nhau.
	agree := true
	for t := 0; t < 300; t++ {
		baseLen := 1 + rand(3)
		bs := make([]byte, baseLen)
		for k := range bs {
			bs[k] = "AB"[rand(2)]
		}
		base := string(bs)
		s1 := strings.Repeat(base, 1+rand(6))
		s2b := []byte(strings.Repeat(base, 1+rand(6)))
		if rand(3) == 0 {
			i := rand(len(s2b))
			if s2b[i] == 'A' {
				s2b[i] = 'B'
			} else {
				s2b[i] = 'A'
			}
		}
		s2 := string(s2b)
		a := gcdOfStringsBrute(s1, s2)
		if gcdOfStringsEuclid(s1, s2) != a || gcdOfStrings(s1, s2) != a {
			agree = false
			fmt.Println("lệch ở", s1, s2)
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
