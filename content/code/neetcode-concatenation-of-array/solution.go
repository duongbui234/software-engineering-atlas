// LeetCode 1929: Concatenation of Array. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Đề: trả về mảng ans dài 2n, ans[i] = nums[i] và ans[i + n] = nums[i].

// Cách 1: append có sẵn, nhưng vào một slice mới để không đụng mảng của nums.
func concatBuiltin(nums []int) []int {
	ans := make([]int, 0, 2*len(nums))
	ans = append(ans, nums...)
	return append(ans, nums...)
}

// Cách 2: append từng phần tử vào slice rỗng đang lớn dần, hai lượt.
func concatPush(nums []int) []int {
	var ans []int
	for pass := 0; pass < 2; pass++ {
		for _, x := range nums {
			ans = append(ans, x)
		}
	}
	return ans
}

// Cách 3: cấp phát trước 2n ô, một vòng lặp ghi hai ô cùng lúc.
func concatIndex(nums []int) []int {
	n := len(nums)
	ans := make([]int, 2*n)
	for i, x := range nums {
		ans[i] = x
		ans[i+n] = x
	}
	return ans
}

// Tổng quát: k bản sao. Ô j của kết quả lấy từ nums[j % n].
func repeatK(nums []int, k int) []int {
	n := len(nums)
	ans := make([]int, k*n)
	for j := range ans {
		ans[j] = nums[j%n]
	}
	return ans
}

// END SOLUTION

func isConcat(nums, ans []int, k int) bool {
	n := len(nums)
	if len(ans) != k*n {
		return false
	}
	for r := 0; r < k; r++ {
		for i := 0; i < n; i++ {
			if ans[r*n+i] != nums[i] {
				return false
			}
		}
	}
	return true
}

var seed int64 = 1929

func rnd(lo, hi int) int {
	seed = (seed*1103515245 + 12345) % 2147483648
	return lo + int(seed%int64(hi-lo+1))
}

func main() {
	cases := [][]int{{1, 2, 1}, {1, 3, 2, 1}, {7}, {1000, 1, 1000}}
	for t := 0; t < 10; t++ {
		n := rnd(1, 1000)
		a := make([]int, n)
		for i := range a {
			a[i] = rnd(1, 1000)
		}
		cases = append(cases, a)
	}
	ok := 0
	for _, nums := range cases {
		before := append([]int(nil), nums...)
		if isConcat(nums, concatBuiltin(nums), 2) &&
			isConcat(nums, concatPush(nums), 2) &&
			isConcat(nums, concatIndex(nums), 2) &&
			isConcat(nums, repeatK(nums, 2), 2) &&
			isConcat(nums, repeatK(nums, 3), 3) &&
			isConcat(before, nums, 1) {
			ok++
		}
	}

	// Bẫy: append(nums, nums...) dùng chung mảng bên dưới khi nums còn dư sức chứa.
	backing := make([]int, 3, 6)
	copy(backing, []int{1, 2, 3})
	shared := append(backing, backing...)
	shared[0] = 99
	fmt.Printf("cap 6: append(nums, nums...) rồi sửa ô 0 của kết quả, nums = %v\n", backing)
	tight := []int{1, 2, 3}
	fresh := append(tight, tight...)
	fresh[0] = 99
	fmt.Printf("cap 3: append(nums, nums...) rồi sửa ô 0 của kết quả, nums = %v\n", tight)

	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
