package main

import "fmt"

// BEGIN SOLUTION
// Cách 1: thử mọi dãy dấu. Viên đầu cố định dấu +, vì đảo hết dấu không đổi |tổng|.
func bySigns(stones []int) int {
	best := 1 << 30
	var goFrom func(i, sum int)
	goFrom = func(i, sum int) {
		if i == len(stones) {
			if sum < 0 {
				sum = -sum
			}
			best = min(best, sum)
			return
		}
		goFrom(i+1, sum+stones[i])
		goFrom(i+1, sum-stones[i])
	}
	goFrom(1, stones[0])
	return best
}

func sumOf(stones []int) int {
	total := 0
	for _, x := range stones {
		total += x
	}
	return total
}

// Cách 2: ba lô 0/1. can[s] = có nhóm con nào tổng đúng s, với s ≤ ⌊S/2⌋.
func byKnapsack(stones []int) int {
	total := sumOf(stones)
	half := total / 2
	can := make([]bool, half+1)
	can[0] = true
	for _, x := range stones {
		for s := half; s >= x; s-- { // đi từ lớn xuống: mỗi viên chỉ dùng một lần
			if can[s-x] {
				can[s] = true
			}
		}
	}
	best := half
	for !can[best] {
		best--
	}
	return total - 2*best
}

// Cách 3: mảng từ 64 bit. Bit s bật khi có tổng s; chỉ giữ các tổng ≤ half.
func byBitset(stones []int) int {
	total := sumOf(stones)
	half := total / 2
	bits := make([]uint64, half/64+1)
	bits[0] = 1
	for _, x := range stones {
		q, r := x/64, uint(x%64)
		// Duyệt từ khối cao xuống để mỗi khối nguồn vẫn là giá trị trước khi thêm x.
		for i := len(bits) - 1; i >= q; i-- {
			v := bits[i-q] << r
			if r > 0 && i-q-1 >= 0 {
				v |= bits[i-q-1] >> (64 - r)
			}
			bits[i] |= v
		}
	}
	best := half
	for bits[best/64]>>(best%64)&1 == 0 {
		best--
	}
	return total - 2*best
}

// END SOLUTION

// ---- kiểm tra
var seed = 20491

func rnd(n int) int {
	seed = seed * 48271 % 2147483647
	return seed % n
}

func randomStones(length int) []int {
	s := make([]int, length)
	for i := range s {
		s[i] = 1 + rnd(100)
	}
	return s
}

func main() {
	hundred := make([]int, 30)
	for i := range hundred {
		hundred[i] = 100
	}
	type tc struct {
		stones []int
		want   int
	}
	fixed := []tc{
		{[]int{1}, 1},
		{[]int{5, 5}, 0},
		{[]int{1, 2}, 1},
		{[]int{10, 4, 3}, 3},
		{[]int{7, 1, 1}, 5},
		{[]int{3, 3, 2, 2, 2}, 0},
		{[]int{99, 100, 1, 2, 3}, 1},
		{hundred, 0},
	}
	ok, n := 0, 0
	for _, c := range fixed {
		n++
		got := []int{byKnapsack(c.stones), byBitset(c.stones)}
		if len(c.stones) <= 20 {
			got = append(got, bySigns(c.stones))
		}
		good := true
		for _, g := range got {
			if g != c.want {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Println("sai", c.stones, got, "mong", c.want)
		}
	}
	// 300 mảng ngẫu nhiên n ≤ 16: cả ba cách phải trùng nhau
	n++
	agree := true
	for t := 0; t < 300; t++ {
		s := randomStones(1 + rnd(16))
		a := bySigns(s)
		if byKnapsack(s) != a || byBitset(s) != a {
			agree = false
		}
	}
	if agree {
		ok++
	}
	// 200 mảng ngẫu nhiên đủ 30 viên: ba lô và bit phải trùng nhau
	n++
	agree = true
	for t := 0; t < 200; t++ {
		s := randomStones(30)
		if byKnapsack(s) != byBitset(s) {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, n)
}
