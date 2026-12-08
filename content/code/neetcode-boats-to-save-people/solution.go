// LeetCode 881: Boats to Save People. Chạy: go run solution.go
package main

import (
	"fmt"
	"math/rand"
	"slices"
)

// BEGIN SOLUTION
// Cách 1: vét cạn. Người đầu danh sách đi một mình, hoặc đi chung với một người vừa tải.
func bruteForce(people []int, limit int) int {
	if len(people) == 0 {
		return 0
	}
	first, rest := people[0], people[1:]
	best := 1 + bruteForce(rest, limit) // đi một mình
	for j := range rest {
		if first+rest[j] <= limit {
			// tạo lát cắt mới: append(rest[:j], ...) sẽ ghi đè lên rest
			others := append(append([]int{}, rest[:j]...), rest[j+1:]...)
			best = min(best, 1+bruteForce(others, limit))
		}
	}
	return best
}

// Cách 2: sắp xếp rồi hai con trỏ. Người nặng nhất luôn xuống thuyền,
// và kéo theo người nhẹ nhất nếu vừa tải.
func numRescueBoats(people []int, limit int) int {
	p := slices.Clone(people) // không sửa lát cắt của người gọi
	slices.Sort(p)
	i, j, boats := 0, len(p)-1, 0
	for i <= j {
		if p[i]+p[j] <= limit {
			i++ // người nhẹ nhất đi chung
		}
		j-- // người nặng nhất luôn đi
		boats++
	}
	return boats
}

// Cách 3: đếm theo cân nặng (1 ≤ cân nặng ≤ limit), rồi hai con trỏ trên các cân nặng.
func numRescueBoatsCounting(people []int, limit int) int {
	count := make([]int, limit+1)
	for _, w := range people {
		count[w]++
	}
	lo, hi, left, boats := 1, limit, len(people), 0
	for left > 0 {
		for count[hi] == 0 {
			hi--
		}
		count[hi]-- // người nặng nhất còn lại
		left--
		boats++
		if left == 0 {
			break
		}
		for count[lo] == 0 {
			lo++
		}
		if lo+hi <= limit { // người nhẹ nhất còn lại đi chung
			count[lo]--
			left--
		}
	}
	return boats
}

// END SOLUTION

func main() {
	type tc struct {
		people   []int
		limit    int
		expected int
	}
	cases := []tc{
		{[]int{1, 2}, 3, 1},
		{[]int{3, 2, 2, 1}, 3, 3},
		{[]int{3, 5, 3, 4}, 5, 4},
		{[]int{5}, 5, 1},
		{[]int{1, 1, 2, 2}, 3, 2}, // ghép hai người nhẹ liền nhau thì ra 3
		{[]int{2, 2, 2, 2}, 4, 2},
		{[]int{10, 9, 2, 1}, 11, 2},
	}
	ok := 0
	for _, c := range cases {
		got := []int{bruteForce(c.people, c.limit), numRescueBoats(c.people, c.limit), numRescueBoatsCounting(c.people, c.limit)}
		if got[0] == c.expected && got[1] == c.expected && got[2] == c.expected {
			ok++
		} else {
			fmt.Println("sai ở", c.people, "limit =", c.limit, ":", got)
		}
	}
	// Ca 8: 300 mảng ngẫu nhiên nhỏ, ba cách khớp nhau.
	rng := rand.New(rand.NewSource(7))
	agree := true
	for t := 0; t < 300; t++ {
		limit := 1 + rng.Intn(12)
		people := make([]int, 1+rng.Intn(8))
		for k := range people {
			people[k] = 1 + rng.Intn(limit)
		}
		r := bruteForce(people, limit)
		if numRescueBoats(people, limit) != r || numRescueBoatsCounting(people, limit) != r {
			agree = false
		}
	}
	if agree {
		ok++
	}
	// Ca 9: 50.000 người, limit 30.000: cách 2 và cách 3 khớp nhau.
	big := make([]int, 50000)
	for k := range big {
		big[k] = 1 + rng.Intn(30000)
	}
	if numRescueBoats(big, 30000) == numRescueBoatsCounting(big, 30000) {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+2)
}
