// LeetCode 75: Sort Colors. Chạy: go run solution.go
package main

import (
	"fmt"
	"slices"
)

// BEGIN SOLUTION
// Cách 1: đếm rồi ghi lại (hai lượt). Lượt một đếm số 0, 1, 2; lượt hai ghi đè mảng
// theo thứ tự đó. O(n) thời gian, O(1) bộ nhớ phụ.
func sortColorsCounting(nums []int) {
	var count [3]int
	for _, x := range nums {
		count[x]++
	}
	k := 0
	for color := 0; color < 3; color++ {
		for c := 0; c < count[color]; c++ {
			nums[k] = color
			k++
		}
	}
}

// Cách 2: cờ Hà Lan (một lượt). Bất biến của ba con trỏ:
//
//	nums[0:lo] toàn 0, nums[lo:i] toàn 1, nums[i:hi+1] chưa xét, nums[hi+1:] toàn 2.
//
// Gặp 0: đổi về đầu khúc 1 rồi tiến cả lo và i. Gặp 2: đổi ra cuối, lùi hi,
// KHÔNG tiến i vì ô vừa đổi về chưa xét. Gặp 1: chỉ tiến i.
func sortColors(nums []int) {
	lo, i, hi := 0, 0, len(nums)-1
	for i <= hi {
		switch nums[i] {
		case 0:
			nums[lo], nums[i] = nums[i], nums[lo]
			lo++
			i++
		case 2:
			nums[i], nums[hi] = nums[hi], nums[i]
			hi--
		default:
			i++
		}
	}
}

// END SOLUTION

// bản sai để minh họa bẫy: tiến i cả sau khi đổi với hi
func sortColorsBuggy(nums []int) {
	lo, i, hi := 0, 0, len(nums)-1
	for i <= hi {
		if nums[i] == 0 {
			nums[lo], nums[i] = nums[i], nums[lo]
			lo++
		} else if nums[i] == 2 {
			nums[i], nums[hi] = nums[hi], nums[i]
			hi--
		}
		i++
	}
}

var seed int64 = 2024

func rnd(m int64) int64 {
	seed = seed * 48271 % 2147483647
	return seed % m
}

func check(c []int) bool {
	want := slices.Clone(c)
	slices.Sort(want)
	for _, f := range []func([]int){sortColorsCounting, sortColors} {
		a := slices.Clone(c)
		f(a)
		if !slices.Equal(a, want) {
			return false
		}
	}
	return true
}

func main() {
	cases := [][]int{
		{2, 0, 2, 1, 1, 0},
		{2, 0, 1},
		{0},
		{1},
		{2, 2, 2},
		{0, 0, 1, 1, 2, 2},
		{2, 1, 0},
		{1, 2, 0},
	}
	ok := 0
	for _, c := range cases {
		if check(c) {
			ok++
		} else {
			fmt.Println("sai ở", c)
		}
	}
	// Ca 9: 300 mảng ngẫu nhiên dài 1..300 (bộ sinh Park-Miller cố định).
	agree := true
	for t := 0; t < 300; t++ {
		a := make([]int, 1+rnd(300))
		for i := range a {
			a[i] = int(rnd(3))
		}
		if !check(a) {
			agree = false
			fmt.Println("lệch ở", a)
		}
	}
	if agree {
		ok++
	}
	// Ca 10: bản sai cho [1 0 2] với [1 2 0], đúng như phân tích ở trang bài.
	trap := []int{1, 2, 0}
	sortColorsBuggy(trap)
	fmt.Println("bản tiến i sau khi đổi với hi: [1 2 0] thành", trap)
	if slices.Equal(trap, []int{1, 0, 2}) {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+2)
}
