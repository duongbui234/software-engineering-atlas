// LC 94 Binary Tree Inorder Traversal: đệ quy, ngăn xếp tự quản lý, Morris.
// Chạy: go run solution.go
package main

import (
	"fmt"
	"slices"
)

type TreeNode struct {
	Val         int
	Left, Right *TreeNode
}

// Cách 1: đệ quy. O(n) thời gian, O(h) ngăn xếp gọi hàm.
func inorderRecursive(root *TreeNode) []int {
	out := []int{}
	var walk func(*TreeNode)
	walk = func(node *TreeNode) {
		if node == nil {
			return
		}
		walk(node.Left)
		out = append(out, node.Val)
		walk(node.Right)
	}
	walk(root)
	return out
}

// Cách 2: ngăn xếp tự quản lý. Đi trái hết mức, lấy nút ra, sang phải.
func inorderStack(root *TreeNode) []int {
	out := []int{}
	stack := []*TreeNode{}
	cur := root
	for cur != nil || len(stack) > 0 {
		for cur != nil {
			stack = append(stack, cur)
			cur = cur.Left
		}
		node := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		out = append(out, node.Val)
		cur = node.Right
	}
	return out
}

// Cách 3: Morris. Mượn con trỏ Right rỗng của nút liền trước làm đường về, O(1) bộ nhớ phụ.
func inorderMorris(root *TreeNode) []int {
	out := []int{}
	cur := root
	for cur != nil {
		if cur.Left == nil {
			out = append(out, cur.Val)
			cur = cur.Right
			continue
		}
		pred := cur.Left
		for pred.Right != nil && pred.Right != cur {
			pred = pred.Right
		}
		if pred.Right == nil {
			pred.Right = cur // lần đầu tới: bắc cầu về rồi đi trái
			cur = cur.Left
		} else {
			pred.Right = nil // lần hai: gỡ cầu, thăm nút, sang phải
			out = append(out, cur.Val)
			cur = cur.Right
		}
	}
	return out
}

// none đánh dấu chỗ trống trong mảng theo tầng (nằm ngoài [-100, 100]).
const none = 1 << 30

// build dựng cây từ mảng theo tầng kiểu LeetCode.
func build(level []int) *TreeNode {
	if len(level) == 0 || level[0] == none {
		return nil
	}
	root := &TreeNode{Val: level[0]}
	queue := []*TreeNode{root}
	for i := 1; i < len(level); {
		node := queue[0]
		queue = queue[1:]
		if level[i] != none {
			node.Left = &TreeNode{Val: level[i]}
			queue = append(queue, node.Left)
		}
		i++
		if i < len(level) && level[i] != none {
			node.Right = &TreeNode{Val: level[i]}
			queue = append(queue, node.Right)
		}
		i++
	}
	return root
}

// chain dựng cây lệch n nút, giá trị 1..n từ gốc xuống.
func chain(n int, left bool) *TreeNode {
	var root *TreeNode
	for v := n; v >= 1; v-- {
		if left {
			root = &TreeNode{Val: v, Left: root}
		} else {
			root = &TreeNode{Val: v, Right: root}
		}
	}
	return root
}

// shape ghi lại hình cây (có # cho chỗ trống) để kiểm Morris đã trả cây về như cũ.
func shape(node *TreeNode) string {
	if node == nil {
		return "#"
	}
	return fmt.Sprintf("%d(%s,%s)", node.Val, shape(node.Left), shape(node.Right))
}

// seq trả dãy liên tiếp từ a tới b (tăng hoặc giảm).
func seq(a, b int) []int {
	out := []int{}
	step := 1
	if a > b {
		step = -1
	}
	for v := a; v != b+step; v += step {
		out = append(out, v)
	}
	return out
}

func main() {
	cases := []struct {
		make func() *TreeNode
		want []int
	}{
		{func() *TreeNode { return build([]int{5, 3, 8, none, 4, 7}) }, []int{3, 4, 5, 7, 8}},
		{func() *TreeNode { return build([]int{}) }, []int{}},
		{func() *TreeNode { return build([]int{1}) }, []int{1}},
		{func() *TreeNode { return build([]int{2, 1, 3}) }, []int{1, 2, 3}},
		{func() *TreeNode { return build([]int{0, -100, 100, -100, none, none, 0}) }, []int{-100, -100, 0, 100, 0}},
		{func() *TreeNode { return chain(100, true) }, seq(100, 1)},
		{func() *TreeNode { return chain(100, false) }, seq(1, 100)},
	}
	ok := 0
	for _, c := range cases {
		root := c.make()
		before := shape(root)
		got := [][]int{inorderRecursive(root), inorderStack(root), inorderMorris(root)}
		same := shape(root) == before
		for _, g := range got {
			same = same && slices.Equal(g, c.want)
		}
		if same {
			ok++
		} else {
			fmt.Println("sai:", c.want, got)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
