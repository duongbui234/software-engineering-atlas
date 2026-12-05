---
title: "Minimum Height Trees"
description: "Find the one or two roots that make a tree as short as possible by peeling leaves layer by layer, a topological sort on an undirected graph."
date: 2026-12-05
tags: [algorithms, neetcode, graph, topological-sort, tree]
type: problem
lc: 310
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/minimum-height-trees/
  - https://en.wikipedia.org/wiki/Tree_(graph_theory)
  - https://en.wikipedia.org/wiki/Graph_center
---

> [!tldr] Quick read
> - Given an undirected tree with `n` vertices, which roots give the smallest height (the farthest distance from the root)? The answer is the [[en/concepts/tree-center|center of the tree]], which is always **one or two** vertices.
> - The direct way runs BFS from every vertex, O(n²). On a path of 2·10⁴ vertices the TypeScript version takes about 7 seconds.
> - The standard way **peels leaves**: remove every leaf at once and repeat until 1 or 2 vertices remain. This is Kahn's algorithm with "degree = 1" in place of "[[en/concepts/in-degree|in-degree]] = 0". It is O(n), about 2 ms.
> - A third way: find a **diameter** with two BFS passes and take the one or two vertices in its middle. That is O(n) too.
> - The stopping rule is "≤ 2 vertices remain", not "the current leaf layer has ≤ 2 vertices".

> [!info] Context
> LeetCode problem 310 (Medium), on [[en/posts/2026-11-26-neetcode-topological-sort|station 3: Topological Sort]] of **the NeetCode Line: Graphs**. [[en/problems/course-schedule-ii|Course Schedule II]] peels off vertices with in-degree 0 in a directed graph. This problem peels off the leaves of a tree, the same idea applied to an undirected graph. You need [[en/concepts/breadth-first-search|BFS]] and an [[en/concepts/adjacency-list|adjacency list]].

> [!abstract]- Quick glossary for this post (click to open)
> - **Tree**: a connected undirected graph with no cycle. A tree with `n` vertices always has exactly `n − 1` edges.
> - **Leaf**: a vertex with only one edge, i.e. degree 1.
> - **Height when rooted at r**: the number of edges on the longest path from `r` down to a leaf.
> - **Diameter**: the longest path between any two vertices of the tree.
> - **Tree center**: the vertex (or pair of adjacent vertices) whose farthest distance to any other vertex is smallest. See [[en/concepts/tree-center|Tree Center]].

## Picture it first: choosing where to put the fire station

A village has roads linking house to house, and no roads form a loop. The village wants a fire station placed so that even the farthest house is as close as possible. Put one person at every dead end, and let them all walk inward at the same speed. The spot where the last of them meet is where the station goes.

| Everyday life | Concept |
|---|---|
| Village roads with no loop | tree, `n − 1` edges |
| Dead end | leaf, degree 1 |
| Everyone takes one step inward | peel one layer of leaves |
| A house becomes a dead end once its other branches are peeled | degree drops to 1, joins the next layer |
| Where the last walkers meet | [[en/concepts/tree-center\|tree center]], 1 or 2 vertices |
| The longest road between two dead ends | diameter |
| Station in the exact middle of that road | approach 3: the middle of the diameter |

```mermaid
flowchart TB
  A["layer 1: leaves 0, 1, 2, 5"] --> B["remove layer 1,<br/>3 and 4 remain"]
  B --> C["2 vertices left: stop"]
  C --> D["answer: 3 and 4"]
```

The tree in the diagram has edges 3–0, 3–1, 3–2, 3–4 and 4–5.

## The problem: which root makes the tree shortest

A tree has `n` vertices numbered 0 to `n − 1`, with 1 ≤ `n` ≤ 2·10⁴. The input is `n − 1` distinct undirected edges, and the problem guarantees they form a tree. Picking one vertex as the root gives a rooted tree. Return every root that gives the smallest height, in any order.

For a 4-vertex star with center 1 joined to 0, 2 and 3, the answer is `[1]`. For the path 0–1–2–3–4–5–6, the answer is `[3]`. For the tree in the diagram, roots 3 and 4 both give height 2.

## How it works

### Approach 1: try every root

For every vertex `r`, run BFS to get the distance to every vertex. The height when rooted at `r` is the largest distance. Keep the vertices with the smallest height. Each BFS costs O(n) and there are `n` of them, so the total is O(n²), or 4·10⁸ steps when `n` = 2·10⁴.

### Why the answer has only 1 or 2 vertices

Take a diameter of `d` edges joining leaves `a` and `b`. Every root has to reach both `a` and `b`, so the height cannot be less than ⌈d/2⌉. Picking the middle vertex of the diameter achieves exactly ⌈d/2⌉. Suppose some vertex `x` is farther than ⌈d/2⌉ from the middle vertex. The path from the middle vertex to `x` leaves the diameter on one side. Going from `x` to the middle vertex and on to the far end of the diameter gives a path longer than `d`, which contradicts `d` being the longest. The middle vertex is unique when `d` is even. When `d` is odd there are two adjacent middle vertices. Every other vertex is farther from one of the ends `a`, `b`.

### Approach 2: peel leaves layer by layer

Removing every leaf at once does not move the center, because every longest path loses exactly one edge at each end. Repeat until 1 or 2 vertices remain, and those are the center.

```mermaid
flowchart TB
  A["n = 1: return [0]"] --> B["count degrees,<br/>leaves = degree-1 vertices"]
  B --> C["more than 2 left?"]
  C -->|"yes"| D["subtract the leaves from the count;<br/>lower neighbors' degree,<br/>at 1 they join the next layer"]
  D --> C
  C -->|"no"| E["return the current layer"]
```

Each vertex joins a leaf layer exactly once and each edge lowers a degree exactly once at each end, so the total is O(n). This is Kahn's algorithm from [[en/concepts/topological-sort|topological sort]]: "in-degree 0" becomes "degree 1", and work proceeds by **layer** rather than vertex by vertex, because the last layer is the answer.

### Approach 3: the middle of a diameter

Run BFS from any vertex to the farthest vertex `a`. `a` is always one end of some diameter. Run BFS again from `a` to the farthest vertex `b`. Walk back from `b` to `a`, each time picking a neighbor exactly one step closer to `a`, to recover the diameter. If the path has an odd number of vertices, take the middle one. If even, take the two middle ones. That is two BFS passes plus one walk back, so O(n).

### Measured at the problem's limits

The TypeScript version runs the three approaches on a path of 2·10⁴ vertices. That is the worst case for approach 1, because every BFS covers the whole tree. The numbers come from one run on Node 24:

| Approach | Complexity | Time |
|---|---|---|
| Try every root | O(n²) | 7,136 ms |
| Peel leaves | O(n) | 2.3 ms |
| Middle of a diameter | O(n) | 2.8 ms |

## Runnable example

[TypeScript](../code/neetcode-minimum-height-trees/solution.ts) · [Python](../code/neetcode-minimum-height-trees/solution.py) · [Go](../code/neetcode-minimum-height-trees/solution.go) · [Java](../code/neetcode-minimum-height-trees/solution.java) · [JavaScript](../code/neetcode-minimum-height-trees/solution.js) · [PHP](../code/neetcode-minimum-height-trees/solution.php) · [Rust](../code/neetcode-minimum-height-trees/solution.rs)

Each file runs all three approaches on five hand-written cases: one vertex, two vertices, a star, a tree with two centers and a path with an odd number of vertices. The sixth case generates 300 random trees of up to 60 vertices and requires all three approaches to return the same set of roots. The TypeScript version also measures the 2·10⁴-vertex path. The programs print in Vietnamese: `gốc` means roots and `ca đúng` means cases passed.

```ts
function adjacency(n: number, edges: number[][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => [])
  for (const [a, b] of edges) {
    adj[a].push(b)
    adj[b].push(a)
  }
  return adj
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
function distancesFrom(adj: number[][], start: number): number[] {
  const dist = new Array<number>(adj.length).fill(-1)
  dist[start] = 0
  const queue = [start]
  for (let head = 0; head < queue.length; head++) {
    const x = queue[head]
    for (const y of adj[x]) {
      if (dist[y] === -1) {
        dist[y] = dist[x] + 1
        queue.push(y)
      }
    }
  }
  return dist
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
function rootsByBruteForce(n: number, edges: number[][]): number[] {
  const adj = adjacency(n, edges)
  let best = Infinity
  let roots: number[] = []
  for (let r = 0; r < n; r++) {
    const height = Math.max(...distancesFrom(adj, r))
    if (height < best) {
      best = height
      roots = [r]
    } else if (height === best) roots.push(r)
  }
  return roots
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
function findMinHeightTrees(n: number, edges: number[][]): number[] {
  if (n === 1) return [0]
  const adj = adjacency(n, edges)
  const degree = adj.map((list) => list.length)
  let leaves: number[] = []
  for (let i = 0; i < n; i++) if (degree[i] === 1) leaves.push(i)
  let remaining = n
  while (remaining > 2) {
    remaining -= leaves.length
    const nextLeaves: number[] = []
    for (const leaf of leaves) {
      for (const y of adj[leaf]) {
        if (--degree[y] === 1) nextLeaves.push(y)
      }
    }
    leaves = nextLeaves
  }
  return leaves
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
function rootsByDiameter(n: number, edges: number[][]): number[] {
  const adj = adjacency(n, edges)
  const fromZero = distancesFrom(adj, 0)
  const a = fromZero.indexOf(Math.max(...fromZero))
  const fromA = distancesFrom(adj, a)
  const b = fromA.indexOf(Math.max(...fromA))
  // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
  const path = [b]
  while (path[path.length - 1] !== a) {
    const x = path[path.length - 1]
    path.push(adj[x].find((y) => fromA[y] === fromA[x] - 1)!)
  }
  const mid = Math.floor((path.length - 1) / 2)
  return path.length % 2 === 1 ? [path[mid]] : [path[mid], path[mid + 1]]
}
```

```python
def adjacency(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    return adj


# BFS từ start, trả về khoảng cách tới mọi đỉnh.
def distances_from(adj, start):
    dist = [-1] * len(adj)
    dist[start] = 0
    queue = deque([start])
    while queue:
        x = queue.popleft()
        for y in adj[x]:
            if dist[y] == -1:
                dist[y] = dist[x] + 1
                queue.append(y)
    return dist


# Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
def roots_by_brute_force(n, edges):
    adj = adjacency(n, edges)
    heights = [max(distances_from(adj, r)) for r in range(n)]
    best = min(heights)
    return [r for r in range(n) if heights[r] == best]


# Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
def find_min_height_trees(n, edges):
    if n == 1:
        return [0]
    adj = adjacency(n, edges)
    degree = [len(a) for a in adj]
    leaves = [i for i in range(n) if degree[i] == 1]
    remaining = n
    while remaining > 2:
        remaining -= len(leaves)
        next_leaves = []
        for leaf in leaves:
            for y in adj[leaf]:
                degree[y] -= 1
                if degree[y] == 1:
                    next_leaves.append(y)
        leaves = next_leaves
    return leaves


# Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
def roots_by_diameter(n, edges):
    adj = adjacency(n, edges)
    from_zero = distances_from(adj, 0)
    a = from_zero.index(max(from_zero))
    from_a = distances_from(adj, a)
    b = from_a.index(max(from_a))
    # Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
    path = [b]
    while path[-1] != a:
        x = path[-1]
        path.append(next(y for y in adj[x] if from_a[y] == from_a[x] - 1))
    mid = (len(path) - 1) // 2
    return [path[mid]] if len(path) % 2 == 1 else [path[mid], path[mid + 1]]
```

```go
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
```

```java
static List<List<Integer>> adjacency(int n, int[][] edges) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] e : edges) {
        adj.get(e[0]).add(e[1]);
        adj.get(e[1]).add(e[0]);
    }
    return adj;
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
static int[] distancesFrom(List<List<Integer>> adj, int start) {
    int[] dist = new int[adj.size()];
    Arrays.fill(dist, -1);
    dist[start] = 0;
    int[] queue = new int[adj.size()];
    int tail = 0;
    queue[tail++] = start;
    for (int head = 0; head < tail; head++) {
        int x = queue[head];
        for (int y : adj.get(x)) {
            if (dist[y] == -1) {
                dist[y] = dist[x] + 1;
                queue[tail++] = y;
            }
        }
    }
    return dist;
}

static int argmax(int[] xs) {
    int best = 0;
    for (int i = 1; i < xs.length; i++) if (xs[i] > xs[best]) best = i;
    return best;
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
static List<Integer> rootsByBruteForce(int n, int[][] edges) {
    var adj = adjacency(n, edges);
    int best = n;
    List<Integer> roots = new ArrayList<>();
    for (int r = 0; r < n; r++) {
        int[] dist = distancesFrom(adj, r);
        int height = dist[argmax(dist)];
        if (height < best) {
            best = height;
            roots = new ArrayList<>(List.of(r));
        } else if (height == best) roots.add(r);
    }
    return roots;
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
static List<Integer> findMinHeightTrees(int n, int[][] edges) {
    if (n == 1) return List.of(0);
    var adj = adjacency(n, edges);
    int[] degree = new int[n];
    List<Integer> leaves = new ArrayList<>();
    for (int i = 0; i < n; i++) {
        degree[i] = adj.get(i).size();
        if (degree[i] == 1) leaves.add(i);
    }
    int remaining = n;
    while (remaining > 2) {
        remaining -= leaves.size();
        List<Integer> nextLeaves = new ArrayList<>();
        for (int leaf : leaves)
            for (int y : adj.get(leaf))
                if (--degree[y] == 1) nextLeaves.add(y);
        leaves = nextLeaves;
    }
    return leaves;
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
static List<Integer> rootsByDiameter(int n, int[][] edges) {
    var adj = adjacency(n, edges);
    int a = argmax(distancesFrom(adj, 0));
    int[] fromA = distancesFrom(adj, a);
    int b = argmax(fromA);
    // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
    List<Integer> path = new ArrayList<>(List.of(b));
    while (path.getLast() != a) {
        int x = path.getLast();
        for (int y : adj.get(x)) {
            if (fromA[y] == fromA[x] - 1) { path.add(y); break; }
        }
    }
    int mid = (path.size() - 1) / 2;
    return path.size() % 2 == 1 ? List.of(path.get(mid)) : List.of(path.get(mid), path.get(mid + 1));
}
```

```javascript
function adjacency(n, edges) {
  const adj = Array.from({ length: n }, () => [])
  for (const [a, b] of edges) {
    adj[a].push(b)
    adj[b].push(a)
  }
  return adj
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
function distancesFrom(adj, start) {
  const dist = new Array(adj.length).fill(-1)
  dist[start] = 0
  const queue = [start]
  for (let head = 0; head < queue.length; head++) {
    const x = queue[head]
    for (const y of adj[x]) {
      if (dist[y] === -1) {
        dist[y] = dist[x] + 1
        queue.push(y)
      }
    }
  }
  return dist
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
function rootsByBruteForce(n, edges) {
  const adj = adjacency(n, edges)
  let best = Infinity
  let roots = []
  for (let r = 0; r < n; r++) {
    const height = Math.max(...distancesFrom(adj, r))
    if (height < best) {
      best = height
      roots = [r]
    } else if (height === best) roots.push(r)
  }
  return roots
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
function findMinHeightTrees(n, edges) {
  if (n === 1) return [0]
  const adj = adjacency(n, edges)
  const degree = adj.map((list) => list.length)
  let leaves = []
  for (let i = 0; i < n; i++) if (degree[i] === 1) leaves.push(i)
  let remaining = n
  while (remaining > 2) {
    remaining -= leaves.length
    const nextLeaves = []
    for (const leaf of leaves) {
      for (const y of adj[leaf]) {
        if (--degree[y] === 1) nextLeaves.push(y)
      }
    }
    leaves = nextLeaves
  }
  return leaves
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
function rootsByDiameter(n, edges) {
  const adj = adjacency(n, edges)
  const fromZero = distancesFrom(adj, 0)
  const a = fromZero.indexOf(Math.max(...fromZero))
  const fromA = distancesFrom(adj, a)
  const b = fromA.indexOf(Math.max(...fromA))
  // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
  const path = [b]
  while (path[path.length - 1] !== a) {
    const x = path[path.length - 1]
    path.push(adj[x].find((y) => fromA[y] === fromA[x] - 1))
  }
  const mid = Math.floor((path.length - 1) / 2)
  return path.length % 2 === 1 ? [path[mid]] : [path[mid], path[mid + 1]]
}
```

```php
function adjacency(int $n, array $edges): array {
    $adj = array_fill(0, $n, []);
    foreach ($edges as [$a, $b]) {
        $adj[$a][] = $b;
        $adj[$b][] = $a;
    }
    return $adj;
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
function distancesFrom(array $adj, int $start): array {
    $dist = array_fill(0, count($adj), -1);
    $dist[$start] = 0;
    $queue = [$start];
    for ($head = 0; $head < count($queue); $head++) {
        $x = $queue[$head];
        foreach ($adj[$x] as $y) {
            if ($dist[$y] === -1) {
                $dist[$y] = $dist[$x] + 1;
                $queue[] = $y;
            }
        }
    }
    return $dist;
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
function rootsByBruteForce(int $n, array $edges): array {
    $adj = adjacency($n, $edges);
    $heights = [];
    for ($r = 0; $r < $n; $r++) $heights[] = max(distancesFrom($adj, $r));
    return array_keys($heights, min($heights), true);
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
function findMinHeightTrees(int $n, array $edges): array {
    if ($n === 1) return [0];
    $adj = adjacency($n, $edges);
    $degree = array_map('count', $adj);
    $leaves = array_keys($degree, 1, true);
    $remaining = $n;
    while ($remaining > 2) {
        $remaining -= count($leaves);
        $nextLeaves = [];
        foreach ($leaves as $leaf) {
            foreach ($adj[$leaf] as $y) {
                if (--$degree[$y] === 1) $nextLeaves[] = $y;
            }
        }
        $leaves = $nextLeaves;
    }
    return $leaves;
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
function rootsByDiameter(int $n, array $edges): array {
    $adj = adjacency($n, $edges);
    $fromZero = distancesFrom($adj, 0);
    $a = array_search(max($fromZero), $fromZero, true);
    $fromA = distancesFrom($adj, $a);
    $b = array_search(max($fromA), $fromA, true);
    // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
    $path = [$b];
    while (end($path) !== $a) {
        $x = end($path);
        foreach ($adj[$x] as $y) {
            if ($fromA[$y] === $fromA[$x] - 1) { $path[] = $y; break; }
        }
    }
    $mid = intdiv(count($path) - 1, 2);
    return count($path) % 2 === 1 ? [$path[$mid]] : [$path[$mid], $path[$mid + 1]];
}
```

```rust
fn adjacency(n: usize, edges: &[Vec<i32>]) -> Vec<Vec<usize>> {
    let mut adj = vec![Vec::new(); n];
    for e in edges {
        let (a, b) = (e[0] as usize, e[1] as usize);
        adj[a].push(b);
        adj[b].push(a);
    }
    adj
}

// BFS từ start, trả về khoảng cách tới mọi đỉnh.
fn distances_from(adj: &[Vec<usize>], start: usize) -> Vec<i32> {
    let mut dist = vec![-1; adj.len()];
    dist[start] = 0;
    let mut queue = VecDeque::from([start]);
    while let Some(x) = queue.pop_front() {
        for &y in &adj[x] {
            if dist[y] == -1 {
                dist[y] = dist[x] + 1;
                queue.push_back(y);
            }
        }
    }
    dist
}

fn argmax(xs: &[i32]) -> usize {
    (0..xs.len()).fold(0, |best, i| if xs[i] > xs[best] { i } else { best })
}

// Cách 1: thử từng gốc, đo chiều cao bằng BFS. O(n²).
fn roots_by_brute_force(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    let adj = adjacency(n as usize, &edges);
    let heights: Vec<i32> = (0..adj.len())
        .map(|r| *distances_from(&adj, r).iter().max().unwrap())
        .collect();
    let best = *heights.iter().min().unwrap();
    (0..n).filter(|&r| heights[r as usize] == best).collect()
}

// Cách 2: bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh. O(n).
fn find_min_height_trees(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    if n == 1 {
        return vec![0];
    }
    let adj = adjacency(n as usize, &edges);
    let mut degree: Vec<usize> = adj.iter().map(|a| a.len()).collect();
    let mut leaves: Vec<usize> = (0..adj.len()).filter(|&i| degree[i] == 1).collect();
    let mut remaining = adj.len();
    while remaining > 2 {
        remaining -= leaves.len();
        let mut next_leaves = Vec::new();
        for &leaf in &leaves {
            for &y in &adj[leaf] {
                degree[y] -= 1;
                if degree[y] == 1 {
                    next_leaves.push(y);
                }
            }
        }
        leaves = next_leaves;
    }
    leaves.into_iter().map(|x| x as i32).collect()
}

// Cách 3: tìm đường kính bằng hai lượt BFS, lấy một hoặc hai đỉnh ở giữa. O(n).
fn roots_by_diameter(n: i32, edges: Vec<Vec<i32>>) -> Vec<i32> {
    let adj = adjacency(n as usize, &edges);
    let a = argmax(&distances_from(&adj, 0));
    let from_a = distances_from(&adj, a);
    let b = argmax(&from_a);
    // Đi ngược từ b về a: mỗi bước chọn hàng xóm gần a hơn một đơn vị.
    let mut path = vec![b];
    while *path.last().unwrap() != a {
        let x = *path.last().unwrap();
        let y = *adj[x].iter().find(|&&y| from_a[y] == from_a[x] - 1).unwrap();
        path.push(y);
    }
    let mid = (path.len() - 1) / 2;
    if path.len() % 2 == 1 {
        vec![path[mid] as i32]
    } else {
        vec![path[mid] as i32, path[mid + 1] as i32]
    }
}
```

```text
rootsByBruteForce: 7136.1 ms, gốc 9999,10000
findMinHeightTrees: 2.3 ms, gốc 9999,10000
rootsByDiameter: 2.8 ms, gốc 9999,10000
6/6 ca đúng
```

## Misconceptions and common traps

- **Stopping when the leaf layer has ≤ 2 vertices.** Every path has exactly 2 leaves from the start, so this rule returns the two endpoints instead of the middle. Count the vertices that **remain**.
- **Forgetting `n` = 1.** There are no edges and no vertex has degree 1. The leaf list is empty, so return `[0]` before peeling.
- **Thinking the vertex with the most edges is the center.** A tree can have one vertex joined to many short leaves at one end and a long branch at the other. The center lies on the long branch.
- **Peeling vertex by vertex instead of layer by layer.** If you take vertices out of the queue one at a time without separating layers, you cannot tell when you reached the last layer, so count the remaining vertices layer by layer.
- **Per language.** In JavaScript, `Math.max(...dist)` passes every element as an argument. That is fine with 2·10⁴ elements. On Node 24 on my machine, 10⁵ elements still run, while 2·10⁵ elements throw `RangeError: Maximum call stack size exceeded`. The Rust version keeps degrees as `usize`. The subtraction never goes below 0, because the loop stops before two adjacent leaves are peeled together. In PHP 8, `max([])` throws `ValueError`. Approach 1 is safe because the distance array always has at least one element, even when `n` = 1.

## Self-check questions

> [!question]- Why does removing all leaves at once not move the center?
> Every diameter joins two leaves. Removing one layer of leaves shortens every diameter by exactly two edges, one at each end, so their middle vertex stays put. The longest path after the removal is still the middle part of the old longest path.

> [!question]- A tree's diameter has 5 edges. How many centers does it have, and what is the smallest height?
> The diameter has 6 vertices, so there are two middle vertices. The smallest height is ⌈5/2⌉ = 3.

> [!question]- How is leaf peeling here like and unlike Kahn in Course Schedule II?
> Both repeatedly take out vertices that are "no longer constrained" and lower their neighbors' degrees. Kahn uses in-degree 0 on a directed graph and needs the whole order. Leaf peeling uses degree 1 on an undirected tree and needs only the last layer.

## References

- [Minimum Height Trees (LeetCode 310)](https://leetcode.com/problems/minimum-height-trees/)
- [Tree (graph theory), Wikipedia](https://en.wikipedia.org/wiki/Tree_(graph_theory))
- [Graph center, Wikipedia](https://en.wikipedia.org/wiki/Graph_center)
