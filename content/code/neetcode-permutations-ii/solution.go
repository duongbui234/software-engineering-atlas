// LeetCode 47: Permutations II. Chạy: go run solution.go
package main

import (
	"fmt"
	"slices"
	"sort"
	"strings"
)

// BEGIN SOLUTION
// Cách 1: vét cạn. Sinh mọi hoán vị như bài Permutations, rồi bỏ trùng bằng một tập khóa.
func permuteUniqueBrute(nums []int) [][]int {
	seen := map[string]bool{}
	result := [][]int{}
	path := []int{}
	used := make([]bool, len(nums))
	var walk func()
	walk = func() {
		if len(path) == len(nums) {
			key := fmt.Sprint(path) // slice không làm khóa map được, chuỗi thì được
			if !seen[key] {
				seen[key] = true
				result = append(result, slices.Clone(path))
			}
			return
		}
		for i := range nums {
			if used[i] {
				continue
			}
			used[i] = true
			path = append(path, nums[i])
			walk()
			path = path[:len(path)-1]
			used[i] = false
		}
	}
	walk()
	return result
}

// Cách 2: sắp xếp, rồi trong một nhóm số bằng nhau chỉ dùng theo thứ tự trái sang phải.
func permuteUnique(nums []int) [][]int {
	a := slices.Clone(nums) // không sửa mảng của người gọi
	sort.Ints(a)
	result := [][]int{}
	path := []int{}
	used := make([]bool, len(a))
	var walk func()
	walk = func() {
		if len(path) == len(a) {
			result = append(result, slices.Clone(path))
			return
		}
		for i := range a {
			if used[i] {
				continue
			}
			// Bản sao bên trái chưa dùng: đặt a[i] ở đây sẽ lặp lại nhánh của nó.
			if i > 0 && a[i] == a[i-1] && !used[i-1] {
				continue
			}
			used[i] = true
			path = append(path, a[i])
			walk()
			path = path[:len(path)-1]
			used[i] = false
		}
	}
	walk()
	return result
}

// Cách 3: đếm số lần xuất hiện. Mỗi tầng thử mỗi giá trị khác nhau đúng một lần.
func permuteUniqueCount(nums []int) [][]int {
	count := map[int]int{}
	values := []int{} // giữ thứ tự riêng, vì duyệt map trong Go có thứ tự ngẫu nhiên
	for _, x := range nums {
		if count[x] == 0 {
			values = append(values, x)
		}
		count[x]++
	}
	result := [][]int{}
	path := []int{}
	var walk func()
	walk = func() {
		if len(path) == len(nums) {
			result = append(result, slices.Clone(path))
			return
		}
		for _, v := range values {
			if count[v] == 0 {
				continue
			}
			count[v]--
			path = append(path, v)
			walk()
			path = path[:len(path)-1]
			count[v]++ // trả lại một bản
		}
	}
	walk()
	return result
}

// END SOLUTION

func canon(perms [][]int) string {
	keys := make([]string, len(perms))
	for i, p := range perms {
		keys[i] = fmt.Sprint(p)
	}
	sort.Strings(keys)
	return strings.Join(keys, " | ")
}

func main() {
	cases := []struct {
		nums     []int
		expected [][]int
	}{
		{[]int{1, 1, 2}, [][]int{{1, 1, 2}, {1, 2, 1}, {2, 1, 1}}},
		{[]int{1, 2, 3}, [][]int{{1, 2, 3}, {1, 3, 2}, {2, 1, 3}, {2, 3, 1}, {3, 1, 2}, {3, 2, 1}}},
		{[]int{1}, [][]int{{1}}},
		{[]int{2, 2, 2}, [][]int{{2, 2, 2}}},
		{[]int{1, 1, 2, 2}, [][]int{{1, 1, 2, 2}, {1, 2, 1, 2}, {1, 2, 2, 1}, {2, 1, 1, 2}, {2, 1, 2, 1}, {2, 2, 1, 1}}},
		{[]int{3, 3, 0, 3}, [][]int{{0, 3, 3, 3}, {3, 0, 3, 3}, {3, 3, 0, 3}, {3, 3, 3, 0}}},
		{[]int{10, -10, 2}, [][]int{{-10, 10, 2}, {-10, 2, 10}, {10, -10, 2}, {10, 2, -10}, {2, -10, 10}, {2, 10, -10}}},
	}
	ok := 0
	for _, c := range cases {
		want := canon(c.expected)
		a, b, d := canon(permuteUnique(c.nums)), canon(permuteUniqueCount(c.nums)), canon(permuteUniqueBrute(c.nums))
		if a == want && b == want && d == want {
			ok++
		} else {
			fmt.Printf("sai ở %v\n", c.nums)
		}
	}
	// Ca 8: mảng 8 số có lặp: 8!/(3!·3!·2!) = 560 hoán vị, ba cách khớp nhau và không có hoán vị nào lặp.
	big := []int{-1, 2, -1, 2, 1, -1, 2, 1}
	r2 := permuteUnique(big)
	distinct := map[string]bool{}
	for _, p := range r2 {
		distinct[fmt.Sprint(p)] = true
	}
	if len(r2) == 560 && len(distinct) == 560 && canon(r2) == canon(permuteUniqueCount(big)) && canon(r2) == canon(permuteUniqueBrute(big)) {
		ok++
	} else {
		fmt.Printf("sai ở ca 8: %d hoán vị\n", len(r2))
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
