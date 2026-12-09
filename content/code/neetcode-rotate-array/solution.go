// LeetCode 189: Rotate Array. Chạy: go run solution.go
package main

import (
	"fmt"
	"slices"
)

// BEGIN SOLUTION
// Cách 1: xoay từng bước, k lần. Mỗi bước nhấc số cuối, dời cả mảng sang phải một ô
// rồi đặt số đó vào đầu. O(n · k) thời gian, O(1) bộ nhớ phụ.
func rotateStep(nums []int, k int) {
	n := len(nums)
	k %= n
	for s := 0; s < k; s++ {
		last := nums[n-1]
		for i := n - 1; i > 0; i-- {
			nums[i] = nums[i-1]
		}
		nums[0] = last
	}
}

// Cách 2: mảng phụ. Số ở ô i đi tới ô (i + k) % n, rồi chép ngược vào nums.
// O(n) thời gian, O(n) bộ nhớ phụ.
func rotateCopy(nums []int, k int) {
	n := len(nums)
	out := make([]int, n)
	for i, v := range nums {
		out[(i+k)%n] = v
	}
	copy(nums, out) // gán `nums = out` chỉ đổi slice header cục bộ
}

// Cách 3: ba lần đảo. Đảo cả mảng, rồi đảo k số đầu, rồi đảo n − k số còn lại.
// O(n) thời gian, O(1) bộ nhớ phụ.
func reverse(nums []int, lo, hi int) {
	for lo < hi {
		nums[lo], nums[hi] = nums[hi], nums[lo]
		lo++
		hi--
	}
}

func rotate(nums []int, k int) {
	n := len(nums)
	k %= n // k có thể lớn hơn n; xoay n bước là về chỗ cũ
	reverse(nums, 0, n-1)
	reverse(nums, 0, k-1)
	reverse(nums, k, n-1)
}

// Cách 4: đi theo vòng. Cầm số ở ô start, đặt nó vào ô (start + k) % n, cầm số bị đẩy ra,
// cứ thế tới khi về lại start. Có gcd(n, k) vòng như vậy; đếm đủ n lần đặt là xong.
func rotateCycles(nums []int, k int) {
	n := len(nums)
	k %= n
	moved := 0
	for start := 0; moved < n; start++ {
		cur, carry := start, nums[start]
		for {
			next := (cur + k) % n
			nums[next], carry = carry, nums[next]
			cur = next
			moved++
			if cur == start {
				break
			}
		}
	}
}

// END SOLUTION

func main() {
	cases := []struct {
		nums     []int
		k        int
		expected []int
	}{
		{[]int{1, 2, 3, 4, 5, 6, 7}, 3, []int{5, 6, 7, 1, 2, 3, 4}},
		{[]int{-1, -100, 3, 99}, 2, []int{3, 99, -1, -100}},
		{[]int{1}, 0, []int{1}},
		{[]int{1}, 5, []int{1}},
		{[]int{1, 2}, 3, []int{2, 1}},
		{[]int{1, 2, 3, 4, 5, 6}, 6, []int{1, 2, 3, 4, 5, 6}},
		{[]int{1, 2, 3, 4, 5, 6}, 2, []int{5, 6, 1, 2, 3, 4}},
		{[]int{1, 2, 3, 4, 5, 6}, 4, []int{3, 4, 5, 6, 1, 2}},
		{[]int{1, 2, 3, 4, 5, 6, 7, 8, 9}, 100000, []int{9, 1, 2, 3, 4, 5, 6, 7, 8}},
	}
	fns := []func([]int, int){rotateStep, rotateCopy, rotate, rotateCycles}
	run := func(f func([]int, int), nums []int, k int) []int {
		a := slices.Clone(nums)
		f(a, k)
		return a
	}
	ok := 0
	for _, c := range cases {
		good := true
		for _, f := range fns {
			if !slices.Equal(run(f, c.nums, c.k), c.expected) {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Printf("sai ở %v, k=%d\n", c.nums, c.k)
		}
	}
	// Ca 10: 500 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), bốn cách khớp nhau.
	seed := int64(2024)
	rand := func(m int) int {
		seed = seed * 48271 % 2147483647
		return int(seed % int64(m))
	}
	agree := true
	for t := 0; t < 500; t++ {
		n := 1 + rand(15)
		nums := make([]int, n)
		for i := range nums {
			nums[i] = rand(100)
		}
		k := rand(40)
		first := run(fns[0], nums, k)
		for _, f := range fns[1:] {
			if !slices.Equal(run(f, nums, k), first) {
				agree = false
				fmt.Printf("lệch ở %v, k=%d\n", nums, k)
			}
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
