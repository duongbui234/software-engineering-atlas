// LeetCode 860: Lemonade Change. Chạy: go run solution.go
package main

import (
	"fmt"
	"math/rand"
)

// BEGIN SOLUTION
// Cách 1: quay lui. Với tờ 20, thử cả hai cách thối: 10 + 5, hoặc 5 + 5 + 5.
func bruteForce(bills []int) bool {
	var goFrom func(i, fives, tens int) bool
	goFrom = func(i, fives, tens int) bool {
		if i == len(bills) {
			return true
		}
		switch bills[i] {
		case 5:
			return goFrom(i+1, fives+1, tens)
		case 10:
			return fives > 0 && goFrom(i+1, fives-1, tens+1)
		}
		return (tens > 0 && fives > 0 && goFrom(i+1, fives-1, tens-1)) ||
			(fives >= 3 && goFrom(i+1, fives-3, tens))
	}
	return goFrom(0, 0, 0)
}

// Cách 2: nhớ các trạng thái (số tờ 5, số tờ 10) có thể có sau mỗi khách.
func lemonadeChangeStates(bills []int) bool {
	type state struct{ f, t int } // struct so sánh được, dùng thẳng làm khóa map
	states := map[state]bool{{0, 0}: true}
	for _, b := range bills {
		next := map[state]bool{}
		for s := range states {
			switch {
			case b == 5:
				next[state{s.f + 1, s.t}] = true
			case b == 10:
				if s.f > 0 {
					next[state{s.f - 1, s.t + 1}] = true
				}
			default:
				if s.t > 0 && s.f > 0 {
					next[state{s.f - 1, s.t - 1}] = true
				}
				if s.f >= 3 {
					next[state{s.f - 3, s.t}] = true
				}
			}
		}
		if len(next) == 0 {
			return false
		}
		states = next
	}
	return true
}

// Cách 3: tham lam. Tờ 20 ưu tiên thối 10 + 5, vì tờ 5 làm được mọi việc của tờ 10.
func lemonadeChange(bills []int) bool {
	fives, tens := 0, 0 // tờ 20 không bao giờ dùng để thối, nên không cần đếm
	for _, b := range bills {
		switch {
		case b == 5:
			fives++
		case b == 10:
			if fives == 0 {
				return false
			}
			fives--
			tens++
		case tens > 0 && fives > 0:
			tens--
			fives--
		case fives >= 3:
			fives -= 3
		default:
			return false
		}
	}
	return true
}

// END SOLUTION

func main() {
	type tc struct {
		bills    []int
		expected bool
	}
	cases := []tc{
		{[]int{5, 5, 5, 10, 20}, true},
		{[]int{5, 5, 10, 10, 20}, false}, // tổng tiền đủ 20 nhưng không có tờ 5 nào
		{[]int{10}, false},
		{[]int{20}, false},
		{[]int{5, 5, 5, 10, 5, 20, 10}, true}, // ưu tiên 5 + 5 + 5 sẽ ra false
		{[]int{5, 5, 5, 5, 20, 20, 5, 5, 20, 5}, false},
		{[]int{5, 10, 5, 20}, true},
	}
	ok := 0
	for _, c := range cases {
		a, b, d := bruteForce(c.bills), lemonadeChangeStates(c.bills), lemonadeChange(c.bills)
		if a == c.expected && b == c.expected && d == c.expected {
			ok++
		} else {
			fmt.Println("sai ở", c.bills, ":", a, b, d)
		}
	}
	// Ca 8: 300 dãy ngẫu nhiên nhỏ, ba cách khớp nhau.
	rng := rand.New(rand.NewSource(11))
	pick := []int{5, 5, 10, 20}
	agree := true
	for t := 0; t < 300; t++ {
		bills := make([]int, 1+rng.Intn(14))
		for k := range bills {
			bills[k] = pick[rng.Intn(4)]
		}
		r := bruteForce(bills)
		if lemonadeChangeStates(bills) != r || lemonadeChange(bills) != r {
			agree = false
		}
	}
	if agree {
		ok++
	}
	// Ca 9: 100.000 khách theo mẫu 5, 5, 10, 20 lặp lại: luôn thối được.
	big := make([]int, 0, 100000)
	for k := 0; k < 25000; k++ {
		big = append(big, 5, 5, 10, 20)
	}
	if lemonadeChange(big) && lemonadeChangeStates(big) {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+2)
}
