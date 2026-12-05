package main

import "fmt"

const limit = 2147483647

// Cách 1: vét cạn. Thử từng số làm số hạng đầu, rồi đếm phần còn lại.
func countBrute(nums []int, target int) int {
	if target == 0 {
		return 1
	}
	ways := 0
	for _, x := range nums {
		if x <= target {
			ways += countBrute(nums, target-x)
		}
	}
	return ways
}

// Cách 2: đệ quy có nhớ, chỉ đi qua các ô mà đích thật sự cần.
func countMemo(nums []int, target int, seen map[int]int) int {
	if target == 0 {
		return 1
	}
	if v, ok := seen[target]; ok {
		return v
	}
	ways := 0
	for _, x := range nums {
		if x <= target {
			ways += countMemo(nums, target-x, seen)
		}
	}
	seen[target] = ways
	return ways
}

// Cách 3: điền bảng từ tổng 0 lên. Vòng tổng ở ngoài, vì số cuối của dãy có thể là bất kỳ số nào.
func combinationSum4(nums []int, target int) int {
	ways := make([]int, target+1)
	ways[0] = 1
	for total := 1; total <= target; total++ {
		for _, x := range nums {
			if x <= total {
				ways[total] = min(limit, ways[total]+ways[total-x])
			}
		}
	}
	return ways[target]
}

func main() {
	tens := make([]int, 0, 100)
	for i := 1; i <= 99; i++ {
		tens = append(tens, 10*i)
	}
	cases := []struct {
		nums           []int
		target, expect int
	}{
		{[]int{1, 2, 3}, 4, 7},
		{[]int{9}, 3, 0},
		{[]int{3, 4}, 12, 2},
		{[]int{2, 5, 7}, 10, 2},
		{[]int{1}, 1, 1},
		{[]int{5, 1, 8}, 20, 270},
		{[]int{4, 2, 1}, 32, 39882198},
		{append(tens, 111), 999, 1},
	}
	ok := 0
	for _, c := range cases {
		good := combinationSum4(c.nums, c.target) == c.expect &&
			countMemo(c.nums, c.target, map[int]int{}) == c.expect
		if c.target <= 20 {
			good = good && countBrute(c.nums, c.target) == c.expect
		}
		if good {
			ok++
		} else {
			fmt.Println("sai:", c.nums, c.target)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
