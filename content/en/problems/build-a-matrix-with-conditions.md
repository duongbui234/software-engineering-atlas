---
title: "Build a Matrix With Conditions"
description: "Place the numbers 1..k in a k × k matrix under above/below and left/right conditions with two independent topological sorts, one for rows and one for columns."
date: 2026-12-05
tags: [algorithms, neetcode, graph, topological-sort, matrix]
type: problem
lc: 2392
level: advanced
draft: false
lang: en
sources:
  - https://leetcode.com/problems/build-a-matrix-with-conditions/
  - https://en.wikipedia.org/wiki/Topological_sorting
  - https://algs4.cs.princeton.edu/42digraph/
---

> [!tldr] Quick read
> - Each number 1..k appears **exactly once** in the `k × k` matrix. Every number can get its own row and its own column, like placing `k` rooks that do not attack each other on a chessboard.
> - Then the row conditions and the column conditions **do not affect each other**. Each number's row comes from a [[en/concepts/topological-sort|topological order]] of `rowConditions`, its column from a topological order of `colConditions`.
> - If either set of conditions has a cycle (`1` above `2`, `2` above `3`, `3` above `1`), no matrix works. Return `[]`.
> - Two ways of finding a topological order give the same result: Kahn (counting [[en/concepts/in-degree|in-degrees]]) and [[en/concepts/three-color-dfs|three-color DFS]].
> - The answer is not unique, so when you check yourself, verify every condition instead of comparing with one fixed matrix.

> [!info] Context
> LeetCode problem 2392 (Hard), on [[en/posts/2026-11-26-neetcode-topological-sort|station 3: Topological Sort]] of **the NeetCode Line: Graphs**. [[en/problems/course-schedule-ii|Course Schedule II]] builds one topological order. This problem builds two and combines them into coordinates. You only need 2D arrays and queues.

> [!abstract]- Quick glossary for this post (click to open)
> - **Row condition** `[a, b]`: number `a` sits in a row **strictly above** the row of number `b`, i.e. the row index of `a` is strictly smaller than that of `b`.
> - **Column condition** `[a, b]`: the column index of `a` is strictly smaller than that of `b`.
> - **[[en/concepts/precedence-constraint|Precedence constraint]]**: an instruction "this must come before that". A set of such constraints can be satisfied if and only if its graph is a [[en/concepts/directed-acyclic-graph|DAG]].
> - **Permutation matrix**: a matrix in which every row and every column has exactly one nonzero cell.

## Picture it first: arranging a group photo

A photographer places `k` people on a `k × k` grid. Each person stands in their own row and their own column. There are two stacks of notes: "A stands higher than B" and "A stands to the left of B". The photographer orders people top to bottom from the first stack, left to right from the second, and puts each person where their row and column cross.

| Everyday life | Concept |
|---|---|
| Note "A higher than B" | `rowConditions`, edge `a → b` |
| Note "A left of B" | `colConditions`, edge `a → b` |
| Ordering everyone top to bottom by the notes | topological order of the row graph |
| Ordering everyone left to right by the notes | topological order of the column graph |
| One row and one column per person | cell `(row[x], col[x])` |
| Circular notes: A higher than B, B higher than A | the graph has a cycle, return `[]` |

```mermaid
flowchart TB
  R["rowConditions"] --> RO["row order<br/>(topological or cycle)"]
  C["colConditions"] --> CO["column order<br/>(topological or cycle)"]
  RO ~~~ CO
  RO --> M["a cycle on either side?"]
  CO --> M
  M -->|"yes"| E["return []"]
  M -->|"no"| P["put x in cell<br/>(row[x], col[x])"]
```

## The problem: one matrix that follows every note

Given an integer `k` with 2 ≤ `k` ≤ 400, and two lists `rowConditions` and `colConditions`. Each list has 1 to 10⁴ pairs `[a, b]`, with 1 ≤ `a`, `b` ≤ `k` and `a ≠ b`. Pairs may repeat. Build a `k × k` matrix that contains each number from 1 to `k` exactly once, with every other cell 0, such that:

- for every `[a, b]` in `rowConditions`, the row of `a` is strictly above the row of `b`;
- for every `[a, b]` in `colConditions`, the column of `a` is strictly left of the column of `b`.

If no such matrix exists, return an empty matrix. If several exist, return any of them.

My example: `k = 3`, row conditions `[1, 2]`, `[3, 2]`, column conditions `[2, 1]`, `[3, 2]`. The row order can be 1, 3, 2 and the column order is 3, 2, 1. So 1 goes to cell (0, 2), 3 to cell (1, 0), and 2 to cell (2, 1).

## How it works

### Why rows and columns separate

At first I thought I had to search for positions in a two-dimensional space, with rows and columns constraining each other. In fact the matrix has `k × k` cells and only `k` numbers, so every number can always get its own row and its own column. Then:

- Every row condition reads only row indices, so all we need is a numbering of rows 0..k−1 with `row[a] < row[b]` for every `[a, b]`. That is exactly a topological order of the row graph.
- Every column condition reads only column indices, so columns come from a separate topological order of the column graph.
- The two numberings have nothing to do with each other, and since each number has its own row and column, no two numbers land in the same cell.

Conversely, if the row graph has a cycle `a₁ → a₂ → … → a₁`, we would need `row[a₁] < row[a₂] < … < row[a₁]`, which is impossible whether or not numbers may share a row. So "there is a cycle" is equivalent to "there is no answer". A brute force that tries every row permutation would take k! steps, so I don't write it out.

### Approach 1: Kahn for each dimension

Count the in-degree of each number 1..k, put the numbers with in-degree 0 into a queue, take them out in turn and lower the in-degree of the numbers after them. If fewer than `k` numbers come out, there is a cycle. Each sort costs O(k + m), where `m` is the number of conditions. Building the matrix costs O(k²), or 1.6·10⁵ cells when `k` = 400. That is the most expensive part.

### Approach 2: three-color DFS for each dimension

Paint every vertex white. Paint a vertex gray when you start visiting it, and black when all its neighbors are done, then add it to the "finished" list. Meeting a gray neighbor means returning to a vertex on the current path, so there is a cycle. Reversing the "finished" list gives a topological order. The code uses an explicit stack instead of recursion. At `k` = 400 recursion would not overflow either, but the explicit stack works in every language without worrying about limits.

```mermaid
flowchart TB
  A["vertex x is gray,<br/>look at neighbor y"] --> B["is y gray?"]
  B -->|"yes"| V["cycle: return empty"]
  B -->|"no"| C["is y white?"]
  C -->|"yes"| D["paint y gray,<br/>push y on the stack"]
  C -->|"no, y is black"| E["skip y"]
```

Both approaches take O(k² + m_rows + m_cols) time and O(k² + m) memory, counting the result matrix.

## Runnable example

[TypeScript](../code/neetcode-build-a-matrix-with-conditions/solution.ts) · [Python](../code/neetcode-build-a-matrix-with-conditions/solution.py) · [Go](../code/neetcode-build-a-matrix-with-conditions/solution.go) · [Java](../code/neetcode-build-a-matrix-with-conditions/solution.java) · [JavaScript](../code/neetcode-build-a-matrix-with-conditions/solution.js) · [PHP](../code/neetcode-build-a-matrix-with-conditions/solution.php) · [Rust](../code/neetcode-build-a-matrix-with-conditions/solution.rs)

Each file runs both approaches on seven cases:
- the example above;
- a cycle in the row conditions, plus a repeated condition;
- a cycle in the column conditions;
- the same condition repeated three times;
- one row condition and one column condition pointing opposite ways;
- `k` = 400 with 10⁴ repeated row conditions;
- `k` = 400 with a column cycle of length 400.

The `valid` function checks the returned matrix: right size, every number present exactly once, and every condition satisfied. The program prints `ca đúng`, Vietnamese for cases passed.

```ts
// Kahn: trả về thứ tự topo của 1..k, hoặc null nếu điều kiện tạo vòng.
function orderByKahn(k: number, conditions: number[][]): number[] | null {
  const next: number[][] = Array.from({ length: k + 1 }, () => [])
  const indegree = new Array<number>(k + 1).fill(0)
  for (const [a, b] of conditions) {
    next[a].push(b)
    indegree[b]++
  }
  const order: number[] = []
  for (let x = 1; x <= k; x++) if (indegree[x] === 0) order.push(x)
  for (let head = 0; head < order.length; head++) {
    for (const y of next[order[head]]) {
      if (--indegree[y] === 0) order.push(y)
    }
  }
  return order.length === k ? order : null
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
function orderByDfs(k: number, conditions: number[][]): number[] | null {
  const next: number[][] = Array.from({ length: k + 1 }, () => [])
  for (const [a, b] of conditions) next[a].push(b)
  const color = new Array<number>(k + 1).fill(0) // 0 trắng, 1 xám, 2 đen
  const done: number[] = []
  // Tự giữ ngăn xếp: mỗi phần tử là [đỉnh, chỉ số hàng xóm kế tiếp].
  for (let s = 1; s <= k; s++) {
    if (color[s] !== 0) continue
    const stack: [number, number][] = [[s, 0]]
    color[s] = 1
    while (stack.length > 0) {
      const top = stack[stack.length - 1]
      const [x, i] = top
      if (i < next[x].length) {
        top[1]++
        const y = next[x][i]
        if (color[y] === 1) return null
        if (color[y] === 0) {
          color[y] = 1
          stack.push([y, 0])
        }
      } else {
        color[x] = 2
        done.push(x)
        stack.pop()
      }
    }
  }
  return done.reverse()
}

function buildWith(order: typeof orderByKahn) {
  return (k: number, rowConditions: number[][], colConditions: number[][]): number[][] => {
    const rows = order(k, rowConditions)
    const cols = order(k, colConditions)
    if (rows === null || cols === null) return []
    const row = new Array<number>(k + 1)
    const col = new Array<number>(k + 1)
    rows.forEach((x, i) => (row[x] = i))
    cols.forEach((x, j) => (col[x] = j))
    const matrix = Array.from({ length: k }, () => new Array<number>(k).fill(0))
    for (let x = 1; x <= k; x++) matrix[row[x]][col[x]] = x
    return matrix
  }
}

const buildMatrix = buildWith(orderByKahn)
const buildMatrixByDfs = buildWith(orderByDfs)
```

```python
# Kahn: trả về thứ tự topo của 1..k, hoặc None nếu điều kiện tạo vòng.
def order_by_kahn(k, conditions):
    nxt = [[] for _ in range(k + 1)]
    indegree = [0] * (k + 1)
    for a, b in conditions:
        nxt[a].append(b)
        indegree[b] += 1
    queue = deque(x for x in range(1, k + 1) if indegree[x] == 0)
    order = []
    while queue:
        x = queue.popleft()
        order.append(x)
        for y in nxt[x]:
            indegree[y] -= 1
            if indegree[y] == 0:
                queue.append(y)
    return order if len(order) == k else None


# DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
def order_by_dfs(k, conditions):
    nxt = [[] for _ in range(k + 1)]
    for a, b in conditions:
        nxt[a].append(b)
    color = [0] * (k + 1)  # 0 trắng, 1 xám, 2 đen
    done = []
    # Tự giữ ngăn xếp: mỗi phần tử là [đỉnh, chỉ số hàng xóm kế tiếp].
    for s in range(1, k + 1):
        if color[s]:
            continue
        color[s] = 1
        stack = [[s, 0]]
        while stack:
            top = stack[-1]
            x, i = top
            if i < len(nxt[x]):
                top[1] += 1
                y = nxt[x][i]
                if color[y] == 1:
                    return None
                if color[y] == 0:
                    color[y] = 1
                    stack.append([y, 0])
            else:
                color[x] = 2
                done.append(x)
                stack.pop()
    return done[::-1]


def build_with(order):
    def build(k, row_conditions, col_conditions):
        rows = order(k, row_conditions)
        cols = order(k, col_conditions)
        if rows is None or cols is None:
            return []
        row = {x: i for i, x in enumerate(rows)}
        col = {x: j for j, x in enumerate(cols)}
        matrix = [[0] * k for _ in range(k)]
        for x in range(1, k + 1):
            matrix[row[x]][col[x]] = x
        return matrix

    return build


build_matrix = build_with(order_by_kahn)
build_matrix_by_dfs = build_with(order_by_dfs)
```

```go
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
```

```java
// Kahn: trả về thứ tự topo của 1..k, hoặc null nếu điều kiện tạo vòng.
static int[] orderByKahn(int k, int[][] conditions) {
    List<List<Integer>> next = new ArrayList<>();
    for (int i = 0; i <= k; i++) next.add(new ArrayList<>());
    int[] indegree = new int[k + 1];
    for (int[] c : conditions) {
        next.get(c[0]).add(c[1]);
        indegree[c[1]]++;
    }
    int[] order = new int[k];
    int tail = 0;
    for (int x = 1; x <= k; x++) if (indegree[x] == 0) order[tail++] = x;
    for (int head = 0; head < tail; head++)
        for (int y : next.get(order[head]))
            if (--indegree[y] == 0) order[tail++] = y;
    return tail == k ? order : null;
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
static int[] orderByDfs(int k, int[][] conditions) {
    List<List<Integer>> next = new ArrayList<>();
    for (int i = 0; i <= k; i++) next.add(new ArrayList<>());
    for (int[] c : conditions) next.get(c[0]).add(c[1]);
    int[] color = new int[k + 1]; // 0 trắng, 1 xám, 2 đen
    int[] order = new int[k];
    int filled = k; // điền từ cuối mảng lên = đảo danh sách "xong"
    // Tự giữ ngăn xếp: mỗi phần tử là {đỉnh, chỉ số hàng xóm kế tiếp}.
    for (int s = 1; s <= k; s++) {
        if (color[s] != 0) continue;
        color[s] = 1;
        Deque<int[]> stack = new ArrayDeque<>();
        stack.push(new int[] {s, 0});
        while (!stack.isEmpty()) {
            int[] top = stack.peek();
            int x = top[0];
            if (top[1] < next.get(x).size()) {
                int y = next.get(x).get(top[1]++);
                if (color[y] == 1) return null;
                if (color[y] == 0) {
                    color[y] = 1;
                    stack.push(new int[] {y, 0});
                }
            } else {
                color[x] = 2;
                order[--filled] = x;
                stack.pop();
            }
        }
    }
    return order;
}

static int[][] buildWith(BiFunction<Integer, int[][], int[]> order, int k, int[][] rowConditions, int[][] colConditions) {
    int[] rows = order.apply(k, rowConditions), cols = order.apply(k, colConditions);
    if (rows == null || cols == null) return new int[0][0];
    int[] row = new int[k + 1], col = new int[k + 1];
    for (int i = 0; i < k; i++) row[rows[i]] = i;
    for (int j = 0; j < k; j++) col[cols[j]] = j;
    int[][] matrix = new int[k][k];
    for (int x = 1; x <= k; x++) matrix[row[x]][col[x]] = x;
    return matrix;
}

static int[][] buildMatrix(int k, int[][] rowConditions, int[][] colConditions) {
    return buildWith(solution::orderByKahn, k, rowConditions, colConditions);
}

static int[][] buildMatrixByDfs(int k, int[][] rowConditions, int[][] colConditions) {
    return buildWith(solution::orderByDfs, k, rowConditions, colConditions);
}
```

```javascript
// Kahn: trả về thứ tự topo của 1..k, hoặc null nếu điều kiện tạo vòng.
function orderByKahn(k, conditions) {
  const next = Array.from({ length: k + 1 }, () => [])
  const indegree = new Array(k + 1).fill(0)
  for (const [a, b] of conditions) {
    next[a].push(b)
    indegree[b]++
  }
  const order = []
  for (let x = 1; x <= k; x++) if (indegree[x] === 0) order.push(x)
  for (let head = 0; head < order.length; head++) {
    for (const y of next[order[head]]) {
      if (--indegree[y] === 0) order.push(y)
    }
  }
  return order.length === k ? order : null
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
function orderByDfs(k, conditions) {
  const next = Array.from({ length: k + 1 }, () => [])
  for (const [a, b] of conditions) next[a].push(b)
  const color = new Array(k + 1).fill(0) // 0 trắng, 1 xám, 2 đen
  const done = []
  // Tự giữ ngăn xếp: mỗi phần tử là [đỉnh, chỉ số hàng xóm kế tiếp].
  for (let s = 1; s <= k; s++) {
    if (color[s] !== 0) continue
    const stack = [[s, 0]]
    color[s] = 1
    while (stack.length > 0) {
      const top = stack[stack.length - 1]
      const [x, i] = top
      if (i < next[x].length) {
        top[1]++
        const y = next[x][i]
        if (color[y] === 1) return null
        if (color[y] === 0) {
          color[y] = 1
          stack.push([y, 0])
        }
      } else {
        color[x] = 2
        done.push(x)
        stack.pop()
      }
    }
  }
  return done.reverse()
}

function buildWith(order) {
  return (k, rowConditions, colConditions) => {
    const rows = order(k, rowConditions)
    const cols = order(k, colConditions)
    if (rows === null || cols === null) return []
    const row = new Array(k + 1)
    const col = new Array(k + 1)
    rows.forEach((x, i) => (row[x] = i))
    cols.forEach((x, j) => (col[x] = j))
    const matrix = Array.from({ length: k }, () => new Array(k).fill(0))
    for (let x = 1; x <= k; x++) matrix[row[x]][col[x]] = x
    return matrix
  }
}

const buildMatrix = buildWith(orderByKahn)
const buildMatrixByDfs = buildWith(orderByDfs)
```

```php
// Kahn: trả về thứ tự topo của 1..k, hoặc null nếu điều kiện tạo vòng.
function orderByKahn(int $k, array $conditions): ?array {
    $next = array_fill(1, $k, []);
    $indegree = array_fill(1, $k, 0);
    foreach ($conditions as [$a, $b]) {
        $next[$a][] = $b;
        $indegree[$b]++;
    }
    $order = [];
    for ($x = 1; $x <= $k; $x++) if ($indegree[$x] === 0) $order[] = $x;
    for ($head = 0; $head < count($order); $head++) {
        foreach ($next[$order[$head]] as $y) {
            if (--$indegree[$y] === 0) $order[] = $y;
        }
    }
    return count($order) === $k ? $order : null;
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
function orderByDfs(int $k, array $conditions): ?array {
    $next = array_fill(1, $k, []);
    foreach ($conditions as [$a, $b]) $next[$a][] = $b;
    $color = array_fill(1, $k, 0); // 0 trắng, 1 xám, 2 đen
    $done = [];
    // Tự giữ ngăn xếp: mỗi phần tử là [đỉnh, chỉ số hàng xóm kế tiếp].
    for ($s = 1; $s <= $k; $s++) {
        if ($color[$s] !== 0) continue;
        $color[$s] = 1;
        $stack = [[$s, 0]];
        while ($stack) {
            $top = count($stack) - 1;
            [$x, $i] = $stack[$top];
            if ($i < count($next[$x])) {
                $stack[$top][1]++; // sửa thẳng trong mảng: $stack[$top] là bản sao nếu gán ra biến
                $y = $next[$x][$i];
                if ($color[$y] === 1) return null;
                if ($color[$y] === 0) {
                    $color[$y] = 1;
                    $stack[] = [$y, 0];
                }
            } else {
                $color[$x] = 2;
                $done[] = $x;
                array_pop($stack);
            }
        }
    }
    return array_reverse($done);
}

function buildWith(callable $order, int $k, array $rowConditions, array $colConditions): array {
    $rows = $order($k, $rowConditions);
    $cols = $order($k, $colConditions);
    if ($rows === null || $cols === null) return [];
    $row = array_flip($rows);
    $col = array_flip($cols);
    $matrix = array_fill(0, $k, array_fill(0, $k, 0));
    for ($x = 1; $x <= $k; $x++) $matrix[$row[$x]][$col[$x]] = $x;
    return $matrix;
}

function buildMatrix(int $k, array $rowConditions, array $colConditions): array {
    return buildWith('orderByKahn', $k, $rowConditions, $colConditions);
}

function buildMatrixByDfs(int $k, array $rowConditions, array $colConditions): array {
    return buildWith('orderByDfs', $k, $rowConditions, $colConditions);
}
```

```rust
// Kahn: trả về thứ tự topo của 1..k, hoặc None nếu điều kiện tạo vòng.
fn order_by_kahn(k: usize, conditions: &[Vec<i32>]) -> Option<Vec<usize>> {
    let mut next = vec![Vec::new(); k + 1];
    let mut indegree = vec![0; k + 1];
    for c in conditions {
        next[c[0] as usize].push(c[1] as usize);
        indegree[c[1] as usize] += 1;
    }
    let mut queue: VecDeque<usize> = (1..=k).filter(|&x| indegree[x] == 0).collect();
    let mut order = Vec::with_capacity(k);
    while let Some(x) = queue.pop_front() {
        order.push(x);
        for &y in &next[x] {
            indegree[y] -= 1;
            if indegree[y] == 0 {
                queue.push_back(y);
            }
        }
    }
    (order.len() == k).then_some(order)
}

// DFS ba màu: ghi số lúc nó xong, rồi đảo danh sách. Gặp màu xám là có vòng.
fn order_by_dfs(k: usize, conditions: &[Vec<i32>]) -> Option<Vec<usize>> {
    let mut next = vec![Vec::new(); k + 1];
    for c in conditions {
        next[c[0] as usize].push(c[1] as usize);
    }
    let mut color = vec![0u8; k + 1]; // 0 trắng, 1 xám, 2 đen
    let mut done = Vec::with_capacity(k);
    // Tự giữ ngăn xếp: mỗi phần tử là (đỉnh, chỉ số hàng xóm kế tiếp).
    for s in 1..=k {
        if color[s] != 0 {
            continue;
        }
        color[s] = 1;
        let mut stack = vec![(s, 0usize)];
        while let Some(&(x, i)) = stack.last() {
            if i < next[x].len() {
                stack.last_mut().unwrap().1 += 1;
                let y = next[x][i];
                if color[y] == 1 {
                    return None;
                }
                if color[y] == 0 {
                    color[y] = 1;
                    stack.push((y, 0));
                }
            } else {
                color[x] = 2;
                done.push(x);
                stack.pop();
            }
        }
    }
    done.reverse();
    Some(done)
}

type Order = fn(usize, &[Vec<i32>]) -> Option<Vec<usize>>;

fn build_with(order: Order, k: i32, row_conditions: &[Vec<i32>], col_conditions: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let k = k as usize;
    let (Some(rows), Some(cols)) = (order(k, row_conditions), order(k, col_conditions)) else {
        return vec![];
    };
    let mut row = vec![0; k + 1];
    let mut col = vec![0; k + 1];
    for (i, &x) in rows.iter().enumerate() {
        row[x] = i;
    }
    for (j, &x) in cols.iter().enumerate() {
        col[x] = j;
    }
    let mut matrix = vec![vec![0; k]; k];
    for x in 1..=k {
        matrix[row[x]][col[x]] = x as i32;
    }
    matrix
}

fn build_matrix(k: i32, row_conditions: Vec<Vec<i32>>, col_conditions: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    build_with(order_by_kahn, k, &row_conditions, &col_conditions)
}

fn build_matrix_by_dfs(k: i32, row_conditions: Vec<Vec<i32>>, col_conditions: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    build_with(order_by_dfs, k, &row_conditions, &col_conditions)
}
```

```text
7/7 ca đúng
```

## Misconceptions and common traps

- **Thinking rows and columns constrain each other.** With `k²` cells for `k` numbers, every number can always get its own row and column. The two sorting problems are fully separate.
- **Forgetting numbers with no conditions.** A number that appears in no condition still has to be in the matrix. Kahn must start from every number 1..k with in-degree 0, not only the numbers listed in the conditions.
- **Deduplicating conditions on one side only.** If a duplicate edge goes into the adjacency list but in-degree is counted once (or the other way round), the in-degree goes negative or never reaches 0. Counting both sides the same way makes duplicates harmless.
- **Off-by-one indices.** The numbers run from 1 to `k`, so the in-degree array and the adjacency list have size `k + 1`.
- **Returning `[[]]` instead of `[]`.** An empty matrix is a list with no rows.
- **Per language.**
  - In Go, `top := &stack[len(stack)-1]` points into the slice's backing array. A later `append` can move the slice to a new array, so update `top.i` **before** calling `append`.
  - In PHP, `$top = $stack[$i]` makes a copy, so modify `$stack[$i][1]++` directly.
  - The Java version fills the order from the end of the array instead of reversing a list.
  - The Rust version uses `let … else` to return empty as soon as either dimension has a cycle.

## Self-check questions

> [!question]- If the problem allowed two numbers to share a row, could a cycle ever have an answer?
> No. The condition is "strictly above", so a cycle `a₁ → a₂ → … → a₁` still demands `row[a₁] < row[a₁]`. Sharing rows does not help.

> [!question]- Why does the result matrix always have exactly one nonzero number in each row and each column?
> The row topological order is a permutation of 1..k, so each row index 0..k−1 goes to exactly one number. The same holds for columns. The matrix is therefore a permutation matrix.

> [!question]- What takes the most time when `k` = 400 and there are 2·10⁴ conditions?
> Initializing the `k × k` matrix, about 1.6·10⁵ cells. Each of the two topological sorts takes only about k + m ≈ 10⁴ steps.

## References

- [Build a Matrix With Conditions (LeetCode 2392)](https://leetcode.com/problems/build-a-matrix-with-conditions/)
- [Topological sorting (Wikipedia)](https://en.wikipedia.org/wiki/Topological_sorting)
- [Directed graphs, Algorithms 4th ed. (Sedgewick, Wayne)](https://algs4.cs.princeton.edu/42digraph/)
