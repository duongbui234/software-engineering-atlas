---
title: "Unique Paths II"
description: "Count paths on a grid with obstacles using a table that adds the cell above to the cell on the left, where every blocked cell is 0."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, grid]
level: intermediate
draft: false
type: problem
lc: 63
lang: en
sources:
  - https://leetcode.com/problems/unique-paths-ii/
  - https://doc.rust-lang.org/std/primitive.i32.html#method.wrapping_add
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2
  - https://www.php.net/manual/en/language.types.integer.php#language.types.integer.overflow
---

> [!tldr] Quick read
> - It is still [[en/problems/unique-paths|Unique Paths]]: each cell is the cell above plus the cell on the left. The only difference is that **a blocked cell is 0**, because no path goes through it.
> - The biggest trap is the border. Row 0 and column 0 are no longer all 1: after the first obstacle on the border, every cell beyond it is 0. If the start or the goal is blocked, the answer is 0.
> - One array of length n is enough: write 0 at an obstacle, otherwise add the cell on the left that was just computed. Time O(m·n), memory O(n).
> - The problem promises the answer is ≤ 2·10⁹, but promises nothing about cells that **cannot reach the goal**. On a 100 × 100 grid with a wall, such a cell holds about 5.7·10⁵⁷ paths. Java and Go overflow silently, and a Rust debug build panics. The answer is still right, because the overflowing cells never add into the goal.

> [!info] Context
> LeetCode 63 belongs to [[en/posts/2026-11-27-neetcode-grid-two-strings|station DP-05: Grids and Two Strings]] on **the NeetCode Line: Dynamic Programming**. It follows straight on from Unique Paths: the same courier who only heads east or south, but this time a few intersections are closed for road works. All you need is 2-D arrays and nested loops.

> [!abstract]- Quick glossary for this post (click to open)
> - An m × n grid has m rows and n columns. Cell (r, c) sits in row r, column c, counting from 0. A cell holding 1 is an obstacle, 0 is an empty cell.
> - [[en/concepts/grid-path-dp|Grid Path DP]] assigns one value to each cell and computes it from the cells that can step into it.
> - [[en/concepts/memoization|Memoization]] saves the answer for a cell the first time it is asked.
> - [[en/concepts/rolling-state|Rolling state]] reuses one array for every row, overwriting the old row once nobody needs to read it.
> - **Overflow** happens when the result of an addition exceeds the largest value the number type can hold. Depending on the language, the value wraps around to a negative number, turns into a floating-point number, or the program stops with an error.

## Picture it first: a neighborhood with a few intersections under repair

The courier still goes from the northwest corner to the southeast corner, one block east or south per move. A few intersections are fenced off for road works. Standing at an open intersection, the number of routes here is still the routes to the intersection to the north plus the routes to the one to the west. A fenced-off intersection has 0 routes, so it adds nothing to the intersections after it.

| Everyday life | Concept |
|---|---|
| The intersection at row r, column c | Cell (r, c) |
| A fenced-off intersection | A cell holding 1, with 0 paths |
| The number of routes to an open intersection | `row[c]` after processing row r |
| Arriving from the north or from the west | The cell above and the cell on the left |
| An edge street fenced off at one point | Every cell after the first obstacle on the border is 0 |
| Blocks behind a wall with no way out to the goal | Cells that cannot reach the goal: the value can be huge but does not affect the answer |

```mermaid
flowchart TB
  A["Cell above: 2 paths"]
  B["Cell left: obstacle, 0 paths"]
  C["Cell (r, c): 2 + 0 = 2"]
  D["Cell (r, c) is an obstacle:<br/>write 0, skip the sum"]
  A --> C
  B --> C
  C ~~~ D
```

## The problem: count routes when some cells are blocked

You get a grid `grid` with m rows and n columns, 1 ≤ m, n ≤ 100, where each cell is 0 (empty) or 1 (obstacle). A robot stands in the top-left cell and must reach the bottom-right cell, moving one cell right or down per step, and may not step onto an obstacle. Return the number of distinct paths. The answer is guaranteed not to exceed 2·10⁹. For example, a 3 × 3 grid with one obstacle in the middle has 2 paths left: along the top edge and then down, or down the left edge and then across. [Original LeetCode 63 problem](https://leetcode.com/problems/unique-paths-ii/)

I used to think I only had to copy the Unique Paths solution and add one line, `if (grid[r][c] === 1) ways[r][c] = 0`. It turns out the part that goes wrong is the part I copied unchanged: the line that sets the whole border to 1.

## How it works

### Brute force, then memoizing by cell

`walk(r, c)` returns the number of paths from (r, c) to the goal. Outside the grid or on an obstacle it returns 0. At the goal it returns 1. Otherwise it adds the two directions. Without memoization the number of calls grows exponentially: on an empty 13 × 13 grid, the brute-force version enters the function 15,392,887 times.

The number of paths from (r, c) to the goal does not depend on how I reached (r, c), so storing `walk(r, c)` per cell computes each cell once. Time and memory are O(m·n), and the stack goes at most m + n calls deep.

The memoized version has a nice property: every value it stores is ≤ the answer. Joining any one path from the start to (r, c) with each path from (r, c) to the goal gives distinct paths to the goal. So `walk(r, c)` can never exceed the answer. This version never overflows.

### A table from the start corner

Flip it around: `ways[r][c]` is the number of paths from the start to (r, c). A blocked cell is 0. The start cell is 1 if it is empty. Every other empty cell is the cell above plus the cell on the left, counting any cell outside the grid as 0. This version **does not preset the border**: row 0 takes its value from the cell on the left and column 0 from the cell above, so an obstacle on the border automatically makes every cell after it 0.

```mermaid
flowchart TB
  A["3 × 4 grid, obstacles at (0, 2) and (1, 1)"]
  B["Row 0: 1 1 0 0"]
  C["Row 1: 1 0 0 0"]
  D["Row 2: 1 1 1 1"]
  E["Answer: last cell = 1"]
  A --> B --> C --> D --> E
```

In row 0, the obstacle at column 2 makes column 3 zero as well, even though column 3 is not blocked. A Unique Paths version that sets the whole border to 1 counts wrong here.

### One row is enough

Keep an array `row` of length n, starting with `row[0] = 1` and the rest 0. For each row, sweep c from left to right: at an obstacle set `row[c] = 0`, otherwise `row[c] += row[c-1]` (for c > 0). Before the write, `row[c]` is the cell above. `row[c-1]` was just updated, so it is the cell on the left in the current row. If the start is blocked, `row[0]` becomes 0 in the first row and the whole table comes out 0.

| Approach | Time | Extra memory |
|---|---|---|
| Brute force | exponential | O(m + n) stack |
| Memoizing by cell | O(m·n) | O(m·n) |
| Full table | O(m·n) | O(m·n) |
| One row | O(m·n) | O(n) |

The Unique Paths formula C(m + n − 2, m − 1) no longer works, because obstacles break the symmetry of the grid.

### Cells that cannot reach the goal can be huge

The problem only promises an answer ≤ 2·10⁹. A table computed from the start also fills cells that never lead to the goal. I built a 100 × 100 grid with a wall in column 98, from row 1 to row 99. The only way to the goal is along the whole of row 0 and then down column 99, so the answer is 1. But the area left of the wall is almost an empty 99 × 98 grid, and its largest cell holds about 5.659·10⁵⁷ paths.

The answer is still right because of one observation. If cell A adds into cell B (B directly below or to the right of A) and B reaches the goal, then A reaches the goal too. So every cell that adds into the goal holds a value ≤ the answer, and none of them overflows. Two's-complement integer addition is exact modulo 2³² or 2⁶⁴, so the overflowing cells do not corrupt the cells that do not overflow. I ran each language on that walled grid:

| Language | Cells that cannot reach the goal | Answer |
|---|---|---|
| Java `int`, Go `int` | wrap around, some become negative | 1 |
| PHP | `int` silently turns into `float` | `int(1)` |
| JavaScript, TypeScript | a float of about 5.7·10⁵⁷, imprecise | 1 |
| Python | exact big integers | 1 |
| Rust `+` in a debug build (no `-O`) | panic: `attempt to add with overflow` | program stops |
| Rust `wrapping_add` | wraps around like Java | 1 |

The memoized version walks from a cell to the goal, so it does not have this problem: cells that cannot reach the goal return 0.

## Runnable example

[TypeScript](../code/neetcode-unique-paths-ii/solution.ts) · [Python](../code/neetcode-unique-paths-ii/solution.py) · [Go](../code/neetcode-unique-paths-ii/solution.go) · [Java](../code/neetcode-unique-paths-ii/solution.java) · [JavaScript](../code/neetcode-unique-paths-ii/solution.js) · [PHP](../code/neetcode-unique-paths-ii/solution.php) · [Rust](../code/neetcode-unique-paths-ii/solution.rs)

```ts
// How many paths go from cell (r, c) to the goal? Every value is ≤ the answer.
function pathsMemo(grid: Grid): number {
  const m = grid.length, n = grid[0].length
  const cache = new Map<number, number>()
  function walk(r: number, c: number): number {
    if (r >= m || c >= n || grid[r][c] === 1) return 0
    if (r === m - 1 && c === n - 1) return 1
    const key = r * n + c
    const saved = cache.get(key)
    if (saved !== undefined) return saved
    const total = walk(r + 1, c) + walk(r, c + 1)
    cache.set(key, total)
    return total
  }
  return walk(0, 0)
}

// One row: row[c] is the number of paths from the start corner to cell (r, c).
function pathsRow(grid: Grid): number {
  const n = grid[0].length
  const row = Array(n).fill(0)
  row[0] = 1
  for (const line of grid) {
    for (let c = 0; c < n; c++) {
      if (line[c] === 1) row[c] = 0
      else if (c > 0) row[c] += row[c - 1]
    }
  }
  return row[n - 1]
}
```

```python
def paths_memo(grid):
    m, n = len(grid), len(grid[0])

    @lru_cache(maxsize=None)
    def walk(r, c):
        if r >= m or c >= n or grid[r][c] == 1:
            return 0
        if r == m - 1 and c == n - 1:
            return 1
        return walk(r + 1, c) + walk(r, c + 1)

    return walk(0, 0)


def paths_row(grid):
    n = len(grid[0])
    row = [0] * n
    row[0] = 1
    for line in grid:
        for c in range(n):
            if line[c] == 1:
                row[c] = 0
            elif c > 0:
                row[c] += row[c - 1]
    return row[n - 1]
```

```go
func pathsMemo(grid [][]int) int {
	m, n := len(grid), len(grid[0])
	cache := make([]int, m*n)
	for i := range cache {
		cache[i] = -1
	}
	var walk func(r, c int) int
	walk = func(r, c int) int {
		if r >= m || c >= n || grid[r][c] == 1 {
			return 0
		}
		if r == m-1 && c == n-1 {
			return 1
		}
		if cache[r*n+c] >= 0 {
			return cache[r*n+c]
		}
		cache[r*n+c] = walk(r+1, c) + walk(r, c+1)
		return cache[r*n+c]
	}
	return walk(0, 0)
}

func pathsRow(grid [][]int) int {
	n := len(grid[0])
	row := make([]int, n)
	row[0] = 1
	for _, line := range grid {
		for c := 0; c < n; c++ {
			if line[c] == 1 {
				row[c] = 0
			} else if c > 0 {
				row[c] += row[c-1]
			}
		}
	}
	return row[n-1]
}
```

```java
static int pathsMemo(int[][] grid) {
    int m = grid.length, n = grid[0].length;
    int[] cache = new int[m * n];
    Arrays.fill(cache, -1);
    return walk(grid, 0, 0, cache);
}

static int walk(int[][] grid, int r, int c, int[] cache) {
    int m = grid.length, n = grid[0].length;
    if (r >= m || c >= n || grid[r][c] == 1) return 0;
    if (r == m - 1 && c == n - 1) return 1;
    if (cache[r * n + c] >= 0) return cache[r * n + c];
    return cache[r * n + c] = walk(grid, r + 1, c, cache) + walk(grid, r, c + 1, cache);
}

static int pathsRow(int[][] grid) {
    int n = grid[0].length;
    int[] row = new int[n];
    row[0] = 1;
    for (int[] line : grid) {
        for (int c = 0; c < n; c++) {
            if (line[c] == 1) row[c] = 0;
            else if (c > 0) row[c] += row[c - 1];
        }
    }
    return row[n - 1];
}
```

```javascript
// How many paths go from cell (r, c) to the goal? Every value is ≤ the answer.
function pathsMemo(grid) {
  const m = grid.length, n = grid[0].length
  const cache = new Map()
  function walk(r, c) {
    if (r >= m || c >= n || grid[r][c] === 1) return 0
    if (r === m - 1 && c === n - 1) return 1
    const key = r * n + c
    const saved = cache.get(key)
    if (saved !== undefined) return saved
    const total = walk(r + 1, c) + walk(r, c + 1)
    cache.set(key, total)
    return total
  }
  return walk(0, 0)
}

// One row: row[c] is the number of paths from the start corner to cell (r, c).
function pathsRow(grid) {
  const n = grid[0].length
  const row = Array(n).fill(0)
  row[0] = 1
  for (const line of grid) {
    for (let c = 0; c < n; c++) {
      if (line[c] === 1) row[c] = 0
      else if (c > 0) row[c] += row[c - 1]
    }
  }
  return row[n - 1]
}
```

```php
function pathsMemo(array $grid): int {
    $m = count($grid);
    $n = count($grid[0]);
    $cache = [];
    $walk = function (int $r, int $c) use (&$walk, &$cache, $grid, $m, $n): int {
        if ($r >= $m || $c >= $n || $grid[$r][$c] === 1) return 0;
        if ($r === $m - 1 && $c === $n - 1) return 1;
        $key = $r * $n + $c;
        return $cache[$key] ??= $walk($r + 1, $c) + $walk($r, $c + 1);
    };
    return $walk(0, 0);
}

function pathsRow(array $grid): int {
    $n = count($grid[0]);
    $row = array_fill(0, $n, 0);
    $row[0] = 1;
    foreach ($grid as $line) {
        for ($c = 0; $c < $n; $c++) {
            if ($line[$c] === 1) $row[$c] = 0;
            elseif ($c > 0) $row[$c] += $row[$c - 1];
        }
    }
    return $row[$n - 1];
}
```

```rust
fn paths_memo(grid: &[Vec<i32>]) -> i32 {
    fn walk(grid: &[Vec<i32>], r: usize, c: usize, cache: &mut Vec<Option<i32>>) -> i32 {
        let (m, n) = (grid.len(), grid[0].len());
        if r >= m || c >= n || grid[r][c] == 1 {
            return 0;
        }
        if r == m - 1 && c == n - 1 {
            return 1;
        }
        if let Some(saved) = cache[r * n + c] {
            return saved;
        }
        let total = walk(grid, r + 1, c, cache) + walk(grid, r, c + 1, cache);
        cache[r * n + c] = Some(total);
        total
    }
    let mut cache = vec![None; grid.len() * grid[0].len()];
    walk(grid, 0, 0, &mut cache)
}

fn paths_row(grid: &[Vec<i32>]) -> i32 {
    let n = grid[0].len();
    let mut row = vec![0i32; n];
    row[0] = 1;
    for line in grid {
        for c in 0..n {
            if line[c] == 1 {
                row[c] = 0;
            } else if c > 0 {
                // Cells that cannot reach the goal may exceed i32; wrapping_add keeps the reachable cells exact.
                row[c] = row[c].wrapping_add(row[c - 1]);
            }
        }
    }
    row[n - 1]
}
```

The tabs show the memoized version and the one-row version. The downloadable files also contain the full table and the brute force. Each file runs 10 cases. Nine have known answers: an obstacle in the middle, an obstacle on the start cell, on the goal, on row 0, on column 0, a 1 × 1 grid, an empty 17 × 18 grid (answer 1,166,803,110) and the walled 100 × 100 grid. The tenth compares the three approaches with brute force on 300 random grids up to 8 × 8, with about a quarter of the cells blocked (generated with Park–Miller). The TypeScript version prints two extra lines of measurements. The program output stays in Vietnamese: "ca đúng" means "cases passed", "lượt gọi" means "calls", "một hàng" means "one row", and the last line says the largest cell of the walled grid has 5.659·10⁵⁷ paths while the answer is still 1.

```text
10/10 ca đúng
Lưới 13×13: vét cạn 15392887 lượt gọi, 76.8 ms; một hàng 0.0011 ms
Lưới có tường: ô lớn nhất 5.659e+57 đường, đáp án vẫn là 1
```

## Misconceptions and common traps

- **Copying the all-1 border from Unique Paths.** A row `1 1 [obstacle] 1` is wrong: the cell after the obstacle must be 0. Drop the border setup entirely and let row 0 and column 0 compute from the cell on the left or above, and there is no special case to remember.
- **Forgetting that the start can be an obstacle.** Setting `row[0] = 1` and starting from cell (0, 1) returns 1 for the grid `[[1]]`. Treat cell (0, 0) like every other cell.
- **Forgetting that the goal can be an obstacle.** The memoized version checks for an obstacle before checking "reached the goal", so a blocked goal returns 0.
- **Thinking "answer ≤ 2·10⁹" means every cell is small.** Not for a table computed from the start, as the walled grid shows. Java `int` and Go `int` still come out right thanks to wrapping. In Rust, use `wrapping_add` to state the intent, because `+` panics in a debug build.
- **PHP changes the type silently.** Past `PHP_INT_MAX`, addition returns a `float`. With `declare(strict_types=1)` and an `int` return type, the function only fails if a `float` cell flows into the goal, and that does not happen.
- **Using the combinations formula.** C(m + n − 2, m − 1) is only right when there are no obstacles at all.
- **Python recursion.** The stack goes at most m + n ≈ 200 calls deep, below the default limit of 1000, so `lru_cache` works here.

## Self-check questions

> [!question]- A 1 × 5 grid is `[0, 0, 1, 0, 0]`. What does the one-row version return, and how is the last cell of the row computed?
> It returns 0. After the only row, `row` is `1 1 0 0 0`: the obstacle writes 0 at column 2, column 3 adds the cell on its left, which is 0, and so does column 4.

> [!question]- Why does no cell of the memoized version ever exceed the answer?
> Each path from (r, c) to the goal, joined to one fixed path from the start to (r, c), gives a distinct path to the goal. A cell that cannot be reached from the start is never called.

> [!question]- On the walled grid, the largest cell exceeds every 64-bit integer type. Why does Go still print the right answer, 1?
> Go's integer addition wraps modulo 2⁶⁴. A cell that reaches the goal has a true value ≤ 1, so it is computed exactly, and the overflowing cells never add into any cell that reaches the goal.

> [!question]- If the robot could move in all four directions, would this table still work?
> No. The grid would then have cycles, no filling order would guarantee that the cells being read already have values, and the number of paths could be infinite if a cell may be visited again.

## References

- [LeetCode 63: Unique Paths II](https://leetcode.com/problems/unique-paths-ii/)
- [Rust `i32::wrapping_add`](https://doc.rust-lang.org/std/primitive.i32.html#method.wrapping_add)
- [Java SE 21, §15.18.2: integer addition overflow](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
- [PHP: integer overflow](https://www.php.net/manual/en/language.types.integer.php#language.types.integer.overflow)
