// LeetCode 399. Evaluate Division: DFS mỗi truy vấn và union-find có trọng số.
// Chạy: go run solution.go
package main

import (
	"fmt"
	"math"
)

type edge struct {
	to     string
	weight float64
}

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
func calcByDfs(equations [][2]string, values []float64, queries [][2]string) []float64 {
	adj := map[string][]edge{}
	for i, eq := range equations {
		adj[eq[0]] = append(adj[eq[0]], edge{eq[1], values[i]})
		adj[eq[1]] = append(adj[eq[1]], edge{eq[0], 1 / values[i]})
	}
	out := []float64{}
	for _, q := range queries {
		answer := -1.0
		_, okC := adj[q[0]]
		_, okD := adj[q[1]]
		if okC && okD {
			type item struct {
				node    string
				product float64
			}
			seen := map[string]bool{q[0]: true}
			stack := []item{{q[0], 1}}
			for len(stack) > 0 {
				top := stack[len(stack)-1]
				stack = stack[:len(stack)-1]
				if top.node == q[1] {
					answer = top.product
					break
				}
				for _, e := range adj[top.node] {
					if !seen[e.to] {
						seen[e.to] = true
						stack = append(stack, item{e.to, top.product * e.weight})
					}
				}
			}
		}
		out = append(out, answer)
	}
	return out
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
type weightedDsu struct {
	parent map[string]string
	ratio  map[string]float64
}

func (d *weightedDsu) find(x string) string {
	p := d.parent[x]
	if p == x {
		return x
	}
	root := d.find(p)
	d.ratio[x] *= d.ratio[p]
	d.parent[x] = root
	return root
}

func calcByWeightedDsu(equations [][2]string, values []float64, queries [][2]string) []float64 {
	d := &weightedDsu{map[string]string{}, map[string]float64{}}
	for i, eq := range equations {
		for _, v := range eq {
			if _, ok := d.parent[v]; !ok {
				d.parent[v], d.ratio[v] = v, 1
			}
		}
		ra, rb := d.find(eq[0]), d.find(eq[1])
		if ra != rb {
			d.parent[ra] = rb
			d.ratio[ra] = values[i] * d.ratio[eq[1]] / d.ratio[eq[0]]
		}
	}
	out := []float64{}
	for _, q := range queries {
		_, okC := d.parent[q[0]]
		_, okD := d.parent[q[1]]
		if !okC || !okD || d.find(q[0]) != d.find(q[1]) {
			out = append(out, -1)
		} else {
			out = append(out, d.ratio[q[0]]/d.ratio[q[1]])
		}
	}
	return out
}

// ---- kiểm tra ----
type testCase struct {
	equations [][2]string
	values    []float64
	queries   [][2]string
	want      []float64
}

func generated() testCase {
	h := func(i int) float64 { return float64(i%5+1) + float64(i)/10 }
	c := testCase{}
	for i := 1; i < 30; i++ {
		j := (i*7 + 3) % i
		c.equations = append(c.equations, [2]string{fmt.Sprintf("v%d", i), fmt.Sprintf("v%d", j)})
		c.values = append(c.values, h(i)/h(j))
	}
	for i := 0; i < 30; i += 3 {
		for j := 0; j < 30; j += 4 {
			c.queries = append(c.queries, [2]string{fmt.Sprintf("v%d", i), fmt.Sprintf("v%d", j)})
			c.want = append(c.want, h(i)/h(j))
		}
	}
	c.queries = append(c.queries, [2]string{"v1", "zz"})
	c.want = append(c.want, -1)
	return c
}

func closeTo(got, want float64) bool {
	return math.Abs(got-want) <= 1e-9*math.Max(1, math.Abs(want))
}

func main() {
	cases := []testCase{
		{[][2]string{{"x", "y"}, {"y", "z"}}, []float64{3, 4},
			[][2]string{{"x", "z"}, {"z", "x"}, {"y", "x"}, {"x", "x"}, {"w", "w"}, {"x", "w"}},
			[]float64{12, 1.0 / 12, 1.0 / 3, 1, -1, -1}},
		{[][2]string{{"p", "q"}, {"r", "s"}}, []float64{2, 5},
			[][2]string{{"p", "s"}, {"q", "p"}, {"s", "r"}}, []float64{-1, 0.5, 0.2}},
		{[][2]string{{"a", "b"}, {"b", "c"}, {"a", "c"}}, []float64{2, 3, 6},
			[][2]string{{"c", "a"}, {"b", "b"}}, []float64{1.0 / 6, 1}},
		{[][2]string{{"a", "b"}, {"c", "d"}, {"b", "d"}}, []float64{2, 3, 5},
			[][2]string{{"a", "c"}, {"d", "a"}, {"c", "b"}}, []float64{10.0 / 3, 1.0 / 10, 3.0 / 5}},
		{[][2]string{{"k1", "k2"}}, []float64{1.5}, [][2]string{{"k2", "k1"}, {"k1", "k3"}}, []float64{2.0 / 3, -1}},
		{[][2]string{{"1", "01"}, {"01", "10"}}, []float64{2, 3},
			[][2]string{{"1", "10"}, {"10", "1"}, {"01", "01"}, {"1", "2"}}, []float64{6, 1.0 / 6, 1, -1}},
		generated(),
	}
	ok := 0
	for _, c := range cases {
		a := calcByDfs(c.equations, c.values, c.queries)
		b := calcByWeightedDsu(c.equations, c.values, c.queries)
		good := true
		for i, w := range c.want {
			if !closeTo(a[i], w) || !closeTo(b[i], w) {
				good = false
			}
		}
		if good {
			ok++
		} else {
			fmt.Println("sai:", c.equations[0], a, b)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", ok, len(cases))
}
