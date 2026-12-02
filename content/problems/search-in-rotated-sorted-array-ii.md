---
title: "Search in Rotated Sorted Array II"
description: "Tìm trên mảng xoay và xử lý mốc trùng trước khi quyết định bỏ nửa."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search]
type: problem
level: intermediate
draft: false
lc: 81
sources:
  - https://leetcode.com/problems/search-in-rotated-sorted-array-ii/
---

> [!tldr] Đọc nhanh
> - Dò tuần tự là lời giải O(n) dùng làm đối chiếu.
> - Nếu biết một nửa đã sắp thứ tự, dùng hai đầu của nửa đó để loại khỏi khoảng một phía.
> - Nếu đầu, giữa và cuối đều bằng nhau sau khi kiểm đích, bỏ hai đầu. Nhiều lượt như vậy có thể khiến độ phức tạp xấu nhất là O(n).

> [!info] Bối cảnh
> Bài LeetCode 81 thuộc [[posts/2026-11-23-neetcode-binary-search|ga SRCH-01: Tìm kiếm nhị phân]] trên **tuyến NeetCode: Tìm kiếm và heap**. Tưởng tượng một chồng phiếu đã xếp số bị cắt làm hai rồi đổi chỗ. Nhãn lặp có thể che mất chỗ cắt khi mình chỉ nhìn ba phiếu.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Xoay mảng là chuyển một đoạn đầu ra sau, giữ nguyên thứ tự bên trong mỗi đoạn.
> - Một đoạn không giảm cho phép chứa các phần tử bằng nhau.

## Hình dung trước: chồng phiếu có nhãn trùng

Chồng phiếu là `[3, 1, 3, 3, 3]` và mình tìm 1. Phiếu đầu, giữa và cuối đều ghi 3. Sau khi kiểm phiếu giữa, mình bỏ hai phiếu ngoài cùng và xét phần còn lại.

| Đời thường | Khái niệm |
|---|---|
| Một nửa còn đúng thứ tự nhãn | [[concepts/binary-search\|Tìm kiếm nhị phân]] theo đoạn đơn điệu |
| Ba phiếu nhìn thấy cùng nhãn | Mơ hồ khi có phần tử trùng |
| Gạt hai phiếu đã biết không khớp | Thu nhỏ dần khoảng còn nghi |

```mermaid
flowchart TB
  A["Đầu, giữa, cuối<br/>đều là 3"] --> B["Đích 1 khác 3<br/>Bỏ hai đầu"]
  B --> C["Xét phần còn lại<br/>1, 3, 3"]
  C --> D["Tìm thấy 1"]
```

## Vấn đề: tìm trên mảng xoay có trùng

Mảng có tối đa 5.000 phần tử và ít nhất một phần tử. Dữ liệu ban đầu không giảm, có thể lặp, rồi được xoay tại một vị trí bất kỳ, kể cả 0. Giá trị phần tử và đích nằm giữa −10.000 và 10.000. Trả `true` khi tìm thấy đích. [Đề gốc](https://leetcode.com/problems/search-in-rotated-sorted-array-ii/)

## Cơ chế

### Dò tuần tự

Đọc từng ô cho đến khi gặp đích hoặc hết mảng. Thời gian xấu nhất O(n), bộ nhớ phụ O(1).

### Chia đôi, xử lý ca bằng nhau trước

Giữ một đoạn còn nghi. Khi giá trị giữa khớp đích, trả `true`. Nếu cả ba mốc bằng nhau, chúng có cùng giá trị với ô giữa vừa kiểm tra. Bỏ hai ô ngoài cùng vẫn giữ mọi vị trí có thể là đích. Nếu không rơi vào ca đó, so đầu trái với giữa. Khi `a[lo] <= a[mid]`, nửa trái không giảm. Đích nằm trong đoạn giá trị từ đầu trái đến trước giá trị giữa thì giữ trái, nếu ngoài đoạn thì giữ phải. Khi `a[lo] > a[mid]`, chỗ xoay ở nửa trái nên nửa phải không giảm và áp dụng điều kiện đối xứng.

Một lượt xác định được nửa có thứ tự giảm đoạn còn nghi khoảng một nửa. Nếu có đủ thông tin ở mọi lượt, thời gian là O(log n). Trên mảng toàn giá trị 1 và đích 2, mỗi lượt chỉ bỏ hai đầu nên xấu nhất vẫn O(n). Cả hai lời giải dùng O(1) bộ nhớ phụ.

Mình đếm lần truy cập phần tử trong mã JavaScript. Với 5.000 giá trị phân biệt, xoay mảng `0..4999` ở 1.733 và tìm 5.000, duyệt đọc 5.000 ô còn bản chia đôi đọc 82 lượt. Với 5.000 số 1 và đích 2, duyệt đọc 5.000 lượt và bản chia đôi đọc 12.500 lượt vì mã kiểm lại các giá trị ở ba mốc. Bộ đếm tính cả lượt đọc lại cùng một ô.

## Ví dụ chạy được

Mỗi file chạy tám ca, gồm hai vị trí xoay bị che bởi phần tử trùng, mảng toàn giá trị bằng nhau và mảng một phần tử.

[TypeScript](../code/neetcode-search-in-rotated-sorted-array-ii/example.ts) · [Python](../code/neetcode-search-in-rotated-sorted-array-ii/example.py) · [Go](../code/neetcode-search-in-rotated-sorted-array-ii/example.go) · [Java](../code/neetcode-search-in-rotated-sorted-array-ii/example.java) · [JavaScript](../code/neetcode-search-in-rotated-sorted-array-ii/example.js) · [PHP](../code/neetcode-search-in-rotated-sorted-array-ii/example.php) · [Rust](../code/neetcode-search-in-rotated-sorted-array-ii/example.rs)

```ts
import assert from "node:assert/strict";

function scan(a: number[], x: number): boolean {
  return a.includes(x);
}

function search(a: number[], x: number): boolean {
  let lo = 0;
  let hi = a.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a[mid] === x) return true;
    if (a[lo] === a[mid] && a[mid] === a[hi]) {
      lo++;
      hi--;
    } else if (a[lo] <= a[mid]) {
      if (a[lo] <= x && x < a[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (a[mid] < x && x <= a[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return false;
}

const cases: [number[], number, boolean][] = [
  [[5, 5, 6, 7, 0, 1, 5], 0, true],
  [[5, 5, 6, 7, 0, 1, 5], 3, false],
  [[3, 1, 3, 3, 3], 1, true],
  [[3, 3, 3, 1, 3], 1, true],
  [[6], 6, true],
  [[6], 3, false],
  [[1, 1, 1, 1, 1], 2, false],
  [[0, 2, 2, 4, 7], 7, true],
];
for (const [a, x, expected] of cases) {
  assert.strictEqual(scan(a, x), expected);
  assert.strictEqual(search(a, x), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
def scan(a, x):
    return x in a


def search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if a[mid] == x:
            return True
        if a[lo] == a[mid] == a[hi]:
            lo += 1
            hi -= 1
        elif a[lo] <= a[mid]:
            if a[lo] <= x < a[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        elif a[mid] < x <= a[hi]:
            lo = mid + 1
        else:
            hi = mid - 1
    return False

cases = [
    ([5, 5, 6, 7, 0, 1, 5], 0, True),
    ([5, 5, 6, 7, 0, 1, 5], 3, False),
    ([3, 1, 3, 3, 3], 1, True),
    ([3, 3, 3, 1, 3], 1, True),
    ([6], 6, True),
    ([6], 3, False),
    ([1, 1, 1, 1, 1], 2, False),
    ([0, 2, 2, 4, 7], 7, True),
]
for a, x, expected in cases:
    assert scan(a, x) == expected
    assert search(a, x) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
)

func scan(a []int, x int) bool {
	return slices.Contains(a, x)
}

func search(a []int, x int) bool {
	lo, hi := 0, len(a)-1
	for lo <= hi {
		mid := lo + (hi-lo)/2
		if a[mid] == x {
			return true
		}
		if a[lo] == a[mid] && a[mid] == a[hi] {
			lo++
			hi--
		} else if a[lo] <= a[mid] {
			if a[lo] <= x && x < a[mid] {
				hi = mid - 1
			} else {
				lo = mid + 1
			}
		} else if a[mid] < x && x <= a[hi] {
			lo = mid + 1
		} else {
			hi = mid - 1
		}
	}
	return false
}

func main() {
	cases := []struct {
		a        []int
		x        int
		expected bool
	}{
		{[]int{5, 5, 6, 7, 0, 1, 5}, 0, true},
		{[]int{5, 5, 6, 7, 0, 1, 5}, 3, false},
		{[]int{3, 1, 3, 3, 3}, 1, true},
		{[]int{3, 3, 3, 1, 3}, 1, true},
		{[]int{6}, 6, true},
		{[]int{6}, 3, false},
		{[]int{1, 1, 1, 1, 1}, 2, false},
		{[]int{0, 2, 2, 4, 7}, 7, true},
	}
	for i, c := range cases {
		if scan(c.a, c.x) != c.expected || search(c.a, c.x) != c.expected {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
class Demo {
    static boolean scan(int[] a, int x) {
        for (int value : a) if (value == x) return true;
        return false;
    }

    static boolean search(int[] a, int x) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == x) return true;
            if (a[lo] == a[mid] && a[mid] == a[hi]) {
                lo++;
                hi--;
            } else if (a[lo] <= a[mid]) {
                if (a[lo] <= x && x < a[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else if (a[mid] < x && x <= a[hi]) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
        return false;
    }

    record Case(int[] a, int x, boolean expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{5, 5, 6, 7, 0, 1, 5}, 0, true),
            new Case(new int[]{5, 5, 6, 7, 0, 1, 5}, 3, false),
            new Case(new int[]{3, 1, 3, 3, 3}, 1, true),
            new Case(new int[]{3, 3, 3, 1, 3}, 1, true),
            new Case(new int[]{6}, 6, true),
            new Case(new int[]{6}, 3, false),
            new Case(new int[]{1, 1, 1, 1, 1}, 2, false),
            new Case(new int[]{0, 2, 2, 4, 7}, 7, true),
        };
        for (int i = 0; i < cases.length; i++) {
            Case c = cases[i];
            if (scan(c.a(), c.x()) != c.expected() || search(c.a(), c.x()) != c.expected()) {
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
  return a.includes(x);
}

function search(a, x) {
  let lo = 0;
  let hi = a.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a[mid] === x) return true;
    if (a[lo] === a[mid] && a[mid] === a[hi]) {
      lo++;
      hi--;
    } else if (a[lo] <= a[mid]) {
      if (a[lo] <= x && x < a[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (a[mid] < x && x <= a[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return false;
}

const cases = [
  [[5, 5, 6, 7, 0, 1, 5], 0, true],
  [[5, 5, 6, 7, 0, 1, 5], 3, false],
  [[3, 1, 3, 3, 3], 1, true],
  [[3, 3, 3, 1, 3], 1, true],
  [[6], 6, true],
  [[6], 3, false],
  [[1, 1, 1, 1, 1], 2, false],
  [[0, 2, 2, 4, 7], 7, true],
];
for (const [a, x, expected] of cases) {
  assert.strictEqual(scan(a, x), expected);
  assert.strictEqual(search(a, x), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```php
<?php

function scan(array $a, int $x): bool {
    return in_array($x, $a, true);
}

function search(array $a, int $x): bool {
    $lo = 0;
    $hi = count($a) - 1;
    while ($lo <= $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if ($a[$mid] === $x) return true;
        if ($a[$lo] === $a[$mid] && $a[$mid] === $a[$hi]) {
            $lo++;
            $hi--;
        } elseif ($a[$lo] <= $a[$mid]) {
            if ($a[$lo] <= $x && $x < $a[$mid]) $hi = $mid - 1;
            else $lo = $mid + 1;
        } elseif ($a[$mid] < $x && $x <= $a[$hi]) {
            $lo = $mid + 1;
        } else {
            $hi = $mid - 1;
        }
    }
    return false;
}

$cases = [
    [[5, 5, 6, 7, 0, 1, 5], 0, true],
    [[5, 5, 6, 7, 0, 1, 5], 3, false],
    [[3, 1, 3, 3, 3], 1, true],
    [[3, 3, 3, 1, 3], 1, true],
    [[6], 6, true],
    [[6], 3, false],
    [[1, 1, 1, 1, 1], 2, false],
    [[0, 2, 2, 4, 7], 7, true],
];
foreach ($cases as $i => [$a, $x, $expected]) {
    if (scan($a, $x) !== $expected || search($a, $x) !== $expected) {
        throw new RuntimeException("case " . ($i + 1));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn scan(a: &[i32], x: i32) -> bool {
    a.contains(&x)
}

fn search(a: &[i32], x: i32) -> bool {
    let (mut lo, mut hi) = (0, a.len());
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if a[mid] == x {
            return true;
        }
        if a[lo] == a[mid] && a[mid] == a[hi - 1] {
            lo += 1;
            hi -= 1;
        } else if a[lo] <= a[mid] {
            if a[lo] <= x && x < a[mid] {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        } else if a[mid] < x && x <= a[hi - 1] {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    false
}

fn main() {
    let cases: &[(&[i32], i32, bool)] = &[
        (&[5, 5, 6, 7, 0, 1, 5], 0, true),
        (&[5, 5, 6, 7, 0, 1, 5], 3, false),
        (&[3, 1, 3, 3, 3], 1, true),
        (&[3, 3, 3, 1, 3], 1, true),
        (&[6], 6, true),
        (&[6], 3, false),
        (&[1, 1, 1, 1, 1], 2, false),
        (&[0, 2, 2, 4, 7], 7, true),
    ];
    for &(a, x, expected) in cases {
        assert_eq!(scan(a, x), expected);
        assert_eq!(search(a, x), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Áp dụng quy tắc của bài mảng xoay toàn phần tử phân biệt ngay khi đầu và giữa bằng nhau có thể loại mất 1 trong `[3, 1, 3, 3, 3]`.
- Phải kiểm khớp ở giữa trước khi bỏ hai đầu bằng nhau. Đích có thể chính là giá trị chung.
- Rust dùng `[lo, hi)` và lấy mốc phải ở `hi-1`. Cách này tránh gán `hi = mid-1` khi `mid` bằng 0, vốn làm chỉ số không dấu bị tràn xuống.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao có thể bỏ hai mốc ngoài cùng trong nhánh cả ba bằng nhau?
> Điều kiện khớp ở giữa đã thất bại, nên hai mốc có cùng giá trị đó cũng không khớp.

> [!question]- Trường hợp nào làm mất lợi thế chia đôi?
> Khi ba mốc trùng nhau trong nhiều lượt. Ví dụ, tìm số 2 trong mảng toàn số 1.

## Tham khảo

- [LeetCode 81: Search in Rotated Sorted Array II](https://leetcode.com/problems/search-in-rotated-sorted-array-ii/)
