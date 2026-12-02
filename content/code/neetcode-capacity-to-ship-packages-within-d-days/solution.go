package main

import "fmt"

func fits(weights []int, days, capacity int) bool {
	used, load := 1, 0
	for _, weight := range weights {
		if load+weight > capacity {
			used++
			if used > days {
				return false
			}
			load = 0
		}
		load += weight
	}
	return true
}

func linearShip(weights []int, days int) int {
	capacity := 0
	for _, weight := range weights {
		capacity = max(capacity, weight)
	}
	for !fits(weights, days, capacity) {
		capacity++
	}
	return capacity
}

func shipWithinDays(weights []int, days int) int {
	lo, hi := 0, 0
	for _, weight := range weights {
		lo = max(lo, weight)
		hi += weight
	}
	for lo < hi {
		mid := lo + (hi-lo)/2
		if fits(weights, days, mid) {
			hi = mid
		} else {
			lo = mid + 1
		}
	}
	return lo
}

func main() {
	cases := []struct {
		weights  []int
		days     int
		expected int
	}{
		{[]int{9}, 1, 9}, {[]int{8, 2, 5, 3}, 2, 10}, {[]int{7, 4, 1, 8}, 3, 8},
		{[]int{7, 4, 1, 8}, 1, 20}, {[]int{7, 4, 1, 8}, 4, 8},
		{[]int{3, 3, 3, 3, 3}, 2, 9}, {[]int{1, 1, 1, 40}, 2, 40},
	}
	for _, test := range cases {
		if linearShip(test.weights, test.days) != test.expected ||
			shipWithinDays(test.weights, test.days) != test.expected {
			panic(fmt.Sprintf("%+v", test))
		}
	}
	large := make([]int, 50_000)
	for i := range large {
		large[i] = 500
	}
	if shipWithinDays(large, 1) != 25_000_000 {
		panic("wrong maximum total")
	}
	count := len(cases) + 1
	fmt.Printf("%d/%d ca đúng\n", count, count)
}
