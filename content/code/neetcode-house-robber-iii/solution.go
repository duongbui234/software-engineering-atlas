package main

import "fmt"

type TreeNode struct {
	Val         int
	Left, Right *TreeNode
}

// N đánh dấu chỗ trống trong mảng theo tầng (giá trị thật luôn ≥ 0).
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

// BEGIN SOLUTION
// Cách 1: thử thẳng hai lựa chọn ở mỗi nút, tính lại cây con nhiều lần.
func robBrute(node *TreeNode) int {
	if node == nil {
		return 0
	}
	take := node.Val
	if node.Left != nil {
		take += robBrute(node.Left.Left) + robBrute(node.Left.Right)
	}
	if node.Right != nil {
		take += robBrute(node.Right.Left) + robBrute(node.Right.Right)
	}
	return max(take, robBrute(node.Left)+robBrute(node.Right))
}

// Cách 2: như cách 1, nhưng nhớ kết quả theo con trỏ nút.
func robMemo(root *TreeNode) int {
	memo := map[*TreeNode]int{}
	var walk func(*TreeNode) int
	walk = func(node *TreeNode) int {
		if node == nil {
			return 0
		}
		if v, ok := memo[node]; ok {
			return v
		}
		take := node.Val
		if node.Left != nil {
			take += walk(node.Left.Left) + walk(node.Left.Right)
		}
		if node.Right != nil {
			take += walk(node.Right.Left) + walk(node.Right.Right)
		}
		memo[node] = max(take, walk(node.Left)+walk(node.Right))
		return memo[node]
	}
	return walk(root)
}

// Cách 3: mỗi nút trả một cặp (lấy nút này, bỏ nút này), duyệt hậu thứ tự.
func rob(root *TreeNode) int {
	var pair func(*TreeNode) (int, int)
	pair = func(node *TreeNode) (int, int) {
		if node == nil {
			return 0, 0
		}
		lTake, lSkip := pair(node.Left)
		rTake, rSkip := pair(node.Right)
		return node.Val + lSkip + rSkip, max(lTake, lSkip) + max(rTake, rSkip)
	}
	take, skip := pair(root)
	return max(take, skip)
}

// Cách 4: cùng công thức cặp, nhưng tự giữ ngăn xếp thay cho đệ quy.
func robIterative(root *TreeNode) int {
	if root == nil {
		return 0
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
	pairs := map[*TreeNode][2]int{nil: {0, 0}}
	for i := len(order) - 1; i >= 0; i-- {
		node := order[i]
		l, r := pairs[node.Left], pairs[node.Right]
		pairs[node] = [2]int{node.Val + l[1] + r[1], max(l[0], l[1]) + max(r[0], r[1])}
	}
	return max(pairs[root][0], pairs[root][1])
}
// END SOLUTION

// Chuỗi chỉ có con trái: 1, 2, 3, ... từ gốc xuống.
func leftChain(n int) *TreeNode {
	root := &TreeNode{Val: 1}
	node := root
	for v := 2; v <= n; v++ {
		node.Left = &TreeNode{Val: v}
		node = node.Left
	}
	return root
}

var seed = 2024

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
	fixed := []struct {
		arr  []int
		want int
	}{
		{[]int{3, 2, 3, N, 3, N, 1}, 7},
		{[]int{3, 4, 5, 1, 3, N, 1}, 9},
		{[]int{7}, 7},
		{[]int{4, 1, N, 2, N, 3}, 7},
		{[]int{2, 1, 3, N, 4}, 7},
	}
	for _, c := range fixed {
		root := build(c.arr)
		check(fmt.Sprint(c.arr), robBrute(root) == c.want && robMemo(root) == c.want &&
			rob(root) == c.want && robIterative(root) == c.want)
	}

	agree := true
	for t := 0; t < 300; t++ {
		length := 1 + rand(14)
		arr := []int{rand(21)}
		for k := 1; k < length; k++ {
			if rand(4) == 0 {
				arr = append(arr, N)
			} else {
				arr = append(arr, rand(21))
			}
		}
		root := build(arr)
		a := robBrute(root)
		if a != robMemo(root) || a != rob(root) || a != robIterative(root) {
			agree = false
		}
	}
	check("300 cây ngẫu nhiên", agree)

	// Chuỗi n nút (n chẵn): chọn n, n - 2, ..., 2, tổng = n(n + 2) / 4.
	chain1k := leftChain(1_000)
	check("chuỗi 1 000 nút", robMemo(chain1k) == 250_500 && rob(chain1k) == 250_500 &&
		robIterative(chain1k) == 250_500)
	// Chuỗi 10 000 nút: ngăn xếp goroutine của Go tự nới, bản tự giữ ngăn xếp cũng qua.
	chain10k := leftChain(10_000)
	check("chuỗi 10 000 nút", rob(chain10k) == 25_005_000 && robIterative(chain10k) == 25_005_000)

	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
