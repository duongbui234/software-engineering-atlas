// Ga ARR-08: sắp xếp và đổi chỗ tại chỗ. Bốn bài, mỗi bài chỉ dùng O(1) bộ nhớ phụ ngoài mảng đầu vào.
package main

import (
	"fmt"
	"slices"
)

// 75. Sort Colors (bài neo): [0, lo) là 0, [lo, mid) là 1, [mid, hi] chưa xét, (hi, n) là 2.
func sortColors(a []int) {
	lo, mid, hi := 0, 0, len(a)-1
	for mid <= hi {
		switch a[mid] {
		case 0:
			a[lo], a[mid] = a[mid], a[lo]
			lo++
			mid++
		case 1:
			mid++
		default:
			a[mid], a[hi] = a[hi], a[mid]
			hi-- // không tăng mid: số vừa đổi về chưa được xét
		}
	}
}

func siftDown(a []int, i, size int) {
	for {
		big, l, r := i, 2*i+1, 2*i+2
		if l < size && a[l] > a[big] {
			big = l
		}
		if r < size && a[r] > a[big] {
			big = r
		}
		if big == i {
			return
		}
		a[i], a[big] = a[big], a[i]
		i = big
	}
}

// 912. Sort an Array: heap sort.
func sortArray(a []int) []int {
	for i := len(a)/2 - 1; i >= 0; i-- {
		siftDown(a, i, len(a))
	}
	for end := len(a) - 1; end > 0; end-- {
		a[0], a[end] = a[end], a[0]
		siftDown(a, 0, end)
	}
	return a
}

// 41. First Missing Positive: giá trị v trong [1, n] thuộc về ô v − 1.
func firstMissingPositive(a []int) int {
	n := len(a)
	for i := 0; i < n; i++ {
		for a[i] >= 1 && a[i] <= n && a[a[i]-1] != a[i] {
			j := a[i] - 1
			a[i], a[j] = a[j], a[i]
		}
	}
	for i := 0; i < n; i++ {
		if a[i] != i+1 {
			return i + 1
		}
	}
	return n + 1
}

func reverse(a []int, i, j int) {
	for ; i < j; i, j = i+1, j-1 {
		a[i], a[j] = a[j], a[i]
	}
}

// 189. Rotate Array: ba lần đảo.
func rotate(a []int, k int) {
	n := len(a)
	k %= n
	reverse(a, 0, n-1)
	reverse(a, 0, k-1)
	reverse(a, k, n-1)
}

func main() {
	ok, total := 0, 0
	check := func(good bool) {
		total++
		if good {
			ok++
		}
	}
	colors := func(a []int) []int { sortColors(a); return a }
	rot := func(a []int, k int) []int { rotate(a, k); return a }
	check(slices.Equal(colors([]int{2, 0, 2, 1, 1, 0}), []int{0, 0, 1, 1, 2, 2}))
	check(slices.Equal(colors([]int{2, 0, 1}), []int{0, 1, 2}))
	check(slices.Equal(colors([]int{0}), []int{0}))
	check(slices.Equal(colors([]int{1, 1, 1}), []int{1, 1, 1}))
	check(slices.Equal(colors([]int{2, 2, 0, 0}), []int{0, 0, 2, 2}))
	check(slices.Equal(sortArray([]int{5, 2, 3, 1}), []int{1, 2, 3, 5}))
	check(slices.Equal(sortArray([]int{5, 1, 1, 2, 0, 0}), []int{0, 0, 1, 1, 2, 5}))
	check(slices.Equal(sortArray([]int{-3, 7, -3, 0}), []int{-3, -3, 0, 7}))
	check(slices.Equal(sortArray([]int{1}), []int{1}))
	check(firstMissingPositive([]int{1, 2, 0}) == 3)
	check(firstMissingPositive([]int{3, 4, -1, 1}) == 2)
	check(firstMissingPositive([]int{7, 8, 9, 11, 12}) == 1)
	check(firstMissingPositive([]int{1, 1}) == 2)
	check(firstMissingPositive([]int{2, 1}) == 3)
	check(slices.Equal(rot([]int{1, 2, 3, 4, 5, 6, 7}, 3), []int{5, 6, 7, 1, 2, 3, 4}))
	check(slices.Equal(rot([]int{-1, -100, 3, 99}, 2), []int{3, 99, -1, -100}))
	check(slices.Equal(rot([]int{1, 2}, 5), []int{2, 1}))
	check(slices.Equal(rot([]int{1}, 0), []int{1}))
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
