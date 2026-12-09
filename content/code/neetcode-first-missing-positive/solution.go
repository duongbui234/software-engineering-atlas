// LeetCode 41: First Missing Positive. Chạy: go run solution.go
package main

import (
	"fmt"
	"slices"
)

// BEGIN SOLUTION
// Cách 1: sắp xếp rồi đếm lên. `want` là số dương nhỏ nhất chưa gặp;
// gặp đúng `want` thì tăng, số trùng hoặc số khác thì bỏ qua.
func firstMissingSort(nums []int) int {
	a := slices.Clone(nums)
	slices.Sort(a)
	want := 1
	for _, v := range a {
		if v == want {
			want++
		}
	}
	return want
}

// Cách 2: tập băm. Bỏ hết số vào map rồi hỏi 1, 2, 3… tới n + 1.
func firstMissingSet(nums []int) int {
	seen := make(map[int]struct{}, len(nums))
	for _, v := range nums {
		seen[v] = struct{}{}
	}
	want := 1
	for {
		if _, ok := seen[want]; !ok {
			return want
		}
		want++
	}
}

// Cách 3: đặt mỗi số v vào ô v − 1 (cyclic sort), O(n) thời gian, O(1) bộ nhớ phụ.
// Điều kiện dừng phải so với ô đích, không so với chỉ số i: nếu ô đích đã giữ đúng v
// (số trùng) mà vẫn đổi chỗ thì vòng for quay mãi.
func firstMissingPositive(nums []int) int {
	n := len(nums)
	for i := 0; i < n; i++ {
		for nums[i] >= 1 && nums[i] <= n && nums[nums[i]-1] != nums[i] {
			j := nums[i] - 1
			nums[i], nums[j] = nums[j], nums[i]
		}
	}
	for i := 0; i < n; i++ {
		if nums[i] != i+1 {
			return i + 1
		}
	}
	return n + 1
}

// Cách 4: đánh dấu bằng dấu âm. Đổi mọi số ngoài [1, n] thành n + 1,
// rồi với mỗi v trong [1, n], làm âm ô v − 1. Ô dương đầu tiên là số thiếu.
func firstMissingSign(nums []int) int {
	n := len(nums)
	abs := func(x int) int {
		if x < 0 {
			return -x
		}
		return x
	}
	for i := range nums {
		if nums[i] <= 0 || nums[i] > n {
			nums[i] = n + 1
		}
	}
	for i := range nums {
		v := abs(nums[i])
		if v <= n {
			nums[v-1] = -abs(nums[v-1])
		}
	}
	for i := range nums {
		if nums[i] > 0 {
			return i + 1
		}
	}
	return n + 1
}

// END SOLUTION

func main() {
	cases := []struct {
		nums     []int
		expected int
	}{
		{[]int{1, 2, 0}, 3},
		{[]int{3, 4, -1, 1}, 2},
		{[]int{7, 8, 9, 11, 12}, 1},
		{[]int{1}, 2},
		{[]int{2}, 1},
		{[]int{1, 1}, 2},
		{[]int{2, 2, 2, 1}, 3},
		{[]int{-5, -3, 0}, 1},
		{[]int{5, 4, 3, 2, 1}, 6},
		{[]int{2147483647, -2147483648, 1}, 2},
	}
	fns := []func([]int) int{firstMissingSort, firstMissingSet, firstMissingPositive, firstMissingSign}
	ok := 0
	for _, c := range cases {
		good := true
		got := []int{}
		for _, f := range fns {
			g := f(slices.Clone(c.nums))
			got = append(got, g)
			if g != c.expected {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Printf("sai ở %v: %v\n", c.nums, got)
		}
	}
	// Ca 11: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
	seed := int64(2024)
	rand := func(m int) int {
		seed = seed * 48271 % 2147483647
		return int(seed % int64(m))
	}
	agree := true
	for t := 0; t < 500; t++ {
		n := 1 + rand(12)
		nums := make([]int, n)
		for i := range nums {
			nums[i] = rand(16) - 3
		}
		first := fns[0](slices.Clone(nums))
		for _, f := range fns[1:] {
			if g := f(slices.Clone(nums)); g != first {
				agree = false
				fmt.Printf("lệch ở %v\n", nums)
			}
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
