// LeetCode 135: Candy. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: vét cạn. Bắt đầu mỗi em 1 kẹo, quét trái sang phải và sửa mọi chỗ sai
// cho tới khi một lượt quét không đổi gì. Mỗi lượt chỉ nâng lên mức tối thiểu.
func candyBrute(ratings []int) int {
	n := len(ratings)
	c := make([]int, n)
	for i := range c {
		c[i] = 1
	}
	changed := true
	for changed {
		changed = false
		for i := 0; i < n; i++ {
			if i > 0 && ratings[i] > ratings[i-1] && c[i] <= c[i-1] {
				c[i] = c[i-1] + 1
				changed = true
			}
			if i < n-1 && ratings[i] > ratings[i+1] && c[i] <= c[i+1] {
				c[i] = c[i+1] + 1
				changed = true
			}
		}
	}
	total := 0
	for _, v := range c {
		total += v
	}
	return total
}

// Cách 2: hai lượt. Lượt trái → phải lo luật với hàng xóm trái,
// lượt phải → trái lo luật với hàng xóm phải, giữ max của hai đòi hỏi.
func candy(ratings []int) int {
	n := len(ratings)
	c := make([]int, n)
	for i := range c {
		c[i] = 1 // make() cho toàn số 0, phải tự đặt 1
	}
	for i := 1; i < n; i++ {
		if ratings[i] > ratings[i-1] {
			c[i] = c[i-1] + 1
		}
	}
	for i := n - 2; i >= 0; i-- {
		if ratings[i] > ratings[i+1] {
			c[i] = max(c[i], c[i+1]+1)
		}
	}
	total := 0
	for _, v := range c {
		total += v
	}
	return total
}

// Cách 3: một lượt, O(1) bộ nhớ. Đếm độ dài dốc lên (up) và dốc xuống (down);
// peak nhớ độ cao đỉnh, để biết khi nào dốc xuống dài tới mức phải nâng đỉnh.
func candyOnePass(ratings []int) int {
	n := len(ratings)
	if n == 0 {
		return 0
	}
	total, up, down, peak := 1, 0, 0, 0
	for i := 1; i < n; i++ {
		switch {
		case ratings[i] > ratings[i-1]:
			up++
			peak, down = up, 0
			total += 1 + up
		case ratings[i] == ratings[i-1]:
			up, down, peak = 0, 0, 0
			total++
		default:
			up = 0
			down++
			// cả dốc xuống được nâng thêm 1; đỉnh chỉ phải nâng khi down vượt peak
			total += 1 + down
			if peak >= down {
				total--
			}
		}
	}
	return total
}

// END SOLUTION

var seed = 2024

func rand(m int) int {
	seed = seed * 48271 % 2147483647
	return seed % m
}

func main() {
	cases := []struct {
		r        []int
		expected int
	}{
		{[]int{7}, 1},
		{[]int{2, 2}, 2},
		{[]int{1, 3, 2}, 4},
		{[]int{5, 4, 3, 2, 1}, 15},
		{[]int{1, 2, 3, 4, 5}, 15},
		{[]int{1, 3, 4, 5, 2}, 11},
		{[]int{4, 2, 6, 6, 1}, 8},
		{[]int{1, 6, 10, 8, 7, 3, 2}, 18},
	}
	ok := 0
	for _, tc := range cases {
		a, b, c := candyBrute(tc.r), candy(tc.r), candyOnePass(tc.r)
		if a == tc.expected && b == tc.expected && c == tc.expected {
			ok++
		} else {
			fmt.Printf("sai ở %v: %d %d %d\n", tc.r, a, b, c)
		}
	}
	// Ca 9: 300 mảng ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
	agree := true
	for t := 0; t < 300; t++ {
		r := make([]int, 1+rand(12))
		for k := range r {
			r[k] = rand(5)
		}
		a := candyBrute(r)
		if candy(r) != a || candyOnePass(r) != a {
			agree = false
			fmt.Printf("lệch ở %v\n", r)
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
