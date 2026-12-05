---
title: "Island Perimeter"
description: "Compute the perimeter of one island on a grid by counting edges that face water, or by taking 4 edges per cell and subtracting 2 for every adjacent pair."
date: 2026-12-05
tags: [algorithms, neetcode, graph, grid]
type: problem
level: beginner
draft: false
lc: 463
lang: en
sources:
  - https://leetcode.com/problems/island-perimeter/
  - https://docs.python.org/3/library/sys.html#sys.setrecursionlimit
---

> [!tldr] Quick read
> - The perimeter is the number of **cell edges** that lie between a land cell and water (or the grid border). You don't need the island's shape, only an edge count.
> - The shortest approach: every land cell contributes 4 edges, and every pair of adjacent land cells removes 2. Looking only at the cell above and the cell to the left keeps each pair from being counted twice.
> - The graph approach: [[en/concepts/flood-fill|flood fill]] from one land cell, and every step into water or off the grid is one perimeter edge. Every approach is O(R·C).
> - The real trap: recursive DFS on a 100 × 100 snake-shaped island crashes Python with `RecursionError`. Use an explicit stack.

> [!info] Context
> LeetCode problem 463 (Easy), on [[en/posts/2026-11-26-neetcode-grid-traversal|station GRPH-01: Grid Traversal]] of **the NeetCode Line: Graphs**. The anchor problem [[en/problems/number-of-islands|Number of Islands]] counts islands; this one has exactly one island and asks how long its coastline is. You only need two-dimensional arrays and loops; flood fill is recapped on this page.

> [!abstract]- Quick glossary for this post (click to open)
> - A **grid** is a two-dimensional array of R rows and C columns; a `1` cell is land, a `0` cell is water. See [[en/concepts/grid-graph|Grid Graph]].
> - **Adjacent** means sharing an edge (up, down, left, right). Two cells that only touch at a corner are not adjacent.
> - A **lake** is water fully enclosed by the island. The problem guarantees there are none.
> - An **explicit stack** is an array you `push` and `pop` yourself instead of relying on the call stack of recursion. See [[en/concepts/recursion-depth-limit|Recursion Depth Limit]].

## Picture it first: fencing a garden of square beds

The garden is made of equal square beds placed side by side. I need a fence on every side of a bed that faces a ditch or the edge of the plot. Where two beds touch, the shared side needs no fence.

| Everyday life | Concept |
|---|---|
| A square bed | a land cell `1` |
| A ditch, or outside the plot | a `0` cell, or outside the grid |
| One fence panel as long as a bed's side | one unit of perimeter |
| Two touching beds save two panels | an adjacent pair subtracts 2 |
| Walking from bed to bed, fencing wherever you meet a ditch | flood fill, counting steps into water |

```mermaid
flowchart TB
  A["each new bed:<br/>put up 4 panels"]
  B["bed above is land?<br/>remove 2 shared panels"]
  C["bed to the left is land?<br/>remove 2 shared panels"]
  D["move to the next bed"]
  A --> B --> C --> D
```

## The problem: measuring an island's coastline

The grid has R rows and C columns, `1 ≤ R, C ≤ 100`, and every cell is 0 or 1. There is exactly one island (land cells connected in four directions), and it has no lakes. Return the island's perimeter, measured in cell edges. For example, an L-shaped island of three cells in a column plus one cell sticking out to the right at the bottom has perimeter 10. Original problem: [LeetCode 463](https://leetcode.com/problems/island-perimeter/).

I used to think I had to trace the coastline the way you'd draw an outline. It turns out no order is needed: the perimeter is a sum, and each cell edge decides on its own whether it is part of the coast.

## How it works

### Approach 1: 4 edges per cell, minus 2 per adjacent pair

Each land cell has 4 edges. When two land cells are adjacent, their shared edge lies inside the land, not on the coast, and it was counted twice (once for each cell). So the perimeter = 4 · (land cells) − 2 · (adjacent land pairs).

```mermaid
flowchart TB
  A["L-shaped island: 4 land cells<br/>4 × 4 = 16 edges"]
  B["3 adjacent pairs<br/>(2 vertical, 1 horizontal)"]
  C["each pair removes 2 edges<br/>16 − 3 × 2 = 10"]
  A --> B --> C
```

To subtract each pair only once, when scanning cell `(r, c)` I only look at the cell above `(r−1, c)` and the cell to the left `(r, c−1)`. A vertical pair is subtracted when scanning the lower cell, a horizontal pair when scanning the right cell. One pass over the grid: O(R·C) time, O(1) extra space.

### Approach 2: count the sides that face water

For each land cell, look at its four neighbors. A neighbor outside the grid or in the water means that side is coast, so add 1. This counts the definition of perimeter directly, also in O(R·C) time and O(1) extra space. The two approaches agree on every grid, including grids with several islands (where the result is the total perimeter of all islands); the tests compare them on 200 random grids.

### Approach 3: flood fill from one land cell

This is the graph view of the station: each land cell is a vertex, and adjacent cells are joined by an edge. Starting from the first land cell, [[en/concepts/flood-fill|flood fill]] with a stack. Standing on a cell and looking at a neighbor:

| Neighbor | What to do |
|---|---|
| outside the grid or water | add 1 to the perimeter |
| unmarked land | [[en/concepts/mark-on-enqueue\|mark it]], then push it onto the stack |
| marked land | skip it |

Each land cell is popped exactly once and looks in four directions, so each side facing water is counted exactly once. The cost is O(R·C) time (finding the first cell plus the fill) and O(R·C) space for the visited marks.

This approach is longer than approach 1 and no faster. It is worth knowing for two reasons: it counts **one** island only (if a problem had several islands and asked for the perimeter of the island containing cell X, only this approach would work), and it is where the recursion trap shows up.

### Measurement: a snake-shaped island and the recursion limit

A 100 × 100 snake island: even rows are all land, and each odd row has a single connecting cell at the border, alternating sides. The island has 5,050 land cells joined into one long path, with perimeter 4 · 5,050 − 2 · 5,049 = 10,102. Recursive DFS follows that path thousands of calls deep. The Python version includes a recursive function to try it:

```text
recursive, plus sign: 12
recursive, snake 100 × 100: RecursionError
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

Python's default limit is 1,000 nested calls. None of the three approaches in the code recurses, so all of them handle the snake in every language.

## Runnable example

[TypeScript](../code/neetcode-island-perimeter/solution.ts) · [Python](../code/neetcode-island-perimeter/solution.py) · [Go](../code/neetcode-island-perimeter/solution.go) · [Java](../code/neetcode-island-perimeter/solution.java) · [JavaScript](../code/neetcode-island-perimeter/solution.js) · [PHP](../code/neetcode-island-perimeter/solution.php) · [Rust](../code/neetcode-island-perimeter/solution.rs)

Each file implements all three approaches and checks 8 cases: one cell, one cell next to water, a 2 × 2 block, a plus sign, a single row, an L shape, the 100 × 100 snake (all three approaches must return 10,102), and 200 random multi-island grids where approaches 1 and 2 must agree. Below are approaches 1 and 3; approach 2 is in the files.

```ts
// Approach 1: each land cell adds 4 edges, each adjacent land pair removes 2.
function perimeterByCount(grid: number[][]): number {
  let perimeter = 0
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== 1) continue
      perimeter += 4
      if (r > 0 && grid[r - 1][c] === 1) perimeter -= 2 // pair with the cell above
      if (c > 0 && grid[r][c - 1] === 1) perimeter -= 2 // pair with the cell to the left
    }
  }
  return perimeter
}

// Approach 3: flood fill from the first land cell with an explicit stack.
// Every step into water or off the grid is one perimeter edge.
function perimeterByDfs(grid: number[][]): number {
  const rows = grid.length, cols = grid[0].length
  const seen = new Uint8Array(rows * cols)
  let start = -1
  for (let i = 0; i < rows * cols && start < 0; i++) {
    if (grid[Math.floor(i / cols)][i % cols] === 1) start = i
  }
  if (start < 0) return 0
  const stack = [start]
  seen[start] = 1
  let perimeter = 0
  while (stack.length > 0) {
    const cell = stack.pop()!
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === 0) {
        perimeter++
      } else if (!seen[nr * cols + nc]) {
        seen[nr * cols + nc] = 1 // mark on push
        stack.push(nr * cols + nc)
      }
    }
  }
  return perimeter
}
```
```python
def perimeter_by_count(grid):
    """Each land cell adds 4 edges, each adjacent land pair removes 2."""
    perimeter = 0
    for r, row in enumerate(grid):
        for c, cell in enumerate(row):
            if cell != 1:
                continue
            perimeter += 4
            if r > 0 and grid[r - 1][c] == 1:  # pair with the cell above
                perimeter -= 2
            if c > 0 and row[c - 1] == 1:  # pair with the cell to the left
                perimeter -= 2
    return perimeter

def perimeter_by_dfs(grid):
    """Flood fill from the first land cell with an explicit stack."""
    rows, cols = len(grid), len(grid[0])
    start = next(((r, c) for r in range(rows) for c in range(cols) if grid[r][c] == 1), None)
    if start is None:
        return 0
    seen = {start}
    stack = [start]
    perimeter = 0
    while stack:
        r, c = stack.pop()
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if not (0 <= nr < rows and 0 <= nc < cols) or grid[nr][nc] == 0:
                perimeter += 1
            elif (nr, nc) not in seen:
                seen.add((nr, nc))  # mark on push
                stack.append((nr, nc))
    return perimeter
```
```go
// Approach 1: each land cell adds 4 edges, each adjacent land pair removes 2.
func perimeterByCount(grid [][]int) int {
	perimeter := 0
	for r := range grid {
		for c := range grid[r] {
			if grid[r][c] != 1 {
				continue
			}
			perimeter += 4
			if r > 0 && grid[r-1][c] == 1 { // pair with the cell above
				perimeter -= 2
			}
			if c > 0 && grid[r][c-1] == 1 { // pair with the cell to the left
				perimeter -= 2
			}
		}
	}
	return perimeter
}

func isWater(grid [][]int, r, c int) bool {
	return r < 0 || r >= len(grid) || c < 0 || c >= len(grid[0]) || grid[r][c] == 0
}

// Approach 3: flood fill from the first land cell with an explicit stack.
func perimeterByDfs(grid [][]int) int {
	rows, cols := len(grid), len(grid[0])
	seen := make([]bool, rows*cols)
	start := -1
	for i := 0; i < rows*cols && start < 0; i++ {
		if grid[i/cols][i%cols] == 1 {
			start = i
		}
	}
	if start < 0 {
		return 0
	}
	stack := []int{start}
	seen[start] = true
	perimeter := 0
	for len(stack) > 0 {
		cell := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		r, c := cell/cols, cell%cols
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if isWater(grid, nr, nc) {
				perimeter++
			} else if !seen[nr*cols+nc] {
				seen[nr*cols+nc] = true // mark on push
				stack = append(stack, nr*cols+nc)
			}
		}
	}
	return perimeter
}
```
```java
// Approach 1: each land cell adds 4 edges, each adjacent land pair removes 2.
static int perimeterByCount(int[][] grid) {
    int perimeter = 0;
    for (int r = 0; r < grid.length; r++) {
        for (int c = 0; c < grid[r].length; c++) {
            if (grid[r][c] != 1) continue;
            perimeter += 4;
            if (r > 0 && grid[r - 1][c] == 1) perimeter -= 2; // pair with the cell above
            if (c > 0 && grid[r][c - 1] == 1) perimeter -= 2; // pair with the cell to the left
        }
    }
    return perimeter;
}

static boolean isWater(int[][] grid, int r, int c) {
    return r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] == 0;
}

// Approach 3: flood fill from the first land cell with an explicit stack.
static int perimeterByDfs(int[][] grid) {
    int rows = grid.length, cols = grid[0].length;
    boolean[] seen = new boolean[rows * cols];
    int start = -1;
    for (int i = 0; i < rows * cols && start < 0; i++) {
        if (grid[i / cols][i % cols] == 1) start = i;
    }
    if (start < 0) return 0;
    ArrayDeque<Integer> stack = new ArrayDeque<>();
    stack.push(start);
    seen[start] = true;
    int perimeter = 0;
    while (!stack.isEmpty()) {
        int cell = stack.pop();
        int r = cell / cols, c = cell % cols;
        for (int[] d : DIRS) {
            int nr = r + d[0], nc = c + d[1];
            if (isWater(grid, nr, nc)) {
                perimeter++;
            } else if (!seen[nr * cols + nc]) {
                seen[nr * cols + nc] = true; // mark on push
                stack.push(nr * cols + nc);
            }
        }
    }
    return perimeter;
}
```
```javascript
// Approach 1: each land cell adds 4 edges, each adjacent land pair removes 2.
function perimeterByCount(grid) {
  let perimeter = 0
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== 1) continue
      perimeter += 4
      if (r > 0 && grid[r - 1][c] === 1) perimeter -= 2 // pair with the cell above
      if (c > 0 && grid[r][c - 1] === 1) perimeter -= 2 // pair with the cell to the left
    }
  }
  return perimeter
}

// Approach 3: flood fill from the first land cell with an explicit stack.
// Every step into water or off the grid is one perimeter edge.
function perimeterByDfs(grid) {
  const rows = grid.length, cols = grid[0].length
  const seen = new Uint8Array(rows * cols)
  let start = -1
  for (let i = 0; i < rows * cols && start < 0; i++) {
    if (grid[Math.floor(i / cols)][i % cols] === 1) start = i
  }
  if (start < 0) return 0
  const stack = [start]
  seen[start] = 1
  let perimeter = 0
  while (stack.length > 0) {
    const cell = stack.pop()
    const r = Math.floor(cell / cols), c = cell % cols
    for (const [dr, dc] of DIRS) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === 0) {
        perimeter++
      } else if (!seen[nr * cols + nc]) {
        seen[nr * cols + nc] = 1 // mark on push
        stack.push(nr * cols + nc)
      }
    }
  }
  return perimeter
}
```
```php
// Approach 1: each land cell adds 4 edges, each adjacent land pair removes 2.
function perimeterByCount(array $grid): int {
    $perimeter = 0;
    foreach ($grid as $r => $row) {
        foreach ($row as $c => $cell) {
            if ($cell !== 1) continue;
            $perimeter += 4;
            if ($r > 0 && $grid[$r - 1][$c] === 1) $perimeter -= 2; // pair with the cell above
            if ($c > 0 && $row[$c - 1] === 1) $perimeter -= 2;      // pair with the cell to the left
        }
    }
    return $perimeter;
}

function isWater(array $grid, int $r, int $c): bool {
    return $r < 0 || $r >= count($grid) || $c < 0 || $c >= count($grid[0]) || $grid[$r][$c] === 0;
}

// Approach 3: flood fill from the first land cell with an explicit stack.
function perimeterByDfs(array $grid): int {
    $rows = count($grid);
    $cols = count($grid[0]);
    $start = -1;
    for ($i = 0; $i < $rows * $cols && $start < 0; $i++) {
        if ($grid[intdiv($i, $cols)][$i % $cols] === 1) $start = $i;
    }
    if ($start < 0) return 0;
    $seen = [$start => true];
    $stack = [$start];
    $perimeter = 0;
    while ($stack) {
        $cell = array_pop($stack);
        $r = intdiv($cell, $cols);
        $c = $cell % $cols;
        foreach (DIRS as [$dr, $dc]) {
            $nr = $r + $dr;
            $nc = $c + $dc;
            if (isWater($grid, $nr, $nc)) {
                $perimeter++;
            } elseif (!isset($seen[$nr * $cols + $nc])) {
                $seen[$nr * $cols + $nc] = true; // mark on push
                $stack[] = $nr * $cols + $nc;
            }
        }
    }
    return $perimeter;
}
```
```rust
// Approach 1: each land cell adds 4 edges, each adjacent land pair removes 2.
fn perimeter_by_count(grid: &[Vec<i32>]) -> i32 {
    let mut perimeter = 0;
    for r in 0..grid.len() {
        for c in 0..grid[r].len() {
            if grid[r][c] != 1 {
                continue;
            }
            perimeter += 4;
            if r > 0 && grid[r - 1][c] == 1 {
                perimeter -= 2; // pair with the cell above
            }
            if c > 0 && grid[r][c - 1] == 1 {
                perimeter -= 2; // pair with the cell to the left
            }
        }
    }
    perimeter
}

// Returns Some(cell index) if (r, c) is land, None if it is water or off the grid.
fn land_at(grid: &[Vec<i32>], r: i32, c: i32) -> Option<(usize, usize)> {
    if r < 0 || c < 0 || r as usize >= grid.len() || c as usize >= grid[0].len() {
        return None;
    }
    let (r, c) = (r as usize, c as usize);
    if grid[r][c] == 1 { Some((r, c)) } else { None }
}

// Approach 3: flood fill from the first land cell with an explicit stack.
fn perimeter_by_dfs(grid: &[Vec<i32>]) -> i32 {
    let (rows, cols) = (grid.len(), grid[0].len());
    let start = match (0..rows * cols).find(|&i| grid[i / cols][i % cols] == 1) {
        Some(i) => (i / cols, i % cols),
        None => return 0,
    };
    let mut seen = vec![false; rows * cols];
    seen[start.0 * cols + start.1] = true;
    let mut stack = vec![start];
    let mut perimeter = 0;
    while let Some((r, c)) = stack.pop() {
        for (dr, dc) in DIRS {
            match land_at(grid, r as i32 + dr, c as i32 + dc) {
                None => perimeter += 1,
                Some((nr, nc)) => {
                    if !seen[nr * cols + nc] {
                        seen[nr * cols + nc] = true; // mark on push
                        stack.push((nr, nc));
                    }
                }
            }
        }
    }
    perimeter
}
```

```text
8/8 cases passed
```

All seven languages print the same line.

## Misconceptions and common traps

- **Subtracting 2 for all four neighbors.** If every cell subtracts 2 for each land neighbor, each pair is subtracted twice (4 instead of 2). Look only up and left, or subtract 1 per land neighbor.
- **Forgetting the border.** A land cell in row 0 still has a coastal top edge. Check the index before reading `grid[r-1][c]`: in Python, `r = 0` reads `grid[-1]`, the last row, which raises no error and gives a wrong answer.
- **Counting land cells and multiplying by 4.** That is only right when no two land cells are adjacent.
- **Recursive DFS on a long island.** Python stops at 1,000 levels; the 5,050-cell snake goes far beyond that. JavaScript and Java tolerate deeper recursion but still have a ceiling. Use an explicit stack, as the code does.
- **Marking on pop instead of on push.** In approach 3 a cell can be pushed several times; if you count edges every time it is popped, the perimeter is counted more than once. Mark it at `push` time.
- **PHP comparing a string and a number with `===`.** A grid read from JSON or `explode` may hold `"1"` rather than `1`; `$cell !== 1` is then always true and the perimeter comes out as 0.

## Self-check questions

> [!question]- Why does 4·land − 2·pairs hold for every island shape, even a jagged one?
> Every edge of a land cell either faces water or the border (coast), or faces another land cell. The second kind appears exactly twice in 4·land, once for each cell of the pair. Subtracting 2·pairs removes exactly those, and what remains is the coastal edges.

> [!question]- If the island could contain lakes, which approach would still be right?
> All three count edges that face water, so lake shores would be included too. If the problem wanted only the outer coast, you would first flood the water in from the border, then count only edges facing that water, the same idea as [[en/problems/surrounded-regions|Surrounded Regions]].

> [!question]- Approach 3 uses O(R·C) space. Can you keep O(1) and still count one island only?
> You can mark cells in the grid itself (turn 1 into 2) instead of using a separate array, but the stack can still hold O(R·C) cells. If the problem guarantees a single island, approach 1 is already O(1).

## References

- [Island Perimeter (LeetCode 463)](https://leetcode.com/problems/island-perimeter/)
- [Python `sys.setrecursionlimit`](https://docs.python.org/3/library/sys.html#sys.setrecursionlimit): the default limit and why raising it carelessly is a bad idea.
