package main

import (
	"fmt"
	"strings"
)

func render(digits []int) string {
	end := len(digits) - 1
	for end > 0 && digits[end] == 0 {
		end--
	}
	answer := make([]byte, end+1)
	for k := end; k >= 0; k-- {
		answer[end-k] = byte(digits[k]) + '0'
	}
	return string(answer)
}

func multiplyRows(x, y string) string {
	if len(x) < len(y) {
		x, y = y, x
	}
	total := make([]int, len(x)+len(y))
	for i := 0; i < len(y); i++ {
		row := make([]int, len(total))
		factor := int(y[len(y)-1-i] - '0')
		carry := 0
		for j := 0; j < len(x); j++ {
			value := int(x[len(x)-1-j]-'0')*factor + carry
			carry, row[i+j] = value/10, value%10
		}
		row[i+len(x)] = carry

		carry = 0
		for k, digit := range row {
			value := total[k] + digit + carry
			carry, total[k] = value/10, value%10
		}
	}
	return render(total)
}

func multiplyColumns(a, b string) string {
	digits := make([]int, len(a)+len(b))
	for i := 0; i < len(a); i++ {
		left := int(a[len(a)-1-i] - '0')
		for j := 0; j < len(b); j++ {
			digits[i+j] += left * int(b[len(b)-1-j]-'0')
		}
	}
	for k := 0; k < len(digits)-1; k++ {
		digits[k+1] += digits[k] / 10
		digits[k] %= 10
	}
	return render(digits)
}

func main() {
	nines := strings.Repeat("9", 200)
	cases := [][3]string{
		{"41", "27", "1107"}, {"56", "9", "504"}, {"9", "56", "504"},
		{"0", "300", "0"}, {"1", "7000", "7000"}, {"98", "97", "9506"},
		{nines, nines, strings.Repeat("9", 199) + "8" + strings.Repeat("0", 199) + "1"},
	}
	for _, c := range cases {
		for _, solve := range []func(string, string) string{multiplyRows, multiplyColumns} {
			if solve(c[0], c[1]) != c[2] {
				panic(c)
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
