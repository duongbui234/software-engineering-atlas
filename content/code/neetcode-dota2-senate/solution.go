// LeetCode 649: Dota2 Senate. Chạy: go run solution.go
package main

import (
	"fmt"
	"strings"
)

// BEGIN SOLUTION
// Cách 1: mô phỏng thẳng. Đi vòng quanh bàn; ai còn quyền thì cấm
// đối thủ còn sống gần nhất phía sau mình (quét vòng tròn). O(n²).
func predictPartyVictoryBrute(senate string) string {
	n := len(senate)
	alive := make([]bool, n)
	for i := range alive {
		alive[i] = true
	}
	radiant := strings.Count(senate, "R")
	dire := n - radiant
	for i := 0; ; i = (i + 1) % n {
		if !alive[i] {
			continue
		}
		mine := senate[i]
		if (mine == 'R' && dire == 0) || (mine == 'D' && radiant == 0) {
			if mine == 'R' {
				return "Radiant"
			}
			return "Dire"
		}
		j := (i + 1) % n
		for !alive[j] || senate[j] == mine {
			j = (j + 1) % n
		}
		alive[j] = false
		if mine == 'R' {
			dire--
		} else {
			radiant--
		}
	}
}

// Cách 2: hai hàng đợi chỉ số. Người có lượt sớm hơn cấm người kia,
// rồi xếp lại cuối hàng với chỉ số + n (lượt của vòng sau). O(n).
func predictPartyVictory(senate string) string {
	n := len(senate)
	var r, d []int
	for i := 0; i < n; i++ {
		if senate[i] == 'R' {
			r = append(r, i)
		} else {
			d = append(d, i)
		}
	}
	for len(r) > 0 && len(d) > 0 {
		a, b := r[0], d[0]
		r, d = r[1:], d[1:] // cắt đầu slice: O(1), append sẽ cấp mảng mới khi cần
		if a < b {
			r = append(r, a+n)
		} else {
			d = append(d, b+n)
		}
	}
	if len(r) > 0 {
		return "Radiant"
	}
	return "Dire"
}

// END SOLUTION

var seed = 2024

func rand(m int) int {
	seed = seed * 48271 % 2147483647
	return seed % m
}

func main() {
	cases := []struct{ s, expected string }{
		{"R", "Radiant"},
		{"D", "Dire"},
		{"RD", "Radiant"},
		{"RDD", "Dire"},
		{"RRDDD", "Radiant"},
		{"DDRRR", "Dire"},
		{"DRRDRDRDDRD", "Dire"},
		{strings.Repeat("R", 5000) + strings.Repeat("D", 5000), "Radiant"},
	}
	ok := 0
	for _, tc := range cases {
		a, b := predictPartyVictoryBrute(tc.s), predictPartyVictory(tc.s)
		if a == tc.expected && b == tc.expected {
			ok++
		} else {
			fmt.Printf("sai ở %.20s: %s %s\n", tc.s, a, b)
		}
	}
	// Ca 9: 300 chuỗi ngẫu nhiên (bộ sinh Park-Miller cố định), hai cách khớp nhau.
	agree := true
	for t := 0; t < 300; t++ {
		var sb strings.Builder
		length := 1 + rand(14)
		for k := 0; k < length; k++ {
			if rand(2) == 0 {
				sb.WriteByte('R')
			} else {
				sb.WriteByte('D')
			}
		}
		s := sb.String()
		if predictPartyVictoryBrute(s) != predictPartyVictory(s) {
			agree = false
			fmt.Printf("lệch ở %s\n", s)
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
