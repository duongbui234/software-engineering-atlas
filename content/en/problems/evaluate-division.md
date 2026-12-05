---
title: "Evaluate Division"
description: "Answer divisions a/b from a set of known ratios, with DFS that multiplies weights along a path or with weighted union-find."
date: 2026-12-05
tags: [algorithms, neetcode, graph, union-find]
type: problem
level: intermediate
draft: false
lc: 399
lang: en
sources:
  - https://leetcode.com/problems/evaluate-division/
  - https://cp-algorithms.com/data_structures/disjoint_set_union.html
  - https://www.php.net/manual/en/language.types.array.php
---

> [!tldr] Quick read
> - Each equation `a / b = v` is two weighted edges: `a → b` with weight `v` and `b → a` with weight `1/v`. The answer to `c / d` is the **product of weights** along a path from c to d.
> - With no path, or with a variable that never appeared, the answer is `-1`. That includes `x / x` when x is unknown.
> - Approach 1: DFS for each query, O(Q · (V + E)). Approach 2: [[en/concepts/weighted-union-find|weighted union-find]] stores the ratio `x / root` at each variable; two variables with the same root give `c / d = (c / root) / (d / root)`.
> - During path compression, ratios must be **multiplied along** the compressed path. Skip that and the tree still has the right groups but the wrong numbers.

> [!info] Context
> LeetCode 399, from [[en/posts/2026-11-27-neetcode-union-find|station 4: Union-Find]] on [[en/series/neetcode-grph|the NeetCode Graphs line]]. The station only asks whether two vertices share a group. This problem also asks for a number: when two vertices share a group, **how many times larger** is one than the other. You need fractions, hash maps, and DFS from [[en/posts/2026-11-26-neetcode-graph-bfs|station 2]].

> [!abstract]- Quick glossary for this post (click to open)
> - A **variable** is a name such as `x` or `k1` that stands for an unknown positive number.
> - An **edge weight** is a number attached to an edge. Here the edge `a → b` weighs exactly `a / b`.
> - **Product along a path**: `a/b · b/c · c/d = a/d`, because the middle variables cancel.
> - A [[en/concepts/disjoint-set-union|DSU]] keeps groups as parent-pointer trees. The weighted version stores one extra number on each parent pointer.
> - [[en/concepts/path-compression|Path compression]] makes a node point straight at its root after a lookup, so the next lookup is faster.

## Picture it first: changing money across several counters

Picture each variable as a currency. Each equation is an exchange-rate board: "1 x buys 3 y". To learn how many z one x buys when there is no x→z board, I change x into y, then y into z, and multiply the two rates. If no chain of counters links two currencies, the answer is "can't exchange".

Weighted union-find is like a bank that picks one **base currency** for each block of mutually exchangeable currencies. Each currency only needs to remember its rate against the base. To ask how many z one x buys, divide the two rates against the base.

| Everyday life | Concept |
|---|---|
| A currency | A variable |
| A board "1 x buys 3 y" | The equation `x / y = 3` |
| Changing through several counters in a row | Multiplying weights along a path |
| Two currencies with no chain of counters between them | Different components, answer `-1` |
| A block's base currency | DSU root |
| Each currency's rate against the base | `ratio[x] = x / root` |
| Writing down the direct rate to the base after a lookup | Path compression, multiplying ratios along |

```mermaid
flowchart TB
    X["x"] -->|"x / y = 3"| Y["y"]
    Y -->|"y / z = 4"| Z["z"]
    Q["Ask x / z"] --> R["Walk x → y → z<br/>multiply 3 · 4 = 12"]
```

## The problem: dividing two variables that never appeared together

The input has 1 to 20 equations. Each one is a pair of names `[a, b]` with a value `0 < v ≤ 20`, meaning `a / b = v`. Variable names have 1 to 5 characters, lowercase letters and digits. There are 1 to 20 queries `[c, d]`. For each query, return `c / d` if the equations determine it, otherwise `-1.0`. The problem guarantees no contradictions and no division by zero. LeetCode accepts an error of about 10⁻⁵.

My example: `x / y = 3`, `y / z = 4`. Then:

- `x / z = 12`, `z / x = 1/12`, `y / x = 1/3`;
- `x / x = 1`, because x appears in an equation;
- `w / w = -1`, because w never appeared, so we don't know that w exists;
- `x / w = -1`.

I used to think a hash map `"a/b" → v` with a direct lookup was enough. It only answers the given pairs and their reverses. Every other question has to pass through intermediate variables. So this is a graph problem.

Original problem: [Evaluate Division (LeetCode 399)](https://leetcode.com/problems/evaluate-division/).

## How it works

Let E be the number of equations, V the number of variables (V ≤ 2E), and Q the number of queries.

### Approach 1: DFS for each query

Build a weighted [[en/concepts/adjacency-list|adjacency list]]: `a → (b, v)` and `b → (a, 1/v)`. For the query `c / d`:

1. If c or d is not in the graph, return `-1`.
2. Otherwise, run DFS from c carrying the current product (starting at 1). Each step across an edge of weight w multiplies the product by w.
3. On reaching d, return the product. If the search ends without reaching d, return `-1`.

Mark vertices as visited when pushing them, as in station 2. A graph with a cycle (for example `a/b`, `b/c`, `a/c`) is still safe. Because the data has no contradictions, every path from c to d gives the same product, so the first path DFS finds is enough.

Each query costs O(V + E), O(Q · (V + E)) in total, with O(V + E) memory. With E, Q ≤ 20, this is very fast.

### Approach 2: weighted union-find

Each variable has `parent[x]` as in an ordinary DSU, plus `ratio[x] = x / parent[x]`. A root has `ratio = 1`.

**`find(x)`** walks up to the root and compresses the path. After the recursive call `find(p)` with `p = parent[x]`, we have `ratio[p] = p / root`. So:

```text
new ratio[x] = x / root = (x / p) · (p / root) = ratio[x] · ratio[p]
```

Then set `parent[x] = root`. After `find`, every node on the path points straight at the root with the correct ratio.

**Merging for the equation `a / b = v`.** Let `ra = find(a)` and `rb = find(b)`. At this point `ratio[a] = a / ra` and `ratio[b] = b / rb`. If `ra ≠ rb`, hang `ra` under `rb` with:

```text
ra / rb = (a / ratio[a]) / (b / ratio[b]) = v · ratio[b] / ratio[a]
```

**Answering `c / d`.** Both variables must have appeared, and `find(c) = find(d)`. Then `c / d = ratio[c] / ratio[d]`, because both are measured against the same root.

```mermaid
flowchart TB
    A["a / b = 2: hang a under b<br/>ratio[a] = 2"] --> B["c / d = 3: hang c under d<br/>ratio[c] = 3"]
    B --> C["b / d = 5: b's root is b<br/>d's root is d"]
    C --> D["hang b under d<br/>ratio[b] = 5 · 1 / 1 = 5"]
    D --> E["Ask a / c: find(a) compresses<br/>ratio[a] = 2 · 5 = 10"]
    E --> F["a / c = 10 / 3"]
```

Building takes O(E · log V) in the worst case with path compression, and each query adds one `find` that is close to O(1) amortized. Memory is O(V). DSU pays off when there are many queries: DFS walks the graph again for every query, while DSU has already grouped everything. Within the problem's limits (20 equations, 20 queries), both approaches finish instantly. A third approach precomputes every pair, as in Floyd–Warshall, for O(V³). I didn't implement it.

## Runnable example

[TypeScript](../code/neetcode-evaluate-division/solution.ts) · [Python](../code/neetcode-evaluate-division/solution.py) · [Go](../code/neetcode-evaluate-division/solution.go) · [Java](../code/neetcode-evaluate-division/solution.java) · [JavaScript](../code/neetcode-evaluate-division/solution.js) · [PHP](../code/neetcode-evaluate-division/solution.php) · [Rust](../code/neetcode-evaluate-division/solution.rs)

Each file runs both approaches on seven cases and compares against the answer with a relative tolerance of 10⁻⁹. The seven cases are: the `x, y, z` example above (including `x / x` and the unknown `w`), two disjoint components, a cycle with a redundant but consistent equation, the root merge from the section above, a single equation with an unknown variable, all-digit variable names (`1`, `01`, `10`), and 30 variables generated from hidden values, asking 80 pairs plus one unknown variable. Comments and printed strings in the code stay in Vietnamese: "Cách" means approach, "truy vấn" means query, "gốc" means root, and "ca đúng" means cases passed.

```ts
type Pair = [string, string]

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
function calcByDfs(equations: Pair[], values: number[], queries: Pair[]): number[] {
  const adj = new Map<string, [string, number][]>()
  equations.forEach(([a, b], i) => {
    if (!adj.has(a)) adj.set(a, [])
    if (!adj.has(b)) adj.set(b, [])
    adj.get(a)!.push([b, values[i]])
    adj.get(b)!.push([a, 1 / values[i]])
  })
  return queries.map(([c, d]) => {
    if (!adj.has(c) || !adj.has(d)) return -1
    const seen = new Set([c])
    const stack: [string, number][] = [[c, 1]]
    while (stack.length > 0) {
      const [x, product] = stack.pop()!
      if (x === d) return product
      for (const [y, w] of adj.get(x)!) {
        if (!seen.has(y)) {
          seen.add(y)
          stack.push([y, product * w])
        }
      }
    }
    return -1
  })
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
function calcByWeightedDsu(equations: Pair[], values: number[], queries: Pair[]): number[] {
  const parent = new Map<string, string>()
  const ratio = new Map<string, number>()
  const find = (x: string): string => {
    const p = parent.get(x)!
    if (p === x) return x
    const root = find(p)
    ratio.set(x, ratio.get(x)! * ratio.get(p)!)
    parent.set(x, root)
    return root
  }
  equations.forEach(([a, b], i) => {
    for (const v of [a, b]) {
      if (!parent.has(v)) {
        parent.set(v, v)
        ratio.set(v, 1)
      }
    }
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) {
      parent.set(ra, rb)
      // ra / rb = (a / b) · (b / rb) / (a / ra)
      ratio.set(ra, (values[i] * ratio.get(b)!) / ratio.get(a)!)
    }
  })
  return queries.map(([c, d]) => {
    if (!parent.has(c) || !parent.has(d)) return -1
    if (find(c) !== find(d)) return -1
    return ratio.get(c)! / ratio.get(d)!
  })
}
```

```python
def calc_by_dfs(equations, values, queries):
    """Đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS."""
    adj = {}
    for (a, b), v in zip(equations, values):
        adj.setdefault(a, []).append((b, v))
        adj.setdefault(b, []).append((a, 1 / v))
    out = []
    for c, d in queries:
        if c not in adj or d not in adj:
            out.append(-1.0)
            continue
        seen, stack, answer = {c}, [(c, 1.0)], -1.0
        while stack:
            x, product = stack.pop()
            if x == d:
                answer = product
                break
            for y, w in adj[x]:
                if y not in seen:
                    seen.add(y)
                    stack.append((y, product * w))
        out.append(answer)
    return out


def calc_by_weighted_dsu(equations, values, queries):
    """ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc."""
    parent, ratio = {}, {}

    def find(x):
        p = parent[x]
        if p == x:
            return x
        root = find(p)
        ratio[x] *= ratio[p]
        parent[x] = root
        return root

    for (a, b), v in zip(equations, values):
        for var in (a, b):
            if var not in parent:
                parent[var], ratio[var] = var, 1.0
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            ratio[ra] = v * ratio[b] / ratio[a]
    out = []
    for c, d in queries:
        if c not in parent or d not in parent or find(c) != find(d):
            out.append(-1.0)
        else:
            out.append(ratio[c] / ratio[d])
    return out
```

```go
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
```

```java
record Edge(String to, double weight) {}

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
static double[] calcByDfs(String[][] equations, double[] values, String[][] queries) {
    Map<String, List<Edge>> adj = new HashMap<>();
    for (int i = 0; i < equations.length; i++) {
        String a = equations[i][0], b = equations[i][1];
        adj.computeIfAbsent(a, k -> new ArrayList<>()).add(new Edge(b, values[i]));
        adj.computeIfAbsent(b, k -> new ArrayList<>()).add(new Edge(a, 1 / values[i]));
    }
    double[] out = new double[queries.length];
    for (int q = 0; q < queries.length; q++) {
        String c = queries[q][0], d = queries[q][1];
        out[q] = -1;
        if (!adj.containsKey(c) || !adj.containsKey(d)) continue;
        Set<String> seen = new HashSet<>(List.of(c));
        Deque<String> nodes = new ArrayDeque<>(List.of(c));
        Deque<Double> products = new ArrayDeque<>(List.of(1.0));
        while (!nodes.isEmpty()) {
            String x = nodes.pop();
            double product = products.pop();
            if (x.equals(d)) {
                out[q] = product;
                break;
            }
            for (Edge e : adj.get(x)) {
                if (seen.add(e.to())) {
                    nodes.push(e.to());
                    products.push(product * e.weight());
                }
            }
        }
    }
    return out;
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
static Map<String, String> parent;
static Map<String, Double> ratio;

static String find(String x) {
    String p = parent.get(x);
    if (p.equals(x)) return x;
    String root = find(p);
    ratio.put(x, ratio.get(x) * ratio.get(p));
    parent.put(x, root);
    return root;
}

static double[] calcByWeightedDsu(String[][] equations, double[] values, String[][] queries) {
    parent = new HashMap<>();
    ratio = new HashMap<>();
    for (int i = 0; i < equations.length; i++) {
        String a = equations[i][0], b = equations[i][1];
        for (String v : equations[i]) {
            if (parent.putIfAbsent(v, v) == null) ratio.put(v, 1.0);
        }
        String ra = find(a), rb = find(b);
        if (!ra.equals(rb)) {
            parent.put(ra, rb);
            ratio.put(ra, values[i] * ratio.get(b) / ratio.get(a));
        }
    }
    double[] out = new double[queries.length];
    for (int q = 0; q < queries.length; q++) {
        String c = queries[q][0], d = queries[q][1];
        if (!parent.containsKey(c) || !parent.containsKey(d) || !find(c).equals(find(d))) out[q] = -1;
        else out[q] = ratio.get(c) / ratio.get(d);
    }
    return out;
}
```

```javascript
// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
function calcByDfs(equations, values, queries) {
  const adj = new Map()
  equations.forEach(([a, b], i) => {
    if (!adj.has(a)) adj.set(a, [])
    if (!adj.has(b)) adj.set(b, [])
    adj.get(a).push([b, values[i]])
    adj.get(b).push([a, 1 / values[i]])
  })
  return queries.map(([c, d]) => {
    if (!adj.has(c) || !adj.has(d)) return -1
    const seen = new Set([c])
    const stack = [[c, 1]]
    while (stack.length > 0) {
      const [x, product] = stack.pop()
      if (x === d) return product
      for (const [y, w] of adj.get(x)) {
        if (!seen.has(y)) {
          seen.add(y)
          stack.push([y, product * w])
        }
      }
    }
    return -1
  })
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
function calcByWeightedDsu(equations, values, queries) {
  const parent = new Map()
  const ratio = new Map()
  const find = (x) => {
    const p = parent.get(x)
    if (p === x) return x
    const root = find(p)
    ratio.set(x, ratio.get(x) * ratio.get(p))
    parent.set(x, root)
    return root
  }
  equations.forEach(([a, b], i) => {
    for (const v of [a, b]) {
      if (!parent.has(v)) {
        parent.set(v, v)
        ratio.set(v, 1)
      }
    }
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) {
      parent.set(ra, rb)
      ratio.set(ra, (values[i] * ratio.get(b)) / ratio.get(a))
    }
  })
  return queries.map(([c, d]) => {
    if (!parent.has(c) || !parent.has(d)) return -1
    if (find(c) !== find(d)) return -1
    return ratio.get(c) / ratio.get(d)
  })
}
```

```php
<?php
declare(strict_types=1);

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
function calcByDfs(array $equations, array $values, array $queries): array
{
    $adj = [];
    foreach ($equations as $i => [$a, $b]) {
        $adj[$a][] = [$b, (float) $values[$i]];
        $adj[$b][] = [$a, 1 / $values[$i]];
    }
    $out = [];
    foreach ($queries as [$c, $d]) {
        $answer = -1.0;
        if (isset($adj[$c], $adj[$d])) {
            $seen = [$c => true];
            $stack = [[$c, 1.0]];
            while ($stack) {
                [$x, $product] = array_pop($stack);
                if ((string) $x === (string) $d) {
                    $answer = $product;
                    break;
                }
                foreach ($adj[$x] as [$y, $w]) {
                    if (!isset($seen[$y])) {
                        $seen[$y] = true;
                        $stack[] = [$y, $product * $w];
                    }
                }
            }
        }
        $out[] = $answer;
    }
    return $out;
}

// Cách 2: union-find có trọng số. ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
final class WeightedDsu
{
    public array $parent = [];
    public array $ratio = [];

    public function add(string $x): void
    {
        if (!isset($this->parent[$x])) {
            $this->parent[$x] = $x;
            $this->ratio[$x] = 1.0;
        }
    }

    public function find(string $x): string
    {
        $p = (string) $this->parent[$x];
        if ($p === $x) {
            return $x;
        }
        $root = $this->find($p);
        $this->ratio[$x] *= $this->ratio[$p];
        $this->parent[$x] = $root;
        return $root;
    }
}

function calcByWeightedDsu(array $equations, array $values, array $queries): array
{
    $dsu = new WeightedDsu();
    foreach ($equations as $i => [$a, $b]) {
        $dsu->add($a);
        $dsu->add($b);
        $ra = $dsu->find($a);
        $rb = $dsu->find($b);
        if ($ra !== $rb) {
            $dsu->parent[$ra] = $rb;
            $dsu->ratio[$ra] = $values[$i] * $dsu->ratio[$b] / $dsu->ratio[$a];
        }
    }
    $out = [];
    foreach ($queries as [$c, $d]) {
        if (!isset($dsu->parent[$c], $dsu->parent[$d]) || $dsu->find($c) !== $dsu->find($d)) {
            $out[] = -1.0;
        } else {
            $out[] = $dsu->ratio[$c] / $dsu->ratio[$d];
        }
    }
    return $out;
}
```

```rust
use std::collections::{HashMap, HashSet};

// Cách 1: đồ thị có trọng số a → b nặng a/b, b → a nặng b/a; mỗi truy vấn là một lượt DFS.
fn calc_by_dfs(equations: &[[&str; 2]], values: &[f64], queries: &[[&str; 2]]) -> Vec<f64> {
    let mut adj: HashMap<&str, Vec<(&str, f64)>> = HashMap::new();
    for (&[a, b], &v) in equations.iter().zip(values) {
        adj.entry(a).or_default().push((b, v));
        adj.entry(b).or_default().push((a, 1.0 / v));
    }
    queries
        .iter()
        .map(|&[c, d]| {
            if !adj.contains_key(c) || !adj.contains_key(d) {
                return -1.0;
            }
            let mut seen = HashSet::from([c]);
            let mut stack = vec![(c, 1.0)];
            while let Some((x, product)) = stack.pop() {
                if x == d {
                    return product;
                }
                for &(y, w) in &adj[x] {
                    if seen.insert(y) {
                        stack.push((y, product * w));
                    }
                }
            }
            -1.0
        })
        .collect()
}

// Cách 2: union-find có trọng số trên chỉ số biến.
// ratio[x] = x / parent[x]; sau find thì ratio[x] = x / gốc.
struct WeightedDsu {
    parent: Vec<usize>,
    ratio: Vec<f64>,
}

impl WeightedDsu {
    fn find(&mut self, x: usize) -> usize {
        let p = self.parent[x];
        if p == x {
            return x;
        }
        let root = self.find(p);
        self.ratio[x] *= self.ratio[p];
        self.parent[x] = root;
        root
    }
}

fn calc_by_weighted_dsu(equations: &[[&str; 2]], values: &[f64], queries: &[[&str; 2]]) -> Vec<f64> {
    let mut id: HashMap<&str, usize> = HashMap::new();
    let mut dsu = WeightedDsu { parent: Vec::new(), ratio: Vec::new() };
    for (&[a, b], &v) in equations.iter().zip(values) {
        for name in [a, b] {
            if !id.contains_key(name) {
                id.insert(name, dsu.parent.len());
                dsu.parent.push(dsu.parent.len());
                dsu.ratio.push(1.0);
            }
        }
        let (ia, ib) = (id[a], id[b]);
        let (ra, rb) = (dsu.find(ia), dsu.find(ib));
        if ra != rb {
            dsu.parent[ra] = rb;
            dsu.ratio[ra] = v * dsu.ratio[ib] / dsu.ratio[ia];
        }
    }
    queries
        .iter()
        .map(|&[c, d]| match (id.get(c), id.get(d)) {
            (Some(&ic), Some(&id_d)) if dsu.find(ic) == dsu.find(id_d) => dsu.ratio[ic] / dsu.ratio[id_d],
            _ => -1.0,
        })
        .collect()
}
```

```text
7/7 ca đúng
```

All seven languages print the line above.

## Misconceptions and common traps

- **Looking up the ratio table directly.** A hash map keyed by `"a/b"` answers only the given pairs. You have to go through intermediate variables.
- **`x / x` is always 1.** Only when x appears in an equation. An unknown variable returns `-1`, even divided by itself.
- **Compressing paths without multiplying ratios.** If you only set `parent[x] = root` and keep the old `ratio[x]`, the groups stay right but every later division is wrong. Call `find(p)` first, then multiply `ratio[x] *= ratio[p]`.
- **Hanging the wrong way when merging.** The formula `v · ratio[b] / ratio[a]` is the ratio `ra / rb`, valid only when `ra` hangs under `rb`. Hang the other way and you need the reciprocal.
- **Comparing floats with `===`.** `1/3 · 3` may not come out as exactly `1`. The tests compare with a tolerance, and so does LeetCode.
- **PHP: all-digit variable names.** PHP turns the array key `"10"` into the integer `10` but keeps `"01"` as a string. I ran it: `array_keys` returns `int(1)`, `"01"`, `int(10)`. Passing such a key to a function declared with a `string` parameter under `strict_types` throws a `TypeError`. The PHP version takes names only from the input or from stored values, and casts with `(string)` before comparing. The `1`, `01`, `10` case checks exactly this.
- **JavaScript: a plain object as the registry.** `{}` turns every key into a string and already has keys such as `constructor`. A `Map` avoids both problems.
- **Recursion in `find`.** With V ≤ 40 variables, recursion depth stays small. For larger inputs, write `find` as a two-pass loop: the first pass walks up to the root, the second compresses the path and multiplies ratios.

## Self-check questions

> [!question]- With `a / b = 2` and `c / d = 3`, what is `a / c`?
> `-1`. The two equations share no variable, so a and c are in different components.

> [!question]- After `find(x)`, what does `ratio[x]` mean?
> It is `x / root`, because after path compression x points straight at the root.

> [!question]- Why does DFS only need the first path it finds, rather than every path?
> The problem guarantees no contradictions, so every path from c to d gives the same product.

> [!question]- When is weighted union-find worth more than DFS?
> When there are many queries. DFS walks the graph again for each query, while DSU needs only two `find` calls that are close to O(1).

## References

- [Evaluate Division (LeetCode 399)](https://leetcode.com/problems/evaluate-division/)
- [cp-algorithms: Disjoint Set Union, section on storing extra information on the edge to the parent](https://cp-algorithms.com/data_structures/disjoint_set_union.html)
- [PHP manual: Arrays (key casting)](https://www.php.net/manual/en/language.types.array.php)
