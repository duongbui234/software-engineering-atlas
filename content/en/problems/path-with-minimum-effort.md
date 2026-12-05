---
title: "Path With Minimum Effort"
description: "Find the route across a height grid whose steepest step is lowest, using Dijkstra with max, binary search on a threshold, or Kruskal."
date: 2026-12-05
tags: [algorithms, neetcode, graph, shortest-path]
type: problem
level: intermediate
draft: false
lc: 1631
lang: en
sources:
  - https://leetcode.com/problems/path-with-minimum-effort/
  - https://doi.org/10.1007/BF01386390
  - https://algs4.cs.princeton.edu/43mst/
---

> [!tldr] Quick read
> - A route's effort is the **largest height difference** between two adjacent cells on it, not the sum of the steps. This is a [[en/concepts/minimax-path|minimax path]].
> - Approach 1: [[en/concepts/dijkstra|Dijkstra]] keeps its loop and only swaps `d + w` for `max(d, w)`. A cell's cost is final once it leaves the heap.
> - Approach 2: "with threshold k, is there a route that only takes steps ≤ k?" is a [[en/concepts/monotonic-predicate|monotonic predicate]], so [[en/concepts/search-on-the-answer|search on the answer]] with [[en/concepts/breadth-first-search|BFS]] finds the smallest k.
> - Approach 3: [[en/concepts/kruskals-algorithm|Kruskal]] opens steps from the gentlest up. The step that first puts the start and end corners in one [[en/concepts/disjoint-set-union|Union-Find]] group is the answer.
> - On a 1000 × 1000 grid (larger than the problem allows), the JavaScript run takes about 0.2–0.4 s for Dijkstra, 0.5–0.7 s for binary search and 1.8–3 s for Kruskal, which has to sort two million edges.

> [!info] Context
> LeetCode 1631, at [[en/posts/2026-11-27-neetcode-shortest-path|station GRPH-05: Shortest Paths]] on **the NeetCode Line: Graphs**. The station's anchor problem runs Dijkstra on added times, and [[en/problems/swim-in-rising-water|Swim in Rising Water]] already swapped addition for `max` over cell heights. This problem goes one step further: the cost sits on the **edge** between two cells, as their height difference. Two-dimensional arrays and loops are enough to follow along.

> [!abstract]- Quick glossary for this post (click to open)
> - An **adjacent cell** shares a side: up, down, left or right. No diagonal moves.
> - The **step** between two adjacent cells is the absolute difference of their heights.
> - A **min-heap** is a queue that always hands out its smallest element first. See [[en/concepts/heap|Heap]].
> - A **threshold** is the largest step I allow during one BFS attempt.
> - **Union-Find** groups cells and answers "are these two cells in the same group yet" quickly. See [[en/concepts/disjoint-set-union|Disjoint Set Union]].

## Picture it first: hiking with a bad knee

I am walking across hills divided into cells, from the top-left corner to the bottom-right one. My knee only fears the **one** steepest step on the whole route; the length of the walk does not matter. So I pick the route whose steepest step is lowest.

| Everyday life | Concept |
|---|---|
| A spot on the hill | Cell `(r, c)` with height `heights[r][c]` |
| How steep one step is | Step `abs(h1 - h2)` |
| The steepest step on a route | The route's effort, its minimax cost |
| Always continue from the reachable spot with the lowest steepest step | Dijkstra with `max` |
| Ask "if my knee takes at most k, can I get through?" | Binary search on the threshold + BFS |
| Open steps from the gentlest until both ends connect | Kruskal + Union-Find |

```mermaid
flowchart TB
  A["take the cell with the<br/>smallest effort off the heap"]
  B["is it the target?"]
  C["return that effort"]
  D["for each adjacent cell:<br/>new = max(effort, step)"]
  E["new below the record?<br/>record it, push it,<br/>then go back to the top"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D
  D --> E
```

## The problem: the smallest sum is not what we want

The grid `heights` has `rows` rows and `cols` columns, with `1 ≤ rows, cols ≤ 100` and every height in `[1, 10⁶]`. Walk from cell `(0, 0)` to cell `(rows - 1, cols - 1)` in four directions; revisiting cells is allowed. A route's effort is its largest step. Return the smallest effort. A one-cell grid has effort 0. The original problem is [LeetCode 1631](https://leetcode.com/problems/path-with-minimum-effort/).

My first reflex was a shortest path on the sum of the steps. The grid `[[1, 3], [6, 2]]` shows how the two measures differ:

| Route | Steps | Sum | Largest |
|---|---|---|---|
| right then down: 1 → 3 → 2 | 2, 1 | 3 | **2** |
| down then right: 1 → 6 → 2 | 5, 4 | 9 | 5 |

Here both measures pick the same route, but on the grid `[[1, 9, 1, 2, 3], [2, 9, 2, 9, 4], [3, 4, 3, 9, 5]]` they do not. Every shortest route, going only right and down in 6 steps, has to step onto a 9, so its largest step is at least 6. The S-shaped detour through the left column, the bottom row, the middle column, the top row and then the right column takes 10 steps, but each one is exactly 1. The answer is 1.

Trying every route with backtracking is correct, but the number of simple paths in a grid grows exponentially. The three approaches below use the structure of the problem to avoid that.

## How it works

### Approach 1: Dijkstra with max

Treat each cell as a vertex and each pair of adjacent cells as an edge weighted by their step. The record `best[cell]` holds the best effort known so far to reach that cell, starting with `best[0] = 0`. Each round takes the cell with the smallest effort off the heap. Moving to an adjacent cell gives the effort `max(effort, step)`. If that is below the record, record it and push it.

Why can a cell be finalized when it is taken? `max` never lowers a cost when the route takes one more step, just like addition with non-negative weights. Suppose a better route to the cell just taken exists. The first unfinalized cell on that route already has a cost no larger than the whole route's, so smaller than the cost being taken, and the heap would have taken it first. The argument is the same as in [[en/problems/swim-in-rising-water|Swim in Rising Water]]. The only difference is that the weight sits on the edge, so the start cell costs 0 rather than its own height.

Tracing the grid `[[1, 3], [6, 2]]`, with cells numbered by row as `0 1 / 2 3`:

| Round | Taken | Record updates | Heap after the round |
|---|---|---|---|
| 1 | cell 0, effort 0 | cell 1: max(0, 2) = 2; cell 2: max(0, 5) = 5 | (2, cell 1), (5, cell 2) |
| 2 | cell 1, effort 2 | cell 3: max(2, 1) = 2 | (2, cell 3), (5, cell 2) |
| 3 | cell 3, effort 2 | it is the target, return 2 | |

The entry (5, cell 2) is never taken. There are `rows · cols` vertices and fewer than `4 · rows · cols` edges, so the time is O(RC log(RC)) and the memory O(RC), where R and C are the numbers of rows and columns.

### Approach 2: binary search on the threshold

Let `ok(k)` = "there is a route that only takes steps ≤ k". If `ok(k)` holds, every larger threshold holds too, because the same route still works. The sequence `ok(0), ok(1), …` therefore reads false…false true…true, and the answer is the boundary. Each test is a BFS that only opens edges with a step ≤ k, at O(RC).

```mermaid
flowchart TB
  A["lo = 0, hi = 10⁶"]
  B["mid = (lo + hi) / 2"]
  C["BFS reaches the target<br/>using steps ≤ mid?"]
  D["hi = mid"]
  E["lo = mid + 1"]
  F["repeat until lo == hi,<br/>then return lo"]
  A --> B --> C
  C -- "yes" --> D
  C -- "no" --> E
  D --> F
  E --> F
```

Heights lie in `[1, 10⁶]`, so no step exceeds 10⁶ − 1, and the range `[0, 10⁶]` needs about 20 BFS runs. The time is O(RC log H), where H is the largest height, and the memory O(RC).

### Approach 3: Kruskal, opening edges from the gentlest

List every edge between adjacent cells, sort them by increasing step, and join their ends one by one with [[en/concepts/disjoint-set-union|Union-Find]]. As soon as the first and last cells share a group, the step of the edge just joined is the answer. Every edge joined so far is no steeper than it, so some route has exactly that effort. Before this edge was joined, the two corners were not connected, so no route uses only gentler edges. This is a familiar property of the [[en/concepts/minimum-spanning-tree|minimum spanning tree]]: the path between two vertices in a minimum spanning tree is a minimax path between them.

There are about 2RC edges, so sorting costs O(RC log(RC)) and each Union-Find call is nearly O(1). A one-cell grid has no edges, so it must return 0 before the loop.

### Measuring the three approaches

The TypeScript file measures random grids with heights in `[1, 10⁶]` (`node solution.ts --bench`). The machine was busy with other work, so I give the range over two runs:

| Grid | Dijkstra | Binary search + BFS | Kruskal |
|---|---|---|---|
| 100 × 100 (the problem's limit) | 6–12 ms | 9–16 ms | 8–12 ms |
| 1000 × 1000 | 224–383 ms | 488–669 ms | 1834–3038 ms |

At the problem's limit the three are even. On the large grid Kruskal is slowest because it creates and sorts about two million `[w, a, b]` arrays. Dijkstra returns as soon as it takes the target, so it never has to look at cells whose effort exceeds the answer.

## Runnable example

[TypeScript](../code/neetcode-path-with-minimum-effort/solution.ts) · [Python](../code/neetcode-path-with-minimum-effort/solution.py) · [Go](../code/neetcode-path-with-minimum-effort/solution.go) · [Java](../code/neetcode-path-with-minimum-effort/solution.java) · [JavaScript](../code/neetcode-path-with-minimum-effort/solution.js) · [PHP](../code/neetcode-path-with-minimum-effort/solution.php) · [Rust](../code/neetcode-path-with-minimum-effort/solution.rs)

Each file runs all three approaches on six grids of my own: one cell, a route of zero steps, the 2 × 2 grid above, the S-shaped detour, one row and one column. The seventh case generates 300 random grids up to 6 × 6 with a Park–Miller generator and requires all three approaches to agree. The tabs show the solution part; the priority queue and the checks are in the downloadable files. The code comments and the printed line stay in Vietnamese: `ca đúng` means "cases passed".

```ts
// Cách 1: Dijkstra, giá của một đường là bước chênh lớn nhất trên đường.
function minimumEffortDijkstra(heights: number[][]): number {
  const rows = heights.length, cols = heights[0].length
  const best = new Array<number>(rows * cols).fill(Infinity)
  best[0] = 0
  const heap = new MinHeap()
  heap.push(0, 0)
  while (heap.size > 0) {
    const [effort, cell] = heap.pop()
    if (effort > best[cell]) continue // bản ghi cũ, đã có giá tốt hơn
    if (cell === rows * cols - 1) return effort
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const step = Math.abs(heights[nr][nc] - heights[r][c])
      const next = Math.max(effort, step)
      if (next < best[nr * cols + nc]) {
        best[nr * cols + nc] = next
        heap.push(next, nr * cols + nc)
      }
    }
  }
  return 0
}

// Cách 2: tìm ngưỡng nhỏ nhất mà BFS chỉ đi qua bước chênh <= ngưỡng vẫn tới đích.
function minimumEffortBinarySearch(heights: number[][]): number {
  let lo = 0, hi = 1_000_000
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (reachable(heights, mid)) hi = mid
    else lo = mid + 1
  }
  return lo
}

function reachable(heights: number[][], limit: number): boolean {
  const rows = heights.length, cols = heights[0].length
  const seen = new Uint8Array(rows * cols)
  const queue = [0]
  seen[0] = 1
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head]
    if (cell === rows * cols - 1) return true
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const id = nr * cols + nc
      if (seen[id] || Math.abs(heights[nr][nc] - heights[r][c]) > limit) continue
      seen[id] = 1
      queue.push(id)
    }
  }
  return false
}

// Cách 3: xếp cạnh theo bước chênh, nối dần đến khi góc đầu và góc cuối chung nhóm.
function minimumEffortKruskal(heights: number[][]): number {
  const rows = heights.length, cols = heights[0].length
  const edges: [number, number, number][] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols) edges.push([Math.abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1])
      if (r + 1 < rows) edges.push([Math.abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c])
    }
  }
  edges.sort((a, b) => a[0] - b[0])
  const dsu = new DSU(rows * cols)
  const last = rows * cols - 1
  if (last === 0) return 0
  for (const [w, a, b] of edges) {
    dsu.union(a, b)
    if (dsu.find(0) === dsu.find(last)) return w
  }
  return 0
}
```

```python
def minimum_effort_dijkstra(heights):
    rows, cols = len(heights), len(heights[0])
    best = [[float("inf")] * cols for _ in range(rows)]
    best[0][0] = 0
    heap = [(0, 0, 0)]
    while heap:
        effort, r, c = heapq.heappop(heap)
        if effort > best[r][c]:
            continue  # bản ghi cũ
        if r == rows - 1 and c == cols - 1:
            return effort
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols:
                nxt = max(effort, abs(heights[nr][nc] - heights[r][c]))
                if nxt < best[nr][nc]:
                    best[nr][nc] = nxt
                    heapq.heappush(heap, (nxt, nr, nc))
    return 0


def minimum_effort_binary_search(heights):
    lo, hi = 0, 1_000_000
    while lo < hi:
        mid = (lo + hi) // 2
        if reachable(heights, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


def reachable(heights, limit):
    rows, cols = len(heights), len(heights[0])
    seen = [[False] * cols for _ in range(rows)]
    seen[0][0] = True
    queue = deque([(0, 0)])
    while queue:
        r, c = queue.popleft()
        if r == rows - 1 and c == cols - 1:
            return True
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and not seen[nr][nc] \
                    and abs(heights[nr][nc] - heights[r][c]) <= limit:
                seen[nr][nc] = True
                queue.append((nr, nc))
    return False


def minimum_effort_kruskal(heights):
    rows, cols = len(heights), len(heights[0])
    last = rows * cols - 1
    if last == 0:
        return 0
    edges = []
    for r in range(rows):
        for c in range(cols):
            if c + 1 < cols:
                edges.append((abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1))
            if r + 1 < rows:
                edges.append((abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c))
    edges.sort()
    parent = list(range(rows * cols))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for w, a, b in edges:
        parent[find(a)] = find(b)
        if find(0) == find(last):
            return w
    return 0
```

```go
type item struct{ effort, cell int }
type minHeap []item

func (h minHeap) Len() int           { return len(h) }
func (h minHeap) Less(i, j int) bool { return h[i].effort < h[j].effort }
func (h minHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *minHeap) Push(x any)        { *h = append(*h, x.(item)) }
func (h *minHeap) Pop() any {
	old := *h
	x := old[len(old)-1]
	*h = old[:len(old)-1]
	return x
}

func minimumEffortDijkstra(heights [][]int) int {
	rows, cols := len(heights), len(heights[0])
	best := make([]int, rows*cols)
	for i := range best {
		best[i] = 1 << 30
	}
	best[0] = 0
	h := &minHeap{{0, 0}}
	for h.Len() > 0 {
		cur := heap.Pop(h).(item)
		if cur.effort > best[cur.cell] {
			continue // bản ghi cũ
		}
		if cur.cell == rows*cols-1 {
			return cur.effort
		}
		r, c := cur.cell/cols, cur.cell%cols
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if nr < 0 || nr >= rows || nc < 0 || nc >= cols {
				continue
			}
			next := max(cur.effort, abs(heights[nr][nc]-heights[r][c]))
			if next < best[nr*cols+nc] {
				best[nr*cols+nc] = next
				heap.Push(h, item{next, nr*cols + nc})
			}
		}
	}
	return 0
}

func minimumEffortBinarySearch(heights [][]int) int {
	lo, hi := 0, 1_000_000
	for lo < hi {
		mid := (lo + hi) / 2
		if reachable(heights, mid) {
			hi = mid
		} else {
			lo = mid + 1
		}
	}
	return lo
}

func reachable(heights [][]int, limit int) bool {
	rows, cols := len(heights), len(heights[0])
	seen := make([]bool, rows*cols)
	seen[0] = true
	queue := []int{0}
	for head := 0; head < len(queue); head++ {
		cell := queue[head]
		if cell == rows*cols-1 {
			return true
		}
		r, c := cell/cols, cell%cols
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if nr < 0 || nr >= rows || nc < 0 || nc >= cols {
				continue
			}
			id := nr*cols + nc
			if seen[id] || abs(heights[nr][nc]-heights[r][c]) > limit {
				continue
			}
			seen[id] = true
			queue = append(queue, id)
		}
	}
	return false
}

func minimumEffortKruskal(heights [][]int) int {
	rows, cols := len(heights), len(heights[0])
	last := rows*cols - 1
	if last == 0 {
		return 0
	}
	edges := [][3]int{}
	for r := 0; r < rows; r++ {
		for c := 0; c < cols; c++ {
			if c+1 < cols {
				edges = append(edges, [3]int{abs(heights[r][c] - heights[r][c+1]), r*cols + c, r*cols + c + 1})
			}
			if r+1 < rows {
				edges = append(edges, [3]int{abs(heights[r][c] - heights[r+1][c]), r*cols + c, (r+1)*cols + c})
			}
		}
	}
	sort.Slice(edges, func(i, j int) bool { return edges[i][0] < edges[j][0] })
	parent := make([]int, rows*cols)
	for i := range parent {
		parent[i] = i
	}
	var find func(int) int
	find = func(x int) int {
		for parent[x] != x {
			parent[x] = parent[parent[x]]
			x = parent[x]
		}
		return x
	}
	for _, e := range edges {
		parent[find(e[1])] = find(e[2])
		if find(0) == find(last) {
			return e[0]
		}
	}
	return 0
}
```

```java
static int minimumEffortDijkstra(int[][] heights) {
    int rows = heights.length, cols = heights[0].length;
    int[] best = new int[rows * cols];
    Arrays.fill(best, Integer.MAX_VALUE);
    best[0] = 0;
    var heap = new PriorityQueue<int[]>((a, b) -> Integer.compare(a[0], b[0]));
    heap.add(new int[] {0, 0});
    while (!heap.isEmpty()) {
        int[] cur = heap.poll();
        int effort = cur[0], cell = cur[1];
        if (effort > best[cell]) continue; // bản ghi cũ
        if (cell == rows * cols - 1) return effort;
        int r = cell / cols, c = cell % cols;
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            int next = Math.max(effort, Math.abs(heights[nr][nc] - heights[r][c]));
            if (next < best[nr * cols + nc]) {
                best[nr * cols + nc] = next;
                heap.add(new int[] {next, nr * cols + nc});
            }
        }
    }
    return 0;
}

static int minimumEffortBinarySearch(int[][] heights) {
    int lo = 0, hi = 1_000_000;
    while (lo < hi) {
        int mid = (lo + hi) >>> 1;
        if (reachable(heights, mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

static boolean reachable(int[][] heights, int limit) {
    int rows = heights.length, cols = heights[0].length;
    boolean[] seen = new boolean[rows * cols];
    int[] queue = new int[rows * cols];
    int head = 0, tail = 0;
    queue[tail++] = 0;
    seen[0] = true;
    while (head < tail) {
        int cell = queue[head++];
        if (cell == rows * cols - 1) return true;
        int r = cell / cols, c = cell % cols;
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            int id = nr * cols + nc;
            if (seen[id] || Math.abs(heights[nr][nc] - heights[r][c]) > limit) continue;
            seen[id] = true;
            queue[tail++] = id;
        }
    }
    return false;
}

static int minimumEffortKruskal(int[][] heights) {
    int rows = heights.length, cols = heights[0].length;
    int last = rows * cols - 1;
    if (last == 0) return 0;
    var edges = new ArrayList<int[]>();
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (c + 1 < cols) edges.add(new int[] {Math.abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1});
            if (r + 1 < rows) edges.add(new int[] {Math.abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c});
        }
    }
    edges.sort((a, b) -> Integer.compare(a[0], b[0]));
    int[] parent = new int[rows * cols];
    for (int i = 0; i < parent.length; i++) parent[i] = i;
    for (int[] e : edges) {
        parent[find(parent, e[1])] = find(parent, e[2]);
        if (find(parent, 0) == find(parent, last)) return e[0];
    }
    return 0;
}

static int find(int[] parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}
```

```javascript
function minimumEffortDijkstra(heights) {
  const rows = heights.length, cols = heights[0].length
  const best = new Array(rows * cols).fill(Infinity)
  best[0] = 0
  const heap = new MinHeap()
  heap.push(0, 0)
  while (heap.size > 0) {
    const [effort, cell] = heap.pop()
    if (effort > best[cell]) continue // bản ghi cũ
    if (cell === rows * cols - 1) return effort
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const next = Math.max(effort, Math.abs(heights[nr][nc] - heights[r][c]))
      if (next < best[nr * cols + nc]) {
        best[nr * cols + nc] = next
        heap.push(next, nr * cols + nc)
      }
    }
  }
  return 0
}

function minimumEffortBinarySearch(heights) {
  let lo = 0, hi = 1_000_000
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (reachable(heights, mid)) hi = mid
    else lo = mid + 1
  }
  return lo
}

function reachable(heights, limit) {
  const rows = heights.length, cols = heights[0].length
  const seen = new Uint8Array(rows * cols)
  const queue = [0]
  seen[0] = 1
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head]
    if (cell === rows * cols - 1) return true
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
      const id = nr * cols + nc
      if (seen[id] || Math.abs(heights[nr][nc] - heights[r][c]) > limit) continue
      seen[id] = 1
      queue.push(id)
    }
  }
  return false
}

function minimumEffortKruskal(heights) {
  const rows = heights.length, cols = heights[0].length
  const last = rows * cols - 1
  if (last === 0) return 0
  const edges = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols) edges.push([Math.abs(heights[r][c] - heights[r][c + 1]), r * cols + c, r * cols + c + 1])
      if (r + 1 < rows) edges.push([Math.abs(heights[r][c] - heights[r + 1][c]), r * cols + c, (r + 1) * cols + c])
    }
  }
  edges.sort((a, b) => a[0] - b[0])
  const parent = Array.from({ length: rows * cols }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  for (const [w, a, b] of edges) {
    parent[find(a)] = find(b)
    if (find(0) === find(last)) return w
  }
  return 0
}
```

```php
function minimumEffortDijkstra(array $heights): int {
    $rows = count($heights); $cols = count($heights[0]);
    $best = array_fill(0, $rows * $cols, PHP_INT_MAX);
    $best[0] = 0;
    $heap = new SplPriorityQueue();
    $heap->setExtractFlags(SplPriorityQueue::EXTR_BOTH);
    $heap->insert(0, 0); // SplPriorityQueue lấy ưu tiên lớn nhất, nên lưu -effort
    while (!$heap->isEmpty()) {
        ['data' => $cell, 'priority' => $neg] = $heap->extract();
        $effort = -$neg;
        if ($effort > $best[$cell]) continue; // bản ghi cũ
        if ($cell === $rows * $cols - 1) return $effort;
        $r = intdiv($cell, $cols); $c = $cell % $cols;
        foreach (DIRS as [$dr, $dc]) {
            $nr = $r + $dr; $nc = $c + $dc;
            if ($nr < 0 || $nr >= $rows || $nc < 0 || $nc >= $cols) continue;
            $next = max($effort, abs($heights[$nr][$nc] - $heights[$r][$c]));
            if ($next < $best[$nr * $cols + $nc]) {
                $best[$nr * $cols + $nc] = $next;
                $heap->insert($nr * $cols + $nc, -$next);
            }
        }
    }
    return 0;
}

function minimumEffortBinarySearch(array $heights): int {
    $lo = 0; $hi = 1_000_000;
    while ($lo < $hi) {
        $mid = intdiv($lo + $hi, 2);
        if (reachable($heights, $mid)) $hi = $mid;
        else $lo = $mid + 1;
    }
    return $lo;
}

function reachable(array $heights, int $limit): bool {
    $rows = count($heights); $cols = count($heights[0]);
    $seen = array_fill(0, $rows * $cols, false);
    $seen[0] = true;
    $queue = [0];
    for ($head = 0; $head < count($queue); $head++) {
        $cell = $queue[$head];
        if ($cell === $rows * $cols - 1) return true;
        $r = intdiv($cell, $cols); $c = $cell % $cols;
        foreach (DIRS as [$dr, $dc]) {
            $nr = $r + $dr; $nc = $c + $dc;
            if ($nr < 0 || $nr >= $rows || $nc < 0 || $nc >= $cols) continue;
            $id = $nr * $cols + $nc;
            if ($seen[$id] || abs($heights[$nr][$nc] - $heights[$r][$c]) > $limit) continue;
            $seen[$id] = true;
            $queue[] = $id;
        }
    }
    return false;
}

function minimumEffortKruskal(array $heights): int {
    $rows = count($heights); $cols = count($heights[0]);
    $last = $rows * $cols - 1;
    if ($last === 0) return 0;
    $edges = [];
    for ($r = 0; $r < $rows; $r++) {
        for ($c = 0; $c < $cols; $c++) {
            if ($c + 1 < $cols) $edges[] = [abs($heights[$r][$c] - $heights[$r][$c + 1]), $r * $cols + $c, $r * $cols + $c + 1];
            if ($r + 1 < $rows) $edges[] = [abs($heights[$r][$c] - $heights[$r + 1][$c]), $r * $cols + $c, ($r + 1) * $cols + $c];
        }
    }
    usort($edges, fn($a, $b) => $a[0] <=> $b[0]);
    $parent = range(0, $rows * $cols - 1);
    $find = function (int $x) use (&$parent): int {
        while ($parent[$x] !== $x) {
            $parent[$x] = $parent[$parent[$x]];
            $x = $parent[$x];
        }
        return $x;
    };
    foreach ($edges as [$w, $a, $b]) {
        $parent[$find($a)] = $find($b);
        if ($find(0) === $find($last)) return $w;
    }
    return 0;
}
```

```rust
fn minimum_effort_dijkstra(heights: &Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (heights.len(), heights[0].len());
    let mut best = vec![i32::MAX; rows * cols];
    best[0] = 0;
    let mut heap = BinaryHeap::new(); // max-heap, bọc Reverse để lấy nhỏ nhất
    heap.push(Reverse((0, 0usize)));
    while let Some(Reverse((effort, cell))) = heap.pop() {
        if effort > best[cell] {
            continue; // bản ghi cũ
        }
        if cell == rows * cols - 1 {
            return effort;
        }
        let (r, c) = (cell / cols, cell % cols);
        for (dr, dc) in DIRS {
            let (nr, nc) = (r as i32 + dr, c as i32 + dc);
            if nr < 0 || nr >= rows as i32 || nc < 0 || nc >= cols as i32 {
                continue;
            }
            let (nr, nc) = (nr as usize, nc as usize);
            let next = effort.max((heights[nr][nc] - heights[r][c]).abs());
            if next < best[nr * cols + nc] {
                best[nr * cols + nc] = next;
                heap.push(Reverse((next, nr * cols + nc)));
            }
        }
    }
    0
}

fn minimum_effort_binary_search(heights: &Vec<Vec<i32>>) -> i32 {
    let (mut lo, mut hi) = (0, 1_000_000);
    while lo < hi {
        let mid = (lo + hi) / 2;
        if reachable(heights, mid) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}

fn reachable(heights: &Vec<Vec<i32>>, limit: i32) -> bool {
    let (rows, cols) = (heights.len(), heights[0].len());
    let mut seen = vec![false; rows * cols];
    seen[0] = true;
    let mut queue = VecDeque::from([0usize]);
    while let Some(cell) = queue.pop_front() {
        if cell == rows * cols - 1 {
            return true;
        }
        let (r, c) = (cell / cols, cell % cols);
        for (dr, dc) in DIRS {
            let (nr, nc) = (r as i32 + dr, c as i32 + dc);
            if nr < 0 || nr >= rows as i32 || nc < 0 || nc >= cols as i32 {
                continue;
            }
            let (nr, nc) = (nr as usize, nc as usize);
            let id = nr * cols + nc;
            if seen[id] || (heights[nr][nc] - heights[r][c]).abs() > limit {
                continue;
            }
            seen[id] = true;
            queue.push_back(id);
        }
    }
    false
}

fn minimum_effort_kruskal(heights: &Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (heights.len(), heights[0].len());
    let last = rows * cols - 1;
    if last == 0 {
        return 0;
    }
    let mut edges = Vec::new();
    for r in 0..rows {
        for c in 0..cols {
            if c + 1 < cols {
                edges.push(((heights[r][c] - heights[r][c + 1]).abs(), r * cols + c, r * cols + c + 1));
            }
            if r + 1 < rows {
                edges.push(((heights[r][c] - heights[r + 1][c]).abs(), r * cols + c, (r + 1) * cols + c));
            }
        }
    }
    edges.sort_unstable();
    let mut parent: Vec<usize> = (0..rows * cols).collect();
    fn find(parent: &mut Vec<usize>, mut x: usize) -> usize {
        while parent[x] != x {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        x
    }
    for (w, a, b) in edges {
        let (ra, rb) = (find(&mut parent, a), find(&mut parent, b));
        parent[ra] = rb;
        if find(&mut parent, 0) == find(&mut parent, last) {
            return w;
        }
    }
    0
}
```

```text
7/7 ca đúng
```

## Misconceptions and common traps

- **Adding up the steps.** Plain Dijkstra minimizes a sum. The problem asks for the largest step, so extending a route is `max(effort, step)`.
- **Counting steps with plain BFS.** The route with the fewest steps can contain a very steep one. BFS is only right inside the binary search, with a fixed threshold.
- **Returning when the target is pushed.** When the target enters the heap, a better route may still be unexplored. Only return when the target is taken off.
- **Keeping stale entries.** A cell can sit in the heap several times with different costs. The line `if (effort > best[cell]) continue` drops outdated entries. Without it the answer is still right, only slower.
- **Forgetting the one-cell grid.** Kruskal has no edge to join, so the loop never reaches its return. Check `last === 0` first.
- **The heap in each language.**
  - JavaScript has no built-in heap, so the file writes its own.
  - Python `heapq` is a min-heap over tuples and compares the first element first.
  - Go needs all five methods of `container/heap`.
  - Java `PriorityQueue` needs a comparator. Use `Integer.compare` rather than `a[0] - b[0]` so large costs cannot overflow.
  - PHP `SplPriorityQueue` hands out the **largest** priority first, so the file stores `-effort`.
  - Rust `BinaryHeap` is a max-heap too, so entries are wrapped in `Reverse`.

## Self-check questions

> [!question]- Why does Dijkstra stay correct when addition becomes max?
> Neither operation lowers a cost when a route takes one more step. The first unfinalized cell on a better route would cost less than the cell being taken, so the heap would have taken it first. So no better route exists, and the cost at the time of taking is final.

> [!question]- Why is `ok(k)` a monotonic predicate?
> A route that only uses steps ≤ k also only uses steps ≤ k + 1. True at k implies true at every larger threshold.

> [!question]- Kruskal stops at an edge with step w. Why is no route better than w?
> Just before that edge was joined, every edge gentler than w had been joined and the two corners were still apart. A route with effort below w only uses edges gentler than w, so it would already have connected the corners.

> [!question]- Can the best route visit a cell twice?
> Revisiting a cell never lowers the steepest step, so some best route never repeats a cell. All three approaches only care which cells are reachable at which cost, so they need no rule against repeats.

## References

- [Path With Minimum Effort (LeetCode 1631)](https://leetcode.com/problems/path-with-minimum-effort/)
- E. W. Dijkstra, [A note on two problems in connexion with graphs](https://doi.org/10.1007/BF01386390), Numerische Mathematik 1, 1959
- Sedgewick and Wayne, [Minimum Spanning Trees](https://algs4.cs.princeton.edu/43mst/), Algorithms 4th ed.
