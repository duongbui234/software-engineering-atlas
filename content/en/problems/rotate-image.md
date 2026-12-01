---
title: "Rotate Image"
description: "Rotate a square matrix 90 degrees clockwise without allocating a second matrix: transpose across the diagonal (upper triangle only), then reverse each row, cross-checked against a brute-force rebuild and measured for auxiliary memory at n = 50."
date: 2026-11-28
tags: [algorithms, neetcode, matrices]
level: intermediate
draft: false
type: problem
lc: 48
lang: en
sources:
  - https://leetcode.com/problems/rotate-image/
---

> [!tldr] Quick read
> - An n×n square matrix, rotated 90 degrees clockwise **in place**: no second matrix allowed.
> - The main approach is [[en/concepts/in-place-transpose|transpose, then reverse rows]]: swap `a[i][j]` with `a[j][i]` (upper triangle only, `i < j`), then reverse each row. O(n²) time, O(1) extra space.
> - Brute force (build a new matrix by formula, then copy it back) is also correct, but needs n² extra cells — exactly what the problem forbids, so it's only used as a referee for cross-checking.
> - At n = 50, I measured: 2,475 swaps and 0 extra cells for the in-place version; 5,000 writes and 2,500 extra cells (a new matrix) for brute force.
> - Swapping the whole matrix (not just the upper triangle) flips it twice, which cancels the transpose: wrong on 2,999/3,000 cases I tried. Reversing the order of the rows instead of reversing each row is wrong on all 3,000/3,000 cases. Reversing columns instead of rows gives a correct image, just rotated **counter-clockwise**, not clockwise.

> [!info] Context
> This is LeetCode problem 48, the opening problem of [[en/posts/2026-11-28-neetcode-matrices|station MISC-06: Matrices]] on **the NeetCode Line: Mixed Techniques**. I picture a square cardboard sheet divided into colored cells, and the task is to rotate the whole sheet 90 degrees without ever grabbing a second sheet to copy colors onto — only the cells already on the original sheet can be moved. You only need two-dimensional arrays (matrices); no knowledge of any framework or repository is needed.

> [!abstract]- Quick glossary for this post (click to open)
> - n×n square matrix: a table with exactly n rows and n columns.
> - Transpose: flip a matrix across its main diagonal (the line from the top-left corner to the bottom-right corner), so row i becomes column i.
> - In-place: modify the array that was passed in directly, without allocating a new array of the same size to hold the result.
> - Upper triangle: the set of cells `(i, j)` with `i < j`, sitting above the main diagonal.
> - Auxiliary space: memory used beyond the input itself, needed to compute the result.

## Picture it first: rotating a square sheet

My sheet is a square grid of n×n cells, each painted a color. Rotating the sheet 90 degrees to the right means the cell in the top-left corner has to end up in the top-right corner, and so on for every cell. The trick I'd normally reach for outside of code — pick up the sheet and spin the whole thing — doesn't apply here, because "rotate in place" means only individual cells on the original sheet can move; there's no laying a blank sheet next to it to rearrange things onto.

The trick: flip the sheet across its main diagonal first (the top-left and bottom-right corners stay put, every other cell swaps with its mirror across the diagonal). After that flip, simply reversing the order of cells within each row gives exactly the sheet rotated 90 degrees.

| Everyday life | Concept |
|---|---|
| A square sheet of n×n colored cells | an n×n square matrix |
| Spinning the whole sheet 90° to the right | rotating the matrix 90° clockwise |
| Flipping the sheet across the diagonal first | transpose: swap `a[i][j]` with `a[j][i]` |
| Each mirrored pair of cells swaps only once | only `i < j` needed, swapping both directions at once |
| Reversing the order of cells within each row | reversing each row, after the transpose |
| No grabbing a second sheet to copy onto | the problem's O(1) extra-space requirement |

```mermaid
flowchart TB
  A["Original sheet<br/>n rows, n columns"]
  B["Flip across the diagonal<br/>swap a[i][j] with a[j][i]"]
  C["Reverse each row<br/>one pass per row"]
  D["Sheet now rotated<br/>90 degrees clockwise"]
  A --> B --> C --> D
```

## The problem: rotate a square matrix in place

You get a square matrix `matrix` of size n×n (a list of n rows, each with n integers), 1 ≤ n ≤ 20, each value in [−1000, 1000]. Rotate the matrix 90 degrees clockwise, modifying `matrix` directly, returning nothing and never allocating a second matrix to hold the result. My own example: for the 3×3 matrix `[[2, 4, 6], [8, 10, 12], [14, 16, 18]]`, the result is `[[14, 8, 2], [16, 10, 4], [18, 12, 6]]` (the old left column, read bottom to top, becomes the new top row). [Original problem: LeetCode 48](https://leetcode.com/problems/rotate-image/)

My first instinct was to build a brand new matrix straight from the rotation formula, fill it in, and return it — simple, but it allocates exactly what the problem forbids.

## How it works

### Brute force: rebuild a new matrix from the formula

Rotating 90 degrees clockwise has a direct formula: the cell at row `i`, column `j` of the new matrix gets its value from cell `(n − 1 − j, i)` of the old one. Written as a forward loop — walk every cell `(i, j)` of the **old** matrix, and assign it into cell `(j, n − 1 − i)` of the **new** matrix — then copy the new matrix back over `matrix` (the problem demands an in-place edit, so a copy-back is still required). O(n²) time, O(n²) extra space for the new matrix. I keep this as the referee for cross-checking, not as the approach to submit, since it allocates exactly what the problem forbids.

### Main approach: transpose, then reverse rows

Split the 90-degree rotation into two simpler steps, both done in place:

1. **Transpose**: for every `i < j`, swap `matrix[i][j]` and `matrix[j][i]`. Only the upper triangle is needed — also swapping `j < i` would swap each pair back a second time, undoing it.
2. **Reverse each row**: for every row, reverse the order of its elements (`lo`/`hi` closing in toward the middle).

Both steps only swap values inside `matrix` itself, with no extra allocation: O(n²) time, O(1) extra space.

Why do these two steps produce exactly the rotation formula? Call `t` the matrix after transposing: `t[i][j] = old_matrix[j][i]`. Reversing row `i` of `t` gives `r[i][j] = t[i][n-1-j] = old_matrix[n-1-j][i]`. That is exactly the "new cell `(i,j)` comes from old cell `(n-1-j, i)`" formula above. Rotating counter-clockwise instead means doing the mirror operation: transpose, then reverse **columns** (or reverse rows first and transpose after).

| Approach | Time | Extra memory | Notes |
|---|---|---|---|
| Brute force (new matrix) | O(n²) | O(n²) | Referee for cross-checking, breaks the problem's rule |
| Transpose, then reverse rows | O(n²) | O(1) | Main approach, in place |

### Two traps that show up when writing it by hand

```mermaid
flowchart TB
  subgraph S1["Swap the whole matrix"]
    direction LR
    A1["all i, j<br/>not just i < j"] ~~~ A2["each pair swaps twice<br/>back to start"]
  end
  subgraph S2["Reverse the row order"]
    direction LR
    B1["reverse() on<br/>whole matrix"] ~~~ B2["top-to-bottom flip<br/>not a rotation"]
  end
  S1 ~~~ S2
```

- **Swapping the whole matrix** (the `j` loop runs from 0 instead of from `i + 1`): each pair gets swapped twice, so the transpose effectively does nothing, leaving only the row-reversal step to run on its own — wrong on 2,999/3,000 random matrices I tried (n from 2 to 8).
- **Reversing the order of the rows** instead of reversing each row (calling `reverse()` on the whole `matrix`): this flips the matrix top-to-bottom, not a rotation — wrong on all 3,000/3,000 cases.
- **Reversing columns instead of rows** after the transpose: not a crash, but it gives exactly the counter-clockwise rotated image on all 3,000/3,000 cases I tried, not the clockwise one the problem asks for.

### Measuring: extra memory at n = 50

The problem only allows n ≤ 20, so the memory difference is tiny there, but to see it grow with n², I built an n = 50 matrix from a fixed formula and counted directly in the code (not a timing measurement, so no "on my machine" needed): the in-place version does 2,475 swaps and uses 0 extra cells; brute force does 5,000 writes (2,500 while building the new matrix, 2,500 while copying it back) and allocates 2,500 extra cells for the new matrix (= n²). The in-place swap count matches the formula exactly: `n(n-1)/2` (transpose) `+ n·⌊n/2⌋` (row reversal) = 1,225 + 1,250 = 2,475.

## Runnable example

[TypeScript](../code/neetcode-rotate-image/rotate.ts) · [Python](../code/neetcode-rotate-image/rotate.py) · [Go](../code/neetcode-rotate-image/rotate.go) · [Java](../code/neetcode-rotate-image/rotate.java) · [JavaScript](../code/neetcode-rotate-image/rotate.js) · [PHP](../code/neetcode-rotate-image/rotate.php) · [Rust](../code/neetcode-rotate-image/rotate.rs)

```ts
// Main approach: transpose across the main diagonal (upper triangle only), then reverse each row — O(n²) time, O(1) extra space
function rotate(matrix: Mat, counter = { swaps: 0 }): void {
    const n = matrix.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const t = matrix[i][j]
            matrix[i][j] = matrix[j][i]
            matrix[j][i] = t
            counter.swaps++ // swap a[i][j] and a[j][i], upper triangle only
        }
    }
    for (let i = 0; i < n; i++) {
        for (let lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
            const t = matrix[i][lo]
            matrix[i][lo] = matrix[i][hi]
            matrix[i][hi] = t
            counter.swaps++ // reverse row i
        }
    }
}
```

```python
# Main approach: transpose across the main diagonal (upper triangle only), then reverse each row — O(n²) time, O(1) extra space
def rotate(matrix, counter=None):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]  # swap a[i][j] and a[j][i], upper triangle only
            if counter is not None:
                counter["swaps"] += 1
    for row in matrix:
        lo, hi = 0, n - 1
        while lo < hi:
            row[lo], row[hi] = row[hi], row[lo]  # reverse the row
            if counter is not None:
                counter["swaps"] += 1
            lo += 1
            hi -= 1
```

```go
// Main approach: transpose across the main diagonal (upper triangle only), then reverse each row — O(n²) time, O(1) extra space
func rotate(matrix [][]int, swaps *int64) {
	n := len(matrix)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j] // swap a[i][j] and a[j][i], upper triangle only
			*swaps++
		}
	}
	for i := 0; i < n; i++ {
		for lo, hi := 0, n-1; lo < hi; lo, hi = lo+1, hi-1 {
			matrix[i][lo], matrix[i][hi] = matrix[i][hi], matrix[i][lo] // reverse row i
			*swaps++
		}
	}
}
```

```java
// Main approach: transpose across the main diagonal (upper triangle only), then reverse each row — O(n²) time, O(1) extra space
static void rotate(int[][] matrix) {
    int n = matrix.length;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int t = matrix[i][j];
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = t; // swap a[i][j] and a[j][i], upper triangle only
            swaps++;
        }
    }
    for (int i = 0; i < n; i++) {
        for (int lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
            int t = matrix[i][lo];
            matrix[i][lo] = matrix[i][hi];
            matrix[i][hi] = t; // reverse row i
            swaps++;
        }
    }
}
```

```js
// Main approach: transpose across the main diagonal (upper triangle only), then reverse each row — O(n²) time, O(1) extra space
function rotate(matrix, counter = { swaps: 0 }) {
    const n = matrix.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const t = matrix[i][j]
            matrix[i][j] = matrix[j][i]
            matrix[j][i] = t
            counter.swaps++ // swap a[i][j] and a[j][i], upper triangle only
        }
    }
    for (let i = 0; i < n; i++) {
        for (let lo = 0, hi = n - 1; lo < hi; lo++, hi--) {
            const t = matrix[i][lo]
            matrix[i][lo] = matrix[i][hi]
            matrix[i][hi] = t
            counter.swaps++ // reverse row i
        }
    }
}
```

```php
// Main approach: transpose across the main diagonal (upper triangle only), then reverse each row — O(n²) time, O(1) extra space
// PHP passes arrays by value, so the function needs a reference parameter &$matrix to modify the caller's matrix
function rotate(array &$matrix): void {
    global $swaps;
    $n = count($matrix);
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            [$matrix[$i][$j], $matrix[$j][$i]] = [$matrix[$j][$i], $matrix[$i][$j]]; // swap a[i][j] and a[j][i], upper triangle only
            $swaps++;
        }
    }
    for ($i = 0; $i < $n; $i++) {
        $lo = 0;
        $hi = $n - 1;
        while ($lo < $hi) {
            [$matrix[$i][$lo], $matrix[$i][$hi]] = [$matrix[$i][$hi], $matrix[$i][$lo]]; // reverse row i
            $swaps++;
            $lo++;
            $hi--;
        }
    }
}
```

```rust
// Main approach: transpose across the main diagonal (upper triangle only), then reverse each row — O(n²) time, O(1) extra space
fn rotate(matrix: &mut Mat, swaps: &mut u64) {
    let n = matrix.len();
    for i in 0..n {
        for j in (i + 1)..n {
            let t = matrix[i][j];
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = t; // swap a[i][j] and a[j][i], upper triangle only
            *swaps += 1;
        }
    }
    for row in matrix.iter_mut() {
        let (mut lo, mut hi) = (0, n - 1);
        while lo < hi {
            row.swap(lo, hi); // reverse the row
            *swaps += 1;
            lo += 1;
            hi -= 1;
        }
    }
}
```

The tabs show the main approach (`Mat` in the TypeScript version is `number[][]`); the counting parameter (`swaps`/`counter`) only exists for the measurement above and is not needed to submit the solution. The downloadable files also contain a brute-force function (`rotateBrute`/`rotate_brute`) used as a referee. The eight hand-made test cases cover a 1×1 matrix, a 2×2, a 3×3, a 4×4 with negative values, a matrix where every cell is the same value (2×2), a 5×5 matrix touching the −1000/1000 limits, one case checking that "rotating four times returns the original matrix" (360°), and one case cross-checking the main approach against brute force on a 6×6 matrix not in the list above. The file also cross-checks the main approach against brute force on 3,000 random matrices sized 1 to 8 (the same Park-Miller random generator formula in all seven languages, so the case counts match), then measures the swap and write counts at n = 50.

```text
8/8 cases passed
3000/3000 cases passed (cross-checked against brute force)
n = 50: in place 2475 swaps, 0 extra cells; brute force 5000 writes, 2500 extra cells (new matrix)
```

*(Output labels translated; the files themselves print Vietnamese.)*

All seven languages print the same three lines above, with the same numbers on each line (these are the TypeScript numbers).

## Misconceptions and common traps

- Swapping the whole matrix (the `j` loop running from 0 instead of from `i + 1`): each pair gets swapped twice, so the transpose effectively does nothing. I ran it on 3,000 random matrices (n from 2 to 8): wrong on 2,999/3,000 (the one case that happens to pass "by luck" is a matrix whose 90-degree rotation happens to coincide with the original).
- Calling a whole-array reverse (`matrix.reverse()` in TS/JS, reassigning with `matrix[::-1]` in Python…) to "reverse the rows", but that function reverses the **order of the rows**, not the elements inside each row. I ran it: wrong on all 3,000/3,000 cases.
- Reversing columns instead of rows after the transpose: not a syntax error, but it gives exactly the counter-clockwise rotated image on all 3,000/3,000 cases I tried, not the direction the problem asks for.
- Forgetting that only the upper triangle (`i < j`) is needed: also swapping `i > j` swaps the same pair back, which cancels the transpose.
- At n = 1, there are no pairs to swap and nothing to reverse in the single row, so both the correct version and the traps above all "pass" meaninglessly — n = 1 proves nothing about whether the code is correct.
- TypeScript, JavaScript: `const t = matrix[i][j]; matrix[i][j] = matrix[j][i]; matrix[j][i] = t` needs exactly three lines in that order; a shortcut like `matrix[i][j] = matrix[j][i] = matrix[i][j]` runs the right-hand assignment first: `matrix[j][i] = matrix[i][j]` overwrites `matrix[j][i]` with the old value of `matrix[i][j]` (losing `matrix[j][i]`'s old value entirely), and that same result is then assigned right back into `matrix[i][j]` — so `matrix[i][j]` never actually changes. I ran it on the 2×2 matrix `[[1,2],[3,4]]`: after this step the matrix became `[[1,2],[2,4]]` (the 3 is gone), and reversing the rows gave `[[2,1],[4,2]]` instead of the correct `[[3,1],[4,2]]`.
- Python: `matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]` is safe because the right-hand side is fully evaluated into a temporary tuple before anything is assigned. Writing it out as two separate lines the way the broken TypeScript version does above hits the same bug.
- Go: `matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]` is also safe, since Go evaluates the whole right-hand side before assigning. A different trap: `row := matrix[i]` followed by mutating `row[k]`, thinking `row` is a copy — it's only a slice header pointing at the same backing array, so mutating `row` mutates `matrix[i]` too. Here that's actually the behavior wanted, but it's worth understanding so changes don't seem to "vanish".
- Java: the three-line swap has to be written out by hand, since Java has no one-line swap syntax; writing `matrix[i][j] = matrix[j][i]` followed by `matrix[j][i] = matrix[i][j]` (skipping the temporary `t`) makes the second line re-read the value the first line just overwrote, so both cells end up holding the old value of `matrix[j][i]`, and the old value of `matrix[i][j]` is lost entirely. I ran it on `[[1,2],[3,4]]`: after this "transpose" step the matrix became `[[1,3],[3,4]]` (it should be `[[1,3],[2,4]]`), and reversing the rows gave `[[3,1],[4,3]]` instead of the correct `[[3,1],[4,2]]`.
- PHP: arrays are passed into functions by value, so `function rotate(array $matrix)` (missing the `&`) mutates a local copy and the caller's matrix stays unchanged. I ran it: dropping the `&` left `matrix` outside the function exactly as it was after calling `rotate($m)`.
- Rust: `row.swap(lo, hi)` handles the borrow safely on its own; writing it by hand as `let t = row[lo]; row[lo] = row[hi]; row[hi] = t` also works but is longer. For the transpose step specifically, writing `matrix[i][j] = matrix[j][i]` twice in a row without a temporary gets blocked by the borrow checker when `matrix[i]` and `matrix[j]` are borrowed simultaneously through two separate reference variables at different indices. I ran it: compile error `error[E0502]: cannot borrow matrix as mutable more than once`; the code in the file avoids this by borrowing one cell at a time through indices, never through two separate reference variables.

## Self-check questions

> [!question]- Why does the transpose step only need to swap pairs with `i < j`, not the whole matrix?
> Each pair of cells mirrored across the diagonal only needs to swap once. Looping both `i` and `j` from 0 to n−1 swaps each pair `(i, j)` and `(j, i)` twice (once when visiting `(i,j)`, once when visiting `(j,i)`), which cancels out — I ran it: wrong on 2,999/3,000 random matrices.

> [!question]- Why does transposing and then reversing rows give exactly a 90-degree clockwise rotation, not counter-clockwise?
> Call the old matrix `old_matrix`. After transposing, `t[i][j] = old_matrix[j][i]`. Reversing row `i` of `t` gives `r[i][j] = t[i][n-1-j] = old_matrix[n-1-j][i]`. That is exactly the "new cell `(i,j)` comes from old cell `(n-1-j, i)`" formula above.

> [!question]- What happens if columns are reversed instead of rows after the transpose?
> It produces exactly the image rotated 90 degrees **counter-clockwise**, not the direction the problem asks for — I ran it: it matched the counter-clockwise formula on all 3,000/3,000 cases.

> [!question]- Why is the brute-force approach (building a new matrix) correct but not acceptable as the submitted solution?
> The problem explicitly requires "no second matrix" (an in-place edit). Brute force builds a new matrix of the same n² size to hold the result and then copies it back, which is exactly what the problem forbids, even though the final answer is correct.

> [!question]- At n = 1, do the "swap the whole matrix" or "reverse the row order" traps show up?
> No. With n = 1 there are no pairs with `i < j` to swap, and the single row has only one element, so there's nothing to reverse either. Every variant — correct and broken alike — returns the original matrix unchanged, meaninglessly. n = 1 tests nothing about the transpose or row-reversal logic.

## References

- [LeetCode 48: Rotate Image](https://leetcode.com/problems/rotate-image/)
