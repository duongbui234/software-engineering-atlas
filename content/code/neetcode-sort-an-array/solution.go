// LeetCode 912: Sort an Array. Chạy: go run solution.go
package main

import (
	"fmt"
	"math/rand"
	"slices"
)

// BEGIN SOLUTION
// Cách 1: merge sort. Chia đôi tới đoạn 1 phần tử, rồi trộn hai nửa đã sắp.
// Dùng chung một mảng phụ `buf` cho mọi lần trộn: O(n) bộ nhớ phụ, ổn định.
func mergeSort(nums []int) []int {
	buf := make([]int, len(nums))
	var sort func(lo, hi int) // sắp nums[lo:hi]
	sort = func(lo, hi int) {
		if hi-lo < 2 {
			return
		}
		mid := (lo + hi) / 2
		sort(lo, mid)
		sort(mid, hi)
		i, j, k := lo, mid, lo
		for i < mid && j < hi {
			if nums[i] <= nums[j] { // <= giữ ổn định
				buf[k] = nums[i]
				i++
			} else {
				buf[k] = nums[j]
				j++
			}
			k++
		}
		k += copy(buf[k:], nums[i:mid])
		copy(buf[k:], nums[j:hi])
		copy(nums[lo:hi], buf[lo:hi])
	}
	sort(0, len(nums))
	return nums
}

// Cách 2: heap sort. Dựng max-heap ngay trên mảng, rồi lần lượt đổi đỉnh (lớn nhất)
// về cuối và vun lại phần còn lại. O(n log n) trong mọi trường hợp, O(1) bộ nhớ phụ.
func heapSort(nums []int) []int {
	n := len(nums)
	siftDown := func(i, size int) {
		for {
			l, r, big := 2*i+1, 2*i+2, i
			if l < size && nums[l] > nums[big] {
				big = l
			}
			if r < size && nums[r] > nums[big] {
				big = r
			}
			if big == i {
				return
			}
			nums[i], nums[big] = nums[big], nums[i]
			i = big
		}
	}
	for i := n/2 - 1; i >= 0; i-- { // heapify O(n)
		siftDown(i, n)
	}
	for end := n - 1; end > 0; end-- {
		nums[0], nums[end] = nums[end], nums[0]
		siftDown(0, end)
	}
	return nums
}

// Cách 3: quicksort chốt ngẫu nhiên, phân hoạch ba phần (< chốt | = chốt | > chốt).
// Chốt ngẫu nhiên chặn input đã sắp; khúc "= chốt" chặn input toàn số trùng.
// Đệ quy vào khúc nhỏ, vòng lặp cho khúc lớn: ngăn xếp gọi sâu tối đa O(log n).
func quickSort(nums []int) []int {
	var sort func(lo, hi int) // sắp nums[lo..hi]
	sort = func(lo, hi int) {
		for lo < hi {
			pivot := nums[lo+rand.Intn(hi-lo+1)]
			lt, i, gt := lo, lo, hi
			for i <= gt {
				x := nums[i]
				if x < pivot {
					nums[i], nums[lt] = nums[lt], x
					lt++
					i++
				} else if x > pivot {
					nums[i], nums[gt] = nums[gt], x
					gt-- // i đứng yên: ô vừa đổi về chưa xét
				} else {
					i++
				}
			}
			// [lo, lt) < chốt, [lt, gt] = chốt, (gt, hi] > chốt
			if lt-lo < hi-gt {
				sort(lo, lt-1)
				lo = gt + 1
			} else {
				sort(gt+1, hi)
				hi = lt - 1
			}
		}
	}
	sort(0, len(nums)-1)
	return nums
}

// Cách 4: counting sort. Giá trị chỉ từ -50000 tới 50000, nên đếm số lần mỗi giá trị
// xuất hiện rồi ghi lại theo thứ tự. O(n + K) với K = 100001, không so sánh nào.
func countingSort(nums []int) []int {
	const offset = 50000
	var count [2*offset + 1]int
	for _, x := range nums {
		count[x+offset]++
	}
	k := 0
	for v, c := range count {
		for ; c > 0; c-- {
			nums[k] = v - offset
			k++
		}
	}
	return nums
}

// END SOLUTION

var seed int64 = 2024

func rnd(m int64) int64 {
	seed = seed * 48271 % 2147483647
	return seed % m
}

func main() {
	cases := [][]int{
		{5, 2, 3, 1},
		{5, 1, 1, 2, 0, 0},
		{7},
		{3, 3, 3, 3, 3},
		{1, 2, 3, 4, 5, 6},
		{6, 5, 4, 3, 2, 1},
		{50000, -50000, 0, -1, 1, 50000, -50000},
		{2, 1},
	}
	methods := []func([]int) []int{mergeSort, heapSort, quickSort, countingSort}
	allMatch := func(a []int) bool {
		want := slices.Clone(a)
		slices.Sort(want)
		for _, f := range methods {
			if !slices.Equal(f(slices.Clone(a)), want) {
				return false
			}
		}
		return true
	}
	ok := 0
	for _, c := range cases {
		if allMatch(c) {
			ok++
		} else {
			fmt.Println("sai ở", c)
		}
	}
	// Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), cả bốn cách khớp với slices.Sort.
	agree := true
	for t := 0; t < 300; t++ {
		n := 1 + rnd(60)
		rng := 1 + rnd(100001)
		a := make([]int, n)
		for i := range a {
			a[i] = int(rnd(rng) - rng/2)
		}
		if !allMatch(a) {
			agree = false
			fmt.Println("lệch ở", a)
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
