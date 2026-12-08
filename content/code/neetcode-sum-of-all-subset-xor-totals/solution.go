// LeetCode 1863: Sum of All Subset XOR Totals. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: quay lui theo khuôn tập con. Mỗi nút của cây lựa chọn là một tập con,
// cur là XOR của tập đó, nên cộng cur ở mọi nút.
func xorSumBacktrack(nums []int) int {
	total := 0
	var walk func(start, cur int)
	walk = func(start, cur int) { // khai báo trước để hàm gọi được chính nó
		total += cur // ghi ở mọi nút, kể cả gốc (tập rỗng, XOR = 0)
		for i := start; i < len(nums); i++ {
			walk(i+1, cur^nums[i]) // cur là số, truyền giá trị nên không cần gỡ
		}
	}
	walk(0, 0)
	return total
}

// Cách 2: mặt nạ bit. Bit j của mask bật nghĩa là lấy nums[j].
func xorSumBitmask(nums []int) int {
	n := len(nums)
	total := 0
	for mask := 0; mask < 1<<n; mask++ {
		x := 0
		for j := 0; j < n; j++ {
			if mask&(1<<j) != 0 {
				x ^= nums[j]
			}
		}
		total += x
	}
	return total
}

// Cách 3: đếm theo bit. Bit b xuất hiện trong OR của mảng thì nó bật
// ở đúng một nửa số tập con, tức 2^(n-1) tập. Đáp án = OR · 2^(n-1).
func subsetXORSum(nums []int) int {
	or := 0
	for _, x := range nums {
		or |= x
	}
	return or << (len(nums) - 1)
}

// END SOLUTION

// ---- kiểm tra
func main() {
	twelve := make([]int, 12)
	for i := range twelve {
		twelve[i] = 20
	}
	cases := []struct {
		nums     []int
		expected int
	}{
		{[]int{1, 3}, 6},
		{[]int{5, 1, 6}, 28},
		{[]int{3, 4, 5, 6, 7, 8}, 480},
		{[]int{7}, 7},
		{[]int{0, 0, 0}, 0},
		{twelve, 20 * 2048},
	}
	ok := 0
	for _, c := range cases {
		a, b, f := xorSumBacktrack(c.nums), xorSumBitmask(c.nums), subsetXORSum(c.nums)
		if a == c.expected && b == c.expected && f == c.expected {
			ok++
		} else {
			fmt.Println("sai ở", c.nums, a, b, f)
		}
	}
	// Ca 7: ba cách khớp nhau trên 12 mảng dựng sẵn, dài 1..12, giá trị 0..20.
	agree := true
	for n := 1; n <= 12; n++ {
		nums := make([]int, n)
		for i := range nums {
			nums[i] = (i*7 + n*3) % 21
		}
		a := xorSumBacktrack(nums)
		if xorSumBitmask(nums) != a || subsetXORSum(nums) != a {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
