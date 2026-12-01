---
title: "Range Sum Query 2D - Immutable: tổng vùng bằng bốn góc"
description: "Dùng tổng tiền tố hai chiều để tính tổng hình chữ nhật trong O(1) mỗi truy vấn."
date: 2026-12-02
tags: [algorithms, neetcode, prefix-sum]
type: problem
lc: 304
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/range-sum-query-2d-immutable/
---

> [!tldr] Đọc nhanh
> - Ma trận giữ nguyên trong suốt lượt hỏi, nên mình chuẩn bị một bảng tổng tiền tố 2D trước.
> - `P[r][c]` cộng `r` hàng đầu và `c` cột đầu. Thêm hàng 0 và cột 0 để dùng cùng một công thức ở mép ma trận.
> - Mỗi truy vấn lấy một tổng lớn, trừ phần trên và phần trái, rồi cộng lại góc chung. Thời gian mỗi lượt là O(1).

> [!info] Bối cảnh
> Đây là bài LeetCode 304 thuộc [[posts/2026-11-23-neetcode-prefix-suffix-encoding|ga ARR-03: Tiền tố, hậu tố và mã hóa]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình xem ma trận như một tấm bản đồ các ô thu chi. Bạn chỉ cần biết mảng hai chiều và [[concepts/prefix-sum|tổng tiền tố]] một chiều.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Hình chữ nhật truy vấn** gồm cả hàng và cột ở hai đầu được nêu trong đề.
> - **Bảng đệm** có thêm hàng và cột số 0 để biểu diễn vùng rỗng ở mép.
> - **Bao hàm và loại trừ** sửa lại phần giao bị trừ hai lần khi bỏ hai vùng chồng lên nhau.

## Hình dung trước: chốt sổ theo khung

Mình muốn biết tổng các ô thu chi nằm trong khung. Sổ lưu sẵn tổng từ góc trên trái đến từng mốc. Mình lấy mốc phủ đủ cả khung, gạch phần thừa trên và trái, rồi khôi phục góc bị gạch hai lần.

| Đời thường | Khái niệm |
|---|---|
| Mốc sổ cho biết tổng một vùng từ góc tấm bản đồ | [[concepts/prefix-sum\|Tổng tiền tố]] 2D |
| Gạch phần phía trên và phần bên trái | Hai phép trừ |
| Ghi lại góc đã gạch hai lần | Cộng phần giao |

```mermaid
flowchart TB
  A["Lấy tổng<br/>phủ cả khung"] --> B["Trừ dải trên"]
  B --> C["Trừ dải trái"]
  C --> D["Cộng lại góc chung"]
```

## Vấn đề: hỏi tổng nhiều hình chữ nhật

Ma trận có từ 1 đến 200 hàng và 1 đến 200 cột, với giá trị mỗi ô trong khoảng `−10⁴..10⁴`. Mỗi truy vấn cho hai góc hợp lệ với `top ≤ bottom` và `left ≤ right`. Có tối đa 10.000 lượt hỏi và đề yêu cầu O(1) mỗi lượt. Mình thử ma trận `[[2,-1,4],[3,5,-2],[-4,6,1]]`. Khung từ `(1,1)` đến `(2,2)` chứa `5,-2,6,1` nên ra 10. [Đề gốc LeetCode 304](https://leetcode.com/problems/range-sum-query-2d-immutable/)

## Cơ chế

### Quét trực tiếp rồi chuyển công việc sang lúc khởi tạo

Cách quét cộng từng ô trong khung, tốn O(h·w) thời gian cho hình chữ nhật cao h và rộng w, cùng O(1) bộ nhớ phụ. Nó làm mốc đối chiếu. Với bảng tiền tố, khi đi qua ô `(r-1,c-1)`, mình đã có tổng của hàng hiện tại từ cột 0 tới `c-1`. Cộng tổng đó vào `P[r-1][c]` cho `P[r][c]`, vì hai phần phủ các hàng rời nhau. Khởi tạo O(m·n) thời gian và O(m·n) bộ nhớ.

### Bốn góc cho một truy vấn

Đặt `r = bottom + 1`, `c = right + 1`. Kết quả là `P[r][c] - P[top][c] - P[r][left] + P[top][left]`. Hai số trừ đều phủ phần góc trên trái của khung lớn, nên số hạng cuối trả phần đó về đúng một lượt loại bỏ. Ví dụ trên cho `14 - 5 - 1 + 2 = 10`.

| Vùng tiền tố | Vai trò |
|---|---|
| `P[r][c]` | Lấy vùng lớn chứa toàn bộ khung |
| `P[top][c]` | Bỏ các hàng trước khung |
| `P[r][left]` | Bỏ các cột trước khung |
| `P[top][left]` | Bù phần giao của hai vùng đã bỏ |

Với ma trận 100 × 100 và 400 truy vấn `(q % 10, q % 5, 99, 99)` cho `q=0..399`, mình đếm được 3.744.400 lượt đọc ô gốc ở bản quét và 1.600 lượt đọc ô bảng ở bản tiền tố. Phép đếm truy vấn chưa gồm lúc khởi tạo, lúc đó chương trình đọc 10.000 ô gốc. Hai cách cho cùng kết quả cả 400 lượt.

## Ví dụ chạy được

Các file chạy cùng sáu ca với khung ở mép trên, hàng riêng, cột riêng, ô âm và cả ma trận.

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
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Hai góc của đề tính cả mép phải và dưới. Dùng trực tiếp `bottom` và `right` trong bảng đệm làm mất hàng hoặc cột cuối.
- Với Python, `[[0] * cols] * rows` chia sẻ cùng một hàng. Tạo từng hàng độc lập trước khi điền bằng chỉ số.
- Đo riêng lúc truy vấn có nghĩa khi bảng được dùng lại. Nếu chỉ hỏi một vùng nhỏ, thời gian xây cả bảng có thể lớn hơn quét vùng đó.
- Tổng lớn nhất theo trị tuyệt đối của cả bảng là `4·10⁸`. Ngay cả cận thô bốn số hạng cũng chỉ là `1,6·10⁹`, vừa số nguyên 32 bit theo giới hạn đề.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao truy vấn bắt đầu ở hàng 0 vẫn dùng được công thức?
> Hàng đệm `P[0][*]` biểu diễn tổng của vùng có 0 hàng. Phần cần bỏ ở phía trên khi đó bằng 0.

> [!question]- Vì sao cần cộng lại góc trên trái?
> Cả vùng phía trên và vùng bên trái đều chứa góc này. Hai phép trừ đã loại nó hai lần.

## Tham khảo

- Giới hạn đầu vào và API truy vấn của lớp. [LeetCode 304](https://leetcode.com/problems/range-sum-query-2d-immutable/)
