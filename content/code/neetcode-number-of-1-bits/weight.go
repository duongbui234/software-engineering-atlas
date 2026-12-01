package main

import "fmt"

func countByShift(n uint32) int {
	count := 0
	for n != 0 {
		count += int(n & 1)
		n >>= 1
	}
	return count
}

func hammingWeight(n uint32) int {
	count := 0
	for n != 0 {
		n &= n - 1
		count++
	}
	return count
}

func main() {
	cases := []struct {
		n    uint32
		want int
	}{
		{0, 0}, {1, 1}, {3, 2}, {21, 3}, {42, 3},
		{1023, 10}, {1 << 30, 1}, {1<<31 - 1, 31},
	}
	for _, c := range cases {
		if countByShift(c.n) != c.want || hammingWeight(c.n) != c.want {
			panic(fmt.Sprintf("n = %d, want %d", c.n, c.want))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
