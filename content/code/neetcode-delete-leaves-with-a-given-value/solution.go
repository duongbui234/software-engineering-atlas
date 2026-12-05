package main

import (
	"fmt"
	"slices"
)

type TreeNode struct {
	Val         int
	Left, Right *TreeNode
}

// N đánh dấu chỗ trống trong mảng theo tầng (giá trị thật luôn ≥ 1).
const N = -1

// Dựng cây từ mảng theo tầng kiểu LeetCode.
func build(arr []int) *TreeNode {
	if len(arr) == 0 || arr[0] == N {
		return nil
	}
	root := &TreeNode{Val: arr[0]}
	queue := []*TreeNode{root}
	i := 1
	for head := 0; head < len(queue) && i < len(arr); head++ {
		node := queue[head]
		if arr[i] != N {
			node.Left = &TreeNode{Val: arr[i]}
			queue = append(queue, node.Left)
		}
		i++
		if i < len(arr) && arr[i] != N {
			node.Right = &TreeNode{Val: arr[i]}
			queue = append(queue, node.Right)
		}
		i++
	}
	return root
}

// Đọc cây ra mảng theo tầng, bỏ các chỗ trống ở cuối.
func serialize(root *TreeNode) []int {
	out := []int{}
	queue := []*TreeNode{root}
	for head := 0; head < len(queue); head++ {
		node := queue[head]
		if node == nil {
			out = append(out, N)
			continue
		}
		out = append(out, node.Val)
		queue = append(queue, node.Left, node.Right)
	}
	for len(out) > 0 && out[len(out)-1] == N {
		out = out[:len(out)-1]
	}
	return out
}

func isLeaf(node *TreeNode) bool { return node.Left == nil && node.Right == nil }

// BEGIN SOLUTION
// Cách 1: mỗi lượt chỉ gỡ những lá đang có giá trị target, lặp đến khi không gỡ được gì.
func removeByPasses(root *TreeNode, target int) *TreeNode {
	var pass func(*TreeNode) int
	pass = func(node *TreeNode) int {
		removed := 0
		if node.Left != nil && isLeaf(node.Left) && node.Left.Val == target {
			node.Left = nil
			removed++
		}
		if node.Right != nil && isLeaf(node.Right) && node.Right.Val == target {
			node.Right = nil
			removed++
		}
		if node.Left != nil {
			removed += pass(node.Left)
		}
		if node.Right != nil {
			removed += pass(node.Right)
		}
		return removed
	}
	for root != nil {
		if isLeaf(root) && root.Val == target {
			return nil
		}
		if pass(root) == 0 {
			break
		}
	}
	return root
}

// Cách 2: hậu thứ tự. Sửa hai con trước, rồi mới hỏi nút này có thành lá không.
func removeLeafNodes(node *TreeNode, target int) *TreeNode {
	if node == nil {
		return nil
	}
	node.Left = removeLeafNodes(node.Left, target)
	node.Right = removeLeafNodes(node.Right, target)
	if isLeaf(node) && node.Val == target {
		return nil
	}
	return node
}

// Cách 3: cùng hậu thứ tự, nhưng tự giữ ngăn xếp thay cho đệ quy.
func removeIterative(root *TreeNode, target int) *TreeNode {
	if root == nil {
		return nil
	}
	order := []*TreeNode{}
	stack := []*TreeNode{root}
	for len(stack) > 0 {
		node := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		order = append(order, node) // cha luôn đứng trước con trong order
		if node.Left != nil {
			stack = append(stack, node.Left)
		}
		if node.Right != nil {
			stack = append(stack, node.Right)
		}
	}
	gone := map[*TreeNode]bool{}
	for i := len(order) - 1; i >= 0; i-- {
		node := order[i]
		if gone[node.Left] {
			node.Left = nil
		}
		if gone[node.Right] {
			node.Right = nil
		}
		if isLeaf(node) && node.Val == target {
			gone[node] = true
		}
	}
	if gone[root] {
		return nil
	}
	return root
}
// END SOLUTION

// Chuỗi chỉ có con trái, mọi nút cùng giá trị.
func leftChain(n, val int) *TreeNode {
	root := &TreeNode{Val: val}
	node := root
	for k := 1; k < n; k++ {
		node.Left = &TreeNode{Val: val}
		node = node.Left
	}
	return root
}

var seed = 1325

func rand(m int) int {
	seed = seed * 48271 % 2147483647
	return seed % m
}

var ok, total int

func check(name string, cond bool) {
	total++
	if cond {
		ok++
	} else {
		fmt.Println("SAI:", name)
	}
}

func main() {
	solvers := []func(*TreeNode, int) *TreeNode{removeByPasses, removeLeafNodes, removeIterative}
	fixed := []struct {
		arr    []int
		target int
		want   []int
	}{
		{[]int{1, 2, 3, 2, N, 2, 4}, 2, []int{1, N, 3, N, 4}},
		{[]int{1, 3, 3, 3, 2}, 3, []int{1, 3, N, N, 2}},
		{[]int{1, 2, N, 2, N, 2}, 2, []int{1}},
		{[]int{1, 1, 1}, 1, []int{}},
		{[]int{1, 2, 3}, 1, []int{1, 2, 3}},
	}
	for _, c := range fixed {
		good := true
		for _, solve := range solvers {
			good = good && slices.Equal(serialize(solve(build(c.arr), c.target)), c.want)
		}
		check(fmt.Sprint(c.arr), good)
	}

	// Nút được giữ lại vẫn là chính nút cũ, không phải bản sao.
	keep := build([]int{5, 2, 7})
	keptRight := keep.Right
	check("giữ danh tính nút", removeLeafNodes(keep, 2) == keep && keep.Right == keptRight && keep.Left == nil)

	agree := true
	for t := 0; t < 300; t++ {
		length := 1 + rand(14)
		arr := []int{1 + rand(3)}
		for k := 1; k < length; k++ {
			if rand(4) == 0 {
				arr = append(arr, N)
			} else {
				arr = append(arr, 1+rand(3))
			}
		}
		target := 1 + rand(3)
		first := serialize(solvers[0](build(arr), target))
		for _, solve := range solvers[1:] {
			if !slices.Equal(first, serialize(solve(build(arr), target))) {
				agree = false
			}
		}
	}
	check("300 cây ngẫu nhiên", agree)

	// Chuỗi 3 000 nút (giới hạn của đề) toàn giá trị target: xóa sạch.
	check("chuỗi 3 000 nút", removeLeafNodes(leftChain(3_000, 5), 5) == nil &&
		removeIterative(leftChain(3_000, 5), 5) == nil)

	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
