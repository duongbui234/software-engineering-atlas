---
title: "Course Schedule IV"
description: "Answer many \"must course u come before course v\" questions by building a transitive-closure table once, in topological order."
date: 2026-12-05
tags: [algorithms, neetcode, graph, topological-sort]
type: problem
lc: 1462
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/course-schedule-iv/
  - https://en.wikipedia.org/wiki/Transitive_closure
  - https://en.wikipedia.org/wiki/Floyd%E2%80%93Warshall_algorithm
  - https://algs4.cs.princeton.edu/42digraph/TransitiveClosure.java.html
---

> [!tldr] Quick read
> - In this problem, prerequisite `[a, b]` means **take `a` before `b`**, so the edge goes from `a` to `b`. That direction is the **reverse** of [[en/problems/course-schedule|Course Schedule]] (LC 207).
> - Query `(u, v)` asks "can I follow edges from `u` to `v`?". Answering it for every pair means computing the graph's [[en/concepts/transitive-closure|transitive closure]].
> - A separate DFS per query costs O(q·(n + e)). Building a table once and looking each answer up in O(1) is cheaper when there are up to 10⁴ queries.
> - There are two ways to build the table: Floyd–Warshall in O(n³), or walking in [[en/concepts/topological-sort|topological order]] and letting each course **inherit** the prerequisite set of the course before it.
> - On a complete graph of 100 courses with 10⁴ queries, DFS per query takes about 10 ms, while both table methods take about 1 ms.

> [!info] Context
> LeetCode problem 1462 (Medium), on [[en/posts/2026-11-26-neetcode-topological-sort|station 3: Topological Sort]] of **the NeetCode Line: Graphs**. [[en/problems/course-schedule|Course Schedule]] asks "can you finish every course?", and [[en/problems/course-schedule-ii|Course Schedule II]] asks "in what order?". This problem asks about the relation between individual pairs of courses, including indirect relations through many other courses. You only need 2D arrays and queues. The rest is explained in the post.

> [!abstract]- Quick glossary for this post (click to open)
> - **Directed edge** `a → b`: a one-way arrow, "finish `a`, then `b`".
> - **Reachable**: a chain of arrows of any length leads from `u` to `v`.
> - **[[en/concepts/directed-acyclic-graph|DAG]]**: a directed graph with no cycle. The problem guarantees one.
> - **[[en/concepts/in-degree|In-degree]]**: the number of arrows pointing into a vertex. Kahn's algorithm takes out vertices whose in-degree is 0.
> - **Bitset**: a row of bits used as a set, where bit `i` set means element `i` is in the set. See [[en/concepts/bitmask|Bitmask]].

## Picture it first: looking up a family tree

A family tree is a directed graph: each arrow goes from a parent down to a child. The question "is grandfather X an ancestor of grandchild Y?" is exactly the question "must course `u` come before course `v`?". You can trace the tree backwards every time someone asks, or write down a list of ancestors for every person once and just look it up.

| Everyday life | Concept |
|---|---|
| Direct parent | one prerequisite `[a, b]`, edge `a → b` |
| Ancestor, any number of generations back | `u` reaches `v`, [[en/concepts/transitive-closure\|transitive closure]] |
| Tracing the tree only when someone asks | DFS per query |
| A table of "who is whose ancestor" written in advance | the `reach` or `before` matrix |
| Finish one generation before writing the next | [[en/concepts/topological-sort\|topological order]] |
| A child copies a parent's ancestor list and adds the parent | `before[b] ∪= before[a] ∪ {a}` |

```mermaid
flowchart TB
  A["course 0"] --> B["course 1"]
  B --> C["course 2"]
  D["course 3"] --> C
  C --> E["before[2] = {0, 1, 3}<br/>copied from 1 and 3"]
```

## The problem: ask many times, don't search from scratch

There are `n` courses numbered 0 to `n − 1`, with 2 ≤ `n` ≤ 100. Each prerequisite `[a, b]` means `a` must be taken before `b`. There are between 0 and n(n − 1)/2 prerequisites, no pair repeats, and the problem guarantees there is no cycle. There are 1 to 10⁴ queries `[u, v]` with `u ≠ v`. Each one asks whether `u` is a prerequisite of `v`, directly or indirectly. Return an array of true/false values in query order.

My example: 4 courses with prerequisites `[0, 1]`, `[1, 2]`, `[3, 2]`. Query `(0, 2)` is true because 0 → 1 → 2. Query `(2, 0)` is false because arrows only go one way. Query `(3, 1)` is false because 3 and 1 both lead to 2, but neither leads to the other.

I used to think one search per query was enough. That is correct, but 10⁴ queries on 100 courses walk the same part of the graph thousands of times.

## How it works

### Approach 1: DFS per query

For query `(u, v)`, walk the arrows from `u` with a stack, mark visited vertices, and stop as soon as you meet `v`. Each query costs O(n + e), so the whole problem costs O(q·(n + e)). In a complete graph of 100 vertices e = 4,950, so the bad case is about 10⁴ × 5,000 = 5·10⁷ steps. That still fits the problem's limits, but it repeats a lot of work between queries.

### Approach 2: Floyd–Warshall on a true/false table

Build a table `reach[i][j]` that starts with only the direct edges set. Then allow each vertex `k` in turn to act as a "relay": if `i` reaches `k` and `k` reaches `j`, then `i` reaches `j`.

The `k` loop must be the **outermost**. After processing `k`, the table is correct for every path whose relays are only vertices 0..k. With `k` inside, a path that needs two relays in the "wrong" order is missed. This costs O(n³) = 10⁶ steps for `n` = 100, plus O(1) per query, and it does not care whether the graph has a cycle.

### Approach 3: topological order and inherited prerequisite sets

Let `before[b]` be the set of courses that must come before `b`. If there is an edge `a → b`, then `before[b]` contains `a` and everything in `before[a]`. So `before[a]` only needs to be **complete** before it is copied into `b`. Topological order guarantees exactly that: Kahn takes `a` out only after every course before `a` has been taken out and copied into `a`.

```mermaid
flowchart TB
  S["in-degree 0 into the queue"] --> T["take course a out"]
  T --> U["for each edge a → b:<br/>before[b] gains a<br/>and all of before[a]"]
  U --> V["lower b's in-degree,<br/>at 0 b joins the queue"]
  V --> T
  V --> W["answer (u, v):<br/>is u in before[v]?"]
```

Each edge copies a row of length `n`, so this costs O(n + e·n), about 5·10⁵ steps on the complete graph. If each set is a bitset, one copy takes only n/64 OR operations. The Python version does exactly that, since Python integers have arbitrary length: `before[b] |= before[a] | (1 << a)`.

### Measured at the problem's limits

The TypeScript version runs the three approaches on a complete graph of 100 courses, 4,950 prerequisites and 9,900 queries. These are medians of 5 runs on Node 24:

| Approach | Complexity | Time |
|---|---|---|
| DFS per query | O(q·(n + e)) | 9.7–10.1 ms |
| Floyd–Warshall | O(n³ + q) | 0.8 ms |
| Topological order + inheritance | O(n + e·n + q) | 1.0–1.2 ms |

Both table methods are about ten times faster. Floyd–Warshall is slightly faster here because the graph is complete, and the `continue` when `reach[i][k]` is false skips half the table. On a sparse graph, the topological approach only works per edge, so it wins.

## Runnable example

[TypeScript](../code/neetcode-course-schedule-iv/solution.ts) · [Python](../code/neetcode-course-schedule-iv/solution.py) · [Go](../code/neetcode-course-schedule-iv/solution.go) · [Java](../code/neetcode-course-schedule-iv/solution.java) · [JavaScript](../code/neetcode-course-schedule-iv/solution.js) · [PHP](../code/neetcode-course-schedule-iv/solution.php) · [Rust](../code/neetcode-course-schedule-iv/solution.rs)

Each file runs all three approaches on five hand-written cases: one prerequisite, no prerequisites, an indirect relation, a long chain, and two separate components. The sixth case generates 200 random DAGs with 40 queries each and requires all three approaches to agree. The TypeScript version also prints the measurement above. The programs print in Vietnamese: `trung vị` means median and `ca đúng` means cases passed.

```ts
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
function graphOf(n: number, prerequisites: number[][]): number[][] {
  const next: number[][] = Array.from({ length: n }, () => [])
  for (const [a, b] of prerequisites) next[a].push(b)
  return next
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
function checkByDfs(n: number, prerequisites: number[][], queries: number[][]): boolean[] {
  const next = graphOf(n, prerequisites)
  return queries.map(([u, v]) => {
    const seen = new Array<boolean>(n).fill(false)
    const stack = [u]
    seen[u] = true
    while (stack.length > 0) {
      const x = stack.pop()!
      for (const y of next[x]) {
        if (y === v) return true
        if (!seen[y]) {
          seen[y] = true
          stack.push(y)
        }
      }
    }
    return false
  })
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
function checkByFloyd(n: number, prerequisites: number[][], queries: number[][]): boolean[] {
  const reach = Array.from({ length: n }, () => new Array<boolean>(n).fill(false))
  for (const [a, b] of prerequisites) reach[a][b] = true
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if (!reach[i][k]) continue
      for (let j = 0; j < n; j++) {
        if (reach[k][j]) reach[i][j] = true
      }
    }
  }
  return queries.map(([u, v]) => reach[u][v])
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
function checkIfPrerequisite(n: number, prerequisites: number[][], queries: number[][]): boolean[] {
  const next = graphOf(n, prerequisites)
  const indegree = new Array<number>(n).fill(0)
  for (const [, b] of prerequisites) indegree[b]++
  // before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
  const before = Array.from({ length: n }, () => new Array<boolean>(n).fill(false))
  const queue: number[] = []
  for (let i = 0; i < n; i++) if (indegree[i] === 0) queue.push(i)
  for (let head = 0; head < queue.length; head++) {
    const a = queue[head]
    for (const b of next[a]) {
      before[b][a] = true
      for (let c = 0; c < n; c++) if (before[a][c]) before[b][c] = true
      if (--indegree[b] === 0) queue.push(b)
    }
  }
  return queries.map(([u, v]) => before[v][u])
}
```

```python
# Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
def graph_of(n, prerequisites):
    nxt = [[] for _ in range(n)]
    for a, b in prerequisites:
        nxt[a].append(b)
    return nxt


# Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
def check_by_dfs(n, prerequisites, queries):
    nxt = graph_of(n, prerequisites)

    def reaches(u, v):
        seen = [False] * n
        seen[u] = True
        stack = [u]
        while stack:
            x = stack.pop()
            for y in nxt[x]:
                if y == v:
                    return True
                if not seen[y]:
                    seen[y] = True
                    stack.append(y)
        return False

    return [reaches(u, v) for u, v in queries]


# Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
def check_by_floyd(n, prerequisites, queries):
    reach = [[False] * n for _ in range(n)]
    for a, b in prerequisites:
        reach[a][b] = True
    for k in range(n):
        row_k = reach[k]
        for i in range(n):
            if reach[i][k]:
                row_i = reach[i]
                for j in range(n):
                    if row_k[j]:
                        row_i[j] = True
    return [reach[u][v] for u, v in queries]


# Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
# before[b] là một số nguyên dùng làm bitset: bit a bật khi a là môn tiên quyết của b.
def check_if_prerequisite(n, prerequisites, queries):
    nxt = graph_of(n, prerequisites)
    indegree = [0] * n
    for _, b in prerequisites:
        indegree[b] += 1
    before = [0] * n
    queue = deque(i for i in range(n) if indegree[i] == 0)
    while queue:
        a = queue.popleft()
        for b in nxt[a]:
            before[b] |= before[a] | (1 << a)
            indegree[b] -= 1
            if indegree[b] == 0:
                queue.append(b)
    return [bool(before[v] >> u & 1) for u, v in queries]
```

```go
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
```

```java
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
static List<List<Integer>> graphOf(int n, int[][] prerequisites) {
    List<List<Integer>> next = new ArrayList<>();
    for (int i = 0; i < n; i++) next.add(new ArrayList<>());
    for (int[] e : prerequisites) next.get(e[0]).add(e[1]);
    return next;
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
static List<Boolean> checkByDfs(int n, int[][] prerequisites, int[][] queries) {
    var next = graphOf(n, prerequisites);
    List<Boolean> ans = new ArrayList<>();
    for (int[] q : queries) {
        boolean found = false;
        boolean[] seen = new boolean[n];
        seen[q[0]] = true;
        Deque<Integer> stack = new ArrayDeque<>(List.of(q[0]));
        while (!stack.isEmpty() && !found) {
            int x = stack.pop();
            for (int y : next.get(x)) {
                if (y == q[1]) { found = true; break; }
                if (!seen[y]) { seen[y] = true; stack.push(y); }
            }
        }
        ans.add(found);
    }
    return ans;
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
static List<Boolean> checkByFloyd(int n, int[][] prerequisites, int[][] queries) {
    boolean[][] reach = new boolean[n][n];
    for (int[] e : prerequisites) reach[e[0]][e[1]] = true;
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++) {
            if (!reach[i][k]) continue;
            for (int j = 0; j < n; j++) if (reach[k][j]) reach[i][j] = true;
        }
    List<Boolean> ans = new ArrayList<>();
    for (int[] q : queries) ans.add(reach[q[0]][q[1]]);
    return ans;
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
static List<Boolean> checkIfPrerequisite(int n, int[][] prerequisites, int[][] queries) {
    var next = graphOf(n, prerequisites);
    int[] indegree = new int[n];
    for (int[] e : prerequisites) indegree[e[1]]++;
    // before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
    boolean[][] before = new boolean[n][n];
    Deque<Integer> queue = new ArrayDeque<>();
    for (int i = 0; i < n; i++) if (indegree[i] == 0) queue.add(i);
    while (!queue.isEmpty()) {
        int a = queue.poll();
        for (int b : next.get(a)) {
            before[b][a] = true;
            for (int c = 0; c < n; c++) if (before[a][c]) before[b][c] = true;
            if (--indegree[b] == 0) queue.add(b);
        }
    }
    List<Boolean> ans = new ArrayList<>();
    for (int[] q : queries) ans.add(before[q[1]][q[0]]);
    return ans;
}
```

```javascript
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
function graphOf(n, prerequisites) {
  const next = Array.from({ length: n }, () => [])
  for (const [a, b] of prerequisites) next[a].push(b)
  return next
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
function checkByDfs(n, prerequisites, queries) {
  const next = graphOf(n, prerequisites)
  return queries.map(([u, v]) => {
    const seen = new Array(n).fill(false)
    const stack = [u]
    seen[u] = true
    while (stack.length > 0) {
      const x = stack.pop()
      for (const y of next[x]) {
        if (y === v) return true
        if (!seen[y]) {
          seen[y] = true
          stack.push(y)
        }
      }
    }
    return false
  })
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
function checkByFloyd(n, prerequisites, queries) {
  const reach = Array.from({ length: n }, () => new Array(n).fill(false))
  for (const [a, b] of prerequisites) reach[a][b] = true
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if (!reach[i][k]) continue
      for (let j = 0; j < n; j++) {
        if (reach[k][j]) reach[i][j] = true
      }
    }
  }
  return queries.map(([u, v]) => reach[u][v])
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
function checkIfPrerequisite(n, prerequisites, queries) {
  const next = graphOf(n, prerequisites)
  const indegree = new Array(n).fill(0)
  for (const [, b] of prerequisites) indegree[b]++
  // before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
  const before = Array.from({ length: n }, () => new Array(n).fill(false))
  const queue = []
  for (let i = 0; i < n; i++) if (indegree[i] === 0) queue.push(i)
  for (let head = 0; head < queue.length; head++) {
    const a = queue[head]
    for (const b of next[a]) {
      before[b][a] = true
      for (let c = 0; c < n; c++) if (before[a][c]) before[b][c] = true
      if (--indegree[b] === 0) queue.push(b)
    }
  }
  return queries.map(([u, v]) => before[v][u])
}
```

```php
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
function graphOf(int $n, array $prerequisites): array {
    $next = array_fill(0, $n, []);
    foreach ($prerequisites as [$a, $b]) $next[$a][] = $b;
    return $next;
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
function checkByDfs(int $n, array $prerequisites, array $queries): array {
    $next = graphOf($n, $prerequisites);
    $ans = [];
    foreach ($queries as [$u, $v]) {
        $found = false;
        $seen = array_fill(0, $n, false);
        $seen[$u] = true;
        $stack = [$u];
        while ($stack && !$found) {
            $x = array_pop($stack);
            foreach ($next[$x] as $y) {
                if ($y === $v) { $found = true; break; }
                if (!$seen[$y]) { $seen[$y] = true; $stack[] = $y; }
            }
        }
        $ans[] = $found;
    }
    return $ans;
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
function checkByFloyd(int $n, array $prerequisites, array $queries): array {
    $reach = array_fill(0, $n, array_fill(0, $n, false));
    foreach ($prerequisites as [$a, $b]) $reach[$a][$b] = true;
    for ($k = 0; $k < $n; $k++) {
        for ($i = 0; $i < $n; $i++) {
            if (!$reach[$i][$k]) continue;
            for ($j = 0; $j < $n; $j++) {
                if ($reach[$k][$j]) $reach[$i][$j] = true;
            }
        }
    }
    return array_map(fn($q) => $reach[$q[0]][$q[1]], $queries);
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
function checkIfPrerequisite(int $n, array $prerequisites, array $queries): array {
    $next = graphOf($n, $prerequisites);
    $indegree = array_fill(0, $n, 0);
    foreach ($prerequisites as [, $b]) $indegree[$b]++;
    // $before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
    $before = array_fill(0, $n, array_fill(0, $n, false));
    $queue = [];
    for ($i = 0; $i < $n; $i++) if ($indegree[$i] === 0) $queue[] = $i;
    for ($head = 0; $head < count($queue); $head++) {
        $a = $queue[$head];
        foreach ($next[$a] as $b) {
            $before[$b][$a] = true;
            for ($c = 0; $c < $n; $c++) if ($before[$a][$c]) $before[$b][$c] = true;
            if (--$indegree[$b] === 0) $queue[] = $b;
        }
    }
    return array_map(fn($q) => $before[$q[1]][$q[0]], $queries);
}
```

```rust
// Cạnh a → b: phải học a trước b (chiều của LC 1462, ngược LC 207).
fn graph_of(n: usize, prerequisites: &[Vec<i32>]) -> Vec<Vec<usize>> {
    let mut next = vec![Vec::new(); n];
    for e in prerequisites {
        next[e[0] as usize].push(e[1] as usize);
    }
    next
}

// Cách 1: mỗi câu hỏi một lượt DFS từ u, xem có tới được v không.
fn check_by_dfs(num_courses: i32, prerequisites: Vec<Vec<i32>>, queries: Vec<Vec<i32>>) -> Vec<bool> {
    let n = num_courses as usize;
    let next = graph_of(n, &prerequisites);
    queries
        .iter()
        .map(|q| {
            let (u, v) = (q[0] as usize, q[1] as usize);
            let mut seen = vec![false; n];
            seen[u] = true;
            let mut stack = vec![u];
            while let Some(x) = stack.pop() {
                for &y in &next[x] {
                    if y == v {
                        return true;
                    }
                    if !seen[y] {
                        seen[y] = true;
                        stack.push(y);
                    }
                }
            }
            false
        })
        .collect()
}

// Cách 2: Floyd–Warshall trên bảng đúng/sai. Vòng k phải nằm ngoài cùng.
fn check_by_floyd(num_courses: i32, prerequisites: Vec<Vec<i32>>, queries: Vec<Vec<i32>>) -> Vec<bool> {
    let n = num_courses as usize;
    let mut reach = vec![vec![false; n]; n];
    for e in &prerequisites {
        reach[e[0] as usize][e[1] as usize] = true;
    }
    for k in 0..n {
        let row_k = reach[k].clone();
        for i in 0..n {
            if !reach[i][k] {
                continue;
            }
            for j in 0..n {
                if row_k[j] {
                    reach[i][j] = true;
                }
            }
        }
    }
    queries.iter().map(|q| reach[q[0] as usize][q[1] as usize]).collect()
}

// Cách 3: đi theo thứ tự topo (Kahn), mỗi môn chuyển cả tập môn tiên quyết cho môn sau nó.
fn check_if_prerequisite(num_courses: i32, prerequisites: Vec<Vec<i32>>, queries: Vec<Vec<i32>>) -> Vec<bool> {
    let n = num_courses as usize;
    let next = graph_of(n, &prerequisites);
    let mut indegree = vec![0; n];
    for e in &prerequisites {
        indegree[e[1] as usize] += 1;
    }
    // before[b][a] = true khi a là môn tiên quyết (trực tiếp hoặc gián tiếp) của b.
    let mut before = vec![vec![false; n]; n];
    let mut queue: VecDeque<usize> = (0..n).filter(|&i| indegree[i] == 0).collect();
    while let Some(a) = queue.pop_front() {
        for &b in &next[a] {
            before[b][a] = true;
            for c in 0..n {
                if before[a][c] {
                    before[b][c] = true;
                }
            }
            indegree[b] -= 1;
            if indegree[b] == 0 {
                queue.push_back(b);
            }
        }
    }
    queries.iter().map(|q| before[q[1] as usize][q[0] as usize]).collect()
}
```

```text
checkByDfs: trung vị 9.7 ms
checkByFloyd: trung vị 0.8 ms
checkIfPrerequisite: trung vị 1.2 ms
6/6 ca đúng
```

## Misconceptions and common traps

- **Flipping the edge out of habit.** In LC 207 and 210, `[a, b]` means take `b` first. In this problem, `[a, b]` means take `a` first. The wrong direction still type-checks; only the answers are wrong.
- **Looking only at direct edges.** `(0, 2)` is true even though there is no prerequisite `[0, 2]`. The query is about reachability, not about the prerequisite list.
- **Putting the `k` loop inside in Floyd–Warshall.** The loop order `i, j, k` looks harmless, but it misses paths that need several relays.
- **Copying `before[a]` before it is complete.** If you walk edges in input order instead of topological order, `b` can copy from `a` before `a` has received its own share. The random case in the file catches this bug.
- **Swapping the lookup indices.** `before[v][u]` means "u is in the prerequisite set of v". Writing `before[u][v]` answers the opposite question.
- **Per language.** In JavaScript, `new Array(n).fill([])` shares one array across every row, so use `Array.from`. PHP compares the true/false arrays with `!==`, which checks types too, so `true` differs from `1`. The Rust version copies row `k` out before the Floyd–Warshall inner loop, because it cannot read `reach[k]` while writing `reach[i]` through the same `Vec`.

## Self-check questions

> [!question]- Why does approach 3 need topological order while Floyd–Warshall does not?
> Approach 3 copies `before[a]` into `b` exactly once, so `before[a]` must be complete at copy time, and topological order guarantees that. Floyd–Warshall does not copy along edges. It grows the set of "allowed relays" one vertex at a time, so after every `k` loop the result is correct whatever the vertex order.

> [!question]- When is DFS per query the sensible choice?
> When there are very few queries compared with `n`, or when the graph is so large that an `n × n` table does not fit in memory. With 10⁵ vertices, for example, a true/false table needs 10¹⁰ cells.

> [!question]- If the problem did not guarantee an acyclic graph, which approaches would still work unchanged?
> DFS per query and Floyd–Warshall. In approach 3, Kahn never takes out the vertices on a cycle, so their `before` sets are never complete.

## References

- [Course Schedule IV (LeetCode 1462)](https://leetcode.com/problems/course-schedule-iv/)
- [Transitive closure (Wikipedia)](https://en.wikipedia.org/wiki/Transitive_closure)
- [Floyd–Warshall algorithm (Wikipedia)](https://en.wikipedia.org/wiki/Floyd%E2%80%93Warshall_algorithm)
- [TransitiveClosure.java, Algorithms 4th ed. (Sedgewick, Wayne)](https://algs4.cs.princeton.edu/42digraph/TransitiveClosure.java.html)
