---
title: "Set Matrix Zeroes"
description: "Whenever a cell is 0, zero out its whole row and column, in place: use the matrix's own row 0 and column 0 as the two flag arrays (row 0/column 0 markers), plus one separate flag for row 0, because the (0,0) corner is shared by two different jobs."
date: 2026-11-28
tags: [algorithms, neetcode, matrices]
level: intermediate
draft: false
type: problem
lc: 73
lang: en
sources:
  - https://leetcode.com/problems/set-matrix-zeroes/
---

> [!tldr] Quick read
> - If `matrix[i][j] == 0`, all of row i and all of column j must become 0. The function edits **in place** and returns nothing: what gets checked is the final state of the matrix, not a return value.
> - The main approach is [[en/concepts/marker-row-and-column|row 0/column 0 markers]]: use the matrix's own row 0 and column 0 as two "flag arrays", so only O(1) extra memory is needed.
> - The `(0,0)` corner is shared by two different jobs: after the scan it tells you "does column 0 need zeroing?"; whether "row 0 has an original 0" must be captured **beforehand** in a separate flag `firstRowZero`, or column 0 gets zeroed by mistake when only row 0 has a 0.
> - The first wrong version I wrote (scan once, zero out right away on meeting a 0) fails 6,502/74,954 cross-checked cases: a freshly created 0 is mistaken for an original 0 and keeps spreading in the same scan.
> - Brute force, which re-scans the row and column of every cell, takes O(mn·(m+n)) time; the main approach takes only O(mn) time and O(1) extra memory.

> [!info] Context
> This is LeetCode problem 73 at [[en/posts/2026-11-28-neetcode-matrices|station MISC-06: Matrices]] on **the NeetCode Line: Mixed Techniques**. I picture the seating chart of a movie theater: one broken seat forces the theater to close that whole row of seats and that whole column of seats. You only need two-dimensional arrays and nested loops; no knowledge of any framework or repository is needed.

> [!abstract]- Quick glossary for this post (click to open)
> - m×n matrix: a table of numbers with m rows and n columns; `matrix[i][j]` is the cell in row i, column j (numbered from 0).
> - In place: modify the parameter that was passed in directly, without building and returning a new matrix.
> - [[en/concepts/marker-row-and-column|Row 0/column 0 markers]]: use the matrix's own row 0 and column 0 as the place to record "this row/column needs zeroing", instead of allocating two separate flag arrays.
> - Auxiliary space: memory the algorithm allocates beyond the input parameters.

## Picture it first: a movie theater seating chart

A movie theater has a seating chart with m rows and n columns. A broken seat at row i, column j forces the theater to close all of row i (nobody sits in that row) and all of column j (nobody sits in that column), because a broken seat can drag down the whole seat bar. The staff don't want to keep a separate list of "which rows, which columns are closed": that paper has to be carried around and takes up space. Instead they write "CLOSED" right on the chart itself: on the sign at the start of each row (column 0 of the chart) and the sign at the top of each column (row 0 of the chart), then sweep the chart once more following those signs.

| Everyday life | Concept |
|---|---|
| A seating chart with m rows, n columns | an `m × n` matrix |
| A broken seat at (row i, column j) | `matrix[i][j] == 0` |
| Close all of row i | zero out all of row i |
| Close all of column j | zero out all of column j |
| Write "CLOSED" on the row/column signs, no separate list | row 0/column 0 markers: use the matrix itself as memory |
| The sign of row 0 must record both "row 0 closed" and "column 0 closed" | the shared (0,0) corner needs a separate `firstRowZero` flag |
| Sweep the chart again by the signs once they are written | the pass that applies the marks to the remaining seats |

With a 3×3 matrix that has a single broken seat in the middle:

```mermaid
flowchart TB
  A["3×3 matrix, only 0<br/>at row 1, column 1"]
  B["Capture firstRowZero:<br/>row 0 is 1,1,1 → no original 0"]
  C["Scan from row 1: (1,1) = 0<br/>mark (1,0) = 0 and (0,1) = 0"]
  D["Scan row 2: all 1s,<br/>nothing more to mark"]
  E["Apply marks to (1,2), (2,1):<br/>mark at (0,1) = 0 → zero"]
  F["Corner (0,0) is still 1<br/>→ don't zero column 0"]
  G["firstRowZero = false<br/>→ don't zero row 0"]
  H["Result: only row 1<br/>and column 1 become 0"]
  A --> B --> C --> D --> E --> F --> G --> H
```

## The problem: zero out the row and column around every 0

Given an m×n integer matrix, 1 ≤ m, n ≤ 200, with every value in the 32-bit integer range. If `matrix[i][j] == 0`, the whole of row i and the whole of column j must become 0. A hard requirement: edit **in place**, and the function returns nothing. Unlike most other problems in the series, what has to be right here is the final state of the matrix after the function runs, not the value it returns. My example: `matrix = [[1,1,1],[1,0,1],[1,1,1]]` (a single 0 in the middle) must become `[[1,0,1],[0,0,0],[1,0,1]]`. [Original problem, LeetCode 73](https://leetcode.com/problems/set-matrix-zeroes/)

The first time I tried it, I scanned the matrix once and, whenever I hit a 0, zeroed its whole row and column right away, in that same scan. In the example above, zeroing for cell (1,1) immediately turns (1,0), (1,2), (0,1), (2,1) into 0. The scan keeps going and meets these "fake" zeros in later steps (for example, cell (1,2) is already 0 by then), treats them as original zeros and zeroes their rows/columns as well, spreading wider than the correct answer. I checked it by cross-checking against brute force on 74,954 binary matrices: this approach is wrong in 6,502 cases.

## How it works

### Brute force: re-scan each original row and column

For each cell `(i, j)`, re-scan all of row i and all of column j of the **original** matrix (keep a copy to read from, because the one being built may already have been changed): if there is a 0 anywhere in row i or column j, cell `(i, j)` in the copy being built must be 0. O(mn·(m+n)) time (each cell scans up to m + n other cells), O(mn) memory for the read-only copy and the one being built.

### Improvement: two flag arrays for rows and columns

Scan once to learn which rows and which columns contain at least one 0, recording that in two boolean arrays `zeroRow[m]` and `zeroCol[n]`. Second pass: zero out any cell with `zeroRow[i]` or `zeroCol[j]`. O(mn) time, O(m + n) extra memory. This is exactly the problem's hint of "a simple improvement uses O(m + n) space", but the problem says outright that this is "still not the best solution".

### Main approach: row 0 / column 0 markers

Replace the two flag arrays with the matrix's own row 0 and column 0:

1. Capture `firstRowZero` = does row 0 have an original 0, **before** row 0 gets used to hold marks.
2. Scan from row 1 (skipping row 0: row 0 is not a source of marks, only the *place that holds* the marks for the columns). On `matrix[i][j] == 0`, write `matrix[i][0] = 0` (mark row i) and `matrix[0][j] = 0` (mark column j). When `j = 0`, these two writes land on `matrix[i][0]` and `matrix[0][0]`, which is naturally correct, because a 0 in column 0 (row i ≥ 1) means both "row i needs zeroing" and "all of column 0 needs zeroing".
3. Apply the marks to the interior (`i ≥ 1, j ≥ 1`): if `matrix[i][0] == 0` or `matrix[0][j] == 0`, then `matrix[i][j] = 0`.
4. If `matrix[0][0] == 0`, zero out all of column 0 (every `matrix[i][0]`).
5. If `firstRowZero`, zero out all of row 0.

O(mn) time, O(1) extra memory (just one flag variable). The trap is in steps 2 and 4: in the end the `(0,0)` corner means "does column 0 need zeroing?", **not** "does row 0 have an original 0?". When I tried merging those two jobs (scanning from row 0 in step 2, treating row 0 as a source of marks too), a 0 sitting alone in row 0 also got written into the `(0,0)` corner, so step 4 zeroed all of column 0 by mistake even though column 0 never had an original 0. The details and the number of failing cases are under Misconceptions and common traps.

### The wrong version: zero out on sight

Scan once, and whenever `matrix[i][j] == 0`, immediately zero out all of row i and all of column j (no markers, no copy). At a glance its O(mn) time looks like the best, but it is wrong because the freshly created zeros are treated as original zeros in later steps of the scan; see the example under The problem.

| Approach | Time | Extra memory | Notes |
|---|---|---|---|
| Brute force | O(mn·(m+n)) | O(mn) | Re-scan the original row/column for each cell |
| Two flag arrays | O(mn) | O(m + n) | The problem's improvement hint |
| Row 0/column 0 markers | O(mn) | O(1) | Main approach |
| One pass, zero on sight | O(mn) | O(1) | Wrong: fake zeros spread, 6,502/74,954 cases |

### Measuring: brute force against the two O(mn) approaches

I built an m = n = 200 matrix (the problem's upper bound) and sprinkled zeros by the fixed formula `(i·37 + j·11) mod 23 == 0`. All three approaches give the same result. The times below are from a single run on my machine:

| Language | Brute force | Two flag arrays | Markers |
|---|---|---|---|
| TypeScript (Node) | 0.70 ms | 0.27 ms | 0.21 ms |
| Python | 17.08 ms | 1.19 ms | 2.15 ms |
| Go | 0.32 ms | 0.06 ms | 0.07 ms |
| Java | 0.33 ms | 0.07 ms | 0.07 ms |
| JavaScript (Node) | 0.82 ms | 0.24 ms | 0.20 ms |
| PHP | 8.61 ms | 1.27 ms | 1.45 ms |
| Rust | 0.38 ms | 0.03 ms | 0.05 ms |

Brute force is clearly slower in every language, just as its O(mn·(m+n)) complexity versus O(mn) for the other two predicts. Between the two flag arrays and the markers, both are O(mn), so the ms gap here is just the noise of a single run, not a difference in complexity. The real difference between those two is extra memory (O(m + n) versus O(1)), not time.

## Runnable example

[TypeScript](../code/neetcode-set-matrix-zeroes/zero.ts) · [Python](../code/neetcode-set-matrix-zeroes/zero.py) · [Go](../code/neetcode-set-matrix-zeroes/zero.go) · [Java](../code/neetcode-set-matrix-zeroes/zero.java) · [JavaScript](../code/neetcode-set-matrix-zeroes/zero.js) · [PHP](../code/neetcode-set-matrix-zeroes/zero.php) · [Rust](../code/neetcode-set-matrix-zeroes/zero.rs)

```ts
// Main approach: use the matrix's own row 0 and column 0 to hold the marks, O(1) extra memory.
// - Capture firstRowZero before row 0 gets overwritten.
// - Only scan from row 1 to write marks (row 0 is not a source of marks, only the place that holds the column marks).
// - In the end cell (0,0) means "does column 0 need zeroing", NOT "does row 0 have a 0": those two jobs must be split
//   with firstRowZero, or column 0 gets zeroed by mistake when only row 0 has a 0 (see the traps on the problem page).
function setZeroes(matrix: Mat): Mat {
    const m = matrix.length
    const n = matrix[0].length
    let firstRowZero = false
    for (let j = 0; j < n; j++) if (matrix[0][j] === 0) firstRowZero = true
    for (let i = 1; i < m; i++)
        for (let j = 0; j < n; j++)
            if (matrix[i][j] === 0) { matrix[i][0] = 0; matrix[0][j] = 0 } // j = 0: marks column 0 in the (0,0) corner by itself
    for (let i = 1; i < m; i++)
        for (let j = 1; j < n; j++)
            if (matrix[i][0] === 0 || matrix[0][j] === 0) matrix[i][j] = 0
    if (matrix[0][0] === 0) for (let i = 0; i < m; i++) matrix[i][0] = 0 // corner (0,0) says column 0 needs zeroing
    if (firstRowZero) for (let j = 0; j < n; j++) matrix[0][j] = 0
    return matrix
}
```

```python
# Main approach: use the matrix's own row 0 and column 0 to hold the marks, O(1) extra memory.
# - Capture first_row_zero before row 0 gets overwritten.
# - Only scan from row 1 to write marks (row 0 is not a source of marks, only the place that holds the column marks).
# - In the end cell (0,0) means "does column 0 need zeroing", NOT "does row 0 have a 0": those two jobs must be
#   split with first_row_zero, or column 0 gets zeroed by mistake when only row 0 has a 0 (see the traps on the problem page).
def set_zeroes(matrix):
    m = len(matrix)
    n = len(matrix[0])
    first_row_zero = any(matrix[0][j] == 0 for j in range(n))
    for i in range(1, m):
        for j in range(n):
            if matrix[i][j] == 0:
                matrix[i][0] = 0
                matrix[0][j] = 0  # j = 0: marks column 0 in the (0,0) corner by itself
    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][0] == 0 or matrix[0][j] == 0:
                matrix[i][j] = 0
    if matrix[0][0] == 0:  # corner (0,0) says column 0 needs zeroing
        for i in range(m):
            matrix[i][0] = 0
    if first_row_zero:
        for j in range(n):
            matrix[0][j] = 0
    return matrix
```

```go
// Main approach: use the matrix's own row 0 and column 0 to hold the marks, O(1) extra memory.
// - Capture firstRowZero before row 0 gets overwritten.
// - Only scan from row 1 to write marks (row 0 is not a source of marks, only the place that holds the column marks).
// - In the end cell (0,0) means "does column 0 need zeroing", NOT "does row 0 have a 0": those two jobs must be
//   split with firstRowZero, or column 0 gets zeroed by mistake when only row 0 has a 0 (see the traps on the problem page).
func setZeroes(matrix [][]int) {
	m, n := len(matrix), len(matrix[0])
	firstRowZero := false
	for j := 0; j < n; j++ {
		if matrix[0][j] == 0 {
			firstRowZero = true
		}
	}
	for i := 1; i < m; i++ {
		for j := 0; j < n; j++ {
			if matrix[i][j] == 0 {
				matrix[i][0] = 0
				matrix[0][j] = 0 // j = 0: marks column 0 in the (0,0) corner by itself
			}
		}
	}
	for i := 1; i < m; i++ {
		for j := 1; j < n; j++ {
			if matrix[i][0] == 0 || matrix[0][j] == 0 {
				matrix[i][j] = 0
			}
		}
	}
	if matrix[0][0] == 0 { // corner (0,0) says column 0 needs zeroing
		for i := 0; i < m; i++ {
			matrix[i][0] = 0
		}
	}
	if firstRowZero {
		for j := 0; j < n; j++ {
			matrix[0][j] = 0
		}
	}
}
```

```java
// Main approach: use the matrix's own row 0 and column 0 to hold the marks, O(1) extra memory.
// - Capture firstRowZero before row 0 gets overwritten.
// - Only scan from row 1 to write marks (row 0 is not a source of marks, only the place that holds the column marks).
// - In the end cell (0,0) means "does column 0 need zeroing", NOT "does row 0 have a 0": those two jobs
//   must be split with firstRowZero, or column 0 gets zeroed by mistake when only row 0 has a 0 (see the traps).
void setZeroes(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    boolean firstRowZero = false;
    for (int j = 0; j < n; j++) if (matrix[0][j] == 0) firstRowZero = true;
    for (int i = 1; i < m; i++)
        for (int j = 0; j < n; j++)
            if (matrix[i][j] == 0) { matrix[i][0] = 0; matrix[0][j] = 0; } // j = 0: marks column 0 in the (0,0) corner by itself
    for (int i = 1; i < m; i++)
        for (int j = 1; j < n; j++)
            if (matrix[i][0] == 0 || matrix[0][j] == 0) matrix[i][j] = 0;
    if (matrix[0][0] == 0) for (int i = 0; i < m; i++) matrix[i][0] = 0; // corner (0,0) says column 0 needs zeroing
    if (firstRowZero) for (int j = 0; j < n; j++) matrix[0][j] = 0;
}
```

```js
// Main approach: use the matrix's own row 0 and column 0 to hold the marks, O(1) extra memory.
// - Capture firstRowZero before row 0 gets overwritten.
// - Only scan from row 1 to write marks (row 0 is not a source of marks, only the place that holds the column marks).
// - In the end cell (0,0) means "does column 0 need zeroing", NOT "does row 0 have a 0": those two jobs must be split
//   with firstRowZero, or column 0 gets zeroed by mistake when only row 0 has a 0 (see the traps on the problem page).
function setZeroes(matrix) {
    const m = matrix.length
    const n = matrix[0].length
    let firstRowZero = false
    for (let j = 0; j < n; j++) if (matrix[0][j] === 0) firstRowZero = true
    for (let i = 1; i < m; i++)
        for (let j = 0; j < n; j++)
            if (matrix[i][j] === 0) { matrix[i][0] = 0; matrix[0][j] = 0 } // j = 0: marks column 0 in the (0,0) corner by itself
    for (let i = 1; i < m; i++)
        for (let j = 1; j < n; j++)
            if (matrix[i][0] === 0 || matrix[0][j] === 0) matrix[i][j] = 0
    if (matrix[0][0] === 0) for (let i = 0; i < m; i++) matrix[i][0] = 0 // corner (0,0) says column 0 needs zeroing
    if (firstRowZero) for (let j = 0; j < n; j++) matrix[0][j] = 0
    return matrix
}
```

```php
// Main approach: use the matrix's own row 0 and column 0 to hold the marks, O(1) extra memory.
// - Capture $firstRowZero before row 0 gets overwritten.
// - Only scan from row 1 to write marks (row 0 is not a source of marks, only the place that holds the column marks).
// - In the end cell (0,0) means "does column 0 need zeroing", NOT "does row 0 have a 0": those two jobs
//   must be split with firstRowZero, or column 0 gets zeroed by mistake when only row 0 has a 0 (see the traps).
function setZeroes(array $matrix): array {
    $m = count($matrix);
    $n = count($matrix[0]);
    $firstRowZero = false;
    for ($j = 0; $j < $n; $j++) if ($matrix[0][$j] === 0) $firstRowZero = true;
    for ($i = 1; $i < $m; $i++)
        for ($j = 0; $j < $n; $j++)
            if ($matrix[$i][$j] === 0) { $matrix[$i][0] = 0; $matrix[0][$j] = 0; } // j = 0: marks column 0 in the (0,0) corner by itself
    for ($i = 1; $i < $m; $i++)
        for ($j = 1; $j < $n; $j++)
            if ($matrix[$i][0] === 0 || $matrix[0][$j] === 0) $matrix[$i][$j] = 0;
    if ($matrix[0][0] === 0) for ($i = 0; $i < $m; $i++) $matrix[$i][0] = 0; // corner (0,0) says column 0 needs zeroing
    if ($firstRowZero) for ($j = 0; $j < $n; $j++) $matrix[0][$j] = 0;
    return $matrix;
}
```

```rust
// Main approach: use the matrix's own row 0 and column 0 to hold the marks, O(1) extra memory.
// - Capture first_row_zero before row 0 gets overwritten.
// - Only scan from row 1 to write marks (row 0 is not a source of marks, only the place that holds the column marks).
// - In the end cell (0,0) means "does column 0 need zeroing", NOT "does row 0 have a 0": those two jobs
//   must be split with first_row_zero, or column 0 gets zeroed by mistake when only row 0 has a 0 (see the traps).
impl Solution {
    pub fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {
        let m = matrix.len();
        let n = matrix[0].len();
        let first_row_zero = (0..n).any(|j| matrix[0][j] == 0);
        for i in 1..m {
            for j in 0..n {
                if matrix[i][j] == 0 {
                    matrix[i][0] = 0;
                    matrix[0][j] = 0; // j = 0: marks column 0 in the (0,0) corner by itself
                }
            }
        }
        for i in 1..m {
            for j in 1..n {
                if matrix[i][0] == 0 || matrix[0][j] == 0 {
                    matrix[i][j] = 0;
                }
            }
        }
        if matrix[0][0] == 0 {
            for i in 0..m {
                matrix[i][0] = 0;
            }
        }
        if first_row_zero {
            for j in 0..n {
                matrix[0][j] = 0;
            }
        }
    }
}
```

The tabs show the main approach (`Mat` in TypeScript is `number[][]`). The downloadable files also contain brute force, the two flag arrays and the wrong zero-on-sight version. Twelve hand-built test cases cover a 1×1 matrix with and without a 0, a single row, a single column, a 0 in the `(0,0)` corner, no zeros, all zeros, a rectangular matrix with `m ≠ n`, negative numbers, a 0 in the opposite corner, a 0 only in row 0 (column 0 must be left alone) and a 0 only in column 0 away from the corner (all of column 0 must become 0). In each case, all three correct approaches must produce exactly the expected matrix.

The second line cross-checks **every** binary matrix (values 0/1) with m, n from 1 to 4: 74,954 matrices. A matrix counts as correct when the two flag arrays and the markers both match brute force. The third line runs the wrong zero-on-sight version on the same 74,954 matrices. The last line is the measurement above (these are the TypeScript numbers):

```text
12/12 cases passed
74954/74954 cases passed (cross-checked against brute force)
One pass, zero on sight: wrong in 6502/74954 cases
m = n = 200, all three agree: brute force 0.70 ms, row/column flags 0.27 ms, markers 0.21 ms
```

*(Output labels translated; the files themselves print Vietnamese.)*

All seven languages print the same first three lines; only the times on the last line differ, as in the table under How it works.

## Misconceptions and common traps

- Scanning once and zeroing out right away on meeting a 0 (no markers). The freshly created zeros are treated as original zeros in later steps of the same scan. Third line above: wrong in 6,502/74,954 cases.
- Using markers but writing marks from row 0 as well (treating row 0 as a source of marks, not just rows 1..m-1): a 0 sitting alone in row 0 also gets written into the `(0,0)` corner, so the "does column 0 need zeroing?" step reads it wrong and zeroes all of column 0 even though column 0 never had an original 0. I tried it outside the file on the same 74,954 matrices: wrong in 1,441/74,954 cases. A concrete example: `[[1,0,1],[1,1,1],[1,1,1]]` (0 only in row 0) must give `[[0,0,0],[1,0,1],[1,0,1]]`, but this wrong version gives `[[0,0,0],[0,0,1],[0,0,1]]`: column 0 is zeroed by mistake in rows 1 and 2.
- Forgetting that the function returns nothing (void/None). LeetCode grades the final state of `matrix` after the function runs, not its return value; building a new matrix and returning it isn't logically wrong, but it isn't "in place" as the problem requires.
- Go: `clone := matrix` only copies the outer slice header; the rows (`[]int`) inside still share the same backing arrays. I tried it: after `clone[0][0] = 99`, `matrix[0][0]` also became 99. You have to copy row by row (`append([]int(nil), row...)` for each row) to get a real copy.
- Java: `matrix.clone()` only copies the outer array; the `int[]` rows inside are still shared by both matrices. I tried it: changing `clone[0][0]` also changes `matrix[0][0]`. You have to `clone()` each row.
- Python: `m[:]` (or `list(m)`, `m.copy()`) only copies the outer list; the rows inside are still the same lists. I tried it: changing `clone[0][0]` also changes `m[0][0]`. Use `[row[:] for row in m]` to copy one level deep.
- TypeScript, JavaScript: `[...matrix]` also only copies the outer array, the same bug as in Python/Go/Java. I tried it the same way and got the same result. Use `matrix.map(row => [...row])`.
- PHP: the opposite of the four languages above. PHP arrays (nested arrays included) are **copied by value** on assignment (`$clone = $matrix;`), so changing `$clone[0][0]` doesn't touch `$matrix[0][0]`; I tried it and confirmed. PHP needs no separate deep-copy function for this case.
- Rust: writing the marking loop as `for row in matrix.iter_mut()` and then indexing straight into `matrix[0][j]` inside it, to touch another row, is rejected by the compiler: `error[E0499]: cannot borrow matrix as mutable more than once at a time` (I tried it, and that is exactly the error). You have to use index-based loops (`for i in 1..m { for j in 0..n { ... } }`) as in the file, which is exactly what the error message itself suggests ("consider using an index-based loop").

## Self-check questions

> [!question]- Why does the main approach need only one flag (`firstRowZero`) and no similar flag for column 0?
> Because column 0 (`matrix[i][0]`) is used directly as the marker for "row i needs zeroing", and an original 0 in column 0 (row i ≥ 1) already means exactly that. The `(0,0)` corner is used as the marker for "all of column 0 needs zeroing", which can be read after the scan finishes, with nothing to capture beforehand. Only row 0 (used to mark columns) loses its own original information, which is why `firstRowZero` is needed.

> [!question]- With `matrix = [[1, 1, 1], [0, 1, 1], [1, 1, 1]]` (a 0 in column 0, not in the corner), what does the main approach return?
> `firstRowZero` = false (row 0 has no 0). Scanning from row 1: `(1,0) = 0` writes `matrix[1][0] = 0` (unchanged) and `matrix[0][0] = 0`. Applying to the interior: `matrix[1][0] = 0`, so `(1,1), (1,2)` become 0. The `(0,0) = 0` corner zeroes all of column 0: `(2,0)` becomes 0 too. Result: `[[0,1,1],[0,0,0],[0,1,1]]`.

> [!question]- Why must brute force read from a separate copy instead of reading straight from the matrix being built?
> Because if cell `(i, j)` of the copy being built has already been zeroed while handling another cell earlier, the row/column scan for a later cell would see this "fake" 0 and wrongly zero rows/columns that shouldn't be zeroed, which is exactly the bug of the wrong "zero on sight" version.

> [!question]- Do the two flag arrays (O(m + n) memory) and the row 0/column 0 markers (O(1) memory) differ in time complexity or in memory?
> Both are O(mn) time. The only well-founded difference is extra memory: O(m + n) versus O(1). The measurement table in the post is a single run; the ms gap between these two is noise, not a difference in complexity.

> [!question]- Why doesn't `setZeroes` return a new matrix?
> Because the problem asks for an in-place edit: it grades the final state of `matrix` (the reference/pointer that was passed in), not the return value. The TypeScript/Python/Go/Java/JS/PHP versions here still return `matrix` to make the tests easier to write, but the Rust version follows LeetCode's real signature (`&mut Vec<Vec<i32>>`, returning nothing).

## References

- [LeetCode 73: Set Matrix Zeroes](https://leetcode.com/problems/set-matrix-zeroes/)
