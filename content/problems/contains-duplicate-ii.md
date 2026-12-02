---
title: "Contains Duplicate II"
date: 2026-12-02
description: "Tìm giá trị lặp trong bán kính k bằng vị trí xuất hiện gần nhất hoặc cửa sổ Hash Set."
tags: [algorithms, neetcode, sliding-window]
draft: false
type: problem
level: beginner
lc: 219
sources:
  - https://leetcode.com/problems/contains-duplicate-ii/
---

> [!tldr] Đọc nhanh
> - Một cặp hợp lệ có hai chỉ số khác nhau, cùng giá trị, cách nhau tối đa k.
> - Bảng vị trí chỉ cần giữ lần xuất hiện gần nhất, vì lần đó có khoảng cách nhỏ nhất tới ô đang đọc.
> - Tập cửa sổ chứa tối đa k chỉ số cũ trước bước hỏi, rồi thêm ô hiện tại để chuẩn bị bước sau.

> [!info] Bối cảnh
> Bài LeetCode 219 thuộc [[posts/2026-11-23-neetcode-sliding-window|ga ARR-05 về cửa sổ trượt]] trên **tuyến NeetCode Mảng và chuỗi**. Mình hình dung các lượt quẹt thẻ nối tiếp nhau ở cổng và muốn biết có thẻ nào quay lại quá sớm. Bạn chỉ cần biết mảng, vòng lặp và cách hỏi một giá trị có trong tập hay chưa.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/last-seen-index|Last-seen Index]] là vị trí cuối cùng đã thấy của từng giá trị.
> - [[concepts/sliding-window|Sliding Window]] giữ một đoạn liên tiếp của đầu vào.
> - [[concepts/hash-set|Hash Set]] tra một giá trị có trong tập với thời gian trung bình O(1).

## Hình dung trước: sổ quẹt thẻ

Nhân viên có thể lật lại k lượt trong sổ, ghi riêng lượt gần nhất cho mỗi thẻ, hoặc giữ các thẻ vừa thấy trong k lượt. Với mã `[7, -2, 7]` và k bằng 2, thẻ 7 ở lượt 2 gặp lại lượt 0 ngay tại biên hợp lệ.

| Đời thường | Khái niệm |
|---|---|
| Lật lại tối đa k dòng | Quét mọi vị trí có thể ghép cặp |
| Ghi lượt mới nhất của mỗi thẻ | [[concepts/last-seen-index\|Bảng vị trí gần nhất]] |
| Bỏ thẻ đã quá k lượt rồi đối chiếu | [[concepts/sliding-window\|Cửa sổ chỉ số cũ]] |

```mermaid
flowchart TB
  A["Đọc mã 7 ở ô 2"] --> B["Giữ ô 0 đến 1"]
  B --> C["Mã 7 còn ở ô 0"]
  C --> D["Khoảng cách 2 hợp lệ"]
```

## Vấn đề: kiểm khoảng cách giữa hai lần xuất hiện

Mảng có từ 1 đến 100.000 số nguyên trong đoạn `[-10⁹, 10⁹]`. Tham số k thuộc `[0, 100.000]`. Tìm xem có hai chỉ số khác nhau mang cùng giá trị và cách nhau tối đa k hay không. `[6, 1, 4, 6]` cho `true` khi k bằng 3, `false` khi k bằng 2. [Đề gốc](https://leetcode.com/problems/contains-duplicate-ii/)

## Cơ chế

### Quét lại k vị trí

Tại ô i, so `a[i]` với từng ô trong `[max(0,i-k), i-1]`. Mỗi cặp hợp lệ được nhìn đúng một lần từ đầu phải. Thời gian xấu nhất O(n(1+min(n,k))), kể cả k bằng 0, và bộ nhớ phụ O(1).

### Giữ vị trí gần nhất

Nếu `last[x]=j` trước khi đọc x ở i, mọi lần xuất hiện cũ hơn của x có chỉ số `j' ≤ j`, nên `i-j' ≥ i-j`. Chỉ cần thử j. Hỏi bảng trước khi ghi i, hoặc lấy giá trị cũ từ thao tác ghi như bản Java và Rust. Thời gian trung bình O(n), bộ nhớ O(u) với u là số giá trị khác nhau đã gặp.

### Giữ một tập theo cửa sổ chỉ số

Trước khi hỏi tập ở i, bỏ `a[i-k-1]` nếu chỉ số đó tồn tại. Các khóa còn lại đại diện cho đoạn `[max(0,i-k),i-1]`. Nếu đã thấy x, trả `true`. Nếu chưa, thêm x. Mỗi giá trị chỉ có một bản trước khi thuật toán dừng. Nếu hai bản từng cùng sống trong đoạn, lần thêm bản thứ hai đã trả `true`, vì vậy xóa theo giá trị là đủ. Thời gian trung bình O(n), bộ nhớ O(min(n,k+1)), tính cả lúc vừa thêm ô hiện tại.

Mình đếm thao tác trên 10.000 giá trị khác nhau với k = 100. Cách quét thực hiện 994.950 phép so, bảng vị trí tra 10.000 lượt và giữ 10.000 khóa, còn tập cửa sổ đạt đỉnh 101 khóa. Đây là số thao tác và số khóa, thời gian còn phụ thuộc runtime.

## Ví dụ chạy được

Mỗi file chạy cả ba cách trên tám ca, gồm k bằng 0, trùng đúng biên, trùng ngoài biên và giá trị âm. [TypeScript](../code/neetcode-contains-duplicate-ii/solution.ts) · [Python](../code/neetcode-contains-duplicate-ii/solution.py) · [Go](../code/neetcode-contains-duplicate-ii/solution.go) · [Java](../code/neetcode-contains-duplicate-ii/solution.java) · [JavaScript](../code/neetcode-contains-duplicate-ii/solution.js) · [PHP](../code/neetcode-contains-duplicate-ii/solution.php) · [Rust](../code/neetcode-contains-duplicate-ii/solution.rs).

```ts
import assert from "node:assert/strict"

function scan(a: number[], k: number): boolean {
  for (let i = 0; i < a.length; i++) {
    for (let j = Math.max(0, i - k); j < i; j++) {
      if (a[j] === a[i]) return true
    }
  }
  return false
}

function lastIndex(a: number[], k: number): boolean {
  const last = new Map<number, number>()
  for (let i = 0; i < a.length; i++) {
    const previous = last.get(a[i])
    if (previous !== undefined && i - previous <= k) return true
    last.set(a[i], i)
  }
  return false
}

function window(a: number[], k: number): boolean {
  const seen = new Set<number>()
  for (let i = 0; i < a.length; i++) {
    if (i > k) seen.delete(a[i - k - 1])
    if (seen.has(a[i])) return true
    seen.add(a[i])
  }
  return false
}

const cases: [number[], number, boolean][] = [
  [[7, -2, 7], 2, true],
  [[7, -2, 7], 1, false],
  [[9, 9], 0, false],
  [[0, 4, 0, 0], 1, true],
  [[-1000000000, 1000000000, -1000000000], 4, true],
  [[5], 25, false],
  [[6, 1, 4, 6], 3, true],
  [[6, 1, 4, 6], 2, false],
]
for (const [a, k, expected] of cases) {
  for (const solve of [scan, lastIndex, window]) assert.equal(solve(a, k), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```py
def scan(a, k):
    for i, x in enumerate(a):
        for j in range(max(0, i - k), i):
            if a[j] == x:
                return True
    return False


def last_index(a, k):
    last = {}
    for i, x in enumerate(a):
        if x in last and i - last[x] <= k:
            return True
        last[x] = i
    return False


def window(a, k):
    seen = set()
    for i, x in enumerate(a):
        if i > k:
            seen.remove(a[i - k - 1])
        if x in seen:
            return True
        seen.add(x)
    return False


cases = [
    ([7, -2, 7], 2, True),
    ([7, -2, 7], 1, False),
    ([9, 9], 0, False),
    ([0, 4, 0, 0], 1, True),
    ([-1000000000, 1000000000, -1000000000], 4, True),
    ([5], 25, False),
    ([6, 1, 4, 6], 3, True),
    ([6, 1, 4, 6], 2, False),
]
for a, k, expected in cases:
    for solve in (scan, last_index, window):
        assert solve(a, k) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import "fmt"

func scan(a []int, k int) bool {
	for i, x := range a {
		for j := max(0, i-k); j < i; j++ {
			if a[j] == x {
				return true
			}
		}
	}
	return false
}

func lastIndex(a []int, k int) bool {
	last := make(map[int]int)
	for i, x := range a {
		if p, ok := last[x]; ok && i-p <= k {
			return true
		}
		last[x] = i
	}
	return false
}

func window(a []int, k int) bool {
	seen := make(map[int]bool)
	for i, x := range a {
		if i > k {
			delete(seen, a[i-k-1])
		}
		if seen[x] {
			return true
		}
		seen[x] = true
	}
	return false
}

func main() {
	cases := []struct {
		a        []int
		k        int
		expected bool
	}{
		{[]int{7, -2, 7}, 2, true},
		{[]int{7, -2, 7}, 1, false},
		{[]int{9, 9}, 0, false},
		{[]int{0, 4, 0, 0}, 1, true},
		{[]int{-1000000000, 1000000000, -1000000000}, 4, true},
		{[]int{5}, 25, false},
		{[]int{6, 1, 4, 6}, 3, true},
		{[]int{6, 1, 4, 6}, 2, false},
	}
	for i, c := range cases {
		for _, solve := range []func([]int, int) bool{scan, lastIndex, window} {
			if got := solve(c.a, c.k); got != c.expected {
				panic(fmt.Sprintf("ca %d: got %v, want %v", i+1, got, c.expected))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.*;

class Main {
    static boolean scan(int[] a, int k) {
        for (int i = 0; i < a.length; i++) {
            for (int j = Math.max(0, i - k); j < i; j++) {
                if (a[j] == a[i]) return true;
            }
        }
        return false;
    }

    static boolean lastIndex(int[] a, int k) {
        Map<Integer, Integer> last = new HashMap<>();
        for (int i = 0; i < a.length; i++) {
            Integer previous = last.put(a[i], i);
            if (previous != null && i - previous <= k) return true;
        }
        return false;
    }

    static boolean window(int[] a, int k) {
        Set<Integer> seen = new HashSet<>();
        for (int i = 0; i < a.length; i++) {
            if (i > k) seen.remove(a[i - k - 1]);
            if (!seen.add(a[i])) return true;
        }
        return false;
    }

    record Case(int[] a, int k, boolean expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{7, -2, 7}, 2, true),
            new Case(new int[]{7, -2, 7}, 1, false),
            new Case(new int[]{9, 9}, 0, false),
            new Case(new int[]{0, 4, 0, 0}, 1, true),
            new Case(new int[]{-1000000000, 1000000000, -1000000000}, 4, true),
            new Case(new int[]{5}, 25, false),
            new Case(new int[]{6, 1, 4, 6}, 3, true),
            new Case(new int[]{6, 1, 4, 6}, 2, false),
        };
        for (var c : cases) {
            if (scan(c.a(), c.k()) != c.expected() || lastIndex(c.a(), c.k()) != c.expected() || window(c.a(), c.k()) != c.expected()) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict"

function scan(a, k) {
  for (let i = 0; i < a.length; i++) {
    for (let j = Math.max(0, i - k); j < i; j++) {
      if (a[j] === a[i]) return true
    }
  }
  return false
}

function lastIndex(a, k) {
  const last = new Map()
  for (let i = 0; i < a.length; i++) {
    const previous = last.get(a[i])
    if (previous !== undefined && i - previous <= k) return true
    last.set(a[i], i)
  }
  return false
}

function window(a, k) {
  const seen = new Set()
  for (let i = 0; i < a.length; i++) {
    if (i > k) seen.delete(a[i - k - 1])
    if (seen.has(a[i])) return true
    seen.add(a[i])
  }
  return false
}

const cases = [
  [[7, -2, 7], 2, true],
  [[7, -2, 7], 1, false],
  [[9, 9], 0, false],
  [[0, 4, 0, 0], 1, true],
  [[-1000000000, 1000000000, -1000000000], 4, true],
  [[5], 25, false],
  [[6, 1, 4, 6], 3, true],
  [[6, 1, 4, 6], 2, false],
]
for (const [a, k, expected] of cases) {
  for (const solve of [scan, lastIndex, window]) assert.equal(solve(a, k), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```php
<?php

function scan(array $a, int $k): bool {
    foreach ($a as $i => $x) {
        for ($j = max(0, $i - $k); $j < $i; $j++) {
            if ($a[$j] === $x) return true;
        }
    }
    return false;
}

function lastIndex(array $a, int $k): bool {
    $last = [];
    foreach ($a as $i => $x) {
        if (isset($last[$x]) && $i - $last[$x] <= $k) return true;
        $last[$x] = $i;
    }
    return false;
}

function window(array $a, int $k): bool {
    $seen = [];
    foreach ($a as $i => $x) {
        if ($i > $k) unset($seen[$a[$i - $k - 1]]);
        if (isset($seen[$x])) return true;
        $seen[$x] = true;
    }
    return false;
}

$cases = [
    [[7, -2, 7], 2, true],
    [[7, -2, 7], 1, false],
    [[9, 9], 0, false],
    [[0, 4, 0, 0], 1, true],
    [[-1000000000, 1000000000, -1000000000], 4, true],
    [[5], 25, false],
    [[6, 1, 4, 6], 3, true],
    [[6, 1, 4, 6], 2, false],
];
foreach ($cases as [$a, $k, $expected]) {
    foreach (['scan', 'lastIndex', 'window'] as $solve) {
        if ($solve($a, $k) !== $expected) throw new RuntimeException('unexpected result');
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
use std::collections::{HashMap, HashSet};

fn scan(a: &[i32], k: usize) -> bool {
    for (i, &x) in a.iter().enumerate() {
        if a[i.saturating_sub(k)..i].contains(&x) {
            return true;
        }
    }
    false
}

fn last_index(a: &[i32], k: usize) -> bool {
    let mut last = HashMap::new();
    for (i, &x) in a.iter().enumerate() {
        if let Some(previous) = last.insert(x, i) {
            if i - previous <= k {
                return true;
            }
        }
    }
    false
}

fn window(a: &[i32], k: usize) -> bool {
    let mut seen = HashSet::new();
    for (i, &x) in a.iter().enumerate() {
        if i > k {
            seen.remove(&a[i - k - 1]);
        }
        if !seen.insert(x) {
            return true;
        }
    }
    false
}

fn main() {
    let cases: &[(&[i32], usize, bool)] = &[
        (&[7, -2, 7], 2, true),
        (&[7, -2, 7], 1, false),
        (&[9, 9], 0, false),
        (&[0, 4, 0, 0], 1, true),
        (&[-1000000000, 1000000000, -1000000000], 4, true),
        (&[5], 25, false),
        (&[6, 1, 4, 6], 3, true),
        (&[6, 1, 4, 6], 2, false),
    ];
    let solvers: [fn(&[i32], usize) -> bool; 3] = [scan, last_index, window];
    for &(a, k, expected) in cases {
        for solve in solvers {
            assert_eq!(solve(a, k), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Bỏ ô `i-k` trước khi hỏi sẽ mất cặp đúng biên. Ô hết hạn là `i-k-1`.
- `if (last.get(x))` trong JavaScript sẽ bỏ sót chỉ số 0. So với `undefined` như trong mã.
- Rust dùng chỉ số không dấu. Bản quét chặn biên trái bằng `saturating_sub` để i nhỏ hơn k vẫn an toàn.

## Câu hỏi tự kiểm tra

> [!question]- Khi k bằng 0, vì sao hai số liền nhau bằng nhau vẫn cho false?
> Chỉ số phải khác nhau nên khoảng cách nhỏ nhất là 1.

> [!question]- Khi nào xóa theo giá trị khỏi tập sẽ cần đến bảng tần suất?
> Nếu thuật toán giữ nhiều bản sao cùng giá trị trong cửa sổ, xóa một bản phải giữ khóa cho các bản còn lại.

## Tham khảo

- [LeetCode 219: Contains Duplicate II](https://leetcode.com/problems/contains-duplicate-ii/)
