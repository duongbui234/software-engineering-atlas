package main

import (
	"fmt"
	"math/rand"
	"reflect"
)

// BEGIN SOLUTION
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
func graphOf(n int, prerequisites [][]int) [][]int {
	next := make([][]int, n)
	for _, e := range prerequisites {
		next[e[0]] = append(next[e[0]], e[1])
	}
	return next
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
func checkByDfs(n int, prerequisites [][]int, queries [][]int) []bool {
	next := graphOf(n, prerequisites)
	ans := make([]bool, len(queries))
	for qi, q := range queries {
		u, v := q[0], q[1]
		seen := make([]bool, n)
		seen[u] = true
		stack := []int{u}
	search:
		for len(stack) > 0 {
			x := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			for _, y := range next[x] {
				if y == v {
					ans[qi] = true
					break search
				}
				if !seen[y] {
					seen[y] = true
					stack = append(stack, y)
				}
			}
		}
	}
	return ans
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
func checkByFloyd(n int, prerequisites [][]int, queries [][]int) []bool {
	reach := make([][]bool, n)
	for i := range reach {
		reach[i] = make([]bool, n)
	}
	for _, e := range prerequisites {
		reach[e[0]][e[1]] = true
	}
	for k := 0; k < n; k++ {
		for i := 0; i < n; i++ {
			if !reach[i][k] {
				continue
			}
			for j := 0; j < n; j++ {
				if reach[k][j] {
					reach[i][j] = true
				}
			}
		}
	}
	ans := make([]bool, len(queries))
	for i, q := range queries {
		ans[i] = reach[q[0]][q[1]]
	}
	return ans
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
func checkIfPrerequisite(n int, prerequisites [][]int, queries [][]int) []bool {
	next := graphOf(n, prerequisites)
	indegree := make([]int, n)
	for _, e := range prerequisites {
		indegree[e[1]]++
	}
	// before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
	before := make([][]bool, n)
	for i := range before {
		before[i] = make([]bool, n)
	}
	queue := []int{}
	for i := 0; i < n; i++ {
		if indegree[i] == 0 {
			queue = append(queue, i)
		}
	}
	for head := 0; head < len(queue); head++ {
		a := queue[head]
		for _, b := range next[a] {
			before[b][a] = true
			for c := 0; c < n; c++ {
				if before[a][c] {
					before[b][c] = true
				}
			}
			indegree[b]--
			if indegree[b] == 0 {
				queue = append(queue, b)
			}
		}
	}
	ans := make([]bool, len(queries))
	for i, q := range queries {
		ans[i] = before[q[1]][q[0]]
	}
	return ans
}

// END SOLUTION

func randomDag(n int, p float64, rng *rand.Rand) [][]int {
	label := rng.Perm(n)
	edges := [][]int{}
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			if rng.Float64() < p {
				edges = append(edges, []int{label[i], label[j]})
			}
		}
	}
	return edges
}

func main() {
	solvers := []func(int, [][]int, [][]int) []bool{checkByDfs, checkByFloyd, checkIfPrerequisite}
	type tc struct {
		n        int
		pre, qs  [][]int
		expected []bool
	}
	cases := []tc{
		{2, [][]int{{1, 0}}, [][]int{{0, 1}, {1, 0}}, []bool{false, true}},
		{2, [][]int{}, [][]int{{1, 0}, {0, 1}}, []bool{false, false}},
		{3, [][]int{{1, 2}, {1, 0}, {2, 0}}, [][]int{{1, 0}, {1, 2}}, []bool{true, true}},
		{4, [][]int{{0, 1}, {1, 2}, {2, 3}}, [][]int{{0, 3}, {3, 0}, {1, 3}}, []bool{true, false, true}},
		{5, [][]int{{0, 1}, {0, 2}, {3, 4}}, [][]int{{0, 4}, {3, 4}, {1, 2}, {0, 2}}, []bool{false, true, false, true}},
	}
	ok, total := 0, len(cases)+1
	for _, c := range cases {
		good := true
		for _, solve := range solvers {
			if !reflect.DeepEqual(solve(c.n, c.pre, c.qs), c.expected) {
				good = false
			}
		}
		if good {
			ok++
		}
	}
	rng := rand.New(rand.NewSource(1462))
	agree := true
	for t := 0; t < 200; t++ {
		n := 2 + rng.Intn(30)
		pre := randomDag(n, rng.Float64()*0.4, rng)
		qs := make([][]int, 40)
		for i := range qs {
			u := rng.Intn(n)
			v := rng.Intn(n - 1)
			if v >= u {
				v++
			}
			qs[i] = []int{u, v}
		}
		a, b, c := solvers[0](n, pre, qs), solvers[1](n, pre, qs), solvers[2](n, pre, qs)
		if !reflect.DeepEqual(a, b) || !reflect.DeepEqual(b, c) {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
