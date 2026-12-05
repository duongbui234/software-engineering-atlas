// LeetCode 1137: N-th Tribonacci Number. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: vét cạn, gọi thẳng theo công thức. Số lời gọi tăng theo cấp số mũ.
func bruteForce(n int) int {
	if n == 0 {
		return 0
	}
	if n <= 2 {
		return 1
	}
	return bruteForce(n-1) + bruteForce(n-2) + bruteForce(n-3)
}

// Cách 2: memoization, mỗi n chỉ tính một lần.
func memoized(n int, memo map[int]int) int {
	if n == 0 {
		return 0
	}
	if n <= 2 {
		return 1
	}
	if v, ok := memo[n]; ok {
		return v
	}
	v := memoized(n-1, memo) + memoized(n-2, memo) + memoized(n-3, memo)
	memo[n] = v
	return v
}

// Cách 3: điền bảng từ dưới lên.
func tabulated(n int) int {
	t := []int{0, 1, 1}
	for i := 3; i <= n; i++ {
		t = append(t, t[i-1]+t[i-2]+t[i-3])
	}
	return t[n]
}

// Cách 4: giữ ba số gần nhất. O(n) thời gian, O(1) bộ nhớ.
func tribonacci(n int) int {
	if n == 0 {
		return 0
	}
	a, b, c := 0, 1, 1 // T(i-3), T(i-2), T(i-1) trước lượt i
	for i := 3; i <= n; i++ {
		a, b, c = b, c, a+b+c // vế phải tính xong mới gán
	}
	return c
}
// END SOLUTION

// ---- kiểm tra
func main() {
	cases := [][2]int{{0, 0}, {1, 1}, {2, 1}, {4, 4}, {25, 1389537}, {37, 2082876103}}
	ok := 0
	for _, cs := range cases {
		n, expected := cs[0], cs[1]
		good := memoized(n, map[int]int{}) == expected && tabulated(n) == expected && tribonacci(n) == expected
		if n <= 25 && bruteForce(n) != expected {
			good = false
		}
		if good {
			ok++
		} else {
			fmt.Println("sai ở n =", n)
		}
	}
	// Ca 7: mọi cách khớp nhau trên toàn bộ miền 0..37 (vét cạn tới 25).
	agree := true
	for n := 0; n <= 37; n++ {
		r := tribonacci(n)
		if memoized(n, map[int]int{}) != r || tabulated(n) != r || (n <= 25 && bruteForce(n) != r) {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
