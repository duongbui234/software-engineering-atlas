// LeetCode 67: Add Binary. Chạy: go run solution.go
package main

import (
	"fmt"
	"math/big"
	"strings"
)

// BEGIN SOLUTION
// Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
// Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
// Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
func addBinaryRounds(a, b string) string {
	size := max(len(a), len(b)) + 1 // tổng dài thêm tối đa một bit
	// mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
	x := make([]byte, size)
	y := make([]byte, size)
	for i := 0; i < len(a); i++ {
		x[i] = a[len(a)-1-i] - '0'
	}
	for i := 0; i < len(b); i++ {
		y[i] = b[len(b)-1-i] - '0'
	}
	hasCarry := func() bool {
		for _, bit := range y {
			if bit == 1 {
				return true
			}
		}
		return false
	}
	for hasCarry() {
		sum := make([]byte, size)
		carry := make([]byte, size)
		for i := 0; i < size; i++ {
			sum[i] = x[i] ^ y[i]
			if i+1 < size {
				carry[i+1] = x[i] & y[i]
			}
		}
		x, y = sum, carry
	}
	top := size - 1
	for top > 0 && x[top] == 0 { // bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
		top--
	}
	out := make([]byte, 0, top+1)
	for i := top; i >= 0; i-- {
		out = append(out, '0'+x[i])
	}
	return string(out)
}

// Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
// ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
func addBinary(a, b string) string {
	out := make([]byte, 0, max(len(a), len(b))+1) // []byte, không cộng chuỗi trong vòng lặp
	i, j, carry := len(a)-1, len(b)-1, 0
	for i >= 0 || j >= 0 || carry > 0 {
		sum := carry
		if i >= 0 {
			sum += int(a[i] - '0')
			i--
		}
		if j >= 0 {
			sum += int(b[j] - '0')
			j--
		}
		out = append(out, byte('0'+sum&1))
		carry = sum >> 1
	}
	for l, r := 0, len(out)-1; l < r; l, r = l+1, r-1 {
		out[l], out[r] = out[r], out[l]
	}
	return string(out)
}

// END SOLUTION

var seed int64 = 2024

func rand(m int64) int64 {
	seed = seed * 48271 % 2147483647
	return seed % m
}

func randomBinary() string {
	length := 1 + rand(80)
	if length == 1 {
		return fmt.Sprint(rand(2))
	}
	var sb strings.Builder
	sb.WriteByte('1') // không có số 0 ở đầu
	for k := int64(1); k < length; k++ {
		sb.WriteByte(byte('0' + rand(2)))
	}
	return sb.String()
}

func main() {
	ones70 := strings.Repeat("1", 70)
	cases := [][3]string{
		{"0", "0", "0"},
		{"1", "1", "10"},
		{"110", "11", "1001"},
		{"1", "111", "1000"},
		{"1111", "1111", "11110"},
		{"100", "1", "101"},
		{"0", "1011", "1011"},
		{ones70, "1", "1" + strings.Repeat("0", 70)}, // 71 bit: vượt mọi kiểu số nguyên 64 bit
	}
	ok := 0
	for _, c := range cases {
		r, col := addBinaryRounds(c[0], c[1]), addBinary(c[0], c[1])
		if r == c[2] && col == c[2] {
			ok++
		} else {
			fmt.Println("sai ở", c[0], "+", c[1], r, col)
		}
	}
	// Ca 9: 300 cặp ngẫu nhiên dài tới 80 bit (bộ sinh Park-Miller cố định).
	// Hai cách phải khớp nhau và khớp math/big.
	agree := true
	for t := 0; t < 300; t++ {
		a := randomBinary()
		b := randomBinary()
		x, _ := new(big.Int).SetString(a, 2)
		y, _ := new(big.Int).SetString(b, 2)
		want := new(big.Int).Add(x, y).Text(2)
		if addBinaryRounds(a, b) != want || addBinary(a, b) != want {
			agree = false
			fmt.Println("lệch ở", a, "+", b)
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
