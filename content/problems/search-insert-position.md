---
title: "Search Insert Position"
description: "Tìm vị trí chèn bằng cận dưới trên khoảng nửa mở."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search]
type: problem
level: beginner
draft: false
lc: 35
sources:
  - https://leetcode.com/problems/search-insert-position/
---

> [!tldr] Đọc nhanh
> - Trả chỉ số đầu tiên có giá trị lớn hơn hoặc bằng `target`. Khi không có ô như vậy, kết quả là `n`.
> - Quét từ trái tìm được cùng cận dưới trong O(n). Chia đôi khoảng tìm kiếm đáp ứng yêu cầu O(log n).
> - Với khoảng nửa mở, khi ô giữa đủ điều kiện, giữ chỉ số của nó làm ứng viên bằng `hi = mid`.

> [!info] Bối cảnh
> Bài LeetCode 35 thuộc [[posts/2026-11-23-neetcode-binary-search|ga SRCH-01: Tìm kiếm nhị phân]] trên **tuyến NeetCode: Tìm kiếm và heap**. Mình dùng một giá hồ sơ đã xếp số để tìm ô đặt hồ sơ mới. Bạn chỉ cần biết chỉ số mảng và thứ tự tăng dần.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Khoảng nửa mở `[lo, hi)` lấy `lo` nhưng dừng trước `hi`. Khi khoảng không còn ô nào thì `lo = hi`.
> - [[concepts/lower-bound|Lower Bound]] là vị trí đầu tiên có giá trị đạt ngưỡng.

## Hình dung trước: đặt hồ sơ vào giá

Các nhãn đang là `-8, -2, 4, 11`. Hồ sơ số `0` đứng ngay trước `4`. Nếu giá chỉ có nhãn nhỏ hơn số cần đặt, vị trí đích nằm sau hồ sơ cuối.

| Đời thường | Khái niệm |
|---|---|
| Tìm chỗ trước nhãn đầu tiên đạt ngưỡng | [[concepts/lower-bound\|Cận dưới]] |
| Chừa một vị trí sau hồ sơ cuối | Đáp án có thể là `n` |
| Đọc giữa giá rồi bỏ nửa đã biết | [[concepts/binary-search\|Tìm kiếm nhị phân]] |

```mermaid
flowchart TB
  A["Bắt đầu với lo=0, hi=4"] --> B["Ô 2 là 4<br/>Giữ hi=2"]
  B --> C["Ô 1 là -2<br/>Đặt lo=2"]
  C --> D["Trả chỉ số 2"]
```

## Vấn đề: tìm chỗ chèn

Mảng có từ 1 đến 10.000 số nguyên phân biệt, xếp tăng dần. Mỗi phần tử và đích nằm trong đoạn từ −10.000 đến 10.000. Trả vị trí của đích nếu có, hoặc vị trí sẽ chèn nó để giữ thứ tự. Đề yêu cầu O(log n) thời gian. [Đề gốc](https://leetcode.com/problems/search-insert-position/)

## Cơ chế

### Quét tới ô đủ điều kiện

Duyệt từ trái và trả ngay khi gặp `a[i] >= target`. Nếu đến hết thì trả `n`. Cách này dùng O(1) bộ nhớ phụ và có thể đọc đủ n ô.

### Chia đôi khoảng nửa mở

Mình khởi tạo `lo = 0, hi = n`. Mọi phần tử đứng trước `lo` đều nhỏ hơn đích. Mọi phần tử từ `hi` trở về sau đều đạt ngưỡng, nếu còn phần tử trên mảng. Với `a[mid] < target`, các ô tới `mid` bị loại và `lo` nhảy tới `mid+1`. Nếu `a[mid] >= target`, đặt `hi = mid`: ô giữa có thể là ứng viên tốt nhất, nhưng vẫn cần tìm một ô sớm hơn.

Khi hai biên gặp nhau, các ô đứng trước không đạt ngưỡng và các ô từ vị trí đó đều đạt. Vì vậy trả `lo`. Mỗi lượt giảm độ dài khoảng còn chừng một nửa nên dùng O(log n) thời gian và O(1) bộ nhớ phụ.

Với mảng từ 0 tới 9.999 và đích 10.000, bộ đếm trong Node ghi nhận 10.000 lần đọc của quét tuần tự và 13 lần đọc của chia đôi. Đây là số lần đọc, chưa đo thời gian.

## Ví dụ chạy được

Mỗi file chạy sáu ca, gồm khớp đích, chèn ở giữa, hai đầu và mảng một phần tử.

[TypeScript](../code/neetcode-search-insert-position/example.ts) · [Python](../code/neetcode-search-insert-position/example.py) · [Go](../code/neetcode-search-insert-position/example.go) · [Java](../code/neetcode-search-insert-position/example.java) · [JavaScript](../code/neetcode-search-insert-position/example.js) · [PHP](../code/neetcode-search-insert-position/example.php) · [Rust](../code/neetcode-search-insert-position/example.rs)

```ts
import assert from "node:assert/strict";

function scan(a: number[], x: number): number {
  for (let i = 0; i < a.length; i++) if (a[i] >= x) return i;
  return a.length;
}

function lowerBound(a: number[], x: number): number {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const cases: [number[], number, number][] = [
  [[-8, -2, 4, 11], 4, 2],
  [[-8, -2, 4, 11], 0, 2],
  [[-8, -2, 4, 11], -10, 0],
  [[-8, -2, 4, 11], 20, 4],
  [[3], 2, 0],
  [[3], 4, 1],
];
for (const [a, x, expected] of cases) {
  assert.strictEqual(scan(a, x), expected);
  assert.strictEqual(lowerBound(a, x), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
def scan(a, x):
    for i, value in enumerate(a):
        if value >= x:
            return i
    return len(a)


def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo

cases = [
    ([-8, -2, 4, 11], 4, 2),
    ([-8, -2, 4, 11], 0, 2),
    ([-8, -2, 4, 11], -10, 0),
    ([-8, -2, 4, 11], 20, 4),
    ([3], 2, 0),
    ([3], 4, 1),
]
for a, x, expected in cases:
    assert scan(a, x) == expected
    assert lower_bound(a, x) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"fmt"
)

func scan(a []int, x int) int {
	for i, value := range a {
		if value >= x {
			return i
		}
	}
	return len(a)
}

func lowerBound(a []int, x int) int {
	lo, hi := 0, len(a)
	for lo < hi {
		mid := lo + (hi-lo)/2
		if a[mid] < x {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	return lo
}

func main() {
	cases := []struct {
		a        []int
		x        int
		expected int
	}{
		{[]int{-8, -2, 4, 11}, 4, 2},
		{[]int{-8, -2, 4, 11}, 0, 2},
		{[]int{-8, -2, 4, 11}, -10, 0},
		{[]int{-8, -2, 4, 11}, 20, 4},
		{[]int{3}, 2, 0},
		{[]int{3}, 4, 1},
	}
	for i, c := range cases {
		if scan(c.a, c.x) != c.expected || lowerBound(c.a, c.x) != c.expected {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
class Demo {
    static int scan(int[] a, int x) {
        for (int i = 0; i < a.length; i++) if (a[i] >= x) return i;
        return a.length;
    }

    static int lowerBound(int[] a, int x) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    record Case(int[] a, int x, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{-8, -2, 4, 11}, 4, 2),
            new Case(new int[]{-8, -2, 4, 11}, 0, 2),
            new Case(new int[]{-8, -2, 4, 11}, -10, 0),
            new Case(new int[]{-8, -2, 4, 11}, 20, 4),
            new Case(new int[]{3}, 2, 0),
            new Case(new int[]{3}, 4, 1),
        };
        for (int i = 0; i < cases.length; i++) {
            Case c = cases[i];
            if (scan(c.a(), c.x()) != c.expected() || lowerBound(c.a(), c.x()) != c.expected()) {
                throw new AssertionError("case " + (i + 1));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict";

function scan(a, x) {
  for (let i = 0; i < a.length; i++) if (a[i] >= x) return i;
  return a.length;
}

function lowerBound(a, x) {
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const cases = [
  [[-8, -2, 4, 11], 4, 2],
  [[-8, -2, 4, 11], 0, 2],
  [[-8, -2, 4, 11], -10, 0],
  [[-8, -2, 4, 11], 20, 4],
  [[3], 2, 0],
  [[3], 4, 1],
];
for (const [a, x, expected] of cases) {
  assert.strictEqual(scan(a, x), expected);
  assert.strictEqual(lowerBound(a, x), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```php
<?php

function scan(array $a, int $x): int {
    foreach ($a as $i => $value) if ($value >= $x) return $i;
    return count($a);
}

function lowerBound(array $a, int $x): int {
    $lo = 0;
    $hi = count($a);
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if ($a[$mid] < $x) $lo = $mid + 1;
        else $hi = $mid;
    }
    return $lo;
}

$cases = [
    [[-8, -2, 4, 11], 4, 2],
    [[-8, -2, 4, 11], 0, 2],
    [[-8, -2, 4, 11], -10, 0],
    [[-8, -2, 4, 11], 20, 4],
    [[3], 2, 0],
    [[3], 4, 1],
];
foreach ($cases as $i => [$a, $x, $expected]) {
    if (scan($a, $x) !== $expected || lowerBound($a, $x) !== $expected) {
        throw new RuntimeException("case " . ($i + 1));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn scan(a: &[i32], x: i32) -> usize {
    a.iter().position(|&value| value >= x).unwrap_or(a.len())
}

fn lower_bound(a: &[i32], x: i32) -> usize {
    let (mut lo, mut hi) = (0, a.len());
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if a[mid] < x {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    lo
}

fn main() {
    let cases: &[(&[i32], i32, usize)] = &[
        (&[-8, -2, 4, 11], 4, 2),
        (&[-8, -2, 4, 11], 0, 2),
        (&[-8, -2, 4, 11], -10, 0),
        (&[-8, -2, 4, 11], 20, 4),
        (&[3], 2, 0),
        (&[3], 4, 1),
    ];
    for &(a, x, expected) in cases {
        assert_eq!(scan(a, x), expected);
        assert_eq!(lower_bound(a, x), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Khởi tạo `hi = n - 1` với quy ước nửa mở làm mất vị trí chèn sau phần tử cuối. Không đọc ô `n`: khi vòng lặp chạy, `mid < hi <= n`.
- Dùng `hi = mid - 1` ở nhánh đạt ngưỡng có thể bỏ qua chính đáp án. Ví dụ, với mảng `[2, 7, 9]` và đích 7, ứng viên giữa ở chỉ số 1.
- PHP dùng `intdiv` để lấy chỉ số nguyên. Python dùng `//`; JavaScript dùng `Math.floor` thay cho ép qua toán tử bit 32-bit.

## Câu hỏi tự kiểm tra

> [!question]- Nếu đích lớn hơn mọi phần tử thì vòng lặp dừng ở đâu?
> Mọi lần đọc đều vào nhánh tăng `lo`, nên `lo` cuối cùng bằng `n`.

> [!question]- Vì sao điều kiện đủ ngưỡng dùng dấu lớn hơn hoặc bằng?
> Khi đích đã có mặt, vị trí của nó phải là một ứng viên hợp lệ.

## Tham khảo

- [LeetCode 35: Search Insert Position](https://leetcode.com/problems/search-insert-position/)
