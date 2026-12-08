---
title: "N-Queens II"
description: "Count the ways to place n non-attacking queens, with backtracking that returns only a number, a bitmask passed by value, and mirror symmetry in the first row to cut half the nodes."
date: 2026-12-08
tags: [algorithms, neetcode, backtracking, bit-manipulation]
type: problem
lc: 52
level: advanced
draft: false
lang: en
sources:
  - https://leetcode.com/problems/n-queens-ii/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf
  - https://oeis.org/A000170
  - https://oeis.org/A002562
  - https://doc.rust-lang.org/std/primitive.u32.html#method.wrapping_neg
  - https://www.php.net/manual/en/migration81.deprecated.php
---

> [!tldr] Quick read
> - The rules are exactly those of [[en/problems/n-queens|N-Queens]], but the problem only asks **how many** ways there are. The recursive function returns the number of ways to finish from row r and builds no string boards.
> - Since we only count, the neatest tool is a [[en/concepts/bitmask|bitmask]]: three integers for the columns and the two diagonal directions, passed by value, so there is no unmarking step.
> - The board is symmetric across its vertical axis. A solution with the row-0 queen in column c pairs with exactly one solution with it in column n − 1 − c. Try only the left half of row 0, double, then add the middle column on its own when n is odd. Calls drop by half: 2,057 to 1,028 at n = 8.
> - Measured at n = 13 (beyond the problem's limit, 73,712 ways): three boolean arrays 406 ms, bitmask 46 ms, bitmask with symmetry 25 ms.

> [!info] Context
> LeetCode problem 52, on [[en/posts/2026-11-28-neetcode-permutations-search|station MISC-02: Backtracking: Permutations and Search]] of the **NeetCode Line: Mixed Techniques**. Its sibling [[en/problems/n-queens|N-Queens]] (LeetCode 51) built the row-by-row template with three [[en/concepts/conflict-sets|conflict sets]]. This page reuses that template and covers only what is new: dropping the string boards, packing the sets into bits, and using symmetry. You need recursive functions and the AND, OR and shift operators.

> [!abstract]- Quick glossary for this post (click to open)
> - A queen attacks every piece in the same row, the same column or on the same diagonal.
> - [[en/concepts/backtracking|Backtracking]] places a choice, goes deeper, then removes it to try another.
> - [[en/concepts/conflict-sets|Conflict Sets]] record which columns and diagonals already hold a queen. Two squares share a main diagonal when `r − c` is equal, and an anti-diagonal when `r + c` is equal.
> - A [[en/concepts/bitmask|Bitmask]] uses each bit of an integer as a true/false cell: bit c set means column c is taken.
> - **`x & −x`** keeps only the lowest set bit of x, thanks to how machines write negative numbers (two's complement). For example `0b0110 & −0b0110 = 0b0010`.
> - [[en/concepts/symmetry-pruning|Symmetry Pruning]] means searching only half (or part) of the space when a mirror or rotation turns solutions into solutions, then inferring the rest.

## Picture it first: reporting how many exam-room seatings exist

On the [[en/problems/n-queens|N-Queens]] page, a proctor seats n candidates in an n × n exam room and draws each seating chart. This time the school only asks **how many** charts there are. The proctor puts down the pen and keeps only a light panel: each bulb is a column and lights up when that column is taken. The room is also symmetric across its middle aisle, so the proctor only tries the first candidate in the left half, counts, and doubles.

| Everyday life | Concept |
|---|---|
| Report the number of charts, draw none | The function returns a number and builds no string board |
| A row of bulbs, one per column | One integer, one bit per column |
| Three panels: column, right-leaning diagonal, left-leaning diagonal | `cols`, `left`, `right` |
| One row down, a diagonal's mark moves one seat over | `left << 1`, `right >> 1` |
| Seats still free in this row | `free = full & ~(cols \| left \| right)` |
| Reflecting a chart in a mirror along the middle aisle | Column c becomes column n − 1 − c |
| The first candidate sits only in the left half, then double | Row 0 tries c < n / 2, times 2 |
| The exact middle seat when n is odd mirrors onto itself | The middle column is counted once on its own |

```mermaid
flowchart TB
  A["Row 0: try each column c<br/>in the left half (c < n/2)"]
  B["Count boards whose<br/>first queen is in c"]
  C["Double the total:<br/>mirror images on the right"]
  D["n odd?"]
  E["yes: add boards whose<br/>first queen is in the middle"]
  F["Return the total"]
  A --> B --> C --> D
  D -- "yes" --> E --> F
  D -- "no" --> F
```

## The problem: count the ways to place n queens

Given an integer n from 1 to 9, count the ways to place n queens on an n × n board so that no two share a row, a column or a diagonal. For example n = 6 has 4 ways, and n = 2 and n = 3 have none. [Original problem, LeetCode 52](https://leetcode.com/problems/n-queens-ii/)

I used to think this was just calling the N-Queens solution and taking the length of the list. That works. But it builds n strings of length n for every solution just to count them, and it still keeps three arrays and unmarks them. When only a number is needed, both the state and the result can be leaner.

## How it works

### Approach 1: enumerate column permutations, then filter

One queen per row and one per column, so a solution is a permutation of the columns. Generate every permutation with a [[en/concepts/used-marker|`used` array]], then at each leaf check whether two queens in rows a and b have `|cols[a] − cols[b]| = b − a`. At n = 8 the tree has 109,601 nodes and 40,320 leaves. Time O(n! · n²), extra memory O(n). This approach serves as the referee for the others.

### Approach 2: place row by row, return only the count

Keep the N-Queens template exactly: three boolean arrays for the column, `r − c + n − 1` and `r + c`. The difference is that `place(r)` returns **the number of ways to finish from row r**:
- `r == n`: everything is placed, return 1.
- Otherwise: sum `place(r + 1)` over every free column c, remembering to set the three marks before and clear them after.

No string boards, no result list. The tree has 2,057 nodes at n = 8. Time is still bounded above by O(n!), because row r has at most n − r free columns. Extra memory O(n).

### Approach 3: bitmask

Pack the three arrays into three integers. `full = 2ⁿ − 1` has n set bits. In each row:
- `free = full & ~(cols | left | right)` is the set of columns still available.
- `bit = free & −free` extracts the lowest free column, and `free ^= bit` removes it from the waiting list.
- Recurse with `cols | bit`, `((left | bit) << 1) & full` and `(right | bit) >> 1`. A diagonal moving down one row shifts by one column, so the two diagonal masks shift by one bit.

The three numbers are passed by value: the child call gets the new versions and the parent's variables stay unchanged, so there is no unmarking step. The node count is still 2,057, because this approach prunes exactly the same branches as approach 2. The gain is per node: a few bit operations, and the loop only visits the columns that are actually free instead of all n.

One complete walk at n = 4, writing the high bit on the left (column 0 is the last digit):

| Row | Placed in column | `cols` | `left` | `right` | `free` for the next row |
|---|---|---|---|---|---|
| 0 | 1 | `0010` | `0100` | `0001` | `1000` (column 3 only) |
| 1 | 3 | `1010` | `1000` | `0100` | `0001` (column 0 only) |
| 2 | 0 | `1011` | `0010` | `0010` | `0100` (column 2 only) |
| 3 | 2 | `1111` | | | all n rows: count 1 |

The solution found is columns `[1, 3, 0, 2]`.

### Approach 4: add mirror symmetry

Reflect a solution across the board's vertical middle axis: the queen at (r, c) moves to (r, n − 1 − c). The columns stay distinct. Main and anti-diagonals swap roles: two queens sharing `r − c` share `r + c` after the reflection, and vice versa. So the mirror image of a solution is also a solution.

The reflection pairs each solution with its row-0 queen in column c with exactly one solution with its row-0 queen in column n − 1 − c. So:
- For even n: count the solutions whose first queen is in columns 0 … n/2 − 1, then multiply by 2.
- For odd n: do the same, then add **once** the number of solutions whose first queen is in the middle column. The middle column mirrors onto itself, so it must not be doubled.

Row 0 tries only half the columns, so the node count drops by almost half: 2,057 to 1,028 at n = 8, 856,189 to 428,094 at n = 12. This idea is an instance of [[en/concepts/symmetry-pruning|Symmetry Pruning]].

The board also has rotation and diagonal-flip symmetries, 8 in total. But you cannot simply divide by 8. Some solutions coincide with their own rotation, so the groups do not all have 8 members. At n = 8 there are 92 solutions in only 12 groups, and 92 is not divisible by 8. Using all 8 symmetries requires counting each group carefully. Mirror symmetry in the first row is safe because it splits the solutions by the column of the first queen.

| Approach | Time | Extra memory |
|---|---|---|
| Enumerate permutations, then filter | O(n! · n²) | O(n) |
| Three arrays, count only | O(n!) upper bound, heavy pruning | O(n) |
| Bitmask | same, cheaper per node | O(n) stack |
| Bitmask + mirror symmetry | about half the nodes | O(n) stack |

### Measurements

The TypeScript version on Node 24 counts calls and measures time:

| Run | Result |
|---|---|
| n = 8, bitmask | 2,057 calls |
| n = 8, bitmask + symmetry | 1,028 calls |
| n = 12, bitmask | 856,189 calls |
| n = 12, bitmask + symmetry | 428,094 calls |
| n = 10, permutation enumeration | 234 ms |
| n = 10, three arrays | 2.7 ms |
| n = 13, three arrays | 406 ms |
| n = 13, bitmask | 46 ms |
| n = 13, bitmask + symmetry | 25 ms |

At n = 10, pruning as soon as a queen is placed is nearly 90 times faster than enumerating permutations. At n = 13, the bitmask is about 9 times faster than the three arrays even though it visits the same number of nodes, and symmetry cuts almost half again. Within the problem's limit (n ≤ 9), every fast approach finishes in under 1 ms.

## Runnable example

[TypeScript](../code/neetcode-n-queens-ii/solution.ts) · [Python](../code/neetcode-n-queens-ii/solution.py) · [Go](../code/neetcode-n-queens-ii/solution.go) · [Java](../code/neetcode-n-queens-ii/solution.java) · [JavaScript](../code/neetcode-n-queens-ii/solution.js) · [PHP](../code/neetcode-n-queens-ii/solution.php) · [Rust](../code/neetcode-n-queens-ii/solution.rs)

```ts
// Approach 1: brute force. One queen per row in distinct columns is a column permutation;
// generate them all, then check the diagonals at the leaf.
function totalNQueensBrute(n: number): number {
    const cols: number[] = []
    const used = new Array<boolean>(n).fill(false)
    let count = 0
    function walk(): void {
        if (cols.length === n) {
            if (diagonalsOk(cols)) count++
            return
        }
        for (let c = 0; c < n; c++) {
            if (used[c]) continue
            used[c] = true
            cols.push(c)
            walk()
            cols.pop()
            used[c] = false
        }
    }
    walk()
    return count
}
function diagonalsOk(cols: number[]): boolean {
    for (let a = 0; a < cols.length; a++) {
        for (let b = a + 1; b < cols.length; b++) {
            if (Math.abs(cols[a] - cols[b]) === b - a) return false
        }
    }
    return true
}

// Approach 2: place row by row, three arrays mark column, diagonal r-c and diagonal r+c. Count only, build no board.
function totalNQueensSets(n: number): number {
    const col = new Array<boolean>(n).fill(false)
    const diag = new Array<boolean>(2 * n - 1).fill(false) // r - c + n - 1
    const anti = new Array<boolean>(2 * n - 1).fill(false) // r + c
    function place(r: number): number {
        if (r === n) return 1 // all n rows placed: one way
        let total = 0
        for (let c = 0; c < n; c++) {
            const d = r - c + n - 1
            if (col[c] || diag[d] || anti[r + c]) continue
            col[c] = diag[d] = anti[r + c] = true
            total += place(r + 1)
            col[c] = diag[d] = anti[r + c] = false
        }
        return total
    }
    return place(0)
}

// Approach 3: bitmask. The three sets are three integers passed by value, so nothing needs unmarking.
function totalNQueens(n: number): number {
    const full = (1 << n) - 1
    function place(cols: number, left: number, right: number): number {
        if (cols === full) return 1
        let total = 0
        let free = full & ~(cols | left | right)
        while (free !== 0) {
            const bit = free & -free // lowest free column
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        }
        return total
    }
    return place(0, 0, 0)
}

// Approach 4: bitmask + mirror symmetry. Row 0 tries only the left half, then doubles;
// for odd n, add the middle column separately.
function totalNQueensMirror(n: number): number {
    const full = (1 << n) - 1
    function place(cols: number, left: number, right: number): number {
        if (cols === full) return 1
        let total = 0
        let free = full & ~(cols | left | right)
        while (free !== 0) {
            const bit = free & -free
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        }
        return total
    }
    let total = 0
    const half = n >> 1
    for (let c = 0; c < half; c++) {
        const bit = 1 << c
        total += place(bit, (bit << 1) & full, bit >> 1)
    }
    total *= 2
    if (n % 2 === 1) {
        const bit = 1 << half
        total += place(bit, (bit << 1) & full, bit >> 1)
    }
    return total
}
```

```python
# Approach 1: brute force. One queen per row in distinct columns is a column permutation;
# generate them all, then check the diagonals at the leaf.
def total_n_queens_brute(n: int) -> int:
    cols: list[int] = []
    used = [False] * n
    count = 0

    def walk() -> None:
        nonlocal count  # without this line, count += 1 raises UnboundLocalError
        if len(cols) == n:
            if diagonals_ok(cols):
                count += 1
            return
        for c in range(n):
            if used[c]:
                continue
            used[c] = True
            cols.append(c)
            walk()
            cols.pop()
            used[c] = False

    walk()
    return count


def diagonals_ok(cols: list[int]) -> bool:
    for a in range(len(cols)):
        for b in range(a + 1, len(cols)):
            if abs(cols[a] - cols[b]) == b - a:
                return False
    return True


# Approach 2: place row by row, three arrays mark column, diagonal r-c and diagonal r+c. Count only, build no board.
def total_n_queens_sets(n: int) -> int:
    col = [False] * n
    diag = [False] * (2 * n - 1)  # r - c + n - 1
    anti = [False] * (2 * n - 1)  # r + c

    def place(r: int) -> int:
        if r == n:
            return 1  # all n rows placed: one way
        total = 0
        for c in range(n):
            d = r - c + n - 1
            if col[c] or diag[d] or anti[r + c]:
                continue
            col[c] = diag[d] = anti[r + c] = True
            total += place(r + 1)
            col[c] = diag[d] = anti[r + c] = False
        return total

    return place(0)


# Approach 3: bitmask. The three sets are three integers passed by value, so nothing needs unmarking.
def total_n_queens(n: int) -> int:
    full = (1 << n) - 1

    def place(cols: int, left: int, right: int) -> int:
        if cols == full:
            return 1
        total = 0
        free = full & ~(cols | left | right)
        while free:
            bit = free & -free  # lowest free column
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        return total

    return place(0, 0, 0)


# Approach 4: bitmask + mirror symmetry. Row 0 tries only the left half, then doubles;
# for odd n, add the middle column separately.
def total_n_queens_mirror(n: int) -> int:
    full = (1 << n) - 1

    def place(cols: int, left: int, right: int) -> int:
        if cols == full:
            return 1
        total = 0
        free = full & ~(cols | left | right)
        while free:
            bit = free & -free
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        return total

    half = n >> 1
    total = 0
    for c in range(half):
        bit = 1 << c
        total += place(bit, (bit << 1) & full, bit >> 1)
    total *= 2
    if n % 2 == 1:
        bit = 1 << half
        total += place(bit, (bit << 1) & full, bit >> 1)
    return total
```

```go
// Approach 1: brute force. One queen per row in distinct columns is a column permutation;
// generate them all, then check the diagonals at the leaf.
func totalNQueensBrute(n int) int {
	cols := []int{}
	used := make([]bool, n)
	count := 0
	var walk func()
	walk = func() {
		if len(cols) == n {
			if diagonalsOk(cols) {
				count++
			}
			return
		}
		for c := 0; c < n; c++ {
			if used[c] {
				continue
			}
			used[c] = true
			cols = append(cols, c)
			walk()
			cols = cols[:len(cols)-1]
			used[c] = false
		}
	}
	walk()
	return count
}

func diagonalsOk(cols []int) bool {
	for a := 0; a < len(cols); a++ {
		for b := a + 1; b < len(cols); b++ {
			d := cols[a] - cols[b]
			if d < 0 {
				d = -d // Go has no abs for int
			}
			if d == b-a {
				return false
			}
		}
	}
	return true
}

// Approach 2: place row by row, three arrays mark column, diagonal r-c and diagonal r+c. Count only, build no board.
func totalNQueensSets(n int) int {
	col := make([]bool, n)
	diag := make([]bool, 2*n-1) // r - c + n - 1
	anti := make([]bool, 2*n-1) // r + c
	var place func(r int) int
	place = func(r int) int {
		if r == n {
			return 1 // all n rows placed: one way
		}
		total := 0
		for c := 0; c < n; c++ {
			d := r - c + n - 1
			if col[c] || diag[d] || anti[r+c] {
				continue
			}
			col[c], diag[d], anti[r+c] = true, true, true
			total += place(r + 1)
			col[c], diag[d], anti[r+c] = false, false, false
		}
		return total
	}
	return place(0)
}

// Approach 3: bitmask. The three sets are three integers passed by value, so nothing needs unmarking.
func totalNQueens(n int) int {
	full := 1<<n - 1
	var place func(cols, left, right int) int
	place = func(cols, left, right int) int {
		if cols == full {
			return 1
		}
		total := 0
		free := full &^ (cols | left | right) // &^ is AND NOT
		for free != 0 {
			bit := free & -free // lowest free column
			free ^= bit
			total += place(cols|bit, ((left|bit)<<1)&full, (right|bit)>>1)
		}
		return total
	}
	return place(0, 0, 0)
}

// Approach 4: bitmask + mirror symmetry. Row 0 tries only the left half, then doubles;
// for odd n, add the middle column separately.
func totalNQueensMirror(n int) int {
	full := 1<<n - 1
	var place func(cols, left, right int) int
	place = func(cols, left, right int) int {
		if cols == full {
			return 1
		}
		total := 0
		free := full &^ (cols | left | right)
		for free != 0 {
			bit := free & -free
			free ^= bit
			total += place(cols|bit, ((left|bit)<<1)&full, (right|bit)>>1)
		}
		return total
	}
	half := n / 2
	total := 0
	for c := 0; c < half; c++ {
		bit := 1 << c
		total += place(bit, (bit<<1)&full, bit>>1)
	}
	total *= 2
	if n%2 == 1 {
		bit := 1 << half
		total += place(bit, (bit<<1)&full, bit>>1)
	}
	return total
}
```

```java
// Approach 1: brute force. One queen per row in distinct columns is a column permutation;
// generate them all, then check the diagonals at the leaf.
static int totalNQueensBrute(int n) {
    return walk(n, new int[n], 0, new boolean[n]);
}
static int walk(int n, int[] cols, int r, boolean[] used) {
    if (r == n) return diagonalsOk(cols) ? 1 : 0;
    int count = 0;
    for (int c = 0; c < n; c++) {
        if (used[c]) continue;
        used[c] = true;
        cols[r] = c; // overwritten per row, no need to clear when backtracking
        count += walk(n, cols, r + 1, used);
        used[c] = false;
    }
    return count;
}
static boolean diagonalsOk(int[] cols) {
    for (int a = 0; a < cols.length; a++)
        for (int b = a + 1; b < cols.length; b++)
            if (Math.abs(cols[a] - cols[b]) == b - a) return false;
    return true;
}

// Approach 2: place row by row, three arrays mark column, diagonal r-c and diagonal r+c. Count only, build no board.
static int totalNQueensSets(int n) {
    return place(n, 0, new boolean[n], new boolean[2 * n - 1], new boolean[2 * n - 1]);
}
static int place(int n, int r, boolean[] col, boolean[] diag, boolean[] anti) {
    if (r == n) return 1; // all n rows placed: one way
    int total = 0;
    for (int c = 0; c < n; c++) {
        int d = r - c + n - 1; // shift r - c into 0..2n-2
        if (col[c] || diag[d] || anti[r + c]) continue;
        col[c] = diag[d] = anti[r + c] = true;
        total += place(n, r + 1, col, diag, anti);
        col[c] = diag[d] = anti[r + c] = false;
    }
    return total;
}

// Approach 3: bitmask. The three sets are three integers passed by value, so nothing needs unmarking.
static int totalNQueens(int n) {
    return bits((1 << n) - 1, 0, 0, 0);
}
static int bits(int full, int cols, int left, int right) {
    if (cols == full) return 1;
    int total = 0;
    int free = full & ~(cols | left | right);
    while (free != 0) {
        int bit = free & -free; // lowest free column
        free ^= bit;
        total += bits(full, cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1);
    }
    return total;
}

// Approach 4: bitmask + mirror symmetry. Row 0 tries only the left half, then doubles;
// for odd n, add the middle column separately.
static int totalNQueensMirror(int n) {
    int full = (1 << n) - 1;
    int half = n / 2;
    int total = 0;
    for (int c = 0; c < half; c++) {
        int bit = 1 << c;
        total += bits(full, bit, (bit << 1) & full, bit >> 1);
    }
    total *= 2;
    if (n % 2 == 1) {
        int bit = 1 << half;
        total += bits(full, bit, (bit << 1) & full, bit >> 1);
    }
    return total;
}
```

```js
// Approach 1: brute force. One queen per row in distinct columns is a column permutation;
// generate them all, then check the diagonals at the leaf.
function totalNQueensBrute(n) {
    const cols = []
    const used = new Array(n).fill(false)
    let count = 0
    function walk() {
        if (cols.length === n) {
            if (diagonalsOk(cols)) count++
            return
        }
        for (let c = 0; c < n; c++) {
            if (used[c]) continue
            used[c] = true
            cols.push(c)
            walk()
            cols.pop()
            used[c] = false
        }
    }
    walk()
    return count
}
function diagonalsOk(cols) {
    for (let a = 0; a < cols.length; a++) {
        for (let b = a + 1; b < cols.length; b++) {
            if (Math.abs(cols[a] - cols[b]) === b - a) return false
        }
    }
    return true
}

// Approach 2: place row by row, three arrays mark column, diagonal r-c and diagonal r+c. Count only, build no board.
function totalNQueensSets(n) {
    const col = new Array(n).fill(false)
    const diag = new Array(2 * n - 1).fill(false) // r - c + n - 1
    const anti = new Array(2 * n - 1).fill(false) // r + c
    function place(r) {
        if (r === n) return 1 // all n rows placed: one way
        let total = 0
        for (let c = 0; c < n; c++) {
            const d = r - c + n - 1
            if (col[c] || diag[d] || anti[r + c]) continue
            col[c] = diag[d] = anti[r + c] = true
            total += place(r + 1)
            col[c] = diag[d] = anti[r + c] = false
        }
        return total
    }
    return place(0)
}

// Approach 3: bitmask. The three sets are three integers passed by value, so nothing needs unmarking.
function totalNQueens(n) {
    const full = (1 << n) - 1
    function place(cols, left, right) {
        if (cols === full) return 1
        let total = 0
        let free = full & ~(cols | left | right)
        while (free !== 0) {
            const bit = free & -free // lowest free column
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        }
        return total
    }
    return place(0, 0, 0)
}

// Approach 4: bitmask + mirror symmetry. Row 0 tries only the left half, then doubles;
// for odd n, add the middle column separately.
function totalNQueensMirror(n) {
    const full = (1 << n) - 1
    function place(cols, left, right) {
        if (cols === full) return 1
        let total = 0
        let free = full & ~(cols | left | right)
        while (free !== 0) {
            const bit = free & -free
            free ^= bit
            total += place(cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1)
        }
        return total
    }
    let total = 0
    const half = n >> 1
    for (let c = 0; c < half; c++) {
        const bit = 1 << c
        total += place(bit, (bit << 1) & full, bit >> 1)
    }
    total *= 2
    if (n % 2 === 1) {
        const bit = 1 << half
        total += place(bit, (bit << 1) & full, bit >> 1)
    }
    return total
}
```

```php
<?php
// Approach 1: brute force. One queen per row in distinct columns is a column permutation;
// generate them all, then check the diagonals at the leaf.
function totalNQueensBrute(int $n): int {
    $cols = [];
    $used = array_fill(0, $n, false);
    $count = 0;
    $walk = function () use (&$walk, &$cols, &$used, &$count, $n): void {
        if (count($cols) === $n) {
            if (diagonalsOk($cols)) $count++;
            return;
        }
        for ($c = 0; $c < $n; $c++) {
            if ($used[$c]) continue;
            $used[$c] = true;
            $cols[] = $c;
            $walk();
            array_pop($cols);
            $used[$c] = false;
        }
    };
    $walk();
    return $count;
}

function diagonalsOk(array $cols): bool {
    $n = count($cols);
    for ($a = 0; $a < $n; $a++) {
        for ($b = $a + 1; $b < $n; $b++) {
            if (abs($cols[$a] - $cols[$b]) === $b - $a) return false;
        }
    }
    return true;
}

// Approach 2: place row by row, three arrays mark column, diagonal r-c and diagonal r+c. Count only, build no board.
function totalNQueensSets(int $n): int {
    $col = array_fill(0, $n, false);
    $diag = array_fill(0, 2 * $n - 1, false); // r - c + n - 1
    $anti = array_fill(0, 2 * $n - 1, false); // r + c
    $place = function (int $r) use (&$place, &$col, &$diag, &$anti, $n): int {
        if ($r === $n) return 1; // all n rows placed: one way
        $total = 0;
        for ($c = 0; $c < $n; $c++) {
            $d = $r - $c + $n - 1;
            if ($col[$c] || $diag[$d] || $anti[$r + $c]) continue;
            $col[$c] = $diag[$d] = $anti[$r + $c] = true;
            $total += $place($r + 1);
            $col[$c] = $diag[$d] = $anti[$r + $c] = false;
        }
        return $total;
    };
    return $place(0);
}

// Approach 3: bitmask. The three sets are three integers passed by value, so nothing needs unmarking.
function queenBits(int $full, int $cols, int $left, int $right): int {
    if ($cols === $full) return 1;
    $total = 0;
    $free = $full & ~($cols | $left | $right);
    while ($free !== 0) {
        $bit = $free & -$free; // lowest free column
        $free ^= $bit;
        $total += queenBits($full, $cols | $bit, (($left | $bit) << 1) & $full, ($right | $bit) >> 1);
    }
    return $total;
}

function totalNQueens(int $n): int {
    return queenBits((1 << $n) - 1, 0, 0, 0);
}

// Approach 4: bitmask + mirror symmetry. Row 0 tries only the left half, then doubles;
// for odd n, add the middle column separately.
function totalNQueensMirror(int $n): int {
    $full = (1 << $n) - 1;
    $half = intdiv($n, 2); // $n / 2 is a float when n is odd
    $total = 0;
    for ($c = 0; $c < $half; $c++) {
        $bit = 1 << $c;
        $total += queenBits($full, $bit, ($bit << 1) & $full, $bit >> 1);
    }
    $total *= 2;
    if ($n % 2 === 1) {
        $bit = 1 << $half;
        $total += queenBits($full, $bit, ($bit << 1) & $full, $bit >> 1);
    }
    return $total;
}
```

```rust
// Approach 1: brute force. One queen per row in distinct columns is a column permutation;
// generate them all, then check the diagonals at the leaf.
fn total_n_queens_brute(n: usize) -> i32 {
    fn walk(n: usize, cols: &mut Vec<usize>, used: &mut Vec<bool>) -> i32 {
        if cols.len() == n {
            return if diagonals_ok(cols) { 1 } else { 0 };
        }
        let mut count = 0;
        for c in 0..n {
            if used[c] { continue; }
            used[c] = true;
            cols.push(c);
            count += walk(n, cols, used);
            cols.pop();
            used[c] = false;
        }
        count
    }
    walk(n, &mut Vec::new(), &mut vec![false; n])
}

fn diagonals_ok(cols: &[usize]) -> bool {
    for a in 0..cols.len() {
        for b in a + 1..cols.len() {
            // abs_diff avoids subtracting usize below zero (panics in debug builds)
            if cols[a].abs_diff(cols[b]) == b - a { return false; }
        }
    }
    true
}

// Approach 2: place row by row, three arrays mark column, diagonal r-c and diagonal r+c. Count only, build no board.
fn total_n_queens_sets(n: usize) -> i32 {
    fn place(n: usize, r: usize, col: &mut [bool], diag: &mut [bool], anti: &mut [bool]) -> i32 {
        if r == n { return 1; } // all n rows placed: one way
        let mut total = 0;
        for c in 0..n {
            let d = r + n - 1 - c; // add before subtracting so it never goes negative
            if col[c] || diag[d] || anti[r + c] { continue; }
            col[c] = true; diag[d] = true; anti[r + c] = true;
            total += place(n, r + 1, col, diag, anti);
            col[c] = false; diag[d] = false; anti[r + c] = false;
        }
        total
    }
    place(n, 0, &mut vec![false; n], &mut vec![false; 2 * n - 1], &mut vec![false; 2 * n - 1])
}

// Approach 3: bitmask. The three sets are three integers passed by value, so nothing needs unmarking.
fn queen_bits(full: u32, cols: u32, left: u32, right: u32) -> i32 {
    if cols == full { return 1; }
    let mut total = 0;
    let mut free = full & !(cols | left | right); // ! is bitwise NOT in Rust
    while free != 0 {
        let bit = free & free.wrapping_neg(); // lowest free column; u32 has no negative numbers
        free ^= bit;
        total += queen_bits(full, cols | bit, ((left | bit) << 1) & full, (right | bit) >> 1);
    }
    total
}

fn total_n_queens(n: i32) -> i32 {
    queen_bits((1u32 << n) - 1, 0, 0, 0)
}

// Approach 4: bitmask + mirror symmetry. Row 0 tries only the left half, then doubles;
// for odd n, add the middle column separately.
fn total_n_queens_mirror(n: i32) -> i32 {
    let full = (1u32 << n) - 1;
    let half = n / 2;
    let mut total = 0;
    for c in 0..half {
        let bit = 1u32 << c;
        total += queen_bits(full, bit, (bit << 1) & full, bit >> 1);
    }
    total *= 2;
    if n % 2 == 1 {
        let bit = 1u32 << half;
        total += queen_bits(full, bit, (bit << 1) & full, bit >> 1);
    }
    total
}
```

Each file checks 10 cases. Nine cases are n = 1 … 9: all three fast approaches must return 1, 0, 0, 2, 10, 4, 40, 92, 352 (sequence A000170 on OEIS), and permutation enumeration must agree up to n = 8. The tenth case goes beyond the problem's limit: n = 10 and 11 must give 724 and 2,680 in all three fast approaches. The result in all seven languages:

```text
10/10 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurements from the section above:

```text
n=8: bitmask 2057 calls, with symmetry 1028 calls
n=12: bitmask 856189 calls, with symmetry 428094 calls
n=10 permutation enumeration: 724 ways, 234.2 ms
n=10 three arrays: 724 ways, 2.7 ms
n=13 three arrays: 73712 ways, 406.2 ms
n=13 bitmask: 73712 ways, 46.0 ms
n=13 bitmask + symmetry: 73712 ways, 24.6 ms
```

## Misconceptions and common traps

- **Calling the N-Queens solution and taking the length.** Correct, but each solution costs an extra O(n²) to build n strings that are only counted and thrown away.
- **Forgetting the middle column when n is odd.** Doubling only the left half gives 8 instead of 10 for n = 5, 34 instead of 40 for n = 7, and 298 instead of 352 for n = 9.
- **Doubling the middle column as well.** The opposite mistake: n = 5 gives 12, n = 7 gives 46, n = 9 gives 406.
- **Dividing by 8 because the board has 8 symmetries.** 92 is not divisible by 8. Some solutions coincide with their own rotation.
- **Rust: `free & -free` on a `u32` does not compile.** Rust reports `error[E0600]: cannot apply unary operator '-' to type 'u32'`. Use `free & free.wrapping_neg()`. Bitwise NOT in Rust is `!`, not `~`.
- **PHP `$n / 2` is a float when n is odd.** `$n / 2` with n = 5 is `2.5`. `1 << 2.5` still runs and gives 4, but PHP 8.1 and later report `Deprecated: Implicit conversion from float 2.5 to int loses precision`. The PHP file uses `intdiv($n, 2)`.
- **Python `~x` is negative.** Python integers have no fixed width, so `~0b0101` is `-6`. It still works because the code always ANDs with `full` before use. Drop the `full &` and `free` has infinitely many set bits, so the function places queens off the board and recurses forever: I tried it with n = 4 and got `RecursionError: maximum recursion depth exceeded`.
- **Python forgetting `nonlocal`.** In a nested function, `count += 1` without `nonlocal count` raises `UnboundLocalError`. Approach 2 avoids the issue entirely by returning a number instead of adding to an outer variable.
- **JavaScript has only 32-bit bitwise operators.** Enough for n ≤ 30. At n = 31, `1 << 31` is already negative.

## Self-check questions

> [!question]- Why is the mirror image of a solution also a solution?
> Reflecting across the vertical axis maps (r, c) to (r, n − 1 − c). Columns stay distinct. Two queens sharing `r − c` share `r + c` after the reflection and vice versa, so they still share no diagonal if they did not before.

> [!question]- n = 6 has 4 solutions. How many have the row-0 queen in column 0, 1 or 2?
> Exactly 2. n is even, so there is no middle column, and the reflection pairs each left-half solution with a right-half one.

> [!question]- `free = 0b0110`. Which bits does the `while` loop extract, in what order?
> `free & −free = 0b0010` (column 1). After `free ^= 0b0010` it is `0b0100`, so the next pass extracts column 2. Then `free = 0` and the loop stops.

> [!question]- Why is the bitmask version correct without an unmarking step?
> `cols`, `left` and `right` are parameters passed by value. The child call gets the version with `bit` added; when it returns, the parent still holds its own old version.

## References

- [LeetCode 52, N-Queens II](https://leetcode.com/problems/n-queens-ii/)
- [Jeff Erickson, Algorithms, chapter 2: Backtracking, the n-queens section](https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf)
- [OEIS A000170, number of n-queens solutions](https://oeis.org/A000170) · [OEIS A002562, number of solutions up to symmetry](https://oeis.org/A002562)
- [Rust: u32::wrapping_neg](https://doc.rust-lang.org/std/primitive.u32.html#method.wrapping_neg) · [PHP 8.1: deprecated features](https://www.php.net/manual/en/migration81.deprecated.php)
