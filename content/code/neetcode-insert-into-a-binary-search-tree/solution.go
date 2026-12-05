// LC 701 Insert into a Binary Search Tree: chèn đệ quy và chèn bằng vòng lặp.
// Chạy: go run solution.go
package main

import (
	"fmt"
	"math"
	"sort"
)

type TreeNode struct {
	Val         int
	Left, Right *TreeNode
}

// Cách 1: đệ quy. Mỗi tầng trả về gốc cây con của nó, tầng trên gán lại vào Left/Right.
func insertRecursive(root *TreeNode, val int) *TreeNode {
	if root == nil {
		return &TreeNode{Val: val}
	}
	if val < root.Val {
		root.Left = insertRecursive(root.Left, val)
	} else {
		root.Right = insertRecursive(root.Right, val)
	}
	return root
}

// Cách 2: vòng lặp. Đi một đường từ gốc, gắn lá mới vào ô trống đầu tiên gặp.
func insertIntoBST(root *TreeNode, val int) *TreeNode {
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

// BST hợp lệ: mọi nút nằm trong khoảng mở do tổ tiên đặt ra (ngăn xếp, chạy được mọi độ sâu).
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

// Sau khi chèn: cây vẫn là BST, trung thứ tự đúng dãy mong đợi, và mọi nút cũ vẫn còn.
func ok(root *TreeNode, expected []int, oldNodes []*TreeNode) bool {
	nodes := inorderNodes(root)
	if !isBST(root) || len(nodes) != len(expected) {
		return false
	}
	kept := map[*TreeNode]bool{}
	for i, n := range nodes {
		if n.Val != expected[i] {
			return false
		}
		kept[n] = true
	}
	for _, n := range oldNodes {
		if !kept[n] {
			return false
		}
	}
	return true
}

var methods = []func(*TreeNode, int) *TreeNode{insertRecursive, insertIntoBST}

func bothWays(arr []int, val int) bool {
	expected := []int{val}
	for _, v := range arr {
		if v != null {
			expected = append(expected, v)
		}
	}
	sort.Ints(expected)
	for _, insert := range methods {
		root := fromLevel(arr)
		old := inorderNodes(root)
		out := insert(root, val)
		if !ok(out, expected, old) || (root != nil && out != root) {
			return false
		}
	}
	return true
}

// Bộ sinh số MINSTD, giống các bản ngôn ngữ khác.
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
		val := rand(201) - 100
		for seen[val] {
			val = rand(201) - 100
		}
		expected := append(append([]int{}, vals...), val)
		sort.Ints(expected)
		for _, insert := range methods {
			var root *TreeNode
			for _, v := range vals {
				root = insertIntoBST(root, v)
			}
			old := inorderNodes(root)
			if !ok(insert(root, val), expected, old) {
				return false
			}
		}
	}
	return true
}

// Chuỗi lệch 10^4 nút (chèn theo thứ tự tăng): bản vòng lặp không tốn ngăn xếp gọi hàm.
func chainCase() bool {
	n := 10_000
	root := &TreeNode{Val: 1}
	tail := root
	for v := 2; v <= n; v++ {
		tail.Right = &TreeNode{Val: v}
		tail = tail.Right
	}
	out := insertIntoBST(root, n+1)
	return out == root && tail.Right != nil && tail.Right.Val == n+1 && isBST(out)
}

func main() {
	results := []bool{
		bothWays([]int{4, 2, 7, 1, 3}, 5),
		bothWays([]int{}, 5),
		bothWays([]int{40, 20, 60, 10, 30, 50, 70}, 25),
		bothWays([]int{8, null, 12, null, 15}, -3),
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
