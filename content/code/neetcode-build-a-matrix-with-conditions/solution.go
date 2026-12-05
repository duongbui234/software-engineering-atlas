package main

import "fmt"

// BEGIN SOLUTION
// Kahn: trả về thứ tự topo của 1..k, hoặc nil nếu điều kiện tạo vòng.
func orderByKahn(k int, conditions [][]int) []int {
	next := make([][]int, k+1)
	indegree := make([]int, k+1)
	for _, c := range conditions {
		next[c[0]] = append(next[c[0]], c[1])
		indegree[c[1]]++
	}
	order := []int{}
	for x := 1; x <= k; x++ {
		if indegree[x] == 0 {
			order = append(order, x)
		}
	}
	for head := 0; head < len(order); head++ {
		for _, y := range next[order[head]] {
			indegree[y]--
			if indegree[y] == 0 {
				order = append(order, y)
			}
		}
	}
	if len(order) < k {
		return nil
	}
	return order
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
func orderByDfs(k int, conditions [][]int) []int {
	next := make([][]int, k+1)
	for _, c := range conditions {
		next[c[0]] = append(next[c[0]], c[1])
	}
	color := make([]int, k+1) // 0 trắng, 1 xám, 2 đen
	done := []int{}
	type frame struct{ x, i int }
	// Tự giữ ngăn xếp: mỗi khung là (đỉnh, chỉ số hàng xóm kế tiếp).
	for s := 1; s <= k; s++ {
		if color[s] != 0 {
			continue
		}
		color[s] = 1
		stack := []frame{{s, 0}}
		for len(stack) > 0 {
			top := &stack[len(stack)-1]
			if top.i < len(next[top.x]) {
				y := next[top.x][top.i]
				top.i++
				if color[y] == 1 {
					return nil
				}
				if color[y] == 0 {
					color[y] = 1
					stack = append(stack, frame{y, 0})
				}
			} else {
				color[top.x] = 2
				done = append(done, top.x)
				stack = stack[:len(stack)-1]
			}
		}
	}
	for i, j := 0, len(done)-1; i < j; i, j = i+1, j-1 {
		done[i], done[j] = done[j], done[i]
	}
	return done
}

func buildWith(order func(int, [][]int) []int) func(int, [][]int, [][]int) [][]int {
	return func(k int, rowConditions, colConditions [][]int) [][]int {
		rows, cols := order(k, rowConditions), order(k, colConditions)
		if rows == nil || cols == nil {
			return [][]int{}
		}
		row, col := make([]int, k+1), make([]int, k+1)
		for i, x := range rows {
			row[x] = i
		}
		for j, x := range cols {
			col[x] = j
		}
		matrix := make([][]int, k)
		for i := range matrix {
			matrix[i] = make([]int, k)
		}
		for x := 1; x <= k; x++ {
			matrix[row[x]][col[x]] = x
		}
		return matrix
	}
}

var buildMatrix = buildWith(orderByKahn)
var buildMatrixByDfs = buildWith(orderByDfs)

// END SOLUTION

// Đáp án không duy nhất: kiểm từng điều kiện thay vì so với một ma trận cố định.
func valid(k int, rc, cc, m [][]int) bool {
	if len(m) != k {
		return false
	}
	row, col := make([]int, k+1), make([]int, k+1)
	for x := range row {
		row[x] = -1
	}
	for i := 0; i < k; i++ {
		if len(m[i]) != k {
			return false
		}
		for j, x := range m[i] {
			if x == 0 {
				continue
			}
			if x < 1 || x > k || row[x] != -1 {
				return false
			}
			row[x], col[x] = i, j
		}
	}
	for x := 1; x <= k; x++ {
		if row[x] == -1 {
			return false
		}
	}
	for _, c := range rc {
		if row[c[0]] >= row[c[1]] {
			return false
		}
	}
	for _, c := range cc {
		if col[c[0]] >= col[c[1]] {
			return false
		}
	}
	return true
}

func chain(k int) [][]int {
	out := [][]int{}
	for i := 1; i < k; i++ {
		out = append(out, []int{i, i + 1})
	}
	return out
}

func main() {
	many := [][]int{}
	for i := 0; i < 10000; i++ {
		many = append(many, []int{1 + i%399, 2 + i%399})
	}
	reversed := chain(400)
	for i, j := 0, len(reversed)-1; i < j; i, j = i+1, j-1 {
		reversed[i], reversed[j] = reversed[j], reversed[i]
	}
	type tc struct {
		k        int
		rc, cc   [][]int
		possible bool
	}
	cases := []tc{
		{3, [][]int{{1, 2}, {3, 2}}, [][]int{{2, 1}, {3, 2}}, true},
		{3, [][]int{{1, 2}, {2, 3}, {3, 1}, {2, 3}}, [][]int{{2, 1}}, false},
		{3, [][]int{{1, 2}}, [][]int{{2, 3}, {3, 2}}, false},
		{2, [][]int{{1, 2}, {1, 2}, {1, 2}}, [][]int{{2, 1}}, true},
		{4, [][]int{{4, 1}}, [][]int{{1, 4}}, true},
		{400, many, reversed, true},
		{400, chain(400), append(chain(400), []int{400, 1}), false},
	}
	ok := 0
	for _, c := range cases {
		good := true
		for _, build := range []func(int, [][]int, [][]int) [][]int{buildMatrix, buildMatrixByDfs} {
			m := build(c.k, c.rc, c.cc)
			if c.possible && !valid(c.k, c.rc, c.cc, m) || !c.possible && len(m) != 0 {
				good = false
			}
		}
		if good {
			ok++
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
