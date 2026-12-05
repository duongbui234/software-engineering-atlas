// LeetCode 1489 · Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree
// Kruskal một lần lấy giá MST, rồi với từng cạnh chạy lại Kruskal khi bỏ nó và khi ép nó.
// Đối chiếu với định nghĩa: duyệt mọi tập n - 1 cạnh trên đồ thị nhỏ.
// Chạy: go run solution.go
package main

import (
	"fmt"
	"math"
	"reflect"
	"sort"
)

type dsu struct{ parent, size []int }

func newDSU(n int) *dsu {
	d := &dsu{make([]int, n), make([]int, n)}
	for i := range d.parent {
		d.parent[i], d.size[i] = i, 1
	}
	return d
}

func (d *dsu) find(x int) int {
	for d.parent[x] != x {
		d.parent[x] = d.parent[d.parent[x]]
		x = d.parent[x]
	}
	return x
}

func (d *dsu) union(a, b int) bool {
	a, b = d.find(a), d.find(b)
	if a == b {
		return false
	}
	if d.size[a] < d.size[b] {
		a, b = b, a
	}
	d.parent[b] = a
	d.size[a] += d.size[b]
	return true
}

// BEGIN SOLUTION
func findCriticalAndPseudoCriticalEdges(n int, edges [][]int) [][]int {
	order := make([]int, len(edges))
	for i := range order {
		order[i] = i
	}
	sort.Slice(order, func(x, y int) bool { return edges[order[x]][2] < edges[order[y]][2] })

	mstWeight := func(skip, force int) int {
		d := newDSU(n)
		weight, used := 0, 0
		if force >= 0 {
			d.union(edges[force][0], edges[force][1])
			weight, used = edges[force][2], 1
		}
		for _, i := range order {
			if i != skip && d.union(edges[i][0], edges[i][1]) {
				weight += edges[i][2]
				used++
			}
		}
		if used != n-1 {
			return math.MaxInt
		}
		return weight
	}

	base := mstWeight(-1, -1)
	critical, pseudo := []int{}, []int{}
	for i := range edges {
		if mstWeight(i, -1) > base {
			critical = append(critical, i) // thiếu nó thì đắt hơn hoặc đứt
		} else if mstWeight(-1, i) == base {
			pseudo = append(pseudo, i) // có nó vẫn đạt giá tốt nhất
		}
	}
	return [][]int{critical, pseudo}
}

// END SOLUTION

func bruteForce(n int, edges [][]int) [][]int {
	m := len(edges)
	best := math.MaxInt
	inAll, inSome := make([]bool, m), make([]bool, m)
	pick := []int{}
	contains := func(i int) bool {
		for _, p := range pick {
			if p == i {
				return true
			}
		}
		return false
	}
	var choose func(start int)
	choose = func(start int) {
		if len(pick) == n-1 {
			d := newDSU(n)
			w := 0
			for _, i := range pick {
				if !d.union(edges[i][0], edges[i][1]) {
					return
				}
				w += edges[i][2]
			}
			if w < best {
				best = w
				for i := 0; i < m; i++ {
					inAll[i], inSome[i] = contains(i), contains(i)
				}
			} else if w == best {
				for i := 0; i < m; i++ {
					if contains(i) {
						inSome[i] = true
					} else {
						inAll[i] = false
					}
				}
			}
			return
		}
		for i := start; i < m; i++ {
			pick = append(pick, i)
			choose(i + 1)
			pick = pick[:len(pick)-1]
		}
	}
	choose(0)
	critical, pseudo := []int{}, []int{}
	for i := 0; i < m; i++ {
		if inAll[i] {
			critical = append(critical, i)
		} else if inSome[i] {
			pseudo = append(pseudo, i)
		}
	}
	return [][]int{critical, pseudo}
}

var seed = 2026

func rand(n int) int {
	seed = seed * 48271 % 2147483647
	return seed % n
}

func randomGraph(n, extraOneIn, maxW int) [][]int {
	edges := [][]int{}
	has := map[int]bool{}
	for v := 1; v < n; v++ {
		u := rand(v)
		edges = append(edges, []int{u, v, 1 + rand(maxW)})
		has[u*n+v] = true
	}
	for a := 0; a < n; a++ {
		for b := a + 1; b < n; b++ {
			if !has[a*n+b] && rand(extraOneIn) == 0 {
				edges = append(edges, []int{a, b, 1 + rand(maxW)})
			}
		}
	}
	return edges
}

func same(got, want [][]int) bool {
	for _, l := range got {
		sort.Ints(l)
	}
	return reflect.DeepEqual(got, want)
}

func main() {
	cases := []struct {
		n     int
		edges [][]int
		want  [][]int
	}{
		{3, [][]int{{0, 1, 1}, {1, 2, 2}, {0, 2, 3}}, [][]int{{0, 1}, {}}},
		{3, [][]int{{0, 1, 1}, {1, 2, 1}, {0, 2, 1}}, [][]int{{}, {0, 1, 2}}},
		{4, [][]int{{0, 1, 5}, {1, 2, 3}, {2, 3, 7}}, [][]int{{0, 1, 2}, {}}},
		{4, [][]int{{0, 1, 1}, {1, 2, 1}, {2, 3, 1}, {3, 0, 1}, {0, 2, 2}}, [][]int{{}, {0, 1, 2, 3}}},
		{5, [][]int{{0, 1, 1}, {1, 2, 1}, {2, 0, 1}, {2, 3, 4}, {3, 4, 2}, {2, 4, 2}}, [][]int{{4, 5}, {0, 1, 2}}},
		{2, [][]int{{0, 1, 1000}}, [][]int{{0}, {}}},
	}
	ok := 0
	for _, tc := range cases {
		if same(findCriticalAndPseudoCriticalEdges(tc.n, tc.edges), tc.want) {
			ok++
		} else {
			fmt.Println("sai:", tc.n, tc.edges)
		}
	}
	agree := true
	for t := 0; t < 200; t++ {
		n := 2 + rand(5)
		edges := randomGraph(n, 2, 3)
		if !same(findCriticalAndPseudoCriticalEdges(n, edges), bruteForce(n, edges)) {
			agree = false
		}
	}
	if agree {
		ok++
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases)+1)
}
