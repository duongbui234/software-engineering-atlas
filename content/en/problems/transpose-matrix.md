---
title: "Transpose Matrix"
description: "Flip an m × n matrix across its main diagonal to get an n × m matrix: cell (i, j) goes to cell (j, i). A square matrix can be swapped in place; a rectangular one needs a new array, or a walk along permutation cycles on a flat array."
date: 2026-12-08
tags: [algorithms, neetcode, matrices]
type: problem
lc: 867
level: beginner
draft: false
lang: en
sources:
  - https://leetcode.com/problems/transpose-matrix/
  - https://en.wikipedia.org/wiki/In-place_matrix_transposition
  - https://www.php.net/manual/en/function.array-map.php
---

> [!tldr] Quick read
> - Transposing flips a matrix across its main diagonal: cell `(i, j)` goes to cell `(j, i)`. An `m × n` matrix becomes an `n × m` matrix, and old rows become new columns.
> - The standard solution: allocate a new `n × m` matrix and set `res[j][i] = matrix[i][j]`. O(m·n) time and memory, and nothing can be faster because all m·n cells must be written.
> - Rotate Image's trick of [[en/concepts/in-place-transpose|swapping the upper half across the diagonal]] only works when `m = n`. A rectangular matrix changes shape, so there is no room to swap in.
> - If the matrix lives flat in one array (row after row), you can still transpose in place: the element at position `p = i·n + j` must move to `j·m + i`, and that rearrangement splits into **cycles**. Walk each cycle and you are done.
> - The most common trap is in allocating the 2D array: `Array(n).fill(row)` in JS or `[[0] * m] * n` in Python makes every row share one array.

> [!info] Context
> This is LeetCode problem 867, on [[en/posts/2026-11-28-neetcode-matrices|station MISC-06: Matrices]] of **the NeetCode Line: Mixed Techniques**. The other problems at the station use the matrix itself as extra memory. This one is the opposite case: the matrix changes shape, so the simplest solution allocates a new array. You only need 2D arrays and two nested loops.

> [!abstract]- Quick glossary for this post (click to open)
> - An **`m × n` matrix** has m rows and n columns. Cell `(i, j)` sits in row i, column j, counting from 0.
> - The **main diagonal** is the cells `(i, i)`. Transposing leaves them in place.
> - [[en/concepts/in-place-transpose|In-Place Transpose]] swaps `a[i][j]` with `a[j][i]` for `i < j`, with no extra array. It is only correct for a square matrix.
> - **Row-major** order is how a matrix is stored in a flat array: cell `(i, j)` of an n-column matrix sits at position `i·n + j`.
> - A **permutation cycle** is a chain of positions `p₁ → p₂ → … → p₁` where each element must move to the next position in the chain.

## Picture it first: flipping a class grade sheet

A teacher has a grade sheet: each row is a student, each column a subject. The registrar wants it the other way around: each row a subject, each column a student. The teacher recalculates nothing, only copies each cell to its new place: the grade of student i in subject j goes to row j, column i of the new sheet. With 30 students and 5 subjects, the old sheet is 30 × 5 and the new one 5 × 30, so the teacher has to rule a new page. Only when the number of students equals the number of subjects can the teacher swap cells on the old page.

| Everyday life | Concept |
|---|---|
| The old sheet, rows are students | `matrix`, m × n |
| The new sheet, rows are subjects | Result, n × m |
| Copy student i's grade in subject j to row j, column i | `res[j][i] = matrix[i][j]` |
| A new page because the sheet changes shape | Allocate a new array when `m ≠ n` |
| A square sheet: swap two mirrored cells on the old page | [[en/concepts/in-place-transpose\|In-Place Transpose]] |
| Cells where the student number equals the subject number | The main diagonal, unchanged |

```mermaid
flowchart TB
  A["An m × n matrix"]
  B["m = n?"]
  C["Swap mirrored<br/>cells, i < j"]
  D["Stored flat<br/>in one array?"]
  E["Follow<br/>permutation cycles"]
  F["Allocate a<br/>new n × m"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D
  D -- "yes" --> E
  D -- "no" --> F
```

## The problem: flip a matrix across its diagonal

Given an integer matrix `matrix` of size `m × n`, with 1 ≤ m, n ≤ 1000, m·n ≤ 10⁵, and each cell between −10⁹ and 10⁹. Return its transpose: the `n × m` matrix whose cell `(j, i)` equals cell `(i, j)` of the original. [Original problem, LeetCode 867](https://leetcode.com/problems/transpose-matrix/)

For `[[1, 2, 3], [4, 5, 6]]` (2 × 3), the result is `[[1, 4], [2, 5], [3, 6]]` (3 × 2). The original's first column `1, 4` becomes the result's first row.

I used to think I could reuse Rotate Image's trick: swap `a[i][j]` with `a[j][i]` right on the original array. With a 2 × 3 matrix, cell `(0, 2)` would have to swap with cell `(2, 0)`, and there is no row 2. The problem gives rectangular matrices, so the result has a different shape from the original, and the in-place swap only remains usable when `m = n`.

## How it works

### Approach 1: allocate a new matrix

Allocate `res` of size `n × m`. Visit every cell `(i, j)` of the original and set `res[j][i] = matrix[i][j]`. Each cell is read once and written once.

O(m·n) time, O(m·n) memory for the result. That is also the lower bound: the result has m·n cells, so any solution must write at least that many times. The problem returns a new matrix, so the result's memory does not count as extra memory.

Loop order does not change the result. With the outer loop over i, you read the original by rows and write the result by columns. With the outer loop over j, it is the other way around. I measured both on a 2000 × 2000 matrix on Node 24: the difference was at most about 1.5 times and narrowed over repeated runs, so it is not worth choosing between them.

### Approach 2: a square matrix, swapped in place

When `m = n`, the result has the same shape. Swapping `a[i][j]` with `a[j][i]` for every `i < j` is enough. That is the [[en/concepts/in-place-transpose|In-Place Transpose]] of [[en/problems/rotate-image|Rotate Image]]. Only walk the upper half of the diagonal, because walking both halves swaps each pair twice and puts it back where it was.

O(n²) time, O(1) extra memory. For this problem it is only a side branch for square matrices, since the problem does not require working in place.

### Approach 3: a rectangular matrix on a flat array, following cycles

Numerical libraries often store a matrix in **one flat array**, row after row. An `m × n` matrix takes m·n cells. Cell `(i, j)` sits at `p = i·n + j`. After transposing, the `n × m` result fills the same m·n cells, and old cell `(i, j)` must move to position `j·m + i`. From `p` you get `i = ⌊p / n⌋` and `j = p mod n`, so the new position is:

```text
next(p) = (p mod n) · m + ⌊p / n⌋
```

`next` is a permutation of the positions. Every permutation splits into disjoint cycles. Pick up the element at the start of a cycle, put it into `next(p)`, pick up the element that was sitting there, and keep going until you are back at the start. Each element moves exactly once. Position 0 and position m·n − 1 always stay put.

For a 2 × 3 matrix in the array `[1, 2, 3, 4, 5, 6]`: positions 0 and 5 stay put, and the other positions form one cycle `1 → 2 → 4 → 3 → 1`.

```mermaid
flowchart TB
  S["Flat 2 × 3 array<br/>[1, 2, 3, 4, 5, 6]"]
  A["Pick up 2 at position 1<br/>next(1) = 2"]
  B["Put 2 at position 2<br/>pick up 3, next(2) = 4"]
  C["Put 3 at position 4<br/>pick up 5, next(4) = 3"]
  D["Put 5 at position 3<br/>pick up 4, next(3) = 1"]
  E["Put 4 at position 1<br/>back at the start"]
  F["[1, 4, 2, 5, 3, 6]<br/>that is 3 × 2"]
  S --> A --> B --> C --> D --> E --> F
```

To know which positions have already moved, the code keeps a `done` marker array of m·n bits. So the extra memory is m·n bits, not yet O(1). There are true O(1) versions that only process a cycle when its start is the cycle's smallest position. The price is walking along the cycle to check, so they are slower. The Wikipedia article in the references lists those methods. For LeetCode, approach 1 is enough. Approach 3 is worth knowing because it is what libraries such as NumPy or BLAS have to think about when a matrix is too large to allocate a second copy.

| Approach | Time | Extra memory | Use when |
|---|---|---|---|
| Allocate a new matrix | O(m·n) | O(m·n) for the result | always works |
| Swap the upper half across the diagonal | O(n²) | O(1) | only when m = n |
| Permutation cycles on a flat array | O(m·n) | m·n marker bits | flat matrix, no room for a second copy |

## Runnable example

[TypeScript](../code/neetcode-transpose-matrix/solution.ts) · [Python](../code/neetcode-transpose-matrix/solution.py) · [Go](../code/neetcode-transpose-matrix/solution.go) · [Java](../code/neetcode-transpose-matrix/solution.java) · [JavaScript](../code/neetcode-transpose-matrix/solution.js) · [PHP](../code/neetcode-transpose-matrix/solution.php) · [Rust](../code/neetcode-transpose-matrix/solution.rs)

```ts
// Approach 1: a new n × m matrix. Cell (i, j) of the original goes to cell (j, i) of the new one.
function transpose(matrix: number[][]): number[][] {
    const m = matrix.length, n = matrix[0].length
    // each row is its own array; Array(n).fill(new Array(m)) would share one row
    const res = Array.from({ length: n }, () => new Array<number>(m))
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) res[j][i] = matrix[i][j]
    }
    return res
}

// Approach 2: only when m = n. Swap a[i][j] with a[j][i] above the diagonal, on the original.
function transposeSquareInPlace(a: number[][]): void {
    const n = a.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const t = a[i][j]; a[i][j] = a[j][i]; a[j][i] = t
        }
    }
}

// Approach 3: a rectangular matrix stored flat in one array (row after row).
// The cell at position p = i·n + j must move to position j·m + i. This rearrangement splits into
// cycles; walk each cycle, and at each step put the element you are holding into its new place.
function transposeFlatInPlace(buf: number[], m: number, n: number): void {
    const size = m * n
    const done = new Uint8Array(size)
    for (let start = 1; start < size - 1; start++) { // the first and last cells never move
        if (done[start]) continue
        let p = start, carry = buf[start]
        do {
            const next = (p % n) * m + Math.floor(p / n)
            const t = buf[next]; buf[next] = carry; carry = t
            done[next] = 1
            p = next
        } while (p !== start)
    }
}
```

```python
# Approach 1: a new n × m matrix. Cell (i, j) of the original goes to cell (j, i) of the new one.
def transpose(matrix: list[list[int]]) -> list[list[int]]:
    m, n = len(matrix), len(matrix[0])
    # each row is its own list; [[0] * m] * n would share one row
    res = [[0] * m for _ in range(n)]
    for i in range(m):
        for j in range(n):
            res[j][i] = matrix[i][j]
    return res


# The same thing in one line. zip(*matrix) yields tuples, so turn each row into a list.
def transpose_zip(matrix: list[list[int]]) -> list[list[int]]:
    return [list(row) for row in zip(*matrix)]


# Approach 2: only when m = n. Swap a[i][j] with a[j][i] above the diagonal, on the original.
def transpose_square_in_place(a: list[list[int]]) -> None:
    n = len(a)
    for i in range(n):
        for j in range(i + 1, n):
            a[i][j], a[j][i] = a[j][i], a[i][j]


# Approach 3: a rectangular matrix stored flat in one array (row after row).
# The cell at position p = i·n + j must move to position j·m + i. This rearrangement splits into
# cycles; walk each cycle, and at each step put the element you are holding into its new place.
def transpose_flat_in_place(buf: list[int], m: int, n: int) -> None:
    size = m * n
    done = bytearray(size)
    for start in range(1, size - 1):  # the first and last cells never move
        if done[start]:
            continue
        p, carry = start, buf[start]
        while True:
            nxt = (p % n) * m + p // n
            buf[nxt], carry = carry, buf[nxt]
            done[nxt] = 1
            p = nxt
            if p == start:
                break
```

```go
// Approach 1: a new n × m matrix. Cell (i, j) of the original goes to cell (j, i) of the new one.
func transpose(matrix [][]int) [][]int {
	m, n := len(matrix), len(matrix[0])
	// make([][]int, n) only creates n nil rows; each row must be allocated separately
	res := make([][]int, n)
	for j := range res {
		res[j] = make([]int, m)
	}
	for i := 0; i < m; i++ {
		for j := 0; j < n; j++ {
			res[j][i] = matrix[i][j]
		}
	}
	return res
}

// Approach 2: only when m = n. Swap a[i][j] with a[j][i] above the diagonal, on the original.
func transposeSquareInPlace(a [][]int) {
	n := len(a)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			a[i][j], a[j][i] = a[j][i], a[i][j]
		}
	}
}

// Approach 3: a rectangular matrix stored flat in one array (row after row).
// The cell at position p = i·n + j must move to position j·m + i. This rearrangement splits into
// cycles; walk each cycle, and at each step put the element you are holding into its new place.
func transposeFlatInPlace(buf []int, m, n int) {
	size := m * n
	done := make([]bool, size)
	for start := 1; start < size-1; start++ { // the first and last cells never move
		if done[start] {
			continue
		}
		p, carry := start, buf[start]
		for {
			next := (p%n)*m + p/n
			buf[next], carry = carry, buf[next]
			done[next] = true
			p = next
			if p == start {
				break
			}
		}
	}
}
```

```java
// Approach 1: a new n × m matrix. Cell (i, j) of the original goes to cell (j, i) of the new one.
static int[][] transpose(int[][] matrix) {
    int m = matrix.length, n = matrix[0].length;
    int[][] res = new int[n][m]; // n rows, m columns: the reverse of the original
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) res[j][i] = matrix[i][j];
    }
    return res;
}

// Approach 2: only when m = n. Swap a[i][j] with a[j][i] above the diagonal, on the original.
static void transposeSquareInPlace(int[][] a) {
    int n = a.length;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int t = a[i][j]; a[i][j] = a[j][i]; a[j][i] = t;
        }
    }
}

// Approach 3: a rectangular matrix stored flat in one array (row after row).
// The cell at position p = i·n + j must move to position j·m + i. This rearrangement splits into
// cycles; walk each cycle, and at each step put the element you are holding into its new place.
static void transposeFlatInPlace(int[] buf, int m, int n) {
    int size = m * n;
    boolean[] done = new boolean[size];
    for (int start = 1; start < size - 1; start++) { // the first and last cells never move
        if (done[start]) continue;
        int p = start, carry = buf[start];
        do {
            int next = (p % n) * m + p / n;
            int t = buf[next]; buf[next] = carry; carry = t;
            done[next] = true;
            p = next;
        } while (p != start);
    }
}
```

```js
// Approach 1: a new n × m matrix. Cell (i, j) of the original goes to cell (j, i) of the new one.
function transpose(matrix) {
    const m = matrix.length, n = matrix[0].length
    // each row is its own array; Array(n).fill(new Array(m)) would share one row
    const res = Array.from({ length: n }, () => new Array(m))
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) res[j][i] = matrix[i][j]
    }
    return res
}

// Approach 2: only when m = n. Swap a[i][j] with a[j][i] above the diagonal, on the original.
function transposeSquareInPlace(a) {
    const n = a.length
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const t = a[i][j]; a[i][j] = a[j][i]; a[j][i] = t
        }
    }
}

// Approach 3: a rectangular matrix stored flat in one array (row after row).
// The cell at position p = i·n + j must move to position j·m + i. This rearrangement splits into
// cycles; walk each cycle, and at each step put the element you are holding into its new place.
function transposeFlatInPlace(buf, m, n) {
    const size = m * n
    const done = new Uint8Array(size)
    for (let start = 1; start < size - 1; start++) { // the first and last cells never move
        if (done[start]) continue
        let p = start, carry = buf[start]
        do {
            const next = (p % n) * m + Math.floor(p / n)
            const t = buf[next]; buf[next] = carry; carry = t
            done[next] = 1
            p = next
        } while (p !== start)
    }
}
```

```php
<?php
// Approach 1: a new n × m matrix. Cell (i, j) of the original goes to cell (j, i) of the new one.
function transpose(array $matrix): array {
    $m = count($matrix);
    $n = count($matrix[0]);
    $res = array_fill(0, $n, array_fill(0, $m, 0)); // PHP arrays copy by value, rows are not shared
    for ($i = 0; $i < $m; $i++) {
        for ($j = 0; $j < $n; $j++) $res[$j][$i] = $matrix[$i][$j];
    }
    return $res;
}

// Approach 2: only when m = n. Swap a[i][j] with a[j][i] above the diagonal, on the original.
function transposeSquareInPlace(array &$a): void {
    $n = count($a);
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            [$a[$i][$j], $a[$j][$i]] = [$a[$j][$i], $a[$i][$j]];
        }
    }
}

// Approach 3: a rectangular matrix stored flat in one array (row after row).
// The cell at position p = i·n + j must move to position j·m + i. This rearrangement splits into
// cycles; walk each cycle, and at each step put the element you are holding into its new place.
function transposeFlatInPlace(array &$buf, int $m, int $n): void {
    $size = $m * $n;
    $done = array_fill(0, $size, false);
    for ($start = 1; $start < $size - 1; $start++) { // the first and last cells never move
        if ($done[$start]) continue;
        $p = $start;
        $carry = $buf[$start];
        do {
            $next = ($p % $n) * $m + intdiv($p, $n);
            [$buf[$next], $carry] = [$carry, $buf[$next]];
            $done[$next] = true;
            $p = $next;
        } while ($p !== $start);
    }
}
```

```rust
// Approach 1: a new n × m matrix. Cell (i, j) of the original goes to cell (j, i) of the new one.
fn transpose(matrix: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let (m, n) = (matrix.len(), matrix[0].len());
    let mut res = vec![vec![0; m]; n]; // vec! clones the template row n times, rows are not shared
    for i in 0..m {
        for j in 0..n {
            res[j][i] = matrix[i][j];
        }
    }
    res
}

// Approach 2: only when m = n. Swap a[i][j] with a[j][i] above the diagonal, on the original.
fn transpose_square_in_place(a: &mut [Vec<i32>]) {
    let n = a.len();
    for i in 0..n {
        for j in i + 1..n {
            // a[i][j] and a[j][i] live in two different rows; split the rows to borrow both
            let (top, bottom) = a.split_at_mut(j);
            std::mem::swap(&mut top[i][j], &mut bottom[0][i]);
        }
    }
}

// Approach 3: a rectangular matrix stored flat in one array (row after row).
// The cell at position p = i·n + j must move to position j·m + i. This rearrangement splits into
// cycles; walk each cycle, and at each step put the element you are holding into its new place.
fn transpose_flat_in_place(buf: &mut [i32], m: usize, n: usize) {
    let size = m * n;
    let mut done = vec![false; size];
    for start in 1..size.saturating_sub(1) {
        // the first and last cells never move
        if done[start] {
            continue;
        }
        let mut p = start;
        let mut carry = buf[start];
        loop {
            let next = (p % n) * m + p / n;
            std::mem::swap(&mut buf[next], &mut carry);
            done[next] = true;
            p = next;
            if p == start {
                break;
            }
        }
    }
}
```

Each file checks 8 cases. Seven fixed cases cover a 2 × 3 matrix, square 2 × 2 and 3 × 3 matrices, a single cell, a single row, a single column, and a matrix with values of ±10⁹. Each case requires all three approaches to give the right result (approach 2 only runs on square matrices). The eighth case generates 200 random matrices up to 7 × 7 with the same Park-Miller generator in every language, compares them with the definition, and checks that transposing twice gives back the original. The result in all seven languages:

```text
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The PHP version prints one extra line before the result, showing the `array_map` trap from the section below:

```text
array_map(null, ...) with one row gives [1,2,3,4]
8/8 cases passed
```

## Misconceptions and common traps

- **Swapping in place on a rectangular matrix.** With 2 × 3, if the loop runs over the number of columns, it reaches `a[2][0]`, and there is no row 2. JavaScript throws a `TypeError` because `a[2]` is `undefined`; the other languages report an out-of-bounds index. If the loop runs over the number of rows, it is worse: nothing is thrown, and you just get back a wrong 2 × 3 matrix.
- **Swapping both halves of the diagonal.** Letting j start at 0 instead of `i + 1` swaps each pair twice, and a square matrix ends up exactly as it was.
- **Allocating the array the wrong way round.** The result has n rows and m columns. Writing `new int[m][n]` in Java only works for square matrices; with 2 × 3, assigning `res[2][0]` throws an index error.
- **JavaScript `Array(n).fill(new Array(m))`.** `fill` puts the **same** array into every slot, so writing to row 0 changes every row. I ran `fill(Array(2).fill(0))` and then set `r[0][0] = 9`: all three rows became `[9, 0]`. Use `Array.from({ length: n }, () => new Array(m))`.
- **Python `[[0] * m] * n`.** The same trap: `*` copies references to one list. Use `[[0] * m for _ in range(n)]`. The one-liner `zip(*matrix)` yields **tuples**, so turn each row into a `list` if you need to modify it later.
- **PHP `array_map(null, ...$matrix)`.** This is the one-line transpose people pass around, but for a **one-row** matrix `array_map` receives only one array and returns it unchanged: `[[1, 2, 3, 4]]` gives `[1, 2, 3, 4]` instead of `[[1], [2], [3], [4]]`. The PHP file prints exactly this.
- **Go `make([][]int, n)`.** It creates n `nil` rows. Assigning `res[j][i]` before allocating each row panics.
- **Swapping two cells of two rows in Rust.** `std::mem::swap(&mut a[i][j], &mut a[j][i])` does not compile, because it borrows `a` mutably twice at once. The Rust version splits the array with `split_at_mut(j)` to get two disjoint parts.

## Self-check questions

> [!question]- What does the 3 × 2 matrix `[[1, 2], [3, 4], [5, 6]]` transpose to?
> The 2 × 3 matrix `[[1, 3, 5], [2, 4, 6]]`. The first column `1, 3, 5` becomes the first row.

> [!question]- Why does swapping the upper half across the diagonal only work for square matrices?
> Swapping keeps the array's shape. A rectangular `m × n` matrix has to become `n × m`, so the target cell `(j, i)` can lie outside the original array.

> [!question]- In the flat array of a 2 × 3 matrix, where must the element at position 4 go?
> `i = ⌊4 / 3⌋ = 1`, `j = 4 mod 3 = 1`, so it goes to `j·m + i = 1·2 + 1 = 3`. That is the number 5, cell `(1, 1)` of the original and also cell `(1, 1)` of the 3 × 2 result.

> [!question]- What do you get by transposing twice, and what does the code use that for?
> The original again, because `(i, j) → (j, i) → (i, j)`. Every file checks this on 200 random matrices; it is a quick check that needs no precomputed answer.

## References

- [LeetCode 867: Transpose Matrix](https://leetcode.com/problems/transpose-matrix/)
- [Wikipedia: In-place matrix transposition](https://en.wikipedia.org/wiki/In-place_matrix_transposition)
- [PHP manual: array_map](https://www.php.net/manual/en/function.array-map.php)
