// LeetCode 978: Longest Turbulent Subarray. Chạy: go run solution.go
package main

import "fmt"

// BEGIN SOLUTION
// So sánh hai số: 1 nếu a > b, -1 nếu a < b, 0 nếu bằng.
// Không nhân hai hiệu (a-b)*(c-d): int 64 bit chứa vừa, nhưng đổi sang int32 là tràn.
func cmp(a, b int) int {
	if a > b {
		return 1
	}
	if a < b {
		return -1
	}
	return 0
}

// Cách 1: vét cạn. Từ mỗi điểm đầu, kéo dài tới khi chiều so sánh không còn đổi dấu.
func bruteForce(arr []int) int {
	n := len(arr)
	best := 1
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			c := cmp(arr[j], arr[j-1])
			if c == 0 {
				break // hai số bằng nhau thì không có chiều nào
			}
			if j >= i+2 && c == cmp(arr[j-1], arr[j-2]) {
				break // cùng chiều với cặp trước
			}
			best = max(best, j-i+1)
		}
	}
	return best
}

// Cách 2: hai bộ đếm. up = đoạn dài nhất kết thúc ở i với bước cuối đi lên, down = đi xuống.
func upDown(arr []int) int {
	up, down, best := 1, 1, 1
	for i := 1; i < len(arr); i++ {
		switch {
		case arr[i] > arr[i-1]:
			up, down = down+1, 1 // bước lên nối sau một đoạn kết thúc bằng bước xuống
		case arr[i] < arr[i-1]:
			up, down = 1, up+1
		default:
			up, down = 1, 1 // bằng nhau: không đoạn nào vượt qua được chỗ này
		}
		best = max(best, up, down)
	}
	return best
}

// Cách 3: cửa sổ khởi động lại. start là đầu đoạn đang sống; gãy thì dời start.
func maxTurbulenceSize(arr []int) int {
	start, best := 0, 1
	for i := 1; i < len(arr); i++ {
		c := cmp(arr[i], arr[i-1])
		if c == 0 {
			start = i // gãy ở chính i: đoạn mới chỉ có arr[i]
		} else if i >= 2 && c == cmp(arr[i-1], arr[i-2]) {
			start = i - 1 // cùng chiều: giữ cặp cuối
		}
		best = max(best, i-start+1)
	}
	return best
}

// END SOLUTION

// ---- kiểm tra
func main() {
	cases := []struct {
		arr      []int
		expected int
	}{
		{[]int{9, 4, 2, 10, 7, 8, 8, 1, 9}, 5},
		{[]int{4, 8, 12, 16}, 2},
		{[]int{100}, 1},
		{[]int{5, 5, 5}, 1},
		{[]int{2, 2, 1}, 2},
		{[]int{0, 1, 0, 1, 0, 1}, 6},
		{[]int{1000000000, 0, 1000000000, 0}, 4},
	}
	ok := 0
	for _, c := range cases {
		a, b, d := bruteForce(c.arr), upDown(c.arr), maxTurbulenceSize(c.arr)
		if a == c.expected && b == c.expected && d == c.expected {
			ok++
		} else {
			fmt.Println("sai ở", c.arr, a, b, d)
		}
	}
	// Ca 8: ba cách khớp nhau trên 500 mảng ngẫu nhiên (sinh số giả ngẫu nhiên cố định).
	seed := 12345
	rand := func() int { seed = seed * 48271 % 2147483647; return seed } // Park-Miller
	agree := true
	for t := 0; t < 500; t++ {
		n := 1 + rand()%12
		arr := make([]int, n)
		for i := range arr {
			arr[i] = rand() % 4
		}
		r := bruteForce(arr)
		if upDown(arr) != r || maxTurbulenceSize(arr) != r {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
