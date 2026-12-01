---
title: "Detect Squares"
description: "Add points (duplicates allowed), then count the axis-aligned squares that have a query point as one corner: scan only the points in the query point's column, since such a point fixes the side, and multiply how many times the other three corners occur."
date: 2026-12-01
tags: [algorithms, neetcode, matrices]
level: intermediate
draft: false
type: problem
lc: 2013
lang: en
sources:
  - https://leetcode.com/problems/detect-squares/
---

> [!tldr] Quick read
> - A class with two operations: `add(point)` adds a point (it may share coordinates with an earlier one), and `count(point)` counts the ways to pick **three added points** that form an axis-aligned square of positive area together with the query point.
> - The main approach is [[en/concepts/axis-aligned-square-counting|axis-aligned square counting]]: a point `(x, y2)` in the same column as the query point `(x, y)` already fixes the side `d = y2 − y`, so the other two corners have to be `(x ± d, y)` and `(x ± d, y2)`. Nothing to try, just table lookups.
> - Each set of corners contributes the **product** of the three occurrence counts, not the sum, because every duplicate is a different choice. On the test case with duplicates the right answer is 15; the summing version gives 9.
> - An extra index by column, `x → (y → count)`, lets `count` walk only the query point's column. With 3,000 points and 3,000 `count` calls it takes 18,000 steps, while scanning the whole count table takes 900,000.
> - The biggest trap: forgetting to skip the point at the query point's own spot (side `d = 0`, a square of area 0). I tried it: wrong on 375/3,927 `count` calls when cross-checked against brute force.

> [!info] Context
> This is LeetCode problem 2013 at [[en/posts/2026-11-28-neetcode-matrices|station MISC-06: Matrices]] on **the NeetCode Line: Mixed Techniques**. I picture a gym floor marked with a grid, students standing on the grid crossings (sometimes several on the same spot), and the PE teacher asking how many ways there are to pick three students who, together with the teacher, stand at the four corners of a square. You only need hash maps and loops; no knowledge of any framework or repository is needed.

> [!abstract]- Quick glossary for this post (click to open)
> - Axis-aligned square: a square whose sides run horizontally and vertically, not tilted. Its four corners are `(x1, y1), (x1, y2), (x2, y1), (x2, y2)` with `|x2 − x1| = |y2 − y1| > 0`.
> - Positive area: the side must be greater than 0. Four points on the same spot don't count as a square.
> - Hash map / count table: a "key → value" lookup in O(1) on average; here the key is the coordinate `(x, y)` and the value is how many times that point has been added.
> - Column index: a second table `x → (y → count)` that groups points sharing the same x, so "which y values are in column x" is a quick lookup.
> - Multiplicity: how many times a coordinate occurs. A point added twice at the same spot counts as two different points.

## Picture it first: the PE teacher on a grid-marked floor

The gym floor is marked with a square grid. On each `add`, a student steps onto a grid crossing; several students may share a crossing. On each `count`, the teacher stands on a crossing and asks: how many ways are there to call out three students who, with the teacher, stand at the four corners of a square whose sides follow the floor lines? The teacher doesn't walk the whole floor. They only look along **their own vertical line**: each student on that line `d` steps away already decides the side of the square, and the other two corners can only be exactly `d` steps to the left or to the right. The teacher counts the students at each corner and multiplies.

| Everyday life | Concept |
|---|---|
| A student steps onto a crossing | `add(point)` |
| Several students share a crossing | duplicate coordinates, `freq[(x, y)]` goes up |
| The teacher stands on a crossing and asks | `count(point)` with query point `(x, y)` |
| A notebook of "which rows have students on vertical line x" | column index `cols[x]` |
| A student on the teacher's line, `d` steps away | point `(x, y2)`, side `d = y2 − y` |
| The other two corners, `d` steps left or right | `(x + d, y), (x + d, y2)` and `(x − d, y), (x − d, y2)` |
| Ways to call = students at corner 1 × corner 2 × corner 3 | multiply the three counts, don't add |
| A student on the teacher's own spot makes no side | skip `y2 = y` (area 0) |

One `count` call, step by step like the teacher:

```mermaid
flowchart TB
  A["Teacher stands at (x, y)"]
  B["Open the notebook for column x:<br/>rows y2 with students"]
  C["Take one y2 from it"]
  D["y2 = y? (teacher's own spot)"]
  E["Skip: side 0"]
  F["Side d = y2 − y"]
  G["Right side: add<br/>cnt(x,y2) × cnt(x+d,y)<br/>× cnt(x+d,y2)"]
  H["Left side: add<br/>cnt(x,y2) × cnt(x−d,y)<br/>× cnt(x−d,y2)"]
  I["Another y2 left?<br/>Yes: take the next one"]
  J["Notebook done: return total"]
  A --> B --> C --> D
  D -- "yes" --> E --> I
  D -- "no" --> F --> G --> H --> I
  I -- "done" --> J
```

## The problem: count squares through a query point

Design a class `DetectSquares` with two operations. `add(point)` adds the point `point = [x, y]` to the data structure; duplicates are allowed and treated as different points. `count(point)` returns the number of ways to choose three added points so that, together with the query point, they form an **axis-aligned** square with **positive area**. Coordinates are in `0..1000`, and there are at most 3,000 calls to `add` and `count` in total. [Original problem, LeetCode 2013](https://leetcode.com/problems/detect-squares/)

The problem's example: add `[3,10]`, `[11,2]`, `[3,2]`. `count([11,10])` returns 1 (corners `[11,10], [3,10], [3,2], [11,2]`). `count([14,8])` returns 0. Add `[11,2]` again, then `count([11,10])` returns 2: the two copies of corner `[11,2]` are two different choices.

My first idea was to try every triple of added points and check whether it forms a square with the query point. That's correct (the file uses it as a referee for cross-checking), but each `count` costs O(n³) for n added points: 3,000 points means about 4.5 billion triples for a single question.

## How it works

### Brute force: try every triple of points

For a query point `q`, go through every triple of added points `(i < j < k)` and check that the four points `q, p[i], p[j], p[k]` have exactly two distinct x values and two distinct y values, that the two differences are equal and positive, and that they match the four corners exactly. Duplicates count separately because every addition is its own element in the list. O(n³) per `count`. I only use it as a referee.

### The key observation: one point in the same column fixes the whole square

An axis-aligned square with the query point `(x, y)` as a corner has a second corner in the same column. Call it `(x, y2)`, with `y2 ≠ y`. Then the side is `d = y2 − y` (it can be negative; the sign is just a direction), and the square can only lie to the right (`x + d`) or to the left (`x − d`) of the column. On each side, the other two corners are `(x ± d, y)` and `(x ± d, y2)`. So no corner needs to be tried: you just **look up** how many times the other three corners have been added.

### Main approach: a count table plus a column index

1. `add(x, y)`: increment `freq[(x, y)]` and `cols[x][y]`.
2. `count(x, y)`: fetch `cols[x]`; if it doesn't exist, return 0.
3. For each `(y2, c2)` in `cols[x]`: if `y2 = y`, skip it (side 0). Otherwise `d = y2 − y`, and with `cx` set to `x + d` and then `x − d`, add `c2 × freq[(cx, y)] × freq[(cx, y2)]` to the total.
4. Return the total.

The **multiplication** is what handles duplicates: if corner `(x, y2)` has 3 copies, `(x + d, y)` has 5 and `(x + d, y2)` has 1, there are `3 × 5 × 1 = 15` ways to pick three different points. The query point itself is never taken from the count table: it is just where the teacher stands, so even if `(x, y)` was added twice, it doesn't raise the result (the last test case in the file).

Another common way to write it is to go through every added coordinate as the **diagonal corner** `(px, py)`, keep the points with `|px − x| = |py − y| ≠ 0`, and multiply `freq[(px, py)] × freq[(px, y)] × freq[(x, py)]`. It gives the same result, but each `count` has to visit every distinct coordinate; the column approach only visits the points in one column.

### Complexity

- `add`: O(1) on average.
- `count`: O(k), where k is the number of distinct y values in column x, at most O(n). Each step does two table lookups.
- Memory: O(number of distinct coordinates) for `freq` and `cols`.

| Approach | Per `count` | Notes |
|---|---|---|
| Brute force over every triple | O(n³) | Referee only |
| Count table, scanning every coordinate | O(number of distinct coordinates) | Correct, but has to filter each point to find the same column |
| Count table + column index | O(points in column x) | Main approach |

### Measuring: the column index versus a full scan

I added 3,000 points from a fixed formula `(i mod 50, i mod 60)`: x takes only 50 values and y only 60, so each column holds 6 points and many squares really do match. Then I called `count` at all 3,000 points. Both approaches found 16,000,000 squares. The step counts are fixed: the column index takes 18,000 steps (6 points per column × 3,000 calls), the full scan takes 900,000 (300 distinct coordinates × 3,000 calls). The times below are from a single run on my machine:

| Language | Column index | Full scan |
|---|---|---|
| TypeScript (Node) | 12.75 ms | 23.38 ms |
| Python | 10.58 ms | 58.37 ms |
| Go | 2.56 ms | 4.02 ms |
| Java | 12.10 ms | 29.76 ms |
| JavaScript (Node) | 16.96 ms | 30.55 ms |
| PHP | 24.60 ms | 268.15 ms |
| Rust | 1.96 ms | 3.76 ms |

The step counts differ 50-fold, but the times only differ by about 1.5 to 11 times: each column-index step does more hash lookups, while most full-scan steps are a single `px != x` comparison followed by a skip.

## Runnable example

[TypeScript](../code/neetcode-detect-squares/squares.ts) · [Python](../code/neetcode-detect-squares/squares.py) · [Go](../code/neetcode-detect-squares/squares.go) · [Java](../code/neetcode-detect-squares/squares.java) · [JavaScript](../code/neetcode-detect-squares/squares.js) · [PHP](../code/neetcode-detect-squares/squares.php) · [Rust](../code/neetcode-detect-squares/squares.rs)

```ts
type Pt = [number, number]

// Main approach (axis-aligned-square-counting): a frequency map `freq` keyed by coordinate, plus
// an index `cols` by column x -> (y -> count). A point in the same column x as the query point fixes
// the side d = |y2 - y|; the other two corners are (x±d, y) and (x±d, y2): look up their counts and
// MULTIPLY the three numbers (not add), since duplicate coordinates are different choices.
class DetectSquares {
    private freq = new Map<string, number>()
    private cols = new Map<number, Map<number, number>>() // x → (y → count)

    add([x, y]: Pt): void {
        const key = `${x},${y}`
        this.freq.set(key, (this.freq.get(key) ?? 0) + 1)
        if (!this.cols.has(x)) this.cols.set(x, new Map())
        const col = this.cols.get(x)!
        col.set(y, (col.get(y) ?? 0) + 1)
    }

    count([x, y]: Pt, counter = { steps: 0 }): number {
        const col = this.cols.get(x)
        if (!col) return 0
        let total = 0
        for (const [y2, c2] of col) {
            counter.steps++
            if (y2 === y) continue // the query point's own spot: no side
            const d = y2 - y
            for (const cx of [x + d, x - d]) {
                total += c2 * (this.freq.get(`${cx},${y}`) ?? 0) * (this.freq.get(`${cx},${y2}`) ?? 0)
            }
        }
        return total
    }
}
```

```python
class DetectSquares:
    """Main approach (axis-aligned-square-counting): a frequency map `freq` keyed by coordinate, plus
    an index `cols` by column x -> (y -> count). A point in the same column x as the query point fixes
    the side d = |y2 - y|; the other two corners are (x±d, y) and (x±d, y2): look up their counts and
    MULTIPLY the three numbers (not add), since duplicate coordinates are different choices."""

    def __init__(self):
        self.freq = {}  # (x, y) -> count
        self.cols = {}  # x -> {y: count}

    def add(self, point):
        x, y = point
        key = (x, y)
        self.freq[key] = self.freq.get(key, 0) + 1
        col = self.cols.setdefault(x, {})
        col[y] = col.get(y, 0) + 1

    def count(self, point, steps=None):
        x, y = point
        col = self.cols.get(x)
        if col is None:
            return 0
        total = 0
        for y2, c2 in col.items():
            if steps is not None:
                steps[0] += 1
            if y2 == y:
                continue  # the query point's own spot: no side
            d = y2 - y
            for cx in (x + d, x - d):
                total += c2 * self.freq.get((cx, y), 0) * self.freq.get((cx, y2), 0)
        return total
```

```go
type pt struct{ x, y int }

// Main approach (axis-aligned-square-counting): a frequency map freq keyed by coordinate, plus
// an index cols by column x -> (y -> count). A point in the same column x as the query point fixes
// the side d = |y2 - y|; the other two corners are (x±d, y) and (x±d, y2): look up their counts and
// MULTIPLY the three numbers (not add), since duplicate coordinates are different choices.
type DetectSquares struct {
	freq map[pt]int
	cols map[int]map[int]int // x -> (y -> count)
}

func NewDetectSquares() *DetectSquares {
	return &DetectSquares{freq: map[pt]int{}, cols: map[int]map[int]int{}}
}

func (s *DetectSquares) Add(p pt) {
	s.freq[p]++
	if s.cols[p.x] == nil {
		s.cols[p.x] = map[int]int{}
	}
	s.cols[p.x][p.y]++
}

func (s *DetectSquares) Count(q pt, steps *int64) int {
	col := s.cols[q.x]
	if col == nil {
		return 0
	}
	total := 0
	for y2, c2 := range col {
		if steps != nil {
			*steps++
		}
		if y2 == q.y {
			continue // the query point's own spot: no side
		}
		d := y2 - q.y
		for _, cx := range [2]int{q.x + d, q.x - d} {
			total += c2 * s.freq[pt{cx, q.y}] * s.freq[pt{cx, y2}]
		}
	}
	return total
}
```

```java
// Main approach (axis-aligned-square-counting): a frequency map freq keyed by coordinate, plus
// an index cols by column x -> (y -> count). A point in the same column x as the query point fixes
// the side d = |y2 - y|; the other two corners are (x±d, y) and (x±d, y2): look up their counts and
// MULTIPLY the three numbers (not add), since duplicate coordinates are different choices.
static class DetectSquares implements Squares {
    private final Map<Long, Integer> freq = new HashMap<>();
    private final Map<Integer, Map<Integer, Integer>> cols = new HashMap<>(); // x -> (y -> count)

    private static long key(int x, int y) { return (long) x * 2001 + y; }

    public void add(int[] p) {
        int x = p[0], y = p[1];
        freq.merge(key(x, y), 1, Integer::sum);
        cols.computeIfAbsent(x, k -> new HashMap<>()).merge(y, 1, Integer::sum);
    }

    public int count(int[] q, long[] steps) {
        int x = q[0], y = q[1];
        Map<Integer, Integer> col = cols.get(x);
        if (col == null) return 0;
        int total = 0;
        for (Map.Entry<Integer, Integer> e : col.entrySet()) {
            if (steps != null) steps[0]++;
            int y2 = e.getKey(), c2 = e.getValue();
            if (y2 == y) continue; // the query point's own spot: no side
            int d = y2 - y;
            for (int cx : new int[]{x + d, x - d}) {
                total += c2 * freq.getOrDefault(key(cx, y), 0) * freq.getOrDefault(key(cx, y2), 0);
            }
        }
        return total;
    }
}
```

```js
// Main approach (axis-aligned-square-counting): a frequency map `freq` keyed by coordinate, plus
// an index `cols` by column x -> (y -> count). A point in the same column x as the query point fixes
// the side d = |y2 - y|; the other two corners are (x±d, y) and (x±d, y2): look up their counts and
// MULTIPLY the three numbers (not add), since duplicate coordinates are different choices.
class DetectSquares {
  constructor() {
    this.freq = new Map()
    this.cols = new Map() // x → (y → count)
  }
  add([x, y]) {
    const key = `${x},${y}`
    this.freq.set(key, (this.freq.get(key) ?? 0) + 1)
    if (!this.cols.has(x)) this.cols.set(x, new Map())
    const col = this.cols.get(x)
    col.set(y, (col.get(y) ?? 0) + 1)
  }
  count([x, y], counter = { steps: 0 }) {
    const col = this.cols.get(x)
    if (!col) return 0
    let total = 0
    for (const [y2, c2] of col) {
      counter.steps++
      if (y2 === y) continue // the query point's own spot: no side
      const d = y2 - y
      for (const cx of [x + d, x - d]) {
        total += c2 * (this.freq.get(`${cx},${y}`) ?? 0) * (this.freq.get(`${cx},${y2}`) ?? 0)
      }
    }
    return total
  }
}
```

```php
// Main approach (axis-aligned-square-counting): a frequency map $freq keyed by coordinate, plus
// an index $cols by column x -> (y -> count). A point in the same column x as the query point fixes
// the side d = |y2 - y|; the other two corners are (x±d, y) and (x±d, y2): look up their counts and
// MULTIPLY the three numbers (not add), since duplicate coordinates are different choices.
final class DetectSquares
{
    private array $freq = [];
    private array $cols = []; // x -> [y => count]

    public function add(array $point): void
    {
        [$x, $y] = $point;
        $key = "$x,$y";
        $this->freq[$key] = ($this->freq[$key] ?? 0) + 1;
        $this->cols[$x][$y] = ($this->cols[$x][$y] ?? 0) + 1;
    }

    public function count(array $point, ?array &$steps = null): int
    {
        [$x, $y] = $point;
        if (!isset($this->cols[$x])) {
            return 0;
        }
        $total = 0;
        foreach ($this->cols[$x] as $y2 => $c2) {
            if ($steps !== null) {
                $steps[0]++;
            }
            if ($y2 === $y) {
                continue; // the query point's own spot: no side
            }
            $d = $y2 - $y;
            foreach ([$x + $d, $x - $d] as $cx) {
                $total += $c2 * ($this->freq["$cx,$y"] ?? 0) * ($this->freq["$cx,$y2"] ?? 0);
            }
        }
        return $total;
    }
}
```

```rust
/// Main approach (axis-aligned-square-counting): a frequency map `freq` keyed by coordinate, plus
/// an index `cols` by column x -> (y -> count). A point in the same column x as the query point fixes
/// the side d = |y2 - y|; the other two corners are (x±d, y) and (x±d, y2): look up their counts and
/// MULTIPLY the three numbers (not add), since duplicate coordinates are different choices.
#[derive(Default)]
struct DetectSquares {
    freq: HashMap<(i32, i32), i64>,
    cols: HashMap<i32, HashMap<i32, i64>>, // x -> (y -> count)
}

impl DetectSquares {
    fn add(&mut self, point: [i32; 2]) {
        let (x, y) = (point[0], point[1]);
        *self.freq.entry((x, y)).or_insert(0) += 1;
        *self.cols.entry(x).or_default().entry(y).or_insert(0) += 1;
    }

    fn count(&self, point: [i32; 2], steps: &mut i64) -> i64 {
        let (x, y) = (point[0], point[1]);
        let Some(col) = self.cols.get(&x) else { return 0 };
        let mut total = 0i64;
        for (&y2, &c2) in col {
            *steps += 1;
            if y2 == y {
                continue; // the query point's own spot: no side
            }
            let d = y2 - y;
            for cx in [x + d, x - d] {
                total += c2
                    * self.freq.get(&(cx, y)).copied().unwrap_or(0)
                    * self.freq.get(&(cx, y2)).copied().unwrap_or(0);
            }
        }
        total
    }
}
```

The tabs show the main approach. The downloadable files also contain the full-scan version (`FullScanSquares`), nine test cases and the measurement. The nine cases are the problem's example, no points added yet, only two points, duplicates multiplying their counts (answer 15), a rectangle that isn't a square, two squares of different sizes sharing a corner, corners at the 0 and 1000 edges, a missing corner, and a query point that was itself added twice (the answer is still 1). The TypeScript version also has a brute-force referee and cross-checks against it on 500 random command sequences. This is the TypeScript output:

```text
DetectSquares    9/9 cases passed
FullScanSquares  9/9 cases passed

Cross-checked 500 random command sequences (16 commands each, coordinates 0..5, brute-force referee): 3956 count calls, 42 positive results, 0 mismatches

n = 3000 points, 3000 count calls: column index 18000 steps (12.75 ms), full scan 900000 steps (23.38 ms), both found 16000000 squares (match)
```

*(Output labels translated; the files themselves print Vietnamese.)*

The other six languages print the two 9/9 lines and the measurement line (no random cross-check line). The step counts and the number of squares are identical in all seven; only the times differ, as in the table under How it works.

## Misconceptions and common traps

I tried the first three traps below with a separate Python script, cross-checked against brute force on 500 random command sequences (coordinates 0..5, 3,927 `count` calls):

- Forgetting to skip `y2 = y`. Then `d = 0`, both "sides" are column x itself, and the count table adds `cnt(x, y)³` twice: a square of area 0. Wrong on 375/3,927 calls. On the duplicates case, the answer 15 becomes 31.
- Adding the three counts instead of multiplying. Without duplicates every set of corners contributes 1 × 1 × 1 = 1, so the bug is hard to see; with duplicates it shows right away. Wrong on 38/3,927 calls; on the duplicates case, 15 becomes 9.
- Checking only the right side (`x + d`) and forgetting the left (`x − d`). Because `d` carries a sign it feels like "both directions" are covered, but the sign of `d` only picks the upper or lower corner; left versus right is a separate choice. Wrong on 21/3,927 calls.
- Counting the query point as one of the added corners. The query point isn't one of the three chosen points; even if it was `add`ed twice, the result is not multiplied by that. The last test case in the file (`(1,1)` added twice, query `(1,1)`) gives 1, not 2.
- A rectangle that isn't a square. The main approach rules it out on its own, because the third corner is derived from the same `d` in both directions; the case `(0,0), (0,5), (3,0), (3,5)` gives 0.
- Go, Java: using a struct or a combined key in the hash map. Go can use `struct{ x, y int }` as a key directly. Java doesn't compare `int[]` arrays by content as `HashMap` keys, so the file packs the pair into one `long` (`x * 2001 + y`); using `new int[]{x, y}` as the key creates a new object on every lookup and always finds 0.
- Python: a `dict` with tuple keys `(x, y)` is enough; using a list `[x, y]` as a key raises `unhashable type: 'list'`.

## Self-check questions

> [!question]- Why is it enough to scan the points in the query point's column, without also scanning its row?
> Every axis-aligned square with `(x, y)` as a corner has exactly one other corner in column x (the corner `(x, y2)`). Scanning the column already meets every square exactly once. Also scanning the row would count each square twice.

> [!question]- Add `(0,0)` twice, `(0,4)` three times, `(4,0)` five times, `(4,4)` once. What does `count((0,0))` return?
> Column 0 has `y2 = 0` (skipped, side 0) and `y2 = 4` with 3 copies, `d = 4`. Right side: `3 × cnt(4,0) × cnt(4,4) = 3 × 5 × 1 = 15`. The left side `x − d = −4` has no points and contributes 0. Total 15. The two copies of `(0,0)` are where the query point stands, so they aren't multiplied in.

> [!question]- Why does `count` multiply the occurrence counts instead of adding them?
> Each square is formed by picking one copy at each of the three corners, independently of each other. The number of independent choices is the product. Adding is only right when every corner has exactly one copy.

> [!question]- `d = y2 − y` can be negative. Is that enough to cover squares both above and below? What about left and right?
> The sign of `d` tells whether the corner `(x, y2)` is above or below the query point, and each `y2` is visited separately, so both vertical directions are covered. The horizontal one isn't: for the same `y2`, the square can lie to the right (`x + d`) or to the left (`x − d`), so both have to be tried.

> [!question]- The problem allows at most 3,000 calls. Is the column index needed?
> With 3,000 calls even the full scan over every coordinate passes (a few million steps at most). The column index is the cleaner approach complexity-wise: `count` depends only on the points in one column, not on the total number of coordinates. In my measurement it took 50 times fewer steps.

## References

- [LeetCode 2013: Detect Squares](https://leetcode.com/problems/detect-squares/)
- [NeetCode: Detect Squares](https://neetcode.io/problems/count-squares)
