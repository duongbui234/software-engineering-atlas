package main

import "fmt"

type ListNode struct {
	Val  int
	Next *ListNode
}

// BEGIN SOLUTION
func gcdByTrial(a, b int) int {
	divisor := min(a, b)
	for a%divisor != 0 || b%divisor != 0 {
		divisor--
	}
	return divisor
}

func gcdEuclid(a, b int) int {
	for b != 0 {
		a, b = b, a%b
	}
	return a
}

func insertGCDs(head *ListNode, gcd func(int, int) int) *ListNode {
	for current := head; current.Next != nil; {
		right := current.Next
		current.Next = &ListNode{Val: gcd(current.Val, right.Val), Next: right}
		current = right
	}
	return head
}

// END SOLUTION

func main() {
	large, expectedLarge := make([]int, 5000), make([]int, 9999)
	for i := range large {
		large[i] = 610
		if i%2 != 0 {
			large[i] = 987
		}
		expectedLarge[2*i] = large[i]
		if i+1 < len(large) {
			expectedLarge[2*i+1] = 1
		}
	}
	cases := []struct{ values, want []int }{
		{[]int{20, 12, 9}, []int{20, 4, 12, 3, 9}},
		{[]int{15, 35, 11}, []int{15, 5, 35, 1, 11}},
		{[]int{8, 8, 8}, []int{8, 8, 8, 8, 8}},
		{[]int{1, 1000}, []int{1, 1, 1000}},
		{[]int{23}, []int{23}},
		{large, expectedLarge},
	}
	for _, tc := range cases {
		for _, gcd := range []func(int, int) int{gcdByTrial, gcdEuclid} {
			originals := make([]ListNode, len(tc.values))
			for i, val := range tc.values {
				originals[i].Val = val
				if i+1 < len(originals) {
					originals[i].Next = &originals[i+1]
				}
			}
			node := insertGCDs(&originals[0], gcd)
			for i, val := range tc.want {
				if node == nil || node.Val != val || (i%2 == 0 && node != &originals[i/2]) {
					panic("wrong node")
				}
				node = node.Next
			}
			if node != nil {
				panic("unexpected suffix")
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
