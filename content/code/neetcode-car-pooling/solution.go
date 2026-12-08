// LeetCode 1094: Car Pooling. Chạy: go run solution.go
package main

import (
	"fmt"
	"sort"
)

// BEGIN SOLUTION
// Cách 1: vét cạn. Ở mỗi cây số từ 0 tới điểm xa nhất, cộng số khách của mọi chuyến
// đang ngồi trên xe (from ≤ km < to). Khách xuống ở `to` nên không tính ở cây số đó.
func carPoolingBrute(trips [][]int, capacity int) bool {
	far := 0
	for _, t := range trips {
		far = max(far, t[2])
	}
	for km := 0; km < far; km++ {
		load := 0
		for _, t := range trips {
			if t[1] <= km && km < t[2] {
				load += t[0]
			}
		}
		if load > capacity {
			return false
		}
	}
	return true
}

// Cách 2: đường quét. Mỗi chuyến thành hai sự kiện (from, +p) và (to, −p),
// sắp theo (vị trí, thay đổi) để ở cùng vị trí khách xuống trước, khách lên sau.
func carPoolingSweep(trips [][]int, capacity int) bool {
	events := make([][2]int, 0, 2*len(trips))
	for _, t := range trips {
		events = append(events, [2]int{t[1], t[0]}, [2]int{t[2], -t[0]})
	}
	sort.Slice(events, func(i, j int) bool {
		if events[i][0] != events[j][0] {
			return events[i][0] < events[j][0]
		}
		return events[i][1] < events[j][1]
	})
	load := 0
	for _, e := range events {
		load += e[1]
		if load > capacity {
			return false
		}
	}
	return true
}

// Cách 3: mảng hiệu. Vị trí chỉ từ 0 tới 1000, nên ghi +p ở from, −p ở to,
// rồi cộng dồn từ trái sang: tổng dồn ở km chính là số khách đang ngồi.
func carPooling(trips [][]int, capacity int) bool {
	var diff [1001]int // mảng cố định, mọi ô bắt đầu bằng 0
	for _, t := range trips {
		diff[t[1]] += t[0]
		diff[t[2]] -= t[0]
	}
	load := 0
	for _, d := range diff {
		load += d
		if load > capacity {
			return false
		}
	}
	return true
}

// END SOLUTION

var seed int64 = 2024

func rand(m int64) int {
	seed = seed * 48271 % 2147483647
	return int(seed % m)
}

func main() {
	type tc struct {
		trips    [][]int
		cap      int
		expected bool
	}
	cases := []tc{
		{[][]int{{2, 1, 5}, {3, 5, 7}}, 3, true},
		{[][]int{{2, 1, 5}, {3, 4, 7}}, 4, false},
		{[][]int{{2, 1, 5}, {3, 4, 7}}, 5, true},
		{[][]int{{5, 0, 1000}}, 5, true},
		{[][]int{{5, 0, 1000}}, 4, false},
		{[][]int{{3, 2, 7}, {3, 7, 9}, {8, 3, 9}}, 11, true},
		{[][]int{{9, 0, 1}, {3, 3, 7}}, 4, false},
		{[][]int{{1, 1, 2}, {1, 1, 2}, {1, 1, 2}}, 3, true},
		{[][]int{{1, 1, 2}, {1, 1, 2}, {1, 1, 2}}, 2, false},
	}
	ok := 0
	for _, c := range cases {
		a, b, d := carPoolingBrute(c.trips, c.cap), carPoolingSweep(c.trips, c.cap), carPooling(c.trips, c.cap)
		if a == c.expected && b == c.expected && d == c.expected {
			ok++
		} else {
			fmt.Println("sai ở", c.trips, "cap =", c.cap, a, b, d)
		}
	}
	// Ca 10: 300 bộ chuyến ngẫu nhiên (bộ sinh Park-Miller cố định), ba cách khớp nhau.
	agree := true
	for t := 0; t < 300; t++ {
		k := 1 + rand(6)
		trips := [][]int{}
		for i := 0; i < k; i++ {
			from := rand(20)
			p := 1 + rand(5)
			trips = append(trips, []int{p, from, from + 1 + rand(10)})
		}
		capacity := 1 + rand(12)
		a := carPoolingBrute(trips, capacity)
		if carPoolingSweep(trips, capacity) != a || carPooling(trips, capacity) != a {
			agree = false
			fmt.Println("lệch ở", trips, "cap =", capacity)
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
