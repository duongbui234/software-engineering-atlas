package main

import (
	"fmt"
	"slices"
)

func singleNumber(nums []int32) int32 {
	var result int32
	for _, n := range nums {
		result ^= n
	}
	return result
}

func missingNumber(nums []int) int {
	result := len(nums)
	for i, n := range nums {
		result ^= i ^ n
	}
	return result
}

func hammingWeight(n uint32) int {
	count := 0
	for n != 0 {
		n &= n - 1
		count++
	}
	return count
}

func countBits(n int) []int {
	counts := make([]int, n+1)
	for i := 1; i <= n; i++ {
		counts[i] = 1 + counts[i&(i-1)]
	}
	return counts
}

func reverseBits(n uint32) uint32 {
	var result uint32
	for i := 0; i < 32; i++ {
		result = (result << 1) | (n & 1)
		n >>= 1
	}
	return result
}

func getSum(a, b int32) int32 {
	for b != 0 {
		carry := (a & b) << 1
		a ^= b
		b = carry
	}
	return a
}

func main() {
	cases := []bool{
		singleNumber([]int32{4, -7, 8, 4, 8}) == -7,
		singleNumber([]int32{0, 6, 6}) == 0,
		missingNumber([]int{4, 1, 0, 3}) == 2,
		missingNumber([]int{1}) == 0,
		missingNumber([]int{0}) == 1,
		hammingWeight(44) == 3,
		hammingWeight(2147483647) == 31,
		hammingWeight(0) == 0,
		slices.Equal(countBits(5), []int{0, 1, 1, 2, 1, 2}),
		slices.Equal(countBits(0), []int{0}),
		reverseBits(6) == 1610612736,
		reverseBits(1) == 2147483648,
		reverseBits(0) == 0,
		getSum(7, 1) == 8,
		getSum(-1, 1) == 0,
		getSum(-28, -3) == -31,
	}
	for i, passed := range cases {
		if !passed {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
