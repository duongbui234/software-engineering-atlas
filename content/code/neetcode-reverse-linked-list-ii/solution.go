package main

import "fmt"

type ListNode struct {
	Val  int
	Next *ListNode
}

// BEGIN SOLUTION
func reverseWithArray(head *ListNode, left, right int) *ListNode {
	nodes := []*ListNode{}
	for node := head; node != nil; node = node.Next {
		nodes = append(nodes, node)
	}
	for a, b := left-1, right-1; a < b; a, b = a+1, b-1 {
		nodes[a], nodes[b] = nodes[b], nodes[a]
	}
	for i := 0; i+1 < len(nodes); i++ {
		nodes[i].Next = nodes[i+1]
	}
	nodes[len(nodes)-1].Next = nil
	return nodes[0]
}

func reverseBetween(head *ListNode, left, right int) *ListNode {
	dummy := ListNode{Next: head}
	before := &dummy
	for pos := 1; pos < left; pos++ {
		before = before.Next
	}
	tail := before.Next
	for pos := left; pos < right; pos++ {
		moved := tail.Next
		tail.Next = moved.Next
		moved.Next = before.Next
		before.Next = moved
	}
	return dummy.Next
}

// END SOLUTION

func main() {
	large, expectedLarge := make([]int, 500), make([]int, 500)
	for i := range large {
		large[i] = i - 250
		expectedLarge[i] = 249 - i
	}
	expectedLarge[0], expectedLarge[499] = -250, 249
	cases := []struct {
		values      []int
		left, right int
		want        []int
	}{
		{[]int{9, 2, 7, 5, 8}, 2, 4, []int{9, 5, 7, 2, 8}},
		{[]int{4, -2, 9, 6}, 1, 3, []int{9, -2, 4, 6}},
		{[]int{6, 3, 8, 2}, 3, 4, []int{6, 3, 2, 8}},
		{[]int{5, 5, -4}, 1, 3, []int{-4, 5, 5}},
		{[]int{-6}, 1, 1, []int{-6}},
		{large, 2, 499, expectedLarge},
	}
	for _, tc := range cases {
		for _, solve := range []func(*ListNode, int, int) *ListNode{reverseWithArray, reverseBetween} {
			nodes := make([]ListNode, len(tc.values))
			for i, value := range tc.values {
				nodes[i].Val = value
				if i+1 < len(nodes) {
					nodes[i].Next = &nodes[i+1]
				}
			}
			node := solve(&nodes[0], tc.left, tc.right)
			for i, value := range tc.want {
				original := i
				if tc.left-1 <= i && i < tc.right {
					original = tc.left + tc.right - 2 - i
				}
				if node != &nodes[original] || node.Val != value {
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
