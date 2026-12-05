---
title: "Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree"
description: "Classify each edge as required, optional or useless for the minimum spanning tree by rerunning Kruskal with the edge skipped and with it forced."
date: 2026-12-05
tags: [algorithms, neetcode, graph, minimum-spanning-tree]
type: problem
level: advanced
draft: false
lc: 1489
lang: en
sources:
  - https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/
  - https://algs4.cs.princeton.edu/43mst/
  - https://doi.org/10.1016/0020-0190(74)90003-9
---

> [!tldr] Quick read
> - A graph can have **several** [[en/concepts/minimum-spanning-tree|minimum spanning trees]] with the same cost when edge weights tie. A **critical** edge is in every such tree. A **pseudo-critical** edge is in at least one of them but not all.
> - Critical test: skip the edge and rerun [[en/concepts/kruskals-algorithm|Kruskal]]. If the cost goes up, or the vertices can no longer all be connected, the edge is critical.
> - Pseudo-critical test: force the edge into the tree first, then run Kruskal for the rest. If the cost still equals the original cost, some best tree contains it.
> - Test for critical first, because a critical edge also passes the forcing test.
> - With m ≤ 200 edges, rerunning Kruskal 2m times is enough. On a graph with 2000 vertices and about 12,000 edges that takes 6.7 s, while finding bridges within each weight group takes 4 ms.

> [!info] Context
> LeetCode 1489, at [[en/posts/2026-11-27-neetcode-spanning-tree-itinerary|station GRPH-06: Spanning Trees and Itineraries]] on **the NeetCode Line: Graphs**. The station's anchor problem uses Prim to compute the **cost** of a minimum spanning tree. This problem asks a harder question: the **role** of each edge when several trees share that cost. You need [[en/concepts/disjoint-set-union|Union-Find]] from [[en/posts/2026-11-27-neetcode-union-find|station GRPH-04]].

> [!abstract]- Quick glossary for this post (click to open)
> - A **spanning tree** of a connected graph with n vertices is a set of n − 1 edges that connects every vertex without forming a cycle.
> - **Kruskal** takes edges in increasing weight and keeps each one that joins two different groups of vertices. See [[en/concepts/kruskals-algorithm|Kruskal's Algorithm]].
> - A **bridge** is an edge whose removal splits the graph in two.
> - The **original index** is an edge's position in the given `edges` array. The answer is written with these indices.

## Picture it first: bidding to lay cable between villages

A district wants to lay cable connecting every village at the lowest total price. Several plans may share that lowest price. Before signing, the district wants to know which stretches of cable every cheapest plan needs, and which only some plans use.

| Everyday life | Concept |
|---|---|
| Villages and priced stretches of cable | Vertices and weighted edges |
| A cheapest plan connecting every village | A minimum spanning tree, cost `base` |
| A stretch every cheapest plan uses | Critical edge |
| A stretch only some cheapest plans use | Pseudo-critical edge |
| "Ban this stretch and rebid" | Kruskal with the edge skipped |
| "Require this stretch and rebid" | Kruskal with the edge forced |

```mermaid
flowchart TB
  A["take edge e"]
  B["skip e: cost goes up<br/>or graph disconnects?"]
  C["critical"]
  D["force e: cost still<br/>equals base?"]
  E["pseudo-critical"]
  F["in no best tree"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D
  D -- "yes" --> E
  D -- "no" --> F
```

## The problem: one tree is not enough to answer

You get a connected undirected graph with `n` vertices, `2 ≤ n ≤ 100`, and `m` edges `edges[i] = [a, b, w]` with `1 ≤ m ≤ min(200, n(n − 1)/2)` and `1 ≤ w ≤ 1000`. No two edges join the same pair of vertices. Return two lists of original indices: the critical edges and the pseudo-critical edges, in any order. The original problem is [LeetCode 1489](https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/).

At first I thought one Kruskal run would do: the edges it picks are critical, the ones it drops are useless. A triangle of three edges of weight 1 breaks that at once. Kruskal picks two edges depending on the sort order, but any of them can be swapped for the third. All three are pseudo-critical and none is critical. One run gives **one** tree, while the problem asks about **every** best tree.

## How it works

### By definition: list every tree

Go through every set of n − 1 edges and keep the ones that form a tree of minimum cost. An edge in every kept set is critical. An edge in some kept sets is pseudo-critical. There are C(m, n − 1) sets, which for m = 200 and n = 100 is more than 10⁵⁸. I only use this in the test file, on graphs of up to 6 vertices, as the reference to compare against.

### Kruskal with each edge skipped and forced

Sort an array of edge **indices** by weight, not the `edges` array itself, so the original indices survive. The function `mstWeight(skip, force)` runs Kruskal:

1. If there is a `force` edge, join its ends first and add its weight.
2. Walk the edges in sorted order, skip `skip`, and keep each edge that joins two different groups.
3. If n − 1 edges were kept, return the total; otherwise return infinity.

Compute `base = mstWeight(-1, -1)` once, then classify each edge `e`:

- **Critical exactly when `mstWeight(e, -1) > base`.** If some best tree avoids `e`, it survives the skip, so the cost does not rise. Conversely, if every best tree contains `e`, every spanning tree without `e` costs more than `base`. Skipping a bridge disconnects the graph, so the cost is infinity and a bridge is always critical.
- **Pseudo-critical when not critical and `mstWeight(-1, e) == base`.** Kruskal with `e` already joined gives the cheapest tree among those containing `e`: it contracts the two ends of `e` into one vertex and runs Kruskal on the contracted graph. A cost equal to `base` means some best tree contains `e`.

Tracing a 5-vertex graph: the triangle 0–1–2 with three edges of weight 1 (edges 0, 1, 2), edge 3 joining 2–3 with weight 4, edge 4 joining 3–4 with weight 2, and edge 5 joining 2–4 with weight 2. The original cost is 1 + 1 + 2 + 2 = 6.

| Edge | Skipped | Forced | Verdict |
|---|---|---|---|
| 0, 1, 2 (triangle, weight 1) | 6 | 6 | pseudo-critical |
| 3 (2–3, weight 4) | 6 | 4 + 1 + 1 + 2 = 8 | in no best tree |
| 4 (3–4, weight 2) | 1 + 1 + 2 + 4 = 8 | 6 | critical |
| 5 (2–4, weight 2) | 1 + 1 + 2 + 4 = 8 | 6 | critical |

The answer is `[[4, 5], [0, 1, 2]]`. Sorting costs O(m log m), then 2m + 1 Kruskal runs cost O(m · α(n)) each. The total is O(m² · α(n)), where α is the inverse Ackermann function, effectively a constant. Memory is O(n + m). With m ≤ 200, that is about 80,000 calls to `union`.

### Faster: find bridges within each weight group

An edge of a best tree can only be swapped for an edge of the same weight. So the edges can be handled one weight group at a time, in increasing order, on the graph where each current Union-Find group is contracted into one vertex:

- An edge whose ends already share a group would close a cycle, so it is never in a best tree.
- The remaining edges form a small graph between groups. An edge that is a **bridge** of that small graph has no same-weight replacement, so it is critical. The others are pseudo-critical.
- Join every edge of the group in Union-Find, then move to the next group.

In the example above, the weight-1 group is the triangle, which has no bridge, so all three edges are pseudo-critical. The weight-2 group joins the three groups `{0, 1, 2}`, `{3}` and `{4}` into a path, so both of its edges are bridges. The weight-4 group holds edge 2–3, whose ends already share a group.

Finding bridges uses Tarjan's algorithm: a DFS records when each vertex is visited and the earliest visit time reachable through a back edge. Each group takes time linear in its number of edges, so the total time is O(m log m), mostly spent sorting. This approach only lives in the TypeScript file. It also agrees with the listing approach on the 200 random graphs of the seventh case, and here is the measurement:

| Graph | Rerunning Kruskal | Finding bridges |
|---|---|---|
| n = 100, m = 183 (problem size) | 2.8 ms | 0.1 ms |
| n = 2000, m = 11,946 | 6654 ms | 3.9 ms |

At the problem's size both are instant. Rerunning Kruskal grows with m², so it only suits small graphs.

## Runnable example

[TypeScript](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.ts) · [Python](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.py) · [Go](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.go) · [Java](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.java) · [JavaScript](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.js) · [PHP](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.php) · [Rust](../code/neetcode-find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/solution.rs)

Each file runs six graphs of my own: a triangle with different weights, a triangle with equal weights, a tree, a square of four equal edges plus a heavier diagonal, the 5-vertex graph above, and two vertices with one edge. The seventh case generates 200 random graphs of up to 6 vertices with weights 1–3, so that many edges tie, and compares against listing every tree. Across those 200 graphs, the definition gives 469 critical and 288 pseudo-critical edges. The tabs show the solution part; Union-Find, the listing approach and the checks are in the downloadable files. The code comments and the printed line stay in Vietnamese: `ca đúng` means "cases passed".

```ts
function findCriticalAndPseudoCriticalEdges(n: number, edges: number[][]): number[][] {
  const order = edges.map((_, i) => i).sort((a, b) => edges[a][2] - edges[b][2])

  // Giá MST khi bỏ cạnh `skip` và/hoặc ép cạnh `force` vào trước; Infinity nếu không nối hết.
  function mstWeight(skip: number, force: number): number {
    const dsu = new DSU(n)
    let weight = 0, used = 0
    if (force >= 0) {
      const [a, b, w] = edges[force]
      dsu.union(a, b)
      weight += w
      used++
    }
    for (const i of order) {
      if (i === skip) continue
      const [a, b, w] = edges[i]
      if (dsu.union(a, b)) {
        weight += w
        used++
      }
    }
    return used === n - 1 ? weight : Infinity
  }

  const base = mstWeight(-1, -1)
  const critical: number[] = [], pseudo: number[] = []
  for (let i = 0; i < edges.length; i++) {
    if (mstWeight(i, -1) > base) critical.push(i) // thiếu nó thì đắt hơn hoặc đứt
    else if (mstWeight(-1, i) === base) pseudo.push(i) // có nó vẫn đạt giá tốt nhất
  }
  return [critical, pseudo]
}
```

```python
def find_critical_and_pseudo_critical_edges(n, edges):
    order = sorted(range(len(edges)), key=lambda i: edges[i][2])

    def mst_weight(skip, force):
        dsu = DSU(n)
        weight = used = 0
        if force >= 0:
            a, b, w = edges[force]
            dsu.union(a, b)
            weight, used = w, 1
        for i in order:
            if i == skip:
                continue
            a, b, w = edges[i]
            if dsu.union(a, b):
                weight += w
                used += 1
        return weight if used == n - 1 else float("inf")

    base = mst_weight(-1, -1)
    critical, pseudo = [], []
    for i in range(len(edges)):
        if mst_weight(i, -1) > base:
            critical.append(i)  # thiếu nó thì đắt hơn hoặc đứt
        elif mst_weight(-1, i) == base:
            pseudo.append(i)  # có nó vẫn đạt giá tốt nhất
    return [critical, pseudo]
```

```go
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
```

```java
static List<List<Integer>> findCriticalAndPseudoCriticalEdges(int n, int[][] edges) {
    Integer[] order = new Integer[edges.length];
    for (int i = 0; i < order.length; i++) order[i] = i;
    Arrays.sort(order, (a, b) -> Integer.compare(edges[a][2], edges[b][2]));

    int base = mstWeight(n, edges, order, -1, -1);
    List<Integer> critical = new ArrayList<>(), pseudo = new ArrayList<>();
    for (int i = 0; i < edges.length; i++) {
        if (mstWeight(n, edges, order, i, -1) > base) critical.add(i); // thiếu nó thì đắt hơn hoặc đứt
        else if (mstWeight(n, edges, order, -1, i) == base) pseudo.add(i); // có nó vẫn đạt giá tốt nhất
    }
    return List.of(critical, pseudo);
}

static int mstWeight(int n, int[][] edges, Integer[] order, int skip, int force) {
    DSU dsu = new DSU(n);
    int weight = 0, used = 0;
    if (force >= 0) {
        dsu.union(edges[force][0], edges[force][1]);
        weight = edges[force][2];
        used = 1;
    }
    for (int i : order) {
        if (i != skip && dsu.union(edges[i][0], edges[i][1])) {
            weight += edges[i][2];
            used++;
        }
    }
    return used == n - 1 ? weight : Integer.MAX_VALUE;
}
```

```javascript
function findCriticalAndPseudoCriticalEdges(n, edges) {
  const order = edges.map((_, i) => i).sort((a, b) => edges[a][2] - edges[b][2])

  function mstWeight(skip, force) {
    const dsu = new DSU(n)
    let weight = 0, used = 0
    if (force >= 0) {
      const [a, b, w] = edges[force]
      dsu.union(a, b)
      weight += w
      used++
    }
    for (const i of order) {
      if (i === skip) continue
      const [a, b, w] = edges[i]
      if (dsu.union(a, b)) {
        weight += w
        used++
      }
    }
    return used === n - 1 ? weight : Infinity
  }

  const base = mstWeight(-1, -1)
  const critical = [], pseudo = []
  for (let i = 0; i < edges.length; i++) {
    if (mstWeight(i, -1) > base) critical.push(i) // thiếu nó thì đắt hơn hoặc đứt
    else if (mstWeight(-1, i) === base) pseudo.push(i) // có nó vẫn đạt giá tốt nhất
  }
  return [critical, pseudo]
}
```

```php
function findCriticalAndPseudoCriticalEdges(int $n, array $edges): array {
    $order = array_keys($edges);
    usort($order, fn($a, $b) => $edges[$a][2] <=> $edges[$b][2]);

    $mstWeight = function (int $skip, int $force) use ($n, $edges, $order): float {
        $dsu = new DSU($n);
        $weight = 0; $used = 0;
        if ($force >= 0) {
            [$a, $b, $w] = $edges[$force];
            $dsu->union($a, $b);
            $weight = $w; $used = 1;
        }
        foreach ($order as $i) {
            if ($i === $skip) continue;
            [$a, $b, $w] = $edges[$i];
            if ($dsu->union($a, $b)) {
                $weight += $w;
                $used++;
            }
        }
        return $used === $n - 1 ? $weight : INF;
    };

    $base = $mstWeight(-1, -1);
    $critical = []; $pseudo = [];
    foreach ($edges as $i => $_) {
        if ($mstWeight($i, -1) > $base) $critical[] = $i; // thiếu nó thì đắt hơn hoặc đứt
        elseif ($mstWeight(-1, $i) == $base) $pseudo[] = $i; // có nó vẫn đạt giá tốt nhất
    }
    return [$critical, $pseudo];
}
```

```rust
fn find_critical_and_pseudo_critical_edges(n: i32, edges: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    let n = n as usize;
    let mut order: Vec<usize> = (0..edges.len()).collect();
    order.sort_by_key(|&i| edges[i][2]);

    // Giá MST khi bỏ `skip` và/hoặc ép `force`; None nếu không nối hết.
    let mst_weight = |skip: Option<usize>, force: Option<usize>| -> Option<i32> {
        let mut dsu = Dsu::new(n);
        let (mut weight, mut used) = (0, 0);
        if let Some(f) = force {
            dsu.union(edges[f][0] as usize, edges[f][1] as usize);
            weight += edges[f][2];
            used += 1;
        }
        for &i in &order {
            if Some(i) != skip && dsu.union(edges[i][0] as usize, edges[i][1] as usize) {
                weight += edges[i][2];
                used += 1;
            }
        }
        if used == n - 1 { Some(weight) } else { None }
    };

    let base = mst_weight(None, None).unwrap();
    let (mut critical, mut pseudo) = (vec![], vec![]);
    for i in 0..edges.len() {
        match mst_weight(Some(i), None) {
            Some(w) if w == base => {
                if mst_weight(None, Some(i)) == Some(base) {
                    pseudo.push(i as i32); // có nó vẫn đạt giá tốt nhất
                }
            }
            _ => critical.push(i as i32), // thiếu nó thì đắt hơn hoặc đứt
        }
    }
    vec![critical, pseudo]
}
```

```text
7/7 ca đúng
```

## Misconceptions and common traps

- **"The edges Kruskal picks are critical."** Only when all weights differ, because then the minimum spanning tree is unique. With ties, one run gives one of many trees.
- **"The lightest edge is always critical."** A triangle of three weight-1 edges has no critical edge.
- **Testing the forced cost before the skipped cost.** A critical edge is in every best tree, so forcing it still gives `base`. Testing in the other order files critical edges as pseudo-critical.
- **Not checking that the graph stays connected.** Skipping a bridge leaves Kruskal with only n − 2 edges, and their total is **below** `base`. Returning that total marks the bridge as not critical. Return infinity whenever the number of kept edges is not n − 1.
- **Sorting loses the original indices.** Sorting `edges` itself makes the answer use post-sort indices. Sort an index array, or attach the index to each edge before sorting.
- **Language traps.**
  - JavaScript `Array.prototype.sort()` without a comparator compares as strings: `[10, 9, 1000].sort()` gives `[10, 1000, 9]`.
  - PHP `INF` is a float. `6 === 6.0` is `false`, so the file compares costs with `==`.
  - Go uses `math.MaxInt` and Java `Integer.MAX_VALUE` as infinity. Never add anything to that value, or it overflows into a negative number.
  - Rust uses `Option<i32>`: `None` means the graph could not be connected, so no sentinel value is needed.

## Self-check questions

> [!question]- Why is a bridge of the graph always a critical edge?
> Every spanning tree must contain a bridge, since without it the two parts of the graph cannot be joined. With the bridge skipped, Kruskal cannot keep n − 1 edges and returns infinity, which exceeds `base`.

> [!question]- If all weights differ, can any edge be pseudo-critical?
> No. With all weights distinct, the minimum spanning tree is unique. Each edge is either in that tree, so critical, or in no best tree.

> [!question]- Why does forcing edge e and then running Kruskal give the cheapest tree among those containing e?
> Joining the ends of e in advance is like contracting them into one vertex. Each spanning tree containing e matches a spanning tree of the contracted graph plus e. Kruskal on the rest finds the minimum spanning tree of the contracted graph.

> [!question]- In the bridge approach, why is an edge whose ends already share a group never in a best tree?
> Its ends are already joined by a path of strictly lighter edges, because the earlier groups have smaller weights. Take any tree containing this edge and remove the edge: the tree splits in two. The lighter path has an edge crossing between the two parts, and adding it gives a cheaper tree. So no tree containing this edge is a best tree.

## References

- [Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree (LeetCode 1489)](https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/)
- Sedgewick and Wayne, [Minimum Spanning Trees](https://algs4.cs.princeton.edu/43mst/), Algorithms 4th ed.
- R. E. Tarjan, [A note on finding the bridges of a graph](https://doi.org/10.1016/0020-0190(74)90003-9), Information Processing Letters 2(6), 1974
