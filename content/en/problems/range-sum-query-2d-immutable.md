---
title: "Range Sum Query 2D - Immutable: sum a rectangle with four corners"
description: "Use two-dimensional prefix sums to answer each rectangle query in O(1) time."
date: 2026-12-02
tags: [algorithms, neetcode, prefix-sum]
type: problem
lc: 304
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/range-sum-query-2d-immutable/
---

> [!tldr] Quick read
> - The matrix stays fixed during queries, so I build a 2D prefix table up front.
> - `P[r][c]` sums the first `r` rows and `c` columns. A row and column of zeros let the same formula work at the edges.
> - Each query takes one large total, subtracts the top and left strips, and adds back their shared corner. A query takes O(1) time.

> [!info] Context
> This is LeetCode 304 at [[en/posts/2026-11-23-neetcode-prefix-suffix-encoding|station ARR-03: Prefix, Suffix and Encoding]] on **the NeetCode line: Arrays and Strings**. I picture the matrix as a grid of credits and charges. You only need two-dimensional arrays and one-dimensional [[en/concepts/prefix-sum|prefix sums]].

> [!abstract]- Quick glossary for this post (click to open)
> - A **query rectangle** includes the rows and columns at both given endpoints.
> - A **padded table** has an extra row and column of zeros to represent empty regions at the edges.
> - **Inclusion–exclusion** accounts for the overlap subtracted twice when removing two overlapping regions.

## Picture it first: closing the books for a rectangle

I want the total for the cells in a frame. My ledger already stores the total from the upper left corner to each checkpoint. I take the checkpoint covering the whole frame, remove the excess above and to the left, and restore the corner I crossed out twice.

| Everyday life | Concept |
|---|---|
| A checkpoint gives the total from the upper left corner | 2D [[en/concepts/prefix-sum\|prefix sum]] |
| Cross out the part above and the part to the left | Two subtractions |
| Restore the corner crossed out twice | Add back the overlap |

```mermaid
flowchart TB
  A["Take the total<br/>covering the frame"] --> B["Subtract top strip"]
  B --> C["Subtract left strip"]
  C --> D["Add shared corner"]
```

## The problem: sum many rectangles

The matrix has 1 to 200 rows and 1 to 200 columns, with values in `−10⁴..10⁴`. Each query supplies two valid corners with `top ≤ bottom` and `left ≤ right`. There are up to 10,000 queries and the required query time is O(1). I use `[[2,-1,4],[3,5,-2],[-4,6,1]]`. The rectangle from `(1,1)` to `(2,2)` contains `5,-2,6,1` and sums to 10. [LeetCode 304](https://leetcode.com/problems/range-sum-query-2d-immutable/)

## How it works

### Scan directly, then move the work into initialization

The scan adds each cell within the frame. It takes O(h·w) time for a rectangle of height h and width w, using O(1) extra space. It gives me a reference answer. In the prefix table, when I visit cell `(r-1,c-1)`, I have the running total of the current row from column 0 through `c-1`. Adding it to `P[r-1][c]` gives `P[r][c]` because the two parts cover disjoint rows. Construction takes O(m·n) time and O(m·n) space.

### Four corners per query

Set `r = bottom + 1` and `c = right + 1`. The result is `P[r][c] - P[top][c] - P[r][left] + P[top][left]`. Both subtracted terms cover the upper left corner of the large region, so the last term restores that corner to a single removal. In the example this is `14 - 5 - 1 + 2 = 10`.

| Prefix region | Role |
|---|---|
| `P[r][c]` | Take the large region containing the entire frame |
| `P[top][c]` | Remove the rows above the frame |
| `P[r][left]` | Remove the columns left of the frame |
| `P[top][left]` | Restore the overlap of the removed regions |

For a 100 × 100 matrix and 400 queries `(q % 10, q % 5, 99, 99)` with `q=0..399`, I counted 3,744,400 original cell reads in the scan and 1,600 prefix cell reads in the table version. The query counts exclude initialization, which reads 10,000 original cells. Both methods agreed on all 400 queries.

## Runnable example

All files run the same six cases, including a top-edge rectangle, a single row, a single column, a negative cell, and the full matrix.

```typescript
import assert from "node:assert/strict";

type Region = [number, number, number, number];
type Matrix = number[][];

function scan(matrix: Matrix, top: number, left: number, bottom: number, right: number): number {
  let total = 0;
  for (let r = top; r <= bottom; r++) {
    for (let c = left; c <= right; c++) total += matrix[r][c];
  }
  return total;
}

class NumMatrix {
  prefix: Matrix;

  constructor(matrix: Matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    this.prefix = Array.from({ length: rows + 1 }, () => Array(cols + 1).fill(0));
    for (let r = 1; r <= rows; r++) {
      let rowSum = 0;
      for (let c = 1; c <= cols; c++) {
        rowSum += matrix[r - 1][c - 1];
        this.prefix[r][c] = this.prefix[r - 1][c] + rowSum;
      }
    }
  }

  sumRegion(top: number, left: number, bottom: number, right: number): number {
    const p = this.prefix;
    return p[bottom + 1][right + 1] - p[top][right + 1] - p[bottom + 1][left] + p[top][left];
  }
}

const matrix = [[2, -1, 4], [3, 5, -2], [-4, 6, 1]];
const tests: [Region, number][] = [
  [[1, 1, 2, 2], 10], [[0, 0, 2, 2], 14], [[0, 0, 0, 2], 5],
  [[0, 2, 2, 2], 3], [[2, 0, 2, 0], -4], [[1, 0, 1, 1], 8],
];
const table = new NumMatrix(matrix);
for (const [region, expected] of tests) {
  assert.equal(scan(matrix, ...region), expected);
  assert.equal(table.sumRegion(...region), expected);
}
console.log(`${tests.length}/${tests.length} ca đúng`);
```
```python
def scan(matrix, top, left, bottom, right):
    total = 0
    for r in range(top, bottom + 1):
        for c in range(left, right + 1):
            total += matrix[r][c]
    return total


class NumMatrix:
    def __init__(self, matrix):
        rows, cols = len(matrix), len(matrix[0])
        self.prefix = [[0] * (cols + 1) for _ in range(rows + 1)]
        for r in range(1, rows + 1):
            row_sum = 0
            for c in range(1, cols + 1):
                row_sum += matrix[r - 1][c - 1]
                self.prefix[r][c] = self.prefix[r - 1][c] + row_sum

    def sum_region(self, top, left, bottom, right):
        p = self.prefix
        return p[bottom + 1][right + 1] - p[top][right + 1] - p[bottom + 1][left] + p[top][left]


if __name__ == "__main__":
    matrix = [[2, -1, 4], [3, 5, -2], [-4, 6, 1]]
    tests = [((1, 1, 2, 2), 10), ((0, 0, 2, 2), 14), ((0, 0, 0, 2), 5),
             ((0, 2, 2, 2), 3), ((2, 0, 2, 0), -4), ((1, 0, 1, 1), 8)]
    table = NumMatrix(matrix)
    for region, expected in tests:
        assert scan(matrix, *region) == expected
        assert table.sum_region(*region) == expected
    print(f"{len(tests)}/{len(tests)} ca đúng")
```
```go
package main

import "fmt"

func scan(matrix [][]int, top, left, bottom, right int) int {
	total := 0
	for r := top; r <= bottom; r++ {
		for c := left; c <= right; c++ {
			total += matrix[r][c]
		}
	}
	return total
}

type NumMatrix struct{ prefix [][]int }

func newNumMatrix(matrix [][]int) NumMatrix {
	rows, cols := len(matrix), len(matrix[0])
	p := make([][]int, rows+1)
	for r := range p {
		p[r] = make([]int, cols+1)
	}
	for r := 1; r <= rows; r++ {
		rowSum := 0
		for c := 1; c <= cols; c++ {
			rowSum += matrix[r-1][c-1]
			p[r][c] = p[r-1][c] + rowSum
		}
	}
	return NumMatrix{p}
}

func (matrix NumMatrix) sumRegion(top, left, bottom, right int) int {
	p := matrix.prefix
	return p[bottom+1][right+1] - p[top][right+1] - p[bottom+1][left] + p[top][left]
}

func main() {
	matrix := [][]int{{2, -1, 4}, {3, 5, -2}, {-4, 6, 1}}
	tests := [][5]int{{1, 1, 2, 2, 10}, {0, 0, 2, 2, 14}, {0, 0, 0, 2, 5},
		{0, 2, 2, 2, 3}, {2, 0, 2, 0, -4}, {1, 0, 1, 1, 8}}
	table := newNumMatrix(matrix)
	for _, t := range tests {
		if scan(matrix, t[0], t[1], t[2], t[3]) != t[4] || table.sumRegion(t[0], t[1], t[2], t[3]) != t[4] {
			panic(fmt.Sprintf("failed: %v", t))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(tests), len(tests))
}
```
```java
class Region {
    static int scan(int[][] matrix, int top, int left, int bottom, int right) {
        int total = 0;
        for (int r = top; r <= bottom; r++) {
            for (int c = left; c <= right; c++) total += matrix[r][c];
        }
        return total;
    }

    static class NumMatrix {
        private final int[][] prefix;

        NumMatrix(int[][] matrix) {
            int rows = matrix.length, cols = matrix[0].length;
            prefix = new int[rows + 1][cols + 1];
            for (int r = 1; r <= rows; r++) {
                int rowSum = 0;
                for (int c = 1; c <= cols; c++) {
                    rowSum += matrix[r - 1][c - 1];
                    prefix[r][c] = prefix[r - 1][c] + rowSum;
                }
            }
        }

        int sumRegion(int top, int left, int bottom, int right) {
            return prefix[bottom + 1][right + 1] - prefix[top][right + 1]
                - prefix[bottom + 1][left] + prefix[top][left];
        }
    }

    public static void main(String[] args) {
        int[][] matrix = {{2, -1, 4}, {3, 5, -2}, {-4, 6, 1}};
        int[][] tests = {{1, 1, 2, 2, 10}, {0, 0, 2, 2, 14}, {0, 0, 0, 2, 5},
                         {0, 2, 2, 2, 3}, {2, 0, 2, 0, -4}, {1, 0, 1, 1, 8}};
        NumMatrix table = new NumMatrix(matrix);
        for (int[] t : tests) {
            if (scan(matrix, t[0], t[1], t[2], t[3]) != t[4] ||
                table.sumRegion(t[0], t[1], t[2], t[3]) != t[4]) throw new AssertionError();
        }
        System.out.printf("%d/%d ca đúng%n", tests.length, tests.length);
    }
}
```
```javascript
import assert from "node:assert/strict";


function scan(matrix, top, left, bottom, right) {
  let total = 0;
  for (let r = top; r <= bottom; r++) {
    for (let c = left; c <= right; c++) total += matrix[r][c];
  }
  return total;
}

class NumMatrix {

  constructor(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    this.prefix = Array.from({ length: rows + 1 }, () => Array(cols + 1).fill(0));
    for (let r = 1; r <= rows; r++) {
      let rowSum = 0;
      for (let c = 1; c <= cols; c++) {
        rowSum += matrix[r - 1][c - 1];
        this.prefix[r][c] = this.prefix[r - 1][c] + rowSum;
      }
    }
  }

  sumRegion(top, left, bottom, right) {
    const p = this.prefix;
    return p[bottom + 1][right + 1] - p[top][right + 1] - p[bottom + 1][left] + p[top][left];
  }
}

const matrix = [[2, -1, 4], [3, 5, -2], [-4, 6, 1]];
const tests = [
  [[1, 1, 2, 2], 10], [[0, 0, 2, 2], 14], [[0, 0, 0, 2], 5],
  [[0, 2, 2, 2], 3], [[2, 0, 2, 0], -4], [[1, 0, 1, 1], 8],
];
const table = new NumMatrix(matrix);
for (const [region, expected] of tests) {
  assert.equal(scan(matrix, ...region), expected);
  assert.equal(table.sumRegion(...region), expected);
}
console.log(`${tests.length}/${tests.length} ca đúng`);
```
```php
<?php

function scan(array $matrix, int $top, int $left, int $bottom, int $right): int {
    $total = 0;
    for ($r = $top; $r <= $bottom; $r++) {
        for ($c = $left; $c <= $right; $c++) $total += $matrix[$r][$c];
    }
    return $total;
}

class NumMatrix {
    private array $prefix;

    function __construct(array $matrix) {
        $rows = count($matrix);
        $cols = count($matrix[0]);
        $this->prefix = [array_fill(0, $cols + 1, 0)];
        for ($r = 1; $r <= $rows; $r++) {
            $row = [0];
            $rowSum = 0;
            for ($c = 1; $c <= $cols; $c++) {
                $rowSum += $matrix[$r - 1][$c - 1];
                $row[] = $this->prefix[$r - 1][$c] + $rowSum;
            }
            $this->prefix[] = $row;
        }
    }

    function sumRegion(int $top, int $left, int $bottom, int $right): int {
        $p = $this->prefix;
        return $p[$bottom + 1][$right + 1] - $p[$top][$right + 1]
            - $p[$bottom + 1][$left] + $p[$top][$left];
    }
}

$matrix = [[2, -1, 4], [3, 5, -2], [-4, 6, 1]];
$tests = [[1, 1, 2, 2, 10], [0, 0, 2, 2, 14], [0, 0, 0, 2, 5],
          [0, 2, 2, 2, 3], [2, 0, 2, 0, -4], [1, 0, 1, 1, 8]];
$table = new NumMatrix($matrix);
foreach ($tests as [$top, $left, $bottom, $right, $expected]) {
    if (scan($matrix, $top, $left, $bottom, $right) !== $expected ||
        $table->sumRegion($top, $left, $bottom, $right) !== $expected) throw new RuntimeException("failed");
}
printf("%d/%d ca đúng\n", count($tests), count($tests));
```
```rust
fn scan(matrix: &[Vec<i32>], top: usize, left: usize, bottom: usize, right: usize) -> i32 {
    matrix[top..=bottom]
        .iter()
        .map(|row| row[left..=right].iter().sum::<i32>())
        .sum()
}

struct NumMatrix {
    prefix: Vec<Vec<i32>>,
}

impl NumMatrix {
    fn new(matrix: &[Vec<i32>]) -> Self {
        let (rows, cols) = (matrix.len(), matrix[0].len());
        let mut prefix = vec![vec![0; cols + 1]; rows + 1];
        for r in 1..=rows {
            let mut row_sum = 0;
            for c in 1..=cols {
                row_sum += matrix[r - 1][c - 1];
                prefix[r][c] = prefix[r - 1][c] + row_sum;
            }
        }
        Self { prefix }
    }

    fn sum_region(&self, top: usize, left: usize, bottom: usize, right: usize) -> i32 {
        let p = &self.prefix;
        p[bottom + 1][right + 1] - p[top][right + 1] - p[bottom + 1][left] + p[top][left]
    }
}

fn main() {
    let matrix = [vec![2, -1, 4], vec![3, 5, -2], vec![-4, 6, 1]];
    let tests = [
        (1, 1, 2, 2, 10),
        (0, 0, 2, 2, 14),
        (0, 0, 0, 2, 5),
        (0, 2, 2, 2, 3),
        (2, 0, 2, 0, -4),
        (1, 0, 1, 1, 8),
    ];
    let table = NumMatrix::new(&matrix);
    for (top, left, bottom, right, expected) in tests {
        assert_eq!(scan(&matrix, top, left, bottom, right), expected);
        assert_eq!(table.sum_region(top, left, bottom, right), expected);
    }
    println!("{0}/{0} ca đúng", tests.len());
}
```

[TypeScript](../code/neetcode-range-sum-query-2d-immutable/region.ts) · [Python](../code/neetcode-range-sum-query-2d-immutable/region.py) · [Go](../code/neetcode-range-sum-query-2d-immutable/region.go) · [Java](../code/neetcode-range-sum-query-2d-immutable/region.java) · [JavaScript](../code/neetcode-range-sum-query-2d-immutable/region.js) · [PHP](../code/neetcode-range-sum-query-2d-immutable/region.php) · [Rust](../code/neetcode-range-sum-query-2d-immutable/region.rs)

```text
6/6 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- The given corners include the right and bottom edges. Using `bottom` and `right` directly in the padded table drops the final row or column.
- In Python, `[[0] * cols] * rows` shares one row. Create each row independently before writing by index.
- Isolating query work makes sense when you reuse the table. For one small rectangle, building the entire table can cost more than scanning that rectangle.
- The absolute value of any table entry is at most `4·10⁸`. Even a loose bound on all four terms is `1.6·10⁹`, which fits a signed 32-bit integer under these constraints.

## Self-check questions

> [!question]- Why does the same formula work when a query starts at row 0?
> The padding row `P[0][*]` sums a region with zero rows. The strip to remove above the query is therefore zero.

> [!question]- Why add back the upper left corner?
> Both removed regions contain it. The two subtractions removed it twice.

## References

- Input limits and the query API. [LeetCode 304](https://leetcode.com/problems/range-sum-query-2d-immutable/)
