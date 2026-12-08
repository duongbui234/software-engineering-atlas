// LeetCode 168: Excel Sheet Column Title. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
// Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
func convertToTitleCount(n int) string {
	s := []byte{'A'}
	for step := 1; step < n; step++ {
		i := len(s) - 1
		for i >= 0 && s[i] == 'Z' {
			s[i] = 'A'
			i--
		}
		if i < 0 {
			s = append([]byte{'A'}, s...) // ZZ…Z → AA…A, thêm một chữ ở đầu
		} else {
			s[i]++
		}
	}
	return string(s)
}

// Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
// Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
func convertToTitle(n int) string {
	var out []byte
	for n > 0 {
		n-- // Z là 26: (26 − 1) % 26 = 25 → "Z", và 25 / 26 = 0, dừng
		out = append(out, byte('A'+n%26))
		n /= 26
	}
	for i, j := 0, len(out)-1; i < j; i, j = i+1, j-1 {
		out[i], out[j] = out[j], out[i]
	}
	return string(out)
}

// Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
func titleToNumber(title string) int {
	n := 0
	for _, ch := range title {
		n = n*26 + int(ch-'A'+1)
	}
	return n
}

// END SOLUTION

var seed = 2024

func rand(m int) int {
	seed = seed * 48271 % 2147483647
	return seed % m
}

func main() {
	cases := []struct {
		n        int
		expected string
	}{
		{1, "A"}, {26, "Z"}, {27, "AA"}, {28, "AB"}, {52, "AZ"},
		{701, "ZY"}, {702, "ZZ"}, {703, "AAA"}, {18278, "ZZZ"},
		{2147483647, "FXSHRXW"},
	}
	ok := 0
	for _, tc := range cases {
		got := convertToTitle(tc.n)
		count := got
		if tc.n <= 20000 { // cách 1 quá chậm với n lớn
			count = convertToTitleCount(tc.n)
		}
		if got == tc.expected && count == tc.expected {
			ok++
		} else {
			fmt.Printf("sai ở %d: %s %s\n", tc.n, got, count)
		}
	}
	// Ca 11: với n = 1..5000, cách 1 và cách 2 cho cùng tên cột.
	agree := true
	for n := 1; n <= 5000; n++ {
		if convertToTitleCount(n) != convertToTitle(n) {
			agree = false
			fmt.Println("lệch ở", n)
		}
	}
	if agree {
		ok++
	}
	// Ca 12: 300 số ngẫu nhiên (bộ sinh Park-Miller cố định), đổi đi rồi đổi về.
	roundTrip := true
	for t := 0; t < 300; t++ {
		n := 1 + rand(2147483647)
		if titleToNumber(convertToTitle(n)) != n {
			roundTrip = false
			fmt.Println("khứ hồi sai ở", n)
		}
	}
	if roundTrip {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+2)
}
