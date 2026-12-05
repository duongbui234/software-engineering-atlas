package main

import (
	"fmt"
	"math/rand"
	"reflect"
	"sort"
)

// BEGIN SOLUTION
func adjacency(n int, edges [][]int) [][]int {
	adj := make([][]int, n)
	for _, e := range edges {
		adj[e[0]] = append(adj[e[0]], e[1])
		adj[e[1]] = append(adj[e[1]], e[0])
	}
	return adj
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
func distancesFrom(adj [][]int, start int) []int {
	dist := make([]int, len(adj))
	for i := range dist {
		dist[i] = -1
	}
	dist[start] = 0
	queue := []int{start}
	for head := 0; head < len(queue); head++ {
		x := queue[head]
		for _, y := range adj[x] {
			if dist[y] == -1 {
				dist[y] = dist[x] + 1
				queue = append(queue, y)
			}
		}
	}
	return dist
}

func argmax(xs []int) int {
	best := 0
	for i, x := range xs {
		if x > xs[best] {
			best = i
		}
	}
	return best
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
func rootsByBruteForce(n int, edges [][]int) []int {
	adj := adjacency(n, edges)
	best := n
	roots := []int{}
	for r := 0; r < n; r++ {
		dist := distancesFrom(adj, r)
		height := dist[argmax(dist)]
		if height < best {
			best = height
			roots = []int{r}
		} else if height == best {
			roots = append(roots, r)
		}
	}
	return roots
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
func findMinHeightTrees(n int, edges [][]int) []int {
	if n == 1 {
		return []int{0}
	}
	adj := adjacency(n, edges)
	degree := make([]int, n)
	leaves := []int{}
	for i := range adj {
		degree[i] = len(adj[i])
		if degree[i] == 1 {
			leaves = append(leaves, i)
		}
	}
	remaining := n
	for remaining > 2 {
		remaining -= len(leaves)
		nextLeaves := []int{}
		for _, leaf := range leaves {
			for _, y := range adj[leaf] {
				degree[y]--
				if degree[y] == 1 {
					nextLeaves = append(nextLeaves, y)
				}
			}
		}
		leaves = nextLeaves
	}
	return leaves
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
func rootsByDiameter(n int, edges [][]int) []int {
	adj := adjacency(n, edges)
	a := argmax(distancesFrom(adj, 0))
	fromA := distancesFrom(adj, a)
	b := argmax(fromA)
	// Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
	path := []int{b}
	for path[len(path)-1] != a {
		x := path[len(path)-1]
		for _, y := range adj[x] {
			if fromA[y] == fromA[x]-1 {
				path = append(path, y)
				break
			}
		}
	}
	mid := (len(path) - 1) / 2
	if len(path)%2 == 1 {
		return []int{path[mid]}
	}
	return []int{path[mid], path[mid+1]}
}

// END SOLUTION

func sorted(xs []int) []int {
	ys := append([]int{}, xs...)
	sort.Ints(ys)
	return ys
}

func main() {
	solvers := []func(int, [][]int) []int{rootsByBruteForce, findMinHeightTrees, rootsByDiameter}
	type tc struct {
		n        int
		edges    [][]int
		expected []int
	}
	cases := []tc{
		{1, [][]int{}, []int{0}},
		{2, [][]int{{0, 1}}, []int{0, 1}},
		{4, [][]int{{1, 0}, {1, 2}, {1, 3}}, []int{1}},
		{6, [][]int{{3, 0}, {3, 1}, {3, 2}, {3, 4}, {5, 4}}, []int{3, 4}},
		{7, [][]int{{0, 1}, {1, 2}, {2, 3}, {3, 4}, {4, 5}, {5, 6}}, []int{3}},
	}
	ok, total := 0, len(cases)+1
	for _, c := range cases {
		good := true
		for _, s := range solvers {
			if !reflect.DeepEqual(sorted(s(c.n, c.edges)), c.expected) {
				good = false
			}
		}
		if good {
			ok++
		}
	}
	rng := rand.New(rand.NewSource(310))
	agree := true
	for t := 0; t < 300; t++ {
		n := 1 + rng.Intn(60)
		edges := [][]int{}
		for i := 1; i < n; i++ {
			edges = append(edges, []int{i, rng.Intn(i)})
		}
		a := sorted(solvers[0](n, edges))
		if !reflect.DeepEqual(a, sorted(solvers[1](n, edges))) || !reflect.DeepEqual(a, sorted(solvers[2](n, edges))) {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, total)
}
