// LeetCode 13: Roman to Integer. Chạy: go run solution.go
package main

import (
	"fmt"
	"strings"
)

// BEGIN SOLUTION
// value tra theo byte: chuỗi La Mã chỉ có ký tự ASCII, nên s[i] là một ký hiệu.
var value = map[byte]int{'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}

// Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
// Chỉ làm được vì đề chặn giá trị ở 3999.
var pairVals = []int{1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1}
var pairSyms = []string{"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"}

func intToRoman(n int) string {
	var b strings.Builder
	for k, v := range pairVals {
		for n >= v {
			b.WriteString(pairSyms[k])
			n -= v
		}
	}
	return b.String()
}

var table map[string]int

func romanToIntTable(s string) int {
	if table == nil {
		table = make(map[string]int, 3999)
		for n := 1; n <= 3999; n++ {
			table[intToRoman(n)] = n
		}
	}
	if v, ok := table[s]; ok {
		return v
	}
	return -1
}

// Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
// thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
var subtractive = map[string]int{"IV": 4, "IX": 9, "XL": 40, "XC": 90, "CD": 400, "CM": 900}

func romanToIntPairs(s string) int {
	total, i := 0, 0
	for i < len(s) {
		if i+1 < len(s) {
			if v, ok := subtractive[s[i:i+2]]; ok {
				total += v
				i += 2
				continue
			}
		}
		total += value[s[i]]
		i++
	}
	return total
}

// Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
func romanToInt(s string) int {
	total := 0
	for i := 0; i < len(s); i++ {
		v := value[s[i]]
		if i+1 < len(s) && v < value[s[i+1]] {
			total -= v
		} else {
			total += v
		}
	}
	return total
}

// END SOLUTION

func main() {
	inputs := []string{"I", "IV", "IX", "XLII", "CDXLIV", "DCCCXC", "MMXXVI", "MMMCMXCIX"}
	expected := []int{1, 4, 9, 42, 444, 890, 2026, 3999}
	ok := 0
	for k, s := range inputs {
		a, b, c := romanToIntTable(s), romanToIntPairs(s), romanToInt(s)
		if a == expected[k] && b == expected[k] && c == expected[k] {
			ok++
		} else {
			fmt.Println("sai ở", s, a, b, c)
		}
	}
	// Ca 9: mọi số từ 1 tới 3999, viết sang La Mã rồi đọc lại bằng cả ba cách.
	roundTrip := true
	for n := 1; n <= 3999; n++ {
		s := intToRoman(n)
		if romanToIntTable(s) != n || romanToIntPairs(s) != n || romanToInt(s) != n {
			roundTrip = false
			fmt.Println("lệch ở", n, "=", s)
		}
	}
	if roundTrip {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(inputs)+1)
}
