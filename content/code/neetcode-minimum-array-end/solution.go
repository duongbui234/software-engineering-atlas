// LeetCode 3133: Minimum Array End. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
// Dùng int64 cho rõ: đáp án có thể vượt 2^32.
func minEndScan(n int, x int) int64 {
	X := int64(x)
	cur := X
	for k := 1; k < n; k++ {
		cur++
		for cur&X != X {
			cur++
		}
	}
	return cur
}

// Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
func minEndJump(n int, x int) int64 {
	X := int64(x)
	cur := X
	for k := 1; k < n; k++ {
		cur = (cur + 1) | X
	}
	return cur
}

// Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
// Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
func minEnd(n int, x int) int64 {
	rest := int64(n - 1)
	result := int64(x)
	for bit := int64(1); rest > 0; bit <<= 1 {
		if result&bit == 0 {
			if rest&1 == 1 {
				result |= bit
			}
			rest >>= 1
		}
	}
	return result
}

// END SOLUTION

func main() {
	type tc struct {
		n, x     int
		expected int64
	}
	cases := []tc{
		{3, 4, 6},
		{2, 7, 15},
		{1, 5, 5},
		{1, 1, 1},
		{5, 1, 9},
		{4, 2, 7},
		{100, 67108863, 6710886399},
		{100000000, 100000000, 409632367103},
	}
	ok := 0
	for _, c := range cases {
		got := []int64{minEnd(c.n, c.x)}
		if c.n*c.x <= 1_000_000 { // dò từng số chỉ chạy trên ca nhỏ
			got = append(got, minEndScan(c.n, c.x), minEndJump(c.n, c.x))
		}
		good := true
		for _, v := range got {
			if v != c.expected {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Printf("sai ở (%d, %d): %v\n", c.n, c.x, got)
		}
	}
	// Ca 9: 300 cặp ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
	seed := int64(2024)
	rand := func(m int64) int { seed = seed * 48271 % 2147483647; return int(seed % m) }
	agree := true
	for t := 0; t < 300; t++ {
		n, x := 1+rand(60), 1+rand(300)
		a := minEndScan(n, x)
		if minEndJump(n, x) != a || minEnd(n, x) != a {
			agree = false
			fmt.Printf("lệch ở (%d, %d)\n", n, x)
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
