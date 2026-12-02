package main

import "fmt"

type Mountain interface {
	length() int
	get(i int) int
}

type mockMountain struct {
	values []int
	calls  int
}

func (a *mockMountain) length() int { return len(a.values) }

func (a *mockMountain) get(i int) int {
	a.calls++
	return a.values[i]
}

func scan(a Mountain, x int) int {
	for i := 0; i < a.length(); i++ {
		if a.get(i) == x {
			return i
		}
	}
	return -1
}

func searchSide(a Mountain, x, lo, hi int, ascending bool) int {
	for lo < hi {
		mid := lo + (hi-lo)/2
		value := a.get(mid)
		if value == x {
			return mid
		}
		if (ascending && value < x) || (!ascending && value > x) {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	return -1
}

func find(a Mountain, x int) int {
	lo, hi := 0, a.length()-1
	for lo < hi {
		mid := lo + (hi-lo)/2
		if a.get(mid) < a.get(mid+1) {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	left := searchSide(a, x, 0, lo+1, true)
	if left != -1 {
		return left
	}
	return searchSide(a, x, lo+1, a.length(), false)
}

func main() {
	largest := make([]int, 10000)
	for i := range largest {
		largest[i] = 2 * min(i, 10000-i)
	}
	cases := []struct {
		values      []int
		x, expected int
	}{
		{[]int{1, 4, 1}, 1, 0},
		{[]int{1, 4, 1}, 4, 1},
		{[]int{1, 4, 1}, 0, -1},
		{[]int{2, 6, 9, 7, 3}, 7, 3},
		{[]int{1, 5, 8, 12, 10, 8, 3}, 8, 2},
		{[]int{3, 11, 6, 4}, 3, 0},
		{[]int{5, 12, 9, 2}, 2, 3},
		{largest, 9999, -1},
	}
	for i, c := range cases {
		baseline := &mockMountain{values: c.values}
		candidate := &mockMountain{values: c.values}
		if scan(baseline, c.x) != c.expected || find(candidate, c.x) != c.expected || candidate.calls > 100 {
			panic(fmt.Sprintf("case %d", i+1))
		}
		if len(c.values) == 10000 {
			fmt.Printf("get(10000): scan=%d, binary=%d\n", baseline.calls, candidate.calls)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
