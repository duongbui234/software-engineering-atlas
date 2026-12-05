---
title: "Minimum Path Sum"
description: "Find the smallest sum along a path through a grid that only moves right or down, with a table that takes the min of the cell above and the cell on the left."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, grid]
level: intermediate
draft: false
type: problem
lc: 64
lang: en
sources:
  - https://leetcode.com/problems/minimum-path-sum/
  - https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm
  - https://en.wikipedia.org/wiki/Topological_sorting
  - https://www.php.net/manual/en/language.references.pass.php
---

> [!tldr] Quick read
> - Same template as [[en/problems/unique-paths|Unique Paths]], but each cell has a cost and I look for the **smallest sum**: `best[r][c] = grid[r][c] + min(best[r-1][c], best[r][c-1])`.
> - The border is a running sum: row 0 can only be entered from the left, column 0 only from above.
> - Picking the cheaper neighbor at each step (greedy) is wrong. On the grid `[[1,2,9],[5,9,9],[1,1,1]]` greedy gives 22, the answer is 9.
> - One array of length n is enough: O(m·n) time, O(n) memory. Writing straight into the grid takes O(1) extra memory but ruins the caller's input.
> - Dijkstra also gets it right but is overkill: moving only down and right, the grid has no cycles, so row order is enough. On a 200 × 200 grid the one-row version takes 0.23 ms and Dijkstra 8.46 ms.

> [!info] Context
> LeetCode 64 belongs to [[en/posts/2026-11-27-neetcode-grid-two-strings|station DP-05: Grids and Two Strings]] on **the NeetCode Line: Dynamic Programming**. [[en/problems/unique-paths|Unique Paths]] counts paths with addition. This problem keeps the grid and the two directions, and only changes the combining step to `min` plus the cost of the current cell. All you need is 2-D arrays and nested loops.

> [!abstract]- Quick glossary for this post (click to open)
> - An m × n grid has m rows and n columns. Cell (r, c) sits in row r, column c, counting from 0, and has a non-negative cost `grid[r][c]`.
> - [[en/concepts/grid-path-dp|Grid Path DP]] assigns one value to each cell and computes it from the cells that can step into it.
> - [[en/concepts/memoization|Memoization]] saves the answer for a cell the first time it is asked.
> - [[en/concepts/rolling-state|Rolling state]] reuses one array for every row.
> - **Greedy** means picking the best step right now without considering what it leads to later.
> - [[en/concepts/dijkstra|Dijkstra]] finds shortest paths on a graph with non-negative weights using a priority queue. It works even when the graph has cycles.
> - A **sentinel** is a very large number (infinity, `Integer.MAX_VALUE`) placed in a cell that has no path yet, so `min` never picks it.

## Picture it first: toll booths in a grid neighborhood

The courier still goes from the northwest corner to the southeast corner, one block east or south per move. This time every intersection has a toll booth, including the starting one and the destination. Standing at an intersection, I ask: what is the cheapest way to get here? The last move came from the north or from the west, so the answer is the toll here plus the cheaper of those two.

| Everyday life | Concept |
|---|---|
| The toll at the intersection in row r, column c | `grid[r][c]` |
| The cheapest total toll to reach that intersection | `best[r][c]`, or `row[c]` in the one-row version |
| Arriving from the north or the west, taking the cheaper route | `min(above, left)` |
| The north or west edge street | Row 0 and column 0: a running sum, only one way in |
| At each intersection, only looking at the cheaper next booth | Greedy, which can be wrong |
| Copying the city's toll book onto paper before writing totals | Not overwriting the input grid |

```mermaid
flowchart TB
  A["Above: cheapest 7"]
  B["Left: cheapest 4"]
  C["Cell (r, c), cost 3:<br/>3 + min(7, 4) = 7"]
  A --> C
  B --> C
```

## The problem: the cheapest route that only moves right and down

You get a grid `grid` with m rows and n columns, 1 ≤ m, n ≤ 200, where each cell is an integer from 0 to 200. Go from the top-left cell to the bottom-right cell, moving one cell right or down per step. The sum of a path is the sum of every cell it passes through, including the first and the last. Return the smallest sum. Every path passes through exactly m + n − 1 cells, so the answer never exceeds 399 · 200 = 79,800. A 32-bit `int` is enough. For example, the grid `[[2,4,1],[1,7,3],[5,1,2]]` has answer 11: down twice, then right twice, 2 + 1 + 5 + 1 + 2. [Original LeetCode 64 problem](https://leetcode.com/problems/minimum-path-sum/)

I once planned to solve it by looking at the two neighbors of each cell and moving to the cheaper one. That is fast and looks reasonable, until a cheap cell leads into an area full of expensive ones.

## How it works

### Where greedy goes wrong

Take the grid `[[1,2,9],[5,9,9],[1,1,1]]`. At the start, the right neighbor is 2 and the one below is 5, so greedy moves right. From the 2, every path has to pass through at least one 9, so even the best route costs 1 + 2 + 9 + 1 + 1 = 14. Greedy does worse: at the 2 it sees two equal 9s, moves right, and then has to pass through another 9, for 1 + 2 + 9 + 9 + 1 = 22. The best path goes straight down column 0 and then right along the last row: 1 + 5 + 1 + 1 + 1 = 9. The decision at the very first cell depends on the whole rest of the grid, so every option has to be considered, or memoized.

### Brute force, then memoizing by cell

`cost(r, c)` returns the smallest sum from (r, c) to the goal: at the goal it is `grid[r][c]`, otherwise `grid[r][c]` plus the min of the two directions that stay inside the grid. Without memoization the number of calls grows exponentially: on a 13 × 13 grid, the brute-force version enters the function 10,400,599 times and takes 73.5 ms. The cheapest total from (r, c) to the goal does not depend on the path that reached (r, c), so storing it per cell computes each cell once: O(m·n) time and memory.

### A table from the start corner, then one row

Flip it around: `best[r][c]` is the smallest sum from the start to (r, c), including `grid[r][c]`. Cell (0, 0) is `grid[0][0]`. Row 0 can only be entered from the left: `best[0][c] = best[0][c-1] + grid[0][c]`. Column 0 is the same from above. Every other cell takes `grid[r][c] + min(above, left)`.

```mermaid
flowchart TB
  A["3 × 3 grid<br/>2 4 1 / 1 7 3 / 5 1 2"]
  B["Row 0: 2 6 7"]
  C["Row 1: 3 10 10"]
  D["Row 2: 8 9 11"]
  E["Answer: last cell = 11"]
  A --> B --> C --> D --> E
```

The one-row version keeps an array `row` of length n: `row[0] = 0`, every other cell a sentinel (infinity). For each row, `row[0] += grid[r][0]`, then for c from 1 on, `row[c] = min(row[c], row[c-1]) + grid[r][c]`. Before the write, `row[c]` is the cell above. `row[c-1]` is already the cell on the left in the current row. In the first row, the sentinel in `row[c]` loses to `row[c-1]`, so row 0 becomes a running sum with no special branch.

### Writing over the input grid

You can add straight into `grid[r][c]` instead of using a new array: O(1) extra memory. The price is that the caller loses the original grid. Python, JavaScript, TypeScript, Java and Go pass arrays by reference (Go passes a slice header that points at the same array), so the function changes the caller's grid. Rust makes you write `&mut` explicitly. PHP is the opposite: arrays are passed by value and copied on write, so the PHP "in-place" version only changes its own copy. The test files call this version on a copy, and check that the original grid is untouched after calling the other versions.

### Why Dijkstra is not needed

Treat each cell as a vertex, with edges to the right and lower cells weighted by the cost of the cell they enter, and the problem becomes a shortest path. [[en/concepts/dijkstra|Dijkstra]] solves it, since the weights are non-negative. But Dijkstra needs a priority queue because it does not know in advance which vertex is settled. Here every edge goes down or right, so the graph has no cycles, and row order is a [[en/concepts/topological-sort|topological order]]: every cell is computed after every cell that leads into it. I measured on a random 200 × 200 grid, median of 21 runs:

| Approach | Time | Extra memory |
|---|---|---|
| Brute force | exponential (13 × 13: 73.5 ms) | O(m + n) stack |
| Memoizing by cell | O(m·n) | O(m·n) |
| One row | O(m·n), 200 × 200: 0.23 ms | O(n) |
| Writing over the grid | O(m·n) | O(1), but changes the input |
| Dijkstra with a binary heap | O(m·n·log(m·n)), 200 × 200: 8.46 ms | O(m·n) |

Both give the same answer, 19,697. If the robot could move in all four directions, the grid would have cycles and only then would Dijkstra be needed, as in [[en/problems/swim-in-rising-water|Swim in Rising Water]].

## Runnable example

[TypeScript](../code/neetcode-minimum-path-sum/solution.ts) · [Python](../code/neetcode-minimum-path-sum/solution.py) · [Go](../code/neetcode-minimum-path-sum/solution.go) · [Java](../code/neetcode-minimum-path-sum/solution.java) · [JavaScript](../code/neetcode-minimum-path-sum/solution.js) · [PHP](../code/neetcode-minimum-path-sum/solution.php) · [Rust](../code/neetcode-minimum-path-sum/solution.rs)

```ts
// What is the cheapest cost from cell (r, c) to the goal?
function minMemo(grid: Grid): number {
  const m = grid.length, n = grid[0].length
  const cache = new Map<number, number>()
  function cost(r: number, c: number): number {
    if (r === m - 1 && c === n - 1) return grid[r][c]
    const key = r * n + c
    const saved = cache.get(key)
    if (saved !== undefined) return saved
    let best = Infinity
    if (r + 1 < m) best = Math.min(best, cost(r + 1, c))
    if (c + 1 < n) best = Math.min(best, cost(r, c + 1))
    cache.set(key, grid[r][c] + best)
    return grid[r][c] + best
  }
  return cost(0, 0)
}

// One row: row[c] is the smallest sum from the start corner to cell (r, c).
function minRow(grid: Grid): number {
  const n = grid[0].length
  const row = Array(n).fill(Infinity)
  row[0] = 0
  for (const line of grid) {
    row[0] += line[0]
    for (let c = 1; c < n; c++) row[c] = Math.min(row[c], row[c - 1]) + line[c]
  }
  return row[n - 1]
}
```

```python
def min_memo(grid):
    m, n = len(grid), len(grid[0])

    @lru_cache(maxsize=None)
    def cost(r, c):
        if r == m - 1 and c == n - 1:
            return grid[r][c]
        best = math.inf
        if r + 1 < m:
            best = min(best, cost(r + 1, c))
        if c + 1 < n:
            best = min(best, cost(r, c + 1))
        return grid[r][c] + best

    return cost(0, 0)


def min_row(grid):
    n = len(grid[0])
    row = [math.inf] * n
    row[0] = 0
    for line in grid:
        row[0] += line[0]
        for c in range(1, n):
            row[c] = min(row[c], row[c - 1]) + line[c]
    return row[n - 1]
```

```go
func minMemo(grid [][]int) int {
	m, n := len(grid), len(grid[0])
	cache := make([]int, m*n)
	for i := range cache {
		cache[i] = -1
	}
	var cost func(r, c int) int
	cost = func(r, c int) int {
		if r == m-1 && c == n-1 {
			return grid[r][c]
		}
		if cache[r*n+c] >= 0 {
			return cache[r*n+c]
		}
		best := math.MaxInt
		if r+1 < m {
			best = min(best, cost(r+1, c))
		}
		if c+1 < n {
			best = min(best, cost(r, c+1))
		}
		cache[r*n+c] = grid[r][c] + best
		return cache[r*n+c]
	}
	return cost(0, 0)
}

func minRow(grid [][]int) int {
	n := len(grid[0])
	row := make([]int, n)
	for c := 1; c < n; c++ {
		row[c] = math.MaxInt / 2
	}
	for _, line := range grid {
		row[0] += line[0]
		for c := 1; c < n; c++ {
			row[c] = min(row[c], row[c-1]) + line[c]
		}
	}
	return row[n-1]
}
```

```java
static int minMemo(int[][] grid) {
    int[] cache = new int[grid.length * grid[0].length];
    Arrays.fill(cache, -1);
    return cost(grid, 0, 0, cache);
}

static int cost(int[][] grid, int r, int c, int[] cache) {
    int m = grid.length, n = grid[0].length;
    if (r == m - 1 && c == n - 1) return grid[r][c];
    if (cache[r * n + c] >= 0) return cache[r * n + c];
    int best = Integer.MAX_VALUE;
    if (r + 1 < m) best = Math.min(best, cost(grid, r + 1, c, cache));
    if (c + 1 < n) best = Math.min(best, cost(grid, r, c + 1, cache));
    return cache[r * n + c] = grid[r][c] + best;
}

static int minRow(int[][] grid) {
    int n = grid[0].length;
    int[] row = new int[n];
    Arrays.fill(row, 1, n, Integer.MAX_VALUE);
    for (int[] line : grid) {
        row[0] += line[0];
        for (int c = 1; c < n; c++) row[c] = Math.min(row[c], row[c - 1]) + line[c];
    }
    return row[n - 1];
}
```

```javascript
// What is the cheapest cost from cell (r, c) to the goal?
function minMemo(grid) {
  const m = grid.length, n = grid[0].length
  const cache = new Map()
  function cost(r, c) {
    if (r === m - 1 && c === n - 1) return grid[r][c]
    const key = r * n + c
    const saved = cache.get(key)
    if (saved !== undefined) return saved
    let best = Infinity
    if (r + 1 < m) best = Math.min(best, cost(r + 1, c))
    if (c + 1 < n) best = Math.min(best, cost(r, c + 1))
    cache.set(key, grid[r][c] + best)
    return grid[r][c] + best
  }
  return cost(0, 0)
}

// One row: row[c] is the smallest sum from the start corner to cell (r, c).
function minRow(grid) {
  const n = grid[0].length
  const row = Array(n).fill(Infinity)
  row[0] = 0
  for (const line of grid) {
    row[0] += line[0]
    for (let c = 1; c < n; c++) row[c] = Math.min(row[c], row[c - 1]) + line[c]
  }
  return row[n - 1]
}
```

```php
function minMemo(array $grid): int {
    $m = count($grid);
    $n = count($grid[0]);
    $cache = [];
    $cost = function (int $r, int $c) use (&$cost, &$cache, $grid, $m, $n): int {
        if ($r === $m - 1 && $c === $n - 1) return $grid[$r][$c];
        $key = $r * $n + $c;
        if (isset($cache[$key])) return $cache[$key];
        $best = PHP_INT_MAX;
        if ($r + 1 < $m) $best = min($best, $cost($r + 1, $c));
        if ($c + 1 < $n) $best = min($best, $cost($r, $c + 1));
        return $cache[$key] = $grid[$r][$c] + $best;
    };
    return $cost(0, 0);
}

function minRow(array $grid): int {
    $n = count($grid[0]);
    $row = array_fill(0, $n, PHP_INT_MAX);
    $row[0] = 0;
    foreach ($grid as $line) {
        $row[0] += $line[0];
        for ($c = 1; $c < $n; $c++) $row[$c] = min($row[$c], $row[$c - 1]) + $line[$c];
    }
    return $row[$n - 1];
}
```

```rust
fn min_memo(grid: &[Vec<i32>]) -> i32 {
    fn cost(grid: &[Vec<i32>], r: usize, c: usize, cache: &mut Vec<Option<i32>>) -> i32 {
        let (m, n) = (grid.len(), grid[0].len());
        if r == m - 1 && c == n - 1 {
            return grid[r][c];
        }
        if let Some(saved) = cache[r * n + c] {
            return saved;
        }
        let mut best = i32::MAX;
        if r + 1 < m {
            best = best.min(cost(grid, r + 1, c, cache));
        }
        if c + 1 < n {
            best = best.min(cost(grid, r, c + 1, cache));
        }
        cache[r * n + c] = Some(grid[r][c] + best);
        grid[r][c] + best
    }
    let mut cache = vec![None; grid.len() * grid[0].len()];
    cost(grid, 0, 0, &mut cache)
}

fn min_row(grid: &[Vec<i32>]) -> i32 {
    let n = grid[0].len();
    let mut row = vec![i32::MAX; n];
    row[0] = 0;
    for line in grid {
        row[0] += line[0];
        for c in 1..n {
            row[c] = row[c].min(row[c - 1]) + line[c];
        }
    }
    row[n - 1]
}
```

The tabs show the memoized version and the one-row version. The downloadable files also contain the version that writes over the grid and the brute force. The TypeScript file adds greedy and Dijkstra for the measurements. Each file runs 9 cases. Eight have known answers: two 3 × 3 grids (one of them fools greedy), a 1 × 1 grid of 0, a single row, a single column, a 200 × 200 grid of all 200 (answer 79,800), a 200 × 200 grid of all 0 and a 4 × 4 grid with a winding path. Each case also checks that the input grid is unchanged. The ninth compares three approaches with brute force on 300 random grids up to 7 × 7 with values 0 to 9 (generated with Park–Miller). The program output stays in Vietnamese: "ca đúng" means "cases passed", "tham lam" means "greedy", "đáp án" means "answer", "vét cạn … lượt gọi" means "brute force … calls" and "một hàng" means "one row".

```text
9/9 ca đúng
Tham lam trên ca thứ hai: 22, đáp án 9
Lưới 13×13: vét cạn 10400599 lượt gọi, 73.5 ms
Lưới 200×200: một hàng 0.23 ms, Dijkstra 8.46 ms, cùng đáp án 19697
```

## Misconceptions and common traps

- **Going greedy on the cheaper neighbor.** Wrong, as the grid above shows. A cheap choice early on can lead into an expensive area.
- **Forgetting to add the start or the goal.** The sum counts every cell on the path, both ends included. The grid `[[0]]` has answer 0, the grid `[[5]]` has answer 5.
- **Setting the border to 0 or to `grid[0][c]`.** Row 0 is a running sum, not each cell's own value.
- **Adding to the sentinel before taking the min.** In Java, `Integer.MAX_VALUE + 5` wraps to a very negative number, and `min` picks it. Take the min first and then add, as in `min(row[c], row[c-1]) + grid[r][c]`, and the sentinel always loses. Go uses `math.MaxInt / 2` for extra headroom. JavaScript and Python use `Infinity`/`math.inf`, which do not overflow.
- **Writing over the grid without telling the caller.** The function works once, then a second call on the same grid returns a wrong number. PHP is the exception, because PHP arrays are copied on write.
- **Reaching for Dijkstra on reflex because it says "shortest path".** It is correct but about 37 times slower on a 200 × 200 grid. Dijkstra is only needed when the allowed moves create cycles.
- **Python recursion.** The memoized version goes at most m + n − 1 ≈ 399 calls deep, below the default limit of 1000. A larger grid would need the one-row version.

## Self-check questions

> [!question]- Why does the one-row version need no special branch for row 0?
> `row[c]` starts as an infinite sentinel, so in the first row `min(row[c], row[c-1])` always picks `row[c-1]`, the cell on the left. That is exactly the running sum.

> [!question]- What is the answer for the grid `[[1, 3], [1, 5], [4, 2]]`?
> Row 0: 1, 4. Row 1: 2, min(4, 2) + 5 = 7. Row 2: 6, min(7, 6) + 2 = 8. The answer is 8.

> [!question]- If some cells were negative, would the table still be right? What about Dijkstra?
> The table would still be right, because it only relies on the topological order of the grid, not on the sign of the weights. Dijkstra can be wrong with negative weights.

> [!question]- To print the cheapest path itself, what do you need to keep?
> The whole `best` table, or a table recording whether each cell came from above or from the left. From the goal, walk back to the neighbor with the smaller `best` until you reach the start corner. The one-row version does not keep enough information for this.

## References

- [LeetCode 64: Minimum Path Sum](https://leetcode.com/problems/minimum-path-sum/)
- [Dijkstra's algorithm (Wikipedia)](https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm)
- [Topological sorting (Wikipedia)](https://en.wikipedia.org/wiki/Topological_sorting)
- [PHP: passing by reference and by value](https://www.php.net/manual/en/language.references.pass.php)
