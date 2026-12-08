// LeetCode 201: Bitwise AND of Numbers Range. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
// Dừng bằng i == right thay vì i <= right: với int32, right + 1 tràn thành số âm.
func rangeBitwiseAndBrute(left, right int32) int32 {
	acc := left
	for i := left; i != right && acc != 0; {
		i++
		acc &= i
	}
	return acc
}

// Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
// đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
func rangeBitwiseAnd(left, right int32) int32 {
	shift := 0
	for left != right {
		left >>= 1
		right >>= 1
		shift++
	}
	return left << shift
}

// Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
func rangeBitwiseAndKernighan(left, right int32) int32 {
	for right > left {
		right &= right - 1
	}
	return right
}

// END SOLUTION

func main() {
	const MAX int32 = 2147483647
	cases := [][3]int32{
		{5, 7, 4},
		{0, 0, 0},
		{1, MAX, 0},
		{MAX, MAX, MAX},
		{12, 15, 12},
		{16, 31, 16},
		{6, 7, 6},
		{1073741824, MAX, 1073741824},
		{MAX - 2, MAX, MAX - 3},
	}
	ok := 0
	for _, c := range cases {
		l, r, expected := c[0], c[1], c[2]
		got := []int32{rangeBitwiseAnd(l, r), rangeBitwiseAndKernighan(l, r)}
		if int64(r)-int64(l) < 1<<28 { // vét cạn chỉ chạy trên khoảng ngắn hơn 2^28 số
			got = append(got, rangeBitwiseAndBrute(l, r))
		}
		good := true
		for _, v := range got {
			if v != expected {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Printf("sai ở (%d, %d): %v\n", l, r, got)
		}
	}
	// Ca 10: 300 khoảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
	seed := int64(2024)
	rand := func(m int64) int32 { seed = seed * 48271 % 2147483647; return int32(seed % m) }
	agree := true
	for t := 0; t < 300; t++ {
		l := rand(5000)
		r := l + rand(3000)
		a := rangeBitwiseAndBrute(l, r)
		if rangeBitwiseAnd(l, r) != a || rangeBitwiseAndKernighan(l, r) != a {
			agree = false
			fmt.Printf("lệch ở (%d, %d)\n", l, r)
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
