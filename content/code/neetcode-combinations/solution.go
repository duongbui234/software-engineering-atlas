// LeetCode 77: Combinations. Chạy: go run solution.go
package main

import (
	"fmt"
	"sort"
	"strings"
)

// BEGIN SOLUTION
// Cách 1: mặt nạ bit. Duyệt mọi tập con của 1..n, giữ tập có đúng k phần tử.
func combineBitmask(n, k int) [][]int {
	result := [][]int{}
	for mask := 0; mask < 1<<n; mask++ {
		pick := []int{}
		for j := 0; j < n; j++ {
			if mask&(1<<j) != 0 {
				pick = append(pick, j+1)
			}
		}
		if len(pick) == k {
			result = append(result, pick)
		}
	}
	return result
}

// Cách 2: quay lui. Ghi khi path đủ k số; nhánh con bắt đầu từ i + 1.
func combineBasic(n, k int) [][]int {
	result := [][]int{}
	path := []int{}
	var walk func(start int)
	walk = func(start int) {
		if len(path) == k {
			// Chép sang mảng mới: append(result, path) sẽ giữ chung mảng nền với path.
			result = append(result, append([]int(nil), path...))
			return
		}
		for i := start; i <= n; i++ {
			path = append(path, i)    // chọn
			walk(i + 1)               // đi sâu
			path = path[:len(path)-1] // gỡ lựa chọn
		}
	}
	walk(1)
	return result
}

// Cách 3: quay lui có cắt nhánh. Còn thiếu need = k - len(path) số,
// nên số đầu tiên chọn ở tầng này không được lớn hơn n - need + 1.
func combine(n, k int) [][]int {
	result := [][]int{}
	path := make([]int, 0, k)
	var walk func(start int)
	walk = func(start int) {
		need := k - len(path)
		if need == 0 {
			result = append(result, append([]int(nil), path...))
			return
		}
		for i := start; i <= n-need+1; i++ {
			path = append(path, i)
			walk(i + 1)
			path = path[:len(path)-1]
		}
	}
	walk(1)
	return result
}

// END SOLUTION

// ---- kiểm tra
func key(combos [][]int) string {
	parts := make([]string, len(combos))
	for i, c := range combos {
		parts[i] = fmt.Sprint(c)
	}
	sort.Strings(parts)
	return strings.Join(parts, "|")
}

func binom(n, k int) int {
	r := 1
	for i := 1; i <= k; i++ {
		r = r * (n - k + i) / i
	}
	return r
}

func main() {
	cases := []struct {
		n, k     int
		expected [][]int
	}{
		{4, 2, [][]int{{1, 2}, {1, 3}, {1, 4}, {2, 3}, {2, 4}, {3, 4}}},
		{1, 1, [][]int{{1}}},
		{5, 5, [][]int{{1, 2, 3, 4, 5}}},
		{4, 1, [][]int{{1}, {2}, {3}, {4}}},
		{5, 3, [][]int{{1, 2, 3}, {1, 2, 4}, {1, 2, 5}, {1, 3, 4}, {1, 3, 5}, {1, 4, 5}, {2, 3, 4}, {2, 3, 5}, {2, 4, 5}, {3, 4, 5}}},
	}
	ok := 0
	for _, c := range cases {
		want := key(c.expected)
		if key(combineBitmask(c.n, c.k)) == want && key(combineBasic(c.n, c.k)) == want && key(combine(c.n, c.k)) == want {
			ok++
		} else {
			fmt.Printf("sai ở n=%d, k=%d\n", c.n, c.k)
		}
	}
	// Ca 6: n = 20, k = 10. Đúng C(20, 10) = 184756 tổ hợp, mỗi tổ hợp tăng dần, không trùng.
	all := combine(20, 10)
	seen := map[string]bool{}
	increasing := true
	for _, c := range all {
		if len(c) != 10 {
			increasing = false
		}
		for i := 1; i < len(c); i++ {
			if c[i-1] >= c[i] {
				increasing = false
			}
		}
		seen[fmt.Sprint(c)] = true
	}
	if len(all) == 184756 && len(seen) == 184756 && increasing && len(combineBasic(20, 10)) == 184756 {
		ok++
	} else {
		fmt.Println("sai ở n=20, k=10")
	}
	// Ca 7: ba cách khớp nhau với mọi 1 ≤ k ≤ n ≤ 10, và số tổ hợp bằng C(n, k).
	agree := true
	for n := 1; n <= 10; n++ {
		for k := 1; k <= n; k++ {
			a := combine(n, k)
			if len(a) != binom(n, k) || key(combineBasic(n, k)) != key(a) || key(combineBitmask(n, k)) != key(a) {
				agree = false
			}
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+2)
}
