---
title: "Spiral Matrix"
description: "Walk an m × n matrix clockwise with four boundaries — top/bottom/left/right — that shrink inward, instead of a second visited matrix; cross-checked against a four-direction simulation on 192 generated inputs, with the traps that show up once the matrix is down to a single row or column."
date: 2026-11-28
tags: [algorithms, neetcode, matrices]
level: intermediate
draft: false
type: problem
lc: 54
lang: en
sources:
  - https://leetcode.com/problems/spiral-matrix/
---

> [!tldr] Quick read
> - Given an m × n matrix (not necessarily square), return an array with every element in the order you'd meet it walking clockwise, starting from the top-left corner.
> - The main approach is [[en/concepts/boundary-shrinking|boundary shrinking]]: keep four variables `top, bottom, left, right`, finish one side and shrink that boundary inward, stop once `top > bottom` or `left > right`. O(1) extra space besides the result.
> - The reference approach is a four-direction simulation (right, down, left, up) with a `visited` matrix the same size as the input: equally correct, but it spends O(mn) extra memory just to answer "has this cell been visited", which the four boundaries already answer for free.
> - Assuming the matrix is always square (using the row count as the column count too) is wrong on 168/192 generated test inputs, because the problem allows m and n to differ.
> - Missing the boundary check between legs is wrong on 84/192 test inputs: a matrix down to its last single row or column gets walked twice.
> - Rust: using `usize` for the four boundaries and then subtracting 1 once a boundary is already 0 overflows; I ran it and saw two different failure modes in debug vs. release (`-O`, the exact flag this page's run command uses).

> [!info] Context
> This is LeetCode problem 54, at [[en/posts/2026-11-28-neetcode-matrices|station MISC-06: Matrices]] on **the NeetCode Line: Mixed Techniques**. It isn't tied to any of my own projects; you only need two-dimensional arrays and loops, no prior framework or repo knowledge required.

> [!abstract]- Quick glossary for this post (click to open)
> - m × n matrix: a grid with m rows and n columns; in this problem m and n can differ, it isn't necessarily a square matrix.
> - Walking clockwise: starting from the top-left corner, finish the top row (left → right), the right column (top → bottom), the bottom row (right → left), the left column (bottom → top), then repeat with the inner "ring".
> - Simulation: directly stepping through the walk with a direction vector, instead of computing each ring's boundaries up front.
> - Auxiliary space: the extra memory used beyond the result array you have to return anyway.
> - `NaN` (not a number): the "unreadable" marker I use when demonstrating the square-matrix bug, so the program doesn't crash when it reads past a boundary.

## Picture it first: a plot of land fenced on four sides

I picture a rectangular plot of land with m rows and n columns, fenced on four sides: top, right, bottom, left. A walker starts at the top-left corner, finishes the top side, turns right down the right side, turns again to walk backward along the bottom side, then walks up the left side — exactly one loop around the outer fence. But every time a side is finished, that fence line steps inward, because that side has already been walked. The plot keeps shrinking after every loop, until there's nothing left in the middle to walk.

| Everyday life | Concept |
|---|---|
| A rectangular plot with m rows, n columns | an m × n matrix |
| Fences on the top / right / bottom / left | four boundaries `top, bottom, left, right` |
| Finish the top side, the top fence steps in | `top++` |
| Finish the right side, the right fence steps in | `right--` |
| Finish the bottom side, the bottom fence steps in | `bottom--` |
| Finish the left side, the left fence steps in | `left++` |
| The plot is down to a single row or column in the middle | must check `top > bottom` / `left > right` right between sides, not wait until all four are done |
| Nothing left in the middle to walk | `top > bottom` or `left > right`: stop and return the result |

```mermaid
flowchart TB
  A["Finish the top side<br/>(left → right)<br/>top fence steps in"]
  B["Finish the right side<br/>(top → bottom)<br/>right fence steps in"]
  C["Finish the bottom side<br/>(right → left)<br/>bottom fence steps in"]
  D["Finish the left side<br/>(bottom → top)<br/>left fence steps in"]
  E["Plot is out of room<br/>(top > bottom or left > right)"]
  A --> B --> C --> D --> A
  D -. "can stop here<br/>after any side" .-> E
```

## The problem: read a matrix in spiral order

You get an m × n matrix of integers (1 ≤ m, n ≤ 10, each element in [−100, 100]). Return a one-dimensional array with every element of the matrix, in the order you'd meet it walking clockwise starting from the top-left corner. My own examples: a 2-row, 3-column matrix `[[1, 2, 3], [4, 5, 6]]` gives `[1, 2, 3, 6, 5, 4]`; a matrix with a single row `[[9]]` gives `[9]`. [Original problem: LeetCode 54](https://leetcode.com/problems/spiral-matrix/)

My first instinct was to do what I'd done on the other grid-walking problems on this station: build a `visited` matrix the same size, the way you'd wade across a board in a grid-traversal problem. That works, but it spends a whole extra boolean matrix just to answer "has this cell been visited" — a question the plot's four boundaries above already answer for free.

## How it works

### Reference approach: four-direction simulation

Keep a `visited` matrix the same size as the input, m × n, and a current position. Walk in the current direction (right → down → left → up, cycling). At each cell: record it, mark it visited, then look at the next cell in the current direction — if that cell is out of bounds or already visited, turn to the next direction before stepping. Stop after exactly m × n steps (no boundary math needed, since there are exactly m × n cells to visit).

**Complexity:** O(mn) time (each cell is visited exactly once); O(mn) extra space for the `visited` matrix, on top of the result array, which is also size mn.

### Main approach: boundary shrinking

Keep four variables `top, bottom, left, right` as the current boundaries of the part of the matrix not yet walked. Each round: walk the `top` row (from `left` to `right`), shrink `top` inward; if there's still an inside left (`top <= bottom`), walk the `right` column (from the new `top` to `bottom`), shrink `right` inward; if there's still an inside left (`left <= right`), walk the `bottom` row backward (from the new `right` to `left`), shrink `bottom` inward; if there's still an inside left (`top <= bottom`), walk the `left` column backward (from the new `bottom` to `top`), shrink `left` inward. Repeat from the start for the next ring, stopping once `top > bottom` or `left > right`. See [[en/concepts/boundary-shrinking|boundary shrinking]].

The four checks of `top > bottom` / `left > right` **between** the sides, not just at the top of the loop, are the easiest thing to miss — the "Misconceptions and common traps" section below measures exactly what that costs.

```mermaid
flowchart TB
  A["Walk the top row<br/>(left → right)"]
  A2["top++"]
  B{"top > bottom?"}
  C["Walk the right column<br/>(new top → bottom)"]
  C2["right--"]
  D{"left > right?"}
  E["Walk the bottom row<br/>(new right → left)"]
  E2["bottom--"]
  F{"top > bottom?"}
  G["Walk the left column<br/>(new bottom → top)"]
  G2["left++"]
  H{"left > right?"}
  Z["Stop, return result"]
  A --> A2 --> B
  B -- "yes" --> Z
  B -- "no" --> C
  C --> C2 --> D
  D -- "yes" --> Z
  D -- "no" --> E
  E --> E2 --> F
  F -- "yes" --> Z
  F -- "no" --> G
  G --> G2 --> H
  H -- "yes" --> Z
  H -- "no" --> A
```

**Complexity:** O(mn) time (each cell is visited exactly once, the four inner loops add up to exactly mn writes); O(1) extra space — just four integers, independent of m, n. At the problem's largest size (m = n = 10), the reference approach allocates 100 `bool` cells for `visited`; the main approach needs only 4 integer variables.

| Approach | Time | Extra memory | Notes |
|---|---|---|---|
| Four-direction simulation | O(mn) | O(mn) for `visited` | Reference |
| Boundary shrinking | O(mn) | O(1) | Main approach |

### Two common mistakes, measured over 192 test inputs

I built 192 test matrices: every pair (m, n) with m, n from 1 to 8, three different value variants per pair — enough to cover square, rectangular, single-row and single-column matrices. The main approach matches the reference approach on all 192/192 test inputs.

- **Assuming the matrix is always square** (using `matrix.length` as both the row and column count, ignoring the real `matrix[0].length`): wrong on 168/192 test inputs. Concretely, on `[[1, 2, 3], [4, 5, 6]]` (2 rows, 3 columns), it treats the matrix as 2×2 and returns `[1, 2, 5, 4]`, dropping the third column entirely — the correct answer is `[1, 2, 3, 6, 5, 4]`.
- **Missing the four boundary checks between sides** (only checking `top <= bottom && left <= right` at the top of each round, never re-checking right after shrinking each boundary): wrong on 84/192 test inputs, exactly the group of matrices down to a single row or column. For example, on `[[1, 2, 3, 4, 5]]` (one row), it finishes that row and then **walks it again** in the opposite direction, giving `[1, 2, 3, 4, 5, 4, 3, 2, 1]` (9 elements) instead of `[1, 2, 3, 4, 5]` (5 elements). On `[[1], [2], [3], [4]]` (one column) it gives `[1, 2, 3, 4, 3, 2]` (6 elements) instead of `[1, 2, 3, 4]` (4 elements).

## Runnable example

[TypeScript](../code/neetcode-spiral-matrix/spiral.ts) · [Python](../code/neetcode-spiral-matrix/spiral.py) · [Go](../code/neetcode-spiral-matrix/spiral.go) · [Java](../code/neetcode-spiral-matrix/spiral.java) · [JavaScript](../code/neetcode-spiral-matrix/spiral.js) · [PHP](../code/neetcode-spiral-matrix/spiral.php) · [Rust](../code/neetcode-spiral-matrix/spiral.rs)

```ts
// Main approach: four boundaries top/bottom/left/right, no extra matrix needed
function spiralOrder(matrix: Matrix): number[] {
    const res: number[] = []
    let top = 0,
        bottom = matrix.length - 1
    let left = 0,
        right = matrix[0].length - 1
    while (top <= bottom && left <= right) {
        for (let col = left; col <= right; col++) res.push(matrix[top][col])
        top++
        if (top > bottom) break // matrix is down to 1 row: don't walk it again as a column
        for (let row = top; row <= bottom; row++) res.push(matrix[row][right])
        right--
        if (left > right) break // down to 1 column: don't walk it again as a row
        for (let col = right; col >= left; col--) res.push(matrix[bottom][col])
        bottom--
        if (top > bottom) break
        for (let row = bottom; row >= top; row--) res.push(matrix[row][left])
        left++
    }
    return res
}
```

```python
# Main approach: four boundaries top/bottom/left/right, no extra matrix needed
def spiral_order(matrix):
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for col in range(left, right + 1):
            res.append(matrix[top][col])
        top += 1
        if top > bottom:
            break  # matrix is down to 1 row: don't walk it again as a column
        for row in range(top, bottom + 1):
            res.append(matrix[row][right])
        right -= 1
        if left > right:
            break  # down to 1 column: don't walk it again as a row
        for col in range(right, left - 1, -1):
            res.append(matrix[bottom][col])
        bottom -= 1
        if top > bottom:
            break
        for row in range(bottom, top - 1, -1):
            res.append(matrix[row][left])
        left += 1
    return res
```

```go
// Main approach: four boundaries top/bottom/left/right, no extra matrix needed
func spiralOrder(matrix [][]int) []int {
	res := []int{}
	top, bottom := 0, len(matrix)-1
	left, right := 0, len(matrix[0])-1
	for top <= bottom && left <= right {
		for col := left; col <= right; col++ {
			res = append(res, matrix[top][col])
		}
		top++
		if top > bottom {
			break // matrix is down to 1 row: don't walk it again as a column
		}
		for row := top; row <= bottom; row++ {
			res = append(res, matrix[row][right])
		}
		right--
		if left > right {
			break // down to 1 column: don't walk it again as a row
		}
		for col := right; col >= left; col-- {
			res = append(res, matrix[bottom][col])
		}
		bottom--
		if top > bottom {
			break
		}
		for row := bottom; row >= top; row-- {
			res = append(res, matrix[row][left])
		}
		left++
	}
	return res
}
```

```java
// Main approach: four boundaries top/bottom/left/right, no extra matrix needed
static List<Integer> spiralOrder(int[][] matrix) {
    List<Integer> res = new ArrayList<>();
    int top = 0, bottom = matrix.length - 1;
    int left = 0, right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
        for (int col = left; col <= right; col++) res.add(matrix[top][col]);
        top++;
        if (top > bottom) break; // matrix is down to 1 row: don't walk it again as a column
        for (int row = top; row <= bottom; row++) res.add(matrix[row][right]);
        right--;
        if (left > right) break; // down to 1 column: don't walk it again as a row
        for (int col = right; col >= left; col--) res.add(matrix[bottom][col]);
        bottom--;
        if (top > bottom) break;
        for (int row = bottom; row >= top; row--) res.add(matrix[row][left]);
        left++;
    }
    return res;
}
```

```js
// Main approach: four boundaries top/bottom/left/right, no extra matrix needed
function spiralOrder(matrix) {
    const res = []
    let top = 0,
        bottom = matrix.length - 1
    let left = 0,
        right = matrix[0].length - 1
    while (top <= bottom && left <= right) {
        for (let col = left; col <= right; col++) res.push(matrix[top][col])
        top++
        if (top > bottom) break // matrix is down to 1 row: don't walk it again as a column
        for (let row = top; row <= bottom; row++) res.push(matrix[row][right])
        right--
        if (left > right) break // down to 1 column: don't walk it again as a row
        for (let col = right; col >= left; col--) res.push(matrix[bottom][col])
        bottom--
        if (top > bottom) break
        for (let row = bottom; row >= top; row--) res.push(matrix[row][left])
        left++
    }
    return res
}
```

```php
// Main approach: four boundaries top/bottom/left/right, no extra matrix needed
function spiralOrder(array $matrix): array {
    $res = [];
    $top = 0; $bottom = count($matrix) - 1;
    $left = 0; $right = count($matrix[0]) - 1;
    while ($top <= $bottom && $left <= $right) {
        for ($col = $left; $col <= $right; $col++) $res[] = $matrix[$top][$col];
        $top++;
        if ($top > $bottom) break; // matrix is down to 1 row: don't walk it again as a column
        for ($row = $top; $row <= $bottom; $row++) $res[] = $matrix[$row][$right];
        $right--;
        if ($left > $right) break; // down to 1 column: don't walk it again as a row
        for ($col = $right; $col >= $left; $col--) $res[] = $matrix[$bottom][$col];
        $bottom--;
        if ($top > $bottom) break;
        for ($row = $bottom; $row >= $top; $row--) $res[] = $matrix[$row][$left];
        $left++;
    }
    return $res;
}
```

```rust
// Main approach: four boundaries top/bottom/left/right as i32 (not usize, see the traps section),
// no extra matrix needed
fn spiral_order(matrix: &Vec<Vec<i32>>) -> Vec<i32> {
    let mut res = Vec::new();
    let mut top: i32 = 0;
    let mut bottom: i32 = matrix.len() as i32 - 1;
    let mut left: i32 = 0;
    let mut right: i32 = matrix[0].len() as i32 - 1;
    while top <= bottom && left <= right {
        for col in left..=right {
            res.push(matrix[top as usize][col as usize]);
        }
        top += 1;
        if top > bottom {
            break; // matrix is down to 1 row: don't walk it again as a column
        }
        for row in top..=bottom {
            res.push(matrix[row as usize][right as usize]);
        }
        right -= 1;
        if left > right {
            break; // down to 1 column: don't walk it again as a row
        }
        for col in (left..=right).rev() {
            res.push(matrix[bottom as usize][col as usize]);
        }
        bottom -= 1;
        if top > bottom {
            break;
        }
        for row in (top..=bottom).rev() {
            res.push(matrix[row as usize][left as usize]);
        }
        left += 1;
    }
    res
}
```

The tabs show exactly the main approach (boundary shrinking); the TypeScript signature uses `type Matrix = number[][]`. The downloadable file also has the reference approach (four-direction simulation) and the two buggy functions used for the measurements above. The nine hand-made test cases cover the problem's two original examples, a 1×1 matrix, a single-row matrix, a single-column matrix, a square 2×2 matrix, two rectangular matrices (2×3 and 3×2), and a matrix with negative numbers.

```text
9/9 cases passed
192/192 cases passed (cross-checked against four-direction simulation)
Assuming a square matrix: wrong in 168/192 cases
Missing the boundary check between sides: wrong in 84/192 cases
```

*(Output labels translated; the files themselves print Vietnamese.)*

All seven languages print these same four lines, with the same numbers (I ran every file in `content/code/neetcode-spiral-matrix/`).

## Misconceptions and common traps

- **Assuming the matrix is always square.** Using the row count as the column count too, instead of reading `matrix[0].length`. Wrong on 168/192 test inputs above; concretely, `[[1, 2, 3], [4, 5, 6]]` gives `[1, 2, 5, 4]` instead of `[1, 2, 3, 6, 5, 4]`.
- **Missing the boundary check between sides.** Only checking `top <= bottom && left <= right` at the top of each round, forgetting to re-check right after shrinking each boundary. Wrong on 84/192 test inputs, all of them matrices down to a single row or column on the last round; concrete examples in How it works above.
- **Python: a "one-liner" taken too far.** A popular write-up: `while matrix: res += matrix.pop(0); matrix = list(zip(*matrix))[::-1]`. It returns the right answer, but `matrix.pop(0)` mutates the original matrix object directly, before the next line rebinds `matrix` to a brand-new list — so after calling it, the caller's own matrix has lost its first row. I ran it: before the call the matrix was `[[1, 2, 3], [4, 5, 6], [7, 8, 9]]`; after the call, the caller's variable was only `[[4, 5, 6], [7, 8, 9]]`, even though the function's return value was correct.
- **Go, Java: a "jagged" matrix crashes the program.** Both languages allow a two-dimensional slice/array whose rows have different lengths; if the code reads `matrix[row][right]` and that particular row is shorter than `right`, the program crashes. I ran it on `[[1, 2, 3], [4, 5]]`: Go reports `panic: runtime error: index out of range [2] with length 2`; Java reports `ArrayIndexOutOfBoundsException: Index 2 out of bounds for length 2`. The problem guarantees the matrix is never jagged, so this doesn't come up here, but code that gets reused elsewhere should watch for it.
- **JavaScript, PHP: the same jagged matrix, but silently wrong instead of a crash.** I ran the same `[[1, 2, 3], [4, 5]]` through the same index reads: JavaScript returns `[1, 2, 3, undefined, 5, 4]` — no exception, it just slots `undefined` into the missing spot. PHP returns a `Warning: Undefined array key 2` and slots `NULL` into the result array, and the program keeps running. There's no exception to catch, so this kind of bug is easy to miss unless you compare the result element by element.
- **Rust: using `usize` for the four boundaries and subtracting 1 once a boundary is already 0.** On a single-column matrix, `right` shrinks to 0 and then gets subtracted again on the next leg. I ran both builds: the debug build (no `-O`) panics immediately with `thread 'main' panicked ... attempt to subtract with overflow`; the release build (`rustc -O`, the exact flag this page's run command uses) doesn't panic at the subtraction (it wraps around to `18446744073709551615`), and instead panics later, the moment that value is used as an index: `index out of bounds: the len is 1 but the index is 18446744073709551615`. Using `i32` (or `isize`) for the four boundaries, as the file in this post does, avoids this failure mode entirely.

## Self-check questions

> [!question]- Why doesn't boundary shrinking need a `visited` matrix?
> Because the four boundaries `top, bottom, left, right` already say exactly which part of the matrix is unvisited: every cell inside those boundaries hasn't been visited yet, every cell outside them was visited on an earlier round. There's nothing to remember cell by cell.

> [!question]- On a matrix with a single row, what happens if you skip the `top > bottom` check right after `top++`?
> The loop still thinks there's a row below to walk, so it walks the right column (into a row that doesn't exist, or re-reads the same row), then walks that same row backward again as the "bottom" row — giving a longer result with repeated elements, like `[1, 2, 3, 4, 5]` turning into `[1, 2, 3, 4, 5, 4, 3, 2, 1]`.

> [!question]- On a 2-row, 3-column matrix, why does assuming a square matrix go wrong?
> Because it computes `right = matrix.length - 1 = 1` (treating it as 2 columns) instead of `right = matrix[0].length - 1 = 2` (the actual 3 columns), so the third column (index 2) is never read at all.

> [!question]- What order does boundary shrinking walk in, and which boundary shrinks after each side?
> Top (left → right, shrinks `top`) → right (new top → bottom, shrinks `right`) → bottom (new right → left, shrinks `bottom`) → left (new bottom → top, shrinks `left`) → repeat from the top with all four boundaries now shrunk.

> [!question]- Why use `i32` instead of `usize` for the four boundaries in Rust?
> Because `right` or `bottom` may need to go logically below 0 when the matrix is down to its last column or row, before the loop gets a chance to check and stop. `usize` can't represent a negative number: that subtraction overflows, leading to a panic (debug) or an enormous index value that panics later (release). `i32` lets a negative value pass through safely, and the four boundaries are always checked with `>`/`<=` right after.

## References

- [LeetCode 54: Spiral Matrix](https://leetcode.com/problems/spiral-matrix/)
