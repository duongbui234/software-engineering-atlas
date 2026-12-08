---
title: "Matrices"
description: "Four problems on a 2D grid share one trick: use the matrix itself (or a few index variables) as the extra memory, instead of allocating a second grid or set."
date: 2026-11-28T21:00:00+07:00
tags: [algorithms, neetcode, matrices]
type: learn
level: intermediate
series: neetcode-misc
part: 6
draft: false
lang: en
sources:
  - https://leetcode.com/problems/rotate-image/
  - https://leetcode.com/problems/spiral-matrix/
  - https://leetcode.com/problems/set-matrix-zeroes/
  - https://leetcode.com/problems/detect-squares/
---

> [!tldr] Quick read
> - All four problems at this station ask the same question: **can what I need to remember be stored inside the grid itself, or in a few index variables?** If so, extra memory drops from O(m·n) to O(1).
> - Rotate Image: rotating 90° clockwise = transpose (swap `a[i][j]` with `a[j][i]`, upper half only), then reverse each row. No second matrix needed.
> - Spiral Matrix: four edges `top, bottom, left, right` replace a `visited` matrix. Finish a side and shrink that edge inward; two checks in the middle of the loop keep a one-row or one-column matrix from being walked twice.
> - Set Matrix Zeroes (the anchor problem): the matrix's own row 0 and column 0 record which rows and columns must be zeroed. Cell `(0, 0)` is shared by two jobs, so two flags are saved separately before anything is overwritten.
> - Detect Squares: for an axis-aligned square, two points in the same column fix the side, and the other two corners are forced into place; look them up in a point counter and **multiply** the counts, because duplicate points make different squares.

> [!info] Context
> This is the sixth station of [[en/series/neetcode-misc|the NeetCode Line: Mixed Techniques]], right after [[en/posts/2026-11-28-neetcode-intervals|station MISC-05: Intervals]]. It is not tied to any of my own projects. You only need two-dimensional arrays, nested loops and a hash map; you do not need to read the previous station.

> [!abstract]- Quick glossary for this post (click to open)
> - A **matrix** is a two-dimensional array with `m` rows and `n` columns; `a[i][j]` is the cell in row `i`, column `j`, counting from 0. A **square matrix** has `m = n`.
> - **In-place** means editing the input array directly, using only O(1) extra variables and never allocating a new array of the same size.
> - The **main diagonal** is the cells `a[i][i]`, from the top-left corner to the bottom-right corner.
> - [[en/concepts/in-place-transpose|In-Place Transpose]] flips a square matrix across its main diagonal by swapping `a[i][j]` with `a[j][i]` for every `i < j`.
> - [[en/concepts/boundary-shrinking|Boundary Shrinking]] keeps four edges (top, bottom, left, right) and moves one edge inward after each side walked, instead of marking visited cells.
> - [[en/concepts/marker-row-and-column|Marker Row And Column]] uses the matrix's own row 0 and column 0 as two flag arrays.
> - [[en/concepts/axis-aligned-square-counting|Axis-Aligned Square Counting]] derives the side from two points in the same column, then looks up the other two corners in a counter.
> - A [[en/concepts/hash-map|Hash Map]] maps keys to values with O(1) average lookups; here the key is a coordinate and the value is how many times that point appeared.

## Picture it first: the pinboard in the duty room

I work shifts in a dispatch room with a pinboard divided into cells, and the rule is **no second board may be brought into the room**. In the morning, the boss asks me to rotate the whole board 90° to match the wall map; I don't take everything down and copy it onto another board, I flip the cards across the diagonal and then reverse each row. At noon, I read the notices in a spiral from the outer edge to the middle; instead of marking each card I have read, I just slide the four magnetic strips on the four edges inward after each side. In the afternoon, a card is flagged "broken"; the rule is that a broken card strikes out its whole row and its whole column. I have no notebook of my own, so I jot notes right on the board's top row and outermost column; only the corner cell has to be remembered separately in my head, because it belongs to both. In the evening, the boss pushes in a new pin and asks how many squares have that pin as a corner; I look down its column, each pin in the same column tells me the side, and the other two corners have exactly one place left to look.

| Everyday life | Concept |
|---|---|
| No second board allowed in the room | Work in place, O(1) extra memory |
| Flip the cards across the diagonal, then reverse each row | [[en/concepts/in-place-transpose\|In-Place Transpose]], Rotate Image |
| Four magnetic strips slide inward after each side | [[en/concepts/boundary-shrinking\|Boundary Shrinking]], Spiral Matrix |
| Notes on the top row and the outermost column | [[en/concepts/marker-row-and-column\|Marker Row And Column]], Set Matrix Zeroes |
| The corner cell belongs to both, so remember it separately | Two flags `firstRowZero`, `firstColZero` |
| A pin in the same column gives the side, the other corners are forced | [[en/concepts/axis-aligned-square-counting\|Axis-Aligned Square Counting]], Detect Squares |
| Three pins stacked in one spot are three squares | Multiply the counts, don't add |

```mermaid
flowchart TB
  A["Grid problem:<br/>what to<br/>remember?"]
  B["New spot<br/>of each cell?"]
  C["Transpose,<br/>reverse rows"]
  D["Cells already<br/>visited?"]
  E["Four edges<br/>shrink"]
  F["Rows, cols<br/>to zero?"]
  G["Row 0, col 0<br/>as marks"]
  H["Points<br/>added?"]
  I["Count by<br/>coordinate"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D
  D -- "yes" --> E
  D -- "no" --> F
  F -- "yes" --> G
  F -- "no" --> H
  H --> I
```

The four result boxes are the four problems of the station. The first three store their information inside the grid or in a few index variables; the last one has no grid to borrow, so the coordinate counter is its "sparse grid".

## The problem: a second grid is easy, but costs double

I used to think every matrix problem could be solved by building one more grid: for rotation, copy into `new[j][n-1-i]`; for the spiral, keep `visited[m][n]`; for zeroing, collect every `(i, j)` holding a 0 into a set and scan again. All three are correct, and all three cost O(m·n) extra memory. Rotate Image forbids it outright (the problem demands an in-place edit). Set Matrix Zeroes allows it, but its follow-up asks directly: O(m·n) is bad, O(m + n) is better, can it be done with constant memory?

The question of this station is: **is there somewhere inside the existing data to store what I need to remember?** For rotation, the order of two flips does the job of remembering the new positions. For the spiral, four edges summarize the whole walked region. For zeroing, the first row and first column that are about to be overwritten are also the place to take notes. Detect Squares is a design problem (a class with `add` and `count`), with no grid given; there the question becomes: what do I need to look up to avoid trying every triple of points?

## How it works

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/neetcode-matrices/zeroes.en.html" title="Set Matrix Zeroes on &#91;&#91;0,1,2,0],[3,4,5,2],[1,3,1,5&#93;&#93;" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Set Matrix Zeroes on <code>&#91;&#91;0,1,2,0],[3,4,5,2],[1,3,1,5&#93;&#93;</code>: save two flags first, scan and write marks into row 0 / column 0, zero the inside according to the marks, and only then handle column 0 and row 0 with the saved flags. The result is <code>&#91;&#91;0,0,0,0],[0,4,5,0],[0,3,1,0&#93;&#93;</code>, with no extra array allocated.</span><a href="../diagrams/neetcode-matrices/zeroes.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### The common shape: find storage inside the data

All four solutions follow the same shape:

1. Write down the easiest approach, using a second grid or set, and state clearly **what information** that grid remembers.
2. Ask whether that information has a more compact structure: an order of operations, a few edge variables, one row and one column.
3. Find a place to store it inside the existing data, and point out which cell is **shared by two jobs**.
4. Save that shared part into one or two variables **before** overwriting it.

Step 4 is where the whole station goes wrong most often: cell `(0, 0)` in Set Matrix Zeroes, the last remaining row in Spiral Matrix, the lower triangle in Rotate Image.

### Rotate Image: two flips instead of one rotation

The problem gives an `n × n` square matrix, `1 ≤ n ≤ 20`, and demands a 90° clockwise rotation **in place**. After rotating, cell `(i, j)` sits at `(j, n − 1 − i)`. I split that move into two flips, each of which only swaps pairs of cells:

| Step | Cell `(i, j)` goes to | How |
|---|---|---|
| Transpose | `(j, i)` | swap `a[i][j]` with `a[j][i]`, only when `i < j` |
| Reverse each row | `(j, n − 1 − i)` | reverse every row |

That is [[en/concepts/in-place-transpose|In-Place Transpose]]. Why only the upper half? If the `j` loop starts at 0, each pair is swapped twice and returns to where it was: the transpose becomes the identity, and the result is just the row reversal (`[[3,2,1],[6,5,4],[9,8,7]]` instead of `[[7,4,1],[8,5,2],[9,6,3]]`). Reversing the order of the rows (`reverse` on the whole matrix) after the transpose gives a counterclockwise rotation instead: `[[3,6,9],[2,5,8],[1,4,7]]`. O(n²) time, O(1) extra memory.

### Spiral Matrix: four edges instead of a visited matrix

The problem gives an `m × n` matrix (`1 ≤ m, n ≤ 10`, not necessarily square) and asks for its elements in clockwise spiral order. Instead of `visited`, I keep four edges. That is [[en/concepts/boundary-shrinking|Boundary Shrinking]]: each round walks four sides, and whichever side is finished has its edge shrunk.

| Side | Walk | Shrink |
|---|---|---|
| top | `left → right` along row `top` | `top++` |
| right | `top → bottom` along column `right` | `right--` |
| bottom | `right → left` along row `bottom`, **if** `top ≤ bottom` | `bottom--` |
| left | `bottom → top` along column `left`, **if** `left ≤ right` | `left++` |

The two "if"s are the shared part of this problem. After the first two sides, the edges may already have crossed in the middle of a round: if only one row is left, the top side has already read it, and a bottom side that keeps going would read the same row backward. Drop the two checks and `[[1,2,3,4]]` gives `[1,2,3,4,3,2,1]`, and a 3 × 4 matrix gets an extra 6 at the end. The outer loop stops when `top > bottom` or `left > right`. O(m·n) time, O(1) memory besides the result array.

### Set Matrix Zeroes: row 0 and column 0 as the notebook

This is the anchor problem. The problem gives an `m × n` matrix (`1 ≤ m, n ≤ 200`, values from `−2³¹` to `2³¹ − 1`): any cell equal to 0 zeroes its whole row and whole column, in place. The naive way, zeroing as soon as you meet a 0, breaks things because the newly created zeros get treated as original zeros: `[[0,1],[1,1]]` becomes all zeros instead of `[[0,0],[0,1]]`. So you must **record first, zero later**, and the only question left is where to record.

A set of coordinates costs O(m·n); two flag arrays `rowZero[m]`, `colZero[n]` cost O(m + n). [[en/concepts/marker-row-and-column|Marker Row And Column]] stores those two flag arrays right inside row 0 (the column flags) and column 0 (the row flags). Those cells will be zeroed anyway if their flag is on, so overwriting them loses nothing, **except** whether row 0 and column 0 held an original zero. Those two facts must be saved into two variables before scanning. Figure 1 runs all five steps:

| Step | What | Why here |
|---|---|---|
| 1 | `firstRowZero`, `firstColZero` = does row 0, column 0 hold an original 0 | step 2 will overwrite them |
| 2 | on `a[i][j] = 0`, write `a[i][0] = 0`, `a[0][j] = 0` | the notebook is row 0, column 0 |
| 3 | for `i, j ≥ 1`: zero if `a[i][0]` or `a[0][j]` is 0 | read the notebook, don't touch it yet |
| 4 | if `firstColZero`, zero all of column 0 | saved flag, never read `a[0][0]` |
| 5 | if `firstRowZero`, zero all of row 0 | same as above |

Cell `(0, 0)` is both row 0's flag and column 0's flag, so the most frugal version keeps only one extra variable and lets `a[0][0]` carry one of the two jobs. The code below keeps two flags for readability; both ways are O(1). The classic bug is reading `a[0][0]` to decide column 0: with `[[1,0],[1,1]]`, the 0 at `(0, 1)` writes a mark into `a[0][0]`, and column 0 is wrongly zeroed, giving `[[0,0],[0,0]]` instead of `[[0,0],[1,0]]`. If step 3 also scans row 0 and column 0, it goes wrong the same way: `[[1,0,3],[4,5,6],[7,8,9]]` becomes all zeros instead of `[[0,0,0],[4,0,6],[7,0,9]]`. O(m·n) time, O(1) extra memory.

### Detect Squares: two points in one column fix the side

The problem is a class with `add(point)` and `count(point)`, coordinates from 0 to 1000, at most 3000 calls in total. `count` asks how many ways there are to choose three added points that, together with the query point, form a square with **positive area** and sides parallel to the axes. A point may be added several times, and each copy is a separate point.

Trying every triple of points is O(k³). [[en/concepts/axis-aligned-square-counting|Axis-Aligned Square Counting]] removes two loop levels: for a query `(x, y)`, each point `(x, py)` in the same column and a different row immediately gives a signed side `d = py − y`. The other two corners are forced into `(x + d, y), (x + d, py)` or, if the square opens to the left, `(x − d, y), (x − d, py)`. I keep a [[en/concepts/hash-map|hash map]] from coordinate to add count, and each side contributes `count(x, py) × count(x2, y) × count(x2, py)`:

```mermaid
flowchart TB
  Q["Query (x, y)"]
  P["Take a point<br/>in its column (x, py)"]
  K["Different row?<br/>py ≠ y"]
  D["d = py − y"]
  R["Right side<br/>x2 = x + d"]
  L["Left side<br/>x2 = x − d"]
  M["Add c · count(x2, y)<br/>· count(x2, py)"]
  Q --> P --> K --> D --> R --> L --> M
```

Three traps live inside that formula. Without excluding `py = y`, `d = 0` and the query point pairs with itself: add `(5, 5)` then query `(5, 5)` and you get 2 instead of 0. Trying only one side misses squares on the left: add `(11, 10), (11, 2), (3, 2)` then query `(3, 10)`; the answer is 1, trying only the right side gives 0. Adding instead of multiplying miscounts duplicates: the problem's example adds `(11, 2)` twice, the answer is 2, adding gives 4. The version at this station scans the whole counter and filters points in the same column, O(k) per `count` with k distinct points; the [[en/problems/detect-squares|Detect Squares]] problem page also keeps an index by column so it only walks the points in that column. `add` is O(1).

### Five problems at one station

| Problem | What differs |
|---|---|
| [[en/problems/set-matrix-zeroes\|Set Matrix Zeroes]] | The anchor problem. Row 0, column 0 as the notebook; save two flags before scanning; handle row 0, column 0 last. |
| [[en/problems/rotate-image\|Rotate Image]] | Transpose the upper half, then reverse each row; reversing columns instead of rows rotates counterclockwise. |
| [[en/problems/spiral-matrix\|Spiral Matrix]] | Four shrinking edges; check `top ≤ bottom` and `left ≤ right` mid-round for non-square matrices. |
| [[en/problems/detect-squares\|Detect Squares]] | A design problem: a coordinate counter, a same-column point gives the side, try both sides, multiply the counts. |
| [[en/problems/transpose-matrix\|Transpose Matrix]] | A rectangular matrix changes shape from `m × n` to `n × m`, so it cannot be swapped in place: allocate a new array and set `res[j][i] = a[i][j]`. |

Transpose Matrix is the counterexample of the whole station. Rotate Image's trick of swapping the upper half across the diagonal only works for a square matrix; a rectangular matrix produces a result of a different shape, so the simplest solution allocates a new array. The problem page adds an in-place method on a flat array using permutation cycles.

## Runnable example

[TypeScript](../code/neetcode-matrices/matrices.ts) · [Python](../code/neetcode-matrices/matrices.py) · [Go](../code/neetcode-matrices/matrices.go) · [Java](../code/neetcode-matrices/matrices.java) · [JavaScript](../code/neetcode-matrices/matrices.js) · [PHP](../code/neetcode-matrices/matrices.php) · [Rust](../code/neetcode-matrices/matrices.rs)

```ts
// Rotate Image: transpose (swap a[i][j] with a[j][i], upper triangle only), then reverse each row to rotate 90° clockwise.
function rotate(matrix: number[][]): void {
    const n = matrix.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            [matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]] // upper half only, the lower half falls into place
        }
    }
    for (const row of matrix) row.reverse() // reversing rows: clockwise; reversing columns (before transposing) would rotate counterclockwise
}

// Spiral Matrix: four edges top/bottom/left/right replace a visited matrix; after walking one side, shrink that edge inward.
function spiralOrder(matrix: number[][]): number[] {
    const res: number[] = []
    let top = 0, bottom = matrix.length - 1
    let left = 0, right = matrix[0].length - 1
    while (top <= bottom && left <= right) {
        for (let j = left; j <= right; j++) res.push(matrix[top][j])
        top++
        for (let i = top; i <= bottom; i++) res.push(matrix[i][right])
        right--
        if (top <= bottom) { // the bottom row is still unwalked (the matrix is not down to a single row)
            for (let j = right; j >= left; j--) res.push(matrix[bottom][j])
            bottom--
        }
        if (left <= right) { // the left column is still unwalked (the matrix is not down to a single column)
            for (let i = bottom; i >= top; i--) res.push(matrix[i][left])
            left++
        }
    }
    return res
}

// Set Matrix Zeroes: use the matrix's own row 0 and column 0 as a "notebook" of rows/columns to zero.
function setZeroes(matrix: number[][]): void {
    const m = matrix.length, n = matrix[0].length
    const firstRowZero = matrix[0].some((v) => v === 0) // saved before the marking pass overwrites (0, *)
    const firstColZero = matrix.some((row) => row[0] === 0) // saved before the marking pass overwrites (*, 0)
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (matrix[i][j] === 0) {
                matrix[i][0] = 0 // mark row i to be zeroed
                matrix[0][j] = 0 // mark column j to be zeroed
            }
        }
    }
    for (let i = 1; i < m; i++) { // skip row 0 and column 0: they are the marks, handled separately below
        for (let j = 1; j < n; j++) {
            if (matrix[i][0] === 0 || matrix[0][j] === 0) matrix[i][j] = 0
        }
    }
    if (firstColZero) for (let i = 0; i < m; i++) matrix[i][0] = 0 // (0,0) is shared, so column 0 is handled with the saved flag
    if (firstRowZero) for (let j = 0; j < n; j++) matrix[0][j] = 0 // then row 0, also with its saved flag
}

// Detect Squares: a design problem (add/count over a stream of points), not a pure function over a given array.
class DetectSquares {
    private countMap = new Map<string, number>() // "x,y" -> how many times that point was added (duplicates count separately)

    add(point: [number, number]): void {
        const key = `${point[0]},${point[1]}`
        this.countMap.set(key, (this.countMap.get(key) ?? 0) + 1)
    }

    count(point: [number, number]): number {
        const [x, y] = point
        let total = 0
        for (const [key, c] of this.countMap) {
            const [px, py] = key.split(',').map(Number)
            if (px !== x || py === y) continue // need the same column x and a different row y (side > 0)
            const d = py - y // the square's side, signed
            for (const x2 of [x + d, x - d]) { // the square can open to either side, so try both
                const corner1 = this.countMap.get(`${x2},${y}`) ?? 0
                const corner2 = this.countMap.get(`${x2},${py}`) ?? 0
                total += c * corner1 * corner2 // multiply, not add: duplicate points make different squares
            }
        }
        return total
    }
}
```
```python
def rotate(matrix):
    """Transpose (swap a[i][j] with a[j][i], upper triangle only), then reverse each row to rotate 90° clockwise."""
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]  # upper half only, the lower half falls into place
    for row in matrix:
        row.reverse()  # reversing rows: clockwise; reversing columns (before transposing) would rotate counterclockwise


def spiral_order(matrix):
    """Four edges top/bottom/left/right replace a visited matrix; after walking one side, shrink that edge inward."""
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for j in range(left, right + 1):
            res.append(matrix[top][j])
        top += 1
        for i in range(top, bottom + 1):
            res.append(matrix[i][right])
        right -= 1
        if top <= bottom:  # the bottom row is still unwalked (the matrix is not down to a single row)
            for j in range(right, left - 1, -1):
                res.append(matrix[bottom][j])
            bottom -= 1
        if left <= right:  # the left column is still unwalked (the matrix is not down to a single column)
            for i in range(bottom, top - 1, -1):
                res.append(matrix[i][left])
            left += 1
    return res


def set_zeroes(matrix):
    """Use the matrix's own row 0 and column 0 as a "notebook" of rows/columns to zero."""
    m, n = len(matrix), len(matrix[0])
    first_row_zero = any(v == 0 for v in matrix[0])  # saved before the marking pass overwrites (0, *)
    first_col_zero = any(row[0] == 0 for row in matrix)  # saved before the marking pass overwrites (*, 0)
    for i in range(m):
        for j in range(n):
            if matrix[i][j] == 0:
                matrix[i][0] = 0  # mark row i to be zeroed
                matrix[0][j] = 0  # mark column j to be zeroed
    for i in range(1, m):  # skip row 0 and column 0: they are the marks, handled separately below
        for j in range(1, n):
            if matrix[i][0] == 0 or matrix[0][j] == 0:
                matrix[i][j] = 0
    if first_col_zero:  # (0,0) is shared, so column 0 is handled with the saved flag
        for i in range(m):
            matrix[i][0] = 0
    if first_row_zero:  # then row 0, also with its saved flag
        for j in range(n):
            matrix[0][j] = 0


class DetectSquares:
    """A design problem (add/count over a stream of points), not a pure function over a given array."""

    def __init__(self):
        self.count_map = {}  # (x, y) -> how many times that point was added (duplicates count separately)

    def add(self, point):
        key = (point[0], point[1])
        self.count_map[key] = self.count_map.get(key, 0) + 1

    def count(self, point):
        x, y = point
        total = 0
        for (px, py), c in self.count_map.items():
            if px != x or py == y:  # need the same column x and a different row y (side > 0)
                continue
            d = py - y  # the square's side, signed
            for x2 in (x + d, x - d):  # the square can open to either side, so try both
                corner1 = self.count_map.get((x2, y), 0)
                corner2 = self.count_map.get((x2, py), 0)
                total += c * corner1 * corner2  # multiply, not add: duplicate points make different squares
        return total
```
```go
// Rotate Image: transpose (swap a[i][j] with a[j][i], upper triangle only), then reverse each row to rotate 90° clockwise.
func rotate(matrix [][]int) {
	n := len(matrix)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j] // upper half only, the lower half falls into place
		}
	}
	for _, row := range matrix { // reversing rows: clockwise; reversing columns (before transposing) would rotate counterclockwise
		for l, r := 0, len(row)-1; l < r; l, r = l+1, r-1 {
			row[l], row[r] = row[r], row[l]
		}
	}
}

// Spiral Matrix: four edges top/bottom/left/right replace a visited matrix; after walking one side, shrink that edge inward.
func spiralOrder(matrix [][]int) []int {
	res := []int{}
	top, bottom := 0, len(matrix)-1
	left, right := 0, len(matrix[0])-1
	for top <= bottom && left <= right {
		for j := left; j <= right; j++ {
			res = append(res, matrix[top][j])
		}
		top++
		for i := top; i <= bottom; i++ {
			res = append(res, matrix[i][right])
		}
		right--
		if top <= bottom { // the bottom row is still unwalked (the matrix is not down to a single row)
			for j := right; j >= left; j-- {
				res = append(res, matrix[bottom][j])
			}
			bottom--
		}
		if left <= right { // the left column is still unwalked (the matrix is not down to a single column)
			for i := bottom; i >= top; i-- {
				res = append(res, matrix[i][left])
			}
			left++
		}
	}
	return res
}

// Set Matrix Zeroes: use the matrix's own row 0 and column 0 as a "notebook" of rows/columns to zero.
func setZeroes(matrix [][]int) {
	m, n := len(matrix), len(matrix[0])
	firstRowZero := false
	for _, v := range matrix[0] { // saved before the marking pass overwrites (0, *)
		if v == 0 {
			firstRowZero = true
		}
	}
	firstColZero := false
	for _, row := range matrix { // saved before the marking pass overwrites (*, 0)
		if row[0] == 0 {
			firstColZero = true
		}
	}
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			if matrix[i][j] == 0 {
				matrix[i][0] = 0 // mark row i to be zeroed
				matrix[0][j] = 0 // mark column j to be zeroed
			}
		}
	}
	for i := 1; i < m; i++ { // skip row 0 and column 0: they are the marks, handled separately below
		for j := 1; j < n; j++ {
			if matrix[i][0] == 0 || matrix[0][j] == 0 {
				matrix[i][j] = 0
			}
		}
	}
	if firstColZero { // (0,0) is shared, so column 0 is handled with the saved flag
		for i := 0; i < m; i++ {
			matrix[i][0] = 0
		}
	}
	if firstRowZero { // then row 0, also with its saved flag
		for j := 0; j < n; j++ {
			matrix[0][j] = 0
		}
	}
}

// DetectSquares: a design problem (add/count over a stream of points), not a pure function over a given array.
type point struct{ x, y int }

type DetectSquares struct {
	countMap map[point]int // how many times that point was added (duplicates count separately)
}

func NewDetectSquares() *DetectSquares {
	return &DetectSquares{countMap: map[point]int{}}
}

func (ds *DetectSquares) Add(p point) {
	ds.countMap[p]++
}

func (ds *DetectSquares) Count(q point) int {
	total := 0
	for p, c := range ds.countMap {
		if p.x != q.x || p.y == q.y { // need the same column x and a different row y (side > 0)
			continue
		}
		d := p.y - q.y // the square's side, signed
		for _, x2 := range [2]int{q.x + d, q.x - d} { // the square can open to either side, so try both
			corner1 := ds.countMap[point{x2, q.y}]
			corner2 := ds.countMap[point{x2, p.y}]
			total += c * corner1 * corner2 // multiply, not add: duplicate points make different squares
		}
	}
	return total
}
```
```java
// Rotate Image: transpose (swap a[i][j] with a[j][i], upper triangle only), then reverse each row to rotate 90° clockwise.
static void rotate(int[][] matrix) {
    int n = matrix.length;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int tmp = matrix[i][j]; // upper half only, the lower half falls into place
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = tmp;
        }
    }
    for (int[] row : matrix) { // reversing rows: clockwise; reversing columns (before transposing) would rotate counterclockwise
        for (int l = 0, r = row.length - 1; l < r; l++, r--) {
            int tmp = row[l];
            row[l] = row[r];
            row[r] = tmp;
        }
    }
}

// Spiral Matrix: four edges top/bottom/left/right replace a visited matrix; after walking one side, shrink that edge inward.
static List<Integer> spiralOrder(int[][] matrix) {
    List<Integer> res = new ArrayList<>();
    int top = 0, bottom = matrix.length - 1;
    int left = 0, right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++) res.add(matrix[top][j]);
        top++;
        for (int i = top; i <= bottom; i++) res.add(matrix[i][right]);
        right--;
        if (top <= bottom) { // the bottom row is still unwalked (the matrix is not down to a single row)
            for (int j = right; j >= left; j--) res.add(matrix[bottom][j]);
            bottom--;
        }
        if (left <= right) { // the left column is still unwalked (the matrix is not down to a single column)
            for (int i = bottom; i >= top; i--) res.add(matrix[i][left]);
            left++;
        }
    }
    return res;
}

// Set Matrix Zeroes: use the matrix's own row 0 and column 0 as a "notebook" of rows/columns to zero.
static void setZeroes(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    boolean firstRowZero = false;
    for (int v : matrix[0]) if (v == 0) firstRowZero = true; // saved before the marking pass overwrites (0, *)
    boolean firstColZero = false;
    for (int[] row : matrix) if (row[0] == 0) firstColZero = true; // saved before the marking pass overwrites (*, 0)
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            if (matrix[i][j] == 0) {
                matrix[i][0] = 0; // mark row i to be zeroed
                matrix[0][j] = 0; // mark column j to be zeroed
            }
        }
    }
    for (int i = 1; i < m; i++) { // skip row 0 and column 0: they are the marks, handled separately below
        for (int j = 1; j < n; j++) {
            if (matrix[i][0] == 0 || matrix[0][j] == 0) matrix[i][j] = 0;
        }
    }
    if (firstColZero) for (int i = 0; i < m; i++) matrix[i][0] = 0; // (0,0) is shared, so column 0 is handled with the saved flag
    if (firstRowZero) for (int j = 0; j < n; j++) matrix[0][j] = 0; // then row 0, also with its saved flag
}

// DetectSquares: a design problem (add/count over a stream of points), not a pure function over a given array.
static class DetectSquares {
    private final Map<Long, Integer> countMap = new HashMap<>(); // packed (x,y) key, number of adds (duplicates count separately)

    private static long key(int x, int y) {
        return ((long) (x + 2000) << 20) | (long) (y + 2000);
    }

    void add(int[] point) {
        long k = key(point[0], point[1]);
        countMap.merge(k, 1, Integer::sum);
    }

    int count(int[] point) {
        int x = point[0], y = point[1];
        int total = 0;
        for (Map.Entry<Long, Integer> e : countMap.entrySet()) {
            long k = e.getKey();
            int px = (int) (k >> 20) - 2000;
            int py = (int) (k & 0xFFFFF) - 2000;
            if (px != x || py == y) continue; // need the same column x and a different row y (side > 0)
            int d = py - y; // the square's side, signed
            for (int x2 : new int[]{x + d, x - d}) { // the square can open to either side, so try both
                int corner1 = countMap.getOrDefault(key(x2, y), 0);
                int corner2 = countMap.getOrDefault(key(x2, py), 0);
                total += e.getValue() * corner1 * corner2; // multiply, not add: duplicate points make different squares
            }
        }
        return total;
    }
}
```
```js
// Rotate Image: transpose (swap a[i][j] with a[j][i], upper triangle only), then reverse each row to rotate 90° clockwise.
function rotate(matrix) {
    const n = matrix.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            [matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]] // upper half only, the lower half falls into place
        }
    }
    for (const row of matrix) row.reverse() // reversing rows: clockwise; reversing columns (before transposing) would rotate counterclockwise
}

// Spiral Matrix: four edges top/bottom/left/right replace a visited matrix; after walking one side, shrink that edge inward.
function spiralOrder(matrix) {
    const res = []
    let top = 0, bottom = matrix.length - 1
    let left = 0, right = matrix[0].length - 1
    while (top <= bottom && left <= right) {
        for (let j = left; j <= right; j++) res.push(matrix[top][j])
        top++
        for (let i = top; i <= bottom; i++) res.push(matrix[i][right])
        right--
        if (top <= bottom) { // the bottom row is still unwalked (the matrix is not down to a single row)
            for (let j = right; j >= left; j--) res.push(matrix[bottom][j])
            bottom--
        }
        if (left <= right) { // the left column is still unwalked (the matrix is not down to a single column)
            for (let i = bottom; i >= top; i--) res.push(matrix[i][left])
            left++
        }
    }
    return res
}

// Set Matrix Zeroes: use the matrix's own row 0 and column 0 as a "notebook" of rows/columns to zero.
function setZeroes(matrix) {
    const m = matrix.length, n = matrix[0].length
    const firstRowZero = matrix[0].some((v) => v === 0) // saved before the marking pass overwrites (0, *)
    const firstColZero = matrix.some((row) => row[0] === 0) // saved before the marking pass overwrites (*, 0)
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (matrix[i][j] === 0) {
                matrix[i][0] = 0 // mark row i to be zeroed
                matrix[0][j] = 0 // mark column j to be zeroed
            }
        }
    }
    for (let i = 1; i < m; i++) { // skip row 0 and column 0: they are the marks, handled separately below
        for (let j = 1; j < n; j++) {
            if (matrix[i][0] === 0 || matrix[0][j] === 0) matrix[i][j] = 0
        }
    }
    if (firstColZero) for (let i = 0; i < m; i++) matrix[i][0] = 0 // (0,0) is shared, so column 0 is handled with the saved flag
    if (firstRowZero) for (let j = 0; j < n; j++) matrix[0][j] = 0 // then row 0, also with its saved flag
}

// Detect Squares: a design problem (add/count over a stream of points), not a pure function over a given array.
class DetectSquares {
    constructor() {
        this.countMap = new Map() // "x,y" -> how many times that point was added (duplicates count separately)
    }

    add(point) {
        const key = `${point[0]},${point[1]}`
        this.countMap.set(key, (this.countMap.get(key) ?? 0) + 1)
    }

    count(point) {
        const [x, y] = point
        let total = 0
        for (const [key, c] of this.countMap) {
            const [px, py] = key.split(',').map(Number)
            if (px !== x || py === y) continue // need the same column x and a different row y (side > 0)
            const d = py - y // the square's side, signed
            for (const x2 of [x + d, x - d]) { // the square can open to either side, so try both
                const corner1 = this.countMap.get(`${x2},${y}`) ?? 0
                const corner2 = this.countMap.get(`${x2},${py}`) ?? 0
                total += c * corner1 * corner2 // multiply, not add: duplicate points make different squares
            }
        }
        return total
    }
}
```
```php
// Rotate Image: transpose (swap a[i][j] with a[j][i], upper triangle only), then reverse each row to rotate 90° clockwise.
function rotate(array &$matrix): void {
    $n = count($matrix);
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            [$matrix[$i][$j], $matrix[$j][$i]] = [$matrix[$j][$i], $matrix[$i][$j]]; // upper half only, the lower half falls into place
        }
    }
    for ($i = 0; $i < $n; $i++) $matrix[$i] = array_reverse($matrix[$i]); // reversing rows: clockwise; reversing columns (before transposing) would rotate counterclockwise
}

// Spiral Matrix: four edges top/bottom/left/right replace a visited matrix; after walking one side, shrink that edge inward.
function spiralOrder(array $matrix): array {
    $res = [];
    $top = 0; $bottom = count($matrix) - 1;
    $left = 0; $right = count($matrix[0]) - 1;
    while ($top <= $bottom && $left <= $right) {
        for ($j = $left; $j <= $right; $j++) $res[] = $matrix[$top][$j];
        $top++;
        for ($i = $top; $i <= $bottom; $i++) $res[] = $matrix[$i][$right];
        $right--;
        if ($top <= $bottom) { // the bottom row is still unwalked (the matrix is not down to a single row)
            for ($j = $right; $j >= $left; $j--) $res[] = $matrix[$bottom][$j];
            $bottom--;
        }
        if ($left <= $right) { // the left column is still unwalked (the matrix is not down to a single column)
            for ($i = $bottom; $i >= $top; $i--) $res[] = $matrix[$i][$left];
            $left++;
        }
    }
    return $res;
}

// Set Matrix Zeroes: use the matrix's own row 0 and column 0 as a "notebook" of rows/columns to zero.
function setZeroes(array &$matrix): void {
    $m = count($matrix); $n = count($matrix[0]);
    $firstRowZero = in_array(0, $matrix[0], true); // saved before the marking pass overwrites (0, *)
    $firstColZero = false;
    for ($i = 0; $i < $m; $i++) if ($matrix[$i][0] === 0) $firstColZero = true; // saved before the marking pass overwrites (*, 0)
    for ($i = 0; $i < $m; $i++) {
        for ($j = 0; $j < $n; $j++) {
            if ($matrix[$i][$j] === 0) {
                $matrix[$i][0] = 0; // mark row i to be zeroed
                $matrix[0][$j] = 0; // mark column j to be zeroed
            }
        }
    }
    for ($i = 1; $i < $m; $i++) { // skip row 0 and column 0: they are the marks, handled separately below
        for ($j = 1; $j < $n; $j++) {
            if ($matrix[$i][0] === 0 || $matrix[0][$j] === 0) $matrix[$i][$j] = 0;
        }
    }
    if ($firstColZero) for ($i = 0; $i < $m; $i++) $matrix[$i][0] = 0; // (0,0) is shared, so column 0 is handled with the saved flag
    if ($firstRowZero) for ($j = 0; $j < $n; $j++) $matrix[0][$j] = 0; // then row 0, also with its saved flag
}

// DetectSquares: a design problem (add/count over a stream of points), not a pure function over a given array.
class DetectSquares {
    private array $countMap = []; // "x,y" -> how many times that point was added (duplicates count separately)

    public function add(array $point): void {
        $key = $point[0] . ',' . $point[1];
        $this->countMap[$key] = ($this->countMap[$key] ?? 0) + 1;
    }

    public function count(array $point): int {
        [$x, $y] = $point;
        $total = 0;
        foreach ($this->countMap as $key => $c) {
            [$px, $py] = array_map('intval', explode(',', $key));
            if ($px !== $x || $py === $y) continue; // need the same column x and a different row y (side > 0)
            $d = $py - $y; // the square's side, signed
            foreach ([$x + $d, $x - $d] as $x2) { // the square can open to either side, so try both
                $corner1 = $this->countMap[$x2 . ',' . $y] ?? 0;
                $corner2 = $this->countMap[$x2 . ',' . $py] ?? 0;
                $total += $c * $corner1 * $corner2; // multiply, not add: duplicate points make different squares
            }
        }
        return $total;
    }
}
```
```rust
// Rotate Image: transpose (swap a[i][j] with a[j][i], upper triangle only), then reverse each row to rotate 90° clockwise.
fn rotate(matrix: &mut Vec<Vec<i32>>) {
    let n = matrix.len();
    for i in 0..n {
        for j in (i + 1)..n {
            let tmp = matrix[i][j]; // upper half only, the lower half falls into place
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = tmp;
        }
    }
    for row in matrix.iter_mut() {
        row.reverse(); // reversing rows: clockwise; reversing columns (before transposing) would rotate counterclockwise
    }
}

// Spiral Matrix: four edges top/bottom/left/right replace a visited matrix; after walking one side, shrink that edge inward.
fn spiral_order(matrix: &[Vec<i32>]) -> Vec<i32> {
    let mut res = Vec::new();
    let (mut top, mut bottom) = (0i32, matrix.len() as i32 - 1);
    let (mut left, mut right) = (0i32, matrix[0].len() as i32 - 1);
    while top <= bottom && left <= right {
        for j in left..=right {
            res.push(matrix[top as usize][j as usize]);
        }
        top += 1;
        for i in top..=bottom {
            res.push(matrix[i as usize][right as usize]);
        }
        right -= 1;
        if top <= bottom {
            // the bottom row is still unwalked (the matrix is not down to a single row)
            for j in (left..=right).rev() {
                res.push(matrix[bottom as usize][j as usize]);
            }
            bottom -= 1;
        }
        if left <= right {
            // the left column is still unwalked (the matrix is not down to a single column)
            for i in (top..=bottom).rev() {
                res.push(matrix[i as usize][left as usize]);
            }
            left += 1;
        }
    }
    res
}

// Set Matrix Zeroes: use the matrix's own row 0 and column 0 as a "notebook" of rows/columns to zero.
fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {
    let m = matrix.len();
    let n = matrix[0].len();
    let first_row_zero = matrix[0].iter().any(|&v| v == 0); // saved before the marking pass overwrites (0, *)
    let first_col_zero = (0..m).any(|i| matrix[i][0] == 0); // saved before the marking pass overwrites (*, 0)
    for i in 0..m {
        for j in 0..n {
            if matrix[i][j] == 0 {
                matrix[i][0] = 0; // mark row i to be zeroed
                matrix[0][j] = 0; // mark column j to be zeroed
            }
        }
    }
    for i in 1..m {
        // skip row 0 and column 0: they are the marks, handled separately below
        for j in 1..n {
            if matrix[i][0] == 0 || matrix[0][j] == 0 {
                matrix[i][j] = 0;
            }
        }
    }
    if first_col_zero {
        // (0,0) is shared, so column 0 is handled with the saved flag
        for i in 0..m {
            matrix[i][0] = 0;
        }
    }
    if first_row_zero {
        // then row 0, also with its saved flag
        for j in 0..n {
            matrix[0][j] = 0;
        }
    }
}

// DetectSquares: a design problem (add/count over a stream of points), not a pure function over a given array.
struct DetectSquares {
    count_map: HashMap<(i32, i32), i32>, // (x, y) -> how many times that point was added (duplicates count separately)
}

impl DetectSquares {
    fn new() -> Self {
        DetectSquares { count_map: HashMap::new() }
    }

    fn add(&mut self, point: [i32; 2]) {
        *self.count_map.entry((point[0], point[1])).or_insert(0) += 1;
    }

    fn count(&self, point: [i32; 2]) -> i32 {
        let (x, y) = (point[0], point[1]);
        let mut total = 0;
        for (&(px, py), &c) in self.count_map.iter() {
            if px != x || py == y {
                continue; // need the same column x and a different row y (side > 0)
            }
            let d = py - y; // the square's side, signed
            for x2 in [x + d, x - d] {
                // the square can open to either side, so try both
                let corner1 = *self.count_map.get(&(x2, y)).unwrap_or(&0);
                let corner2 = *self.count_map.get(&(x2, py)).unwrap_or(&0);
                total += c * corner1 * corner2; // multiply, not add: duplicate points make different squares
            }
        }
        total
    }
}
```

The tabs excerpt all four solutions from the file; the test run sits further down in the file. Each file runs 25 cases: six for Rotate Image (including 1 × 1, negative numbers and a case that catches rotating the wrong way), six for Spiral Matrix (including wider than tall, taller than wide, one row, one column), six for Set Matrix Zeroes (including a 0 at `(0, 0)`, a 0 only in column 0, all zeros and a single row) and seven for Detect Squares (including the problem's example, stacked duplicate points, only the query point and a missing corner). The expected answers were computed beforehand by independent brute force: rotating into a new array, simulating the spiral, finding zeros with a set, and trying every triple of points.

```text
25/25 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

Run it with `node matrices.ts`, `python3 matrices.py`, `go run matrices.go`, `java matrices.java`, `node matrices.js`, `php matrices.php` or `rustc --edition 2021 -O matrices.rs -o /tmp/matrices && /tmp/matrices`. All seven print the same line above.

## Misconceptions and common traps

- Zeroing as soon as you meet a 0 in Set Matrix Zeroes. The new zeros drag in more rows and columns: `[[0,1],[1,1]]` becomes all zeros instead of `[[0,0],[0,1]]`.
- Reading `a[0][0]` as column 0's flag. That cell also receives row 0's mark, so `[[1,0],[1,1]]` gives `[[0,0],[0,0]]` instead of `[[0,0],[1,0]]`. Save the flags separately before scanning.
- Letting the inside-zeroing step also scan row 0 and column 0. The notebook gets edited while it is being read: `[[1,0,3],[4,5,6],[7,8,9]]` becomes all zeros.
- Transposing with `j` starting at 0 instead of `i + 1`. Each pair is swapped twice, the transpose does nothing, and Rotate Image is reduced to reversing rows.
- Reversing the wrong way in Rotate Image. After the transpose, reversing **each row** rotates clockwise; reversing the order of the rows (or each column) rotates counterclockwise.
- Dropping the two mid-round checks in Spiral Matrix. A square matrix may still come out right, but `[[1,2,3,4]]` gives `[1,2,3,4,3,2,1]`. Always test a one-row, a one-column and a non-square matrix.
- In Detect Squares, using a set instead of a counter, or adding instead of multiplying. Duplicate points are different squares: the problem's example gives 2, a set gives 1, adding gives 4.
- Forgetting to exclude `py = y` or trying only one side in Detect Squares. A side of 0 is not a square, and a square can open to the left as well as the right.

## Self-check questions

> [!question]- Why does Rotate Image only swap when `i < j`?
> Swapping `a[i][j]` with `a[j][i]` already handles both cells of the pair. If the loop also visits `(j, i)`, the pair is swapped again and goes back to where it was. A diagonal cell `(i, i)` would swap with itself, so skipping it is fine.

> [!question]- Rotating `[[1,2],[3,4]]` 90° clockwise with two flips gives what?
> Transpose: `[[1,3],[2,4]]`. Reverse each row: `[[3,1],[4,2]]`. Check with the formula: cell `(0, 0)` (the 1) goes to `(0, n − 1 − 0) = (0, 1)`, and indeed the 1 is in row 0, column 1.

> [!question]- Which check does Spiral Matrix need on `[[1],[2],[3]]`?
> The top side reads 1, `top` becomes 1. The right side reads 2, 3, `right` becomes −1. Now `left = 0 > right = −1`, so the `left ≤ right` check blocks the left side and 3 and 2 are not read again. The result is `[1, 2, 3]`.

> [!question]- In Set Matrix Zeroes, why are row 0 and column 0 handled last?
> They are the notebook. The inside-zeroing step must read the notebook intact. If row 0 holds an original 0 and I zero it first, every column looks marked, and the whole inside becomes 0.

> [!question]- After adding `(1, 1), (1, 3), (3, 1), (3, 3), (3, 3)`, what does `count((1, 1))` return?
> The point in the same column as `(1, 1)` is `(1, 3)`, side `d = 2`. The right side needs `(3, 1)` (once) and `(3, 3)` (twice): it contributes `1 × 1 × 2 = 2`. The left side needs `(−1, 1)`, which is absent. The answer is 2.

## References

- [Rotate Image](https://leetcode.com/problems/rotate-image/) · [Spiral Matrix](https://leetcode.com/problems/spiral-matrix/) · [Set Matrix Zeroes](https://leetcode.com/problems/set-matrix-zeroes/) · [Detect Squares](https://leetcode.com/problems/detect-squares/), original problems, input limits and the constant-memory follow-up of Set Matrix Zeroes
