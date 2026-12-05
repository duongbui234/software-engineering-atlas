// LC 450 Delete Node in a BST: dựng lại từ trung thứ tự, đệ quy chép giá trị nút kế tiếp,
// và vòng lặp nối lại chính nút kế tiếp (giữ danh tính nút).
// Chạy: go run solution.go
package main

import (
	"fmt"
	"math"
)

type TreeNode struct {
	Val         int
	Left, Right *TreeNode
}

// Cách 1: đọc trung thứ tự ra dãy tăng, bỏ key, dựng lại cây cân bằng. O(n) thời gian và bộ nhớ.
func deleteByRebuild(root *TreeNode, key int) *TreeNode {
	vals := []int{}
	for _, n := range inorderNodes(root) {
		if n.Val != key {
			vals = append(vals, n.Val)
		}
	}
	var build func(lo, hi int) *TreeNode
	build = func(lo, hi int) *TreeNode {
		if lo > hi {
			return nil
		}
		mid := (lo + hi) / 2
		return &TreeNode{vals[mid], build(lo, mid-1), build(mid+1, hi)}
	}
	return build(0, len(vals)-1)
}

// Cách 2: đệ quy. Nút có hai con thì chép giá trị nút kế tiếp (nhỏ nhất bên phải) vào,
// rồi xóa nút kế tiếp khỏi cây con phải. O(h) thời gian, O(h) ngăn xếp.
func deleteRecursive(root *TreeNode, key int) *TreeNode {
	if root == nil {
		return nil
	}
	if key < root.Val {
		root.Left = deleteRecursive(root.Left, key)
		return root
	}
	if key > root.Val {
		root.Right = deleteRecursive(root.Right, key)
		return root
	}
	if root.Left == nil {
		return root.Right
	}
	if root.Right == nil {
		return root.Left
	}
	succ := root.Right
	for succ.Left != nil {
		succ = succ.Left
	}
	root.Val = succ.Val
	root.Right = deleteRecursive(root.Right, succ.Val)
	return root
}

// Cách 3: vòng lặp, không chép giá trị: gỡ nút kế tiếp khỏi chỗ cũ và đặt nó vào chỗ nút bị xóa.
// O(h) thời gian, O(1) bộ nhớ phụ.
func deleteNode(root *TreeNode, key int) *TreeNode {
	var parent *TreeNode
	node := root
	for node != nil && node.Val != key {
		parent = node
		if key < node.Val {
			node = node.Left
		} else {
			node = node.Right
		}
	}
	if node == nil {
		return root // key không có trong cây
	}
	var replacement *TreeNode
	switch {
	case node.Left == nil:
		replacement = node.Right
	case node.Right == nil:
		replacement = node.Left
	default:
		succParent, succ := node, node.Right
		for succ.Left != nil {
			succParent, succ = succ, succ.Left
		}
		if succParent != node {
			succParent.Left = succ.Right // succ không có con trái; con phải của nó lên thế chỗ
			succ.Right = node.Right
		}
		succ.Left = node.Left
		replacement = succ
	}
	if parent == nil {
		return replacement
	}
	if parent.Left == node {
		parent.Left = replacement
	} else {
		parent.Right = replacement
	}
	return root
}

// ---------- kiểm tra ----------

const null = math.MinInt // ô trống trong mảng theo tầng

func fromLevel(arr []int) *TreeNode {
	if len(arr) == 0 || arr[0] == null {
		return nil
	}
	root := &TreeNode{Val: arr[0]}
	queue := []*TreeNode{root}
	i := 1
	for q := 0; q < len(queue) && i < len(arr); q++ {
		node := queue[q]
		if arr[i] != null {
			node.Left = &TreeNode{Val: arr[i]}
			queue = append(queue, node.Left)
		}
		i++
		if i < len(arr) && arr[i] != null {
			node.Right = &TreeNode{Val: arr[i]}
			queue = append(queue, node.Right)
		}
		i++
	}
	return root
}

func inorderNodes(root *TreeNode) []*TreeNode {
	out, stack, node := []*TreeNode{}, []*TreeNode{}, root
	for node != nil || len(stack) > 0 {
		for node != nil {
			stack = append(stack, node)
			node = node.Left
		}
		node = stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		out = append(out, node)
		node = node.Right
	}
	return out
}

func isBST(root *TreeNode) bool {
	type frame struct {
		node   *TreeNode
		lo, hi int
	}
	stack := []frame{{root, math.MinInt, math.MaxInt}}
	for len(stack) > 0 {
		f := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		if f.node == nil {
			continue
		}
		if f.node.Val <= f.lo || f.node.Val >= f.hi {
			return false
		}
		stack = append(stack, frame{f.node.Left, f.lo, f.node.Val}, frame{f.node.Right, f.node.Val, f.hi})
	}
	return true
}

func insert(root *TreeNode, val int) *TreeNode {
	leaf := &TreeNode{Val: val}
	if root == nil {
		return leaf
	}
	node := root
	for {
		if val < node.Val {
			if node.Left == nil {
				node.Left = leaf
				return root
			}
			node = node.Left
		} else {
			if node.Right == nil {
				node.Right = leaf
				return root
			}
			node = node.Right
		}
	}
}

// Chạy cả ba cách trên bản sao riêng. Với cách 3 còn kiểm: các nút còn lại đúng là nút cũ trừ nút có key.
func allWays(makeTree func() *TreeNode, key int) bool {
	expected := []int{}
	for _, n := range inorderNodes(makeTree()) {
		if n.Val != key {
			expected = append(expected, n.Val)
		}
	}
	same := func(root *TreeNode) bool {
		nodes := inorderNodes(root)
		if !isBST(root) || len(nodes) != len(expected) {
			return false
		}
		for i, n := range nodes {
			if n.Val != expected[i] {
				return false
			}
		}
		return true
	}
	if !same(deleteByRebuild(makeTree(), key)) || !same(deleteRecursive(makeTree(), key)) {
		return false
	}
	root := makeTree()
	before := inorderNodes(root)
	after := deleteNode(root, key)
	left := map[*TreeNode]bool{}
	for _, n := range inorderNodes(after) {
		left[n] = true
	}
	for _, n := range before {
		if n.Val != key && !left[n] {
			return false
		}
	}
	return same(after)
}

var seed = 12345

func rand(n int) int {
	seed = seed * 48271 % 2147483647
	return seed % n
}

func randomCase() bool {
	for t := 0; t < 300; t++ {
		size := rand(40)
		vals, seen := []int{}, map[int]bool{}
		for len(vals) < size {
			v := rand(201) - 100
			if !seen[v] {
				seen[v] = true
				vals = append(vals, v)
			}
		}
		// 3/4 số lần xóa một khóa có thật, còn lại một khóa ngẫu nhiên (thường không có).
		var key int
		if len(vals) > 0 && rand(4) != 0 {
			key = vals[rand(len(vals))]
		} else {
			key = rand(201) - 100
		}
		makeTree := func() *TreeNode {
			var r *TreeNode
			for _, v := range vals {
				r = insert(r, v)
			}
			return r
		}
		if !allWays(makeTree, key) {
			return false
		}
	}
	return true
}

// Chuỗi lệch 10^4 nút: xóa nút giữa bằng vòng lặp, không tốn ngăn xếp gọi hàm.
func chainCase() bool {
	n := 10_000
	root := &TreeNode{Val: 1}
	tail := root
	for v := 2; v <= n; v++ {
		tail.Right = &TreeNode{Val: v}
		tail = tail.Right
	}
	out := deleteNode(root, 5_000)
	nodes := inorderNodes(out)
	for _, x := range nodes {
		if x.Val == 5_000 {
			return false
		}
	}
	return out == root && len(nodes) == n-1 && isBST(out)
}

func main() {
	sample := []int{5, 3, 6, 2, 4, null, 7}
	level := func(arr []int) func() *TreeNode { return func() *TreeNode { return fromLevel(arr) } }
	results := []bool{
		allWays(level(sample), 3),
		allWays(level(sample), 0),
		allWays(level([]int{}), 0),
		allWays(level([]int{5}), 5),
		allWays(level([]int{5, 3, 8, null, null, null, 9}), 5), // nút kế tiếp là con phải
		allWays(level([]int{50, 30, 70, 20, 40, 60, 80, null, null, null, null, 55, 65}), 50), // nút kế tiếp nằm sâu
		allWays(level([]int{50, 30, 70, 20, 40, 60, 80}), 20),                                 // xóa lá
		randomCase(),
		chainCase(),
	}
	passed := 0
	for _, r := range results {
		if r {
			passed++
		}
	}
	fmt.Printf("%d/%d ca đúng\n", passed, len(results))
}
