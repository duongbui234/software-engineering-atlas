package main

import (
	"fmt"
	"strings"
)

type Node struct {
	Val         bool
	IsLeaf      bool
	TopLeft     *Node
	TopRight    *Node
	BottomLeft  *Node
	BottomRight *Node
}

// BEGIN SOLUTION
// Cách 1: từ trên xuống, quét cả vùng để biết nó có đồng màu không. O(n² log n).
func constructNaive(grid [][]int) *Node {
	var build func(r, c, size int) *Node
	build = func(r, c, size int) *Node {
		first := grid[r][c]
		uniform := true
		for i := r; i < r+size && uniform; i++ {
			for j := c; j < c+size; j++ {
				if grid[i][j] != first {
					uniform = false
					break
				}
			}
		}
		if uniform {
			return &Node{Val: first == 1, IsLeaf: true}
		}
		h := size / 2
		return &Node{true, false, build(r, c, h), build(r, c+h, h), build(r+h, c, h), build(r+h, c+h, h)}
	}
	return build(0, 0, len(grid))
}

// Cách 2: tổng tiền tố 2D trả lời "vùng này có bao nhiêu ô 1" trong O(1). O(n²).
func constructPrefix(grid [][]int) *Node {
	n := len(grid)
	sum := make([][]int, n+1)
	for i := range sum {
		sum[i] = make([]int, n+1)
	}
	for i := 0; i < n; i++ {
		for j := 0; j < n; j++ {
			sum[i+1][j+1] = grid[i][j] + sum[i][j+1] + sum[i+1][j] - sum[i][j]
		}
	}
	var build func(r, c, size int) *Node
	build = func(r, c, size int) *Node {
		ones := sum[r+size][c+size] - sum[r][c+size] - sum[r+size][c] + sum[r][c]
		if ones == 0 || ones == size*size {
			return &Node{Val: ones > 0, IsLeaf: true}
		}
		h := size / 2
		return &Node{true, false, build(r, c, h), build(r, c+h, h), build(r+h, c, h), build(r+h, c+h, h)}
	}
	return build(0, 0, n)
}

// Cách 3: từ dưới lên, dựng bốn con trước rồi gộp nếu cả bốn là lá cùng màu. O(n²).
func construct(grid [][]int) *Node {
	var build func(r, c, size int) *Node
	build = func(r, c, size int) *Node {
		if size == 1 {
			return &Node{Val: grid[r][c] == 1, IsLeaf: true}
		}
		h := size / 2
		tl, tr, bl, br := build(r, c, h), build(r, c+h, h), build(r+h, c, h), build(r+h, c+h, h)
		if tl.IsLeaf && tr.IsLeaf && bl.IsLeaf && br.IsLeaf &&
			tl.Val == tr.Val && tl.Val == bl.Val && tl.Val == br.Val {
			return &Node{Val: tl.Val, IsLeaf: true}
		}
		return &Node{true, false, tl, tr, bl, br}
	}
	return build(0, 0, len(grid))
}

// END SOLUTION

// Lá ghi 1 hoặc 0, nút trong ghi (bốn con theo thứ tự TL, TR, BL, BR).
func show(n *Node) string {
	if n.IsLeaf {
		if n.Val {
			return "1"
		}
		return "0"
	}
	return "(" + show(n.TopLeft) + show(n.TopRight) + show(n.BottomLeft) + show(n.BottomRight) + ")"
}

func main() {
	type tc struct {
		grid     [][]int
		expected string
	}
	cases := []tc{
		{[][]int{{1}}, "1"},
		{[][]int{{0, 1}, {1, 0}}, "(0110)"},
		{[][]int{{0, 0, 0, 0}, {0, 0, 0, 0}, {0, 0, 0, 0}, {0, 0, 0, 0}}, "0"},
		{[][]int{{1, 1, 0, 0}, {1, 1, 0, 0}, {0, 0, 0, 0}, {0, 0, 0, 0}}, "(1000)"},
		{[][]int{{0, 0, 1, 0}, {0, 0, 0, 1}, {1, 1, 1, 1}, {1, 1, 1, 1}}, "(0(1001)11)"},
	}
	solvers := []func([][]int) *Node{constructNaive, constructPrefix, construct}
	ok := 0
	for _, t := range cases {
		good := true
		for _, f := range solvers {
			good = good && show(f(t.grid)) == t.expected
		}
		if good {
			ok++
		}
	}

	// Ca lớn: lưới 64×64 ghép từ các khối 8×8 đồng màu (MINSTD, seed 42); ba cách phải ra cùng cây.
	seed := 42
	next := func() int { seed = seed * 48271 % 2147483647; return seed }
	var blocks [8][8]int
	for i := range blocks {
		for j := range blocks[i] {
			blocks[i][j] = next() % 2
		}
	}
	big := make([][]int, 64)
	for i := range big {
		big[i] = make([]int, 64)
		for j := range big[i] {
			big[i][j] = blocks[i>>3][j>>3]
		}
	}
	first := show(solvers[0](big))
	same := !strings.Contains(first, "(0000)") && !strings.Contains(first, "(1111)")
	for _, f := range solvers[1:] {
		same = same && show(f(big)) == first
	}
	if same {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
