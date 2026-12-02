---
title: "Find in Mountain Array"
description: "Tìm đỉnh rồi tìm hai sườn theo thứ tự chỉ số với ngân sách 100 lượt đọc."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search]
type: problem
level: advanced
draft: false
lc: 1095
sources:
  - https://leetcode.com/problems/find-in-mountain-array/
---

> [!tldr] Đọc nhanh
> - Qua giao diện `MountainArray`, chỉ đọc được độ dài và từng phần tử. Đề giới hạn 100 lượt `get`.
> - So `get(mid)` với `get(mid+1)` để tìm đỉnh.
> - Tìm nhị phân bên tăng trước để trả chỉ số nhỏ nhất. Nếu chưa thấy, tìm tiếp bên giảm với hướng so sánh đảo lại.

> [!info] Bối cảnh
> Bài LeetCode 1095 thuộc [[posts/2026-11-23-neetcode-binary-search|ga SRCH-01: Tìm kiếm nhị phân]] trên **tuyến NeetCode: Tìm kiếm và heap**. Mình chỉ có thể hỏi độ cao tại từng cột mốc trên đường lên rồi xuống núi. Mỗi lần hỏi mất một trong 100 lượt được cấp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Mảng hình núi tăng nghiêm ngặt đến một đỉnh nằm bên trong rồi giảm nghiêm ngặt.
> - Đọc mảng qua API nghĩa là gọi `get(i)` cho mỗi ô và `length()` để lấy số ô.
> - Mô phỏng API giữ dữ liệu kín và đếm lượt đọc để chạy ví dụ độc lập.

## Hình dung trước: hỏi độ cao theo cột mốc

Đường có độ cao `[1, 5, 8, 12, 10, 8, 3]`. Hai cột mốc có độ cao 8. Mình tìm cột mốc số 2 vì nó đến trước cột mốc số 5.

| Đời thường | Khái niệm |
|---|---|
| Hỏi hai cột giữa xem đường còn lên không | Chia đôi vị trí đỉnh |
| Tìm trên đường lên trước | [[concepts/binary-search\|Tìm kiếm nhị phân]] trên sườn tăng |
| Hỏi đường xuống khi chưa thấy đích | Chia đôi trên sườn giảm |

```mermaid
flowchart TB
  A["Hỏi giữa và ô kế<br/>Xác định hướng dốc"] --> B["Tìm đỉnh 12"]
  B --> C["Tìm trên sườn tăng<br/>Thấy 8 ở chỉ số 2"]
  C --> D["Trả chỉ số 2"]
```

## Vấn đề: tìm chỉ số nhỏ nhất trong giới hạn lượt hỏi

Mảng dài từ 3 đến 10.000 phần tử, tăng đến một đỉnh ở trong mảng rồi giảm. Đích và mọi độ cao là số nguyên từ 0 đến 10⁹. Trả chỉ số nhỏ nhất có giá trị bằng đích, trả `-1` nếu thiếu. Có tối đa 100 lượt gọi `get`; toàn bộ phần tử phải đọc qua giao diện. [Đề gốc](https://leetcode.com/problems/find-in-mountain-array/)

## Cơ chế

### Dò để lấy đáp án đối chiếu

Hỏi từ chỉ số 0 và dừng khi gặp đích. Thứ tự đọc bảo đảm chỉ số nhỏ nhất. Cách này tốn O(n) thời gian và O(1) bộ nhớ phụ. Với đích vắng mặt, nó gọi `get` đúng n lần và có thể vượt ngân sách.

### Tìm đỉnh, sau đó tìm trên hai sườn

Bắt đầu với khoảng đóng `[lo, hi]` chứa đỉnh. Nếu `get(mid) < get(mid+1)`, cặp đang ở chỗ lên dốc, đỉnh nằm từ `mid+1` về sau. Nếu lớn hơn thì đỉnh nằm ở `mid` hoặc phía trước. Khi hai biên gặp nhau tại `peak`, thực hiện các bước sau.

| Lượt | Khoảng và quyết định |
|---|---|
| Sườn tăng | Tìm trong `[0, peak+1)`. Giá trị giữa nhỏ hơn đích thì dịch sang phải. |
| Sườn giảm | Chỉ chạy khi chưa thấy ở sườn tăng. Tìm trong `[peak+1, n)`. Giá trị giữa lớn hơn đích thì dịch sang phải. |

Vì các sườn nghiêm ngặt, mỗi sườn có tối đa một đáp án. Dãy chỉ số ở sườn tăng nhỏ hơn mọi chỉ số ở sườn giảm, nên có thể trả ngay khi tìm thấy bên tăng. Mỗi lượt chia đôi tốn O(log n) thời gian và cả thuật toán dùng O(1) bộ nhớ phụ. Với n tới 10.000, lượt tìm đỉnh cần nhiều nhất 14 vòng với hai lần đọc mỗi vòng. Mỗi lượt tìm trên sườn cần tối đa 14 lần đọc, nên tổng không quá 56, kể cả khi hai lượt tìm đều chạy.

## Ví dụ chạy được

Mỗi ngôn ngữ dùng mô phỏng `MountainArray` cho tám ca, kiểm đáp án của cả hai cách và giới hạn không quá 100 lượt của thuật toán nhị phân. Ở ca 10.000 phần tử, mảng tạo bởi `2 * min(i, 10000-i)` và đích lẻ `9999` khiến hai cách đều trả `-1`. Số lượt đo được là 10.000 và 53.

[TypeScript](../code/neetcode-find-in-mountain-array/example.ts) · [Python](../code/neetcode-find-in-mountain-array/example.py) · [Go](../code/neetcode-find-in-mountain-array/example.go) · [Java](../code/neetcode-find-in-mountain-array/example.java) · [JavaScript](../code/neetcode-find-in-mountain-array/example.js) · [PHP](../code/neetcode-find-in-mountain-array/example.php) · [Rust](../code/neetcode-find-in-mountain-array/example.rs)

```ts
import assert from "node:assert/strict";

class MountainArray {
  #values: number[];
  calls = 0;

  constructor(values: number[]) {
    this.#values = values;
  }

  length(): number {
    return this.#values.length;
  }

  get(i: number): number {
    assert(i >= 0 && i < this.length());
    this.calls++;
    return this.#values[i];
  }
}

function scan(a: MountainArray, x: number): number {
  for (let i = 0; i < a.length(); i++) if (a.get(i) === x) return i;
  return -1;
}

function searchSide(a: MountainArray, x: number, lo: number, hi: number, ascending: boolean): number {
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const value = a.get(mid);
    if (value === x) return mid;
    if (ascending ? value < x : value > x) lo = mid + 1;
    else hi = mid;
  }
  return -1;
}

function find(a: MountainArray, x: number): number {
  let lo = 0;
  let hi = a.length() - 1;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a.get(mid) < a.get(mid + 1)) lo = mid + 1;
    else hi = mid;
  }
  const left = searchSide(a, x, 0, lo + 1, true);
  return left === -1 ? searchSide(a, x, lo + 1, a.length(), false) : left;
}

const cases: [number[], number, number][] = [
  [[1, 4, 1], 1, 0],
  [[1, 4, 1], 4, 1],
  [[1, 4, 1], 0, -1],
  [[2, 6, 9, 7, 3], 7, 3],
  [[1, 5, 8, 12, 10, 8, 3], 8, 2],
  [[3, 11, 6, 4], 3, 0],
  [[5, 12, 9, 2], 2, 3],
  [Array.from({ length: 10000 }, (_, i) => 2 * Math.min(i, 10000 - i)), 9999, -1],
];

for (const [values, x, expected] of cases) {
  const baseline = new MountainArray(values);
  const candidate = new MountainArray(values);
  assert.equal(scan(baseline, x), expected);
  assert.equal(find(candidate, x), expected);
  assert(candidate.calls <= 100);
  if (values.length === 10000) {
    console.log(`get(10000): scan=${baseline.calls}, binary=${candidate.calls}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
class MountainArray:
    def __init__(self, values):
        self.__values = values
        self.calls = 0

    def length(self):
        return len(self.__values)

    def get(self, i):
        assert 0 <= i < self.length()
        self.calls += 1
        return self.__values[i]


def scan(a, x):
    for i in range(a.length()):
        if a.get(i) == x:
            return i
    return -1


def search_side(a, x, lo, hi, ascending):
    while lo < hi:
        mid = lo + (hi - lo) // 2
        value = a.get(mid)
        if value == x:
            return mid
        move_right = value < x if ascending else value > x
        if move_right:
            lo = mid + 1
        else:
            hi = mid
    return -1


def find(a, x):
    lo, hi = 0, a.length() - 1
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if a.get(mid) < a.get(mid + 1):
            lo = mid + 1
        else:
            hi = mid
    left = search_side(a, x, 0, lo + 1, True)
    return search_side(a, x, lo + 1, a.length(), False) if left == -1 else left


cases = [
    ([1, 4, 1], 1, 0),
    ([1, 4, 1], 4, 1),
    ([1, 4, 1], 0, -1),
    ([2, 6, 9, 7, 3], 7, 3),
    ([1, 5, 8, 12, 10, 8, 3], 8, 2),
    ([3, 11, 6, 4], 3, 0),
    ([5, 12, 9, 2], 2, 3),
    ([2 * min(i, 10000 - i) for i in range(10000)], 9999, -1),
]
for values, x, expected in cases:
    baseline, candidate = MountainArray(values), MountainArray(values)
    assert scan(baseline, x) == expected
    assert find(candidate, x) == expected
    assert candidate.calls <= 100
    if len(values) == 10000:
        print(f"get(10000): scan={baseline.calls}, binary={candidate.calls}")
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import "fmt"

type Mountain interface {
	length() int
	get(i int) int
}

type mockMountain struct {
	values []int
	calls  int
}

func (a *mockMountain) length() int { return len(a.values) }

func (a *mockMountain) get(i int) int {
	a.calls++
	return a.values[i]
}

func scan(a Mountain, x int) int {
	for i := 0; i < a.length(); i++ {
		if a.get(i) == x {
			return i
		}
	}
	return -1
}

func searchSide(a Mountain, x, lo, hi int, ascending bool) int {
	for lo < hi {
		mid := lo + (hi-lo)/2
		value := a.get(mid)
		if value == x {
			return mid
		}
		if (ascending && value < x) || (!ascending && value > x) {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	return -1
}

func find(a Mountain, x int) int {
	lo, hi := 0, a.length()-1
	for lo < hi {
		mid := lo + (hi-lo)/2
		if a.get(mid) < a.get(mid+1) {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	left := searchSide(a, x, 0, lo+1, true)
	if left != -1 {
		return left
	}
	return searchSide(a, x, lo+1, a.length(), false)
}

func main() {
	largest := make([]int, 10000)
	for i := range largest {
		largest[i] = 2 * min(i, 10000-i)
	}
	cases := []struct {
		values      []int
		x, expected int
	}{
		{[]int{1, 4, 1}, 1, 0},
		{[]int{1, 4, 1}, 4, 1},
		{[]int{1, 4, 1}, 0, -1},
		{[]int{2, 6, 9, 7, 3}, 7, 3},
		{[]int{1, 5, 8, 12, 10, 8, 3}, 8, 2},
		{[]int{3, 11, 6, 4}, 3, 0},
		{[]int{5, 12, 9, 2}, 2, 3},
		{largest, 9999, -1},
	}
	for i, c := range cases {
		baseline := &mockMountain{values: c.values}
		candidate := &mockMountain{values: c.values}
		if scan(baseline, c.x) != c.expected || find(candidate, c.x) != c.expected || candidate.calls > 100 {
			panic(fmt.Sprintf("case %d", i+1))
		}
		if len(c.values) == 10000 {
			fmt.Printf("get(10000): scan=%d, binary=%d\n", baseline.calls, candidate.calls)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
class Demo {
    interface Mountain {
        int length();
        int get(int index);
    }

    static final class MockMountain implements Mountain {
        private final int[] values;
        int calls;

        MockMountain(int[] values) { this.values = values; }

        public int length() { return values.length; }

        public int get(int index) {
            calls++;
            return values[index];
        }
    }

    static int scan(Mountain a, int x) {
        for (int i = 0; i < a.length(); i++) if (a.get(i) == x) return i;
        return -1;
    }

    static int searchSide(Mountain a, int x, int lo, int hi, boolean ascending) {
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            int value = a.get(mid);
            if (value == x) return mid;
            if (ascending ? value < x : value > x) lo = mid + 1;
            else hi = mid;
        }
        return -1;
    }

    static int find(Mountain a, int x) {
        int lo = 0, hi = a.length() - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a.get(mid) < a.get(mid + 1)) lo = mid + 1;
            else hi = mid;
        }
        int left = searchSide(a, x, 0, lo + 1, true);
        return left == -1 ? searchSide(a, x, lo + 1, a.length(), false) : left;
    }

    record Case(int[] values, int x, int expected) {}

    public static void main(String[] args) {
        int[] largest = new int[10000];
        for (int i = 0; i < largest.length; i++) largest[i] = 2 * Math.min(i, 10000 - i);
        Case[] cases = {
            new Case(new int[]{1, 4, 1}, 1, 0),
            new Case(new int[]{1, 4, 1}, 4, 1),
            new Case(new int[]{1, 4, 1}, 0, -1),
            new Case(new int[]{2, 6, 9, 7, 3}, 7, 3),
            new Case(new int[]{1, 5, 8, 12, 10, 8, 3}, 8, 2),
            new Case(new int[]{3, 11, 6, 4}, 3, 0),
            new Case(new int[]{5, 12, 9, 2}, 2, 3),
            new Case(largest, 9999, -1),
        };
        for (int i = 0; i < cases.length; i++) {
            Case c = cases[i];
            MockMountain baseline = new MockMountain(c.values());
            MockMountain candidate = new MockMountain(c.values());
            if (scan(baseline, c.x()) != c.expected() || find(candidate, c.x()) != c.expected()
                    || candidate.calls > 100) {
                throw new AssertionError("case " + (i + 1));
            }
            if (c.values().length == 10000) {
                System.out.printf("get(10000): scan=%d, binary=%d%n", baseline.calls, candidate.calls);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict";

class MountainArray {
  #values;
  calls = 0;

  constructor(values) {
    this.#values = values;
  }

  length() {
    return this.#values.length;
  }

  get(i) {
    assert(i >= 0 && i < this.length());
    this.calls++;
    return this.#values[i];
  }
}

function scan(a, x) {
  for (let i = 0; i < a.length(); i++) if (a.get(i) === x) return i;
  return -1;
}

function searchSide(a, x, lo, hi, ascending) {
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const value = a.get(mid);
    if (value === x) return mid;
    if (ascending ? value < x : value > x) lo = mid + 1;
    else hi = mid;
  }
  return -1;
}

function find(a, x) {
  let lo = 0;
  let hi = a.length() - 1;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (a.get(mid) < a.get(mid + 1)) lo = mid + 1;
    else hi = mid;
  }
  const left = searchSide(a, x, 0, lo + 1, true);
  return left === -1 ? searchSide(a, x, lo + 1, a.length(), false) : left;
}

const cases = [
  [[1, 4, 1], 1, 0],
  [[1, 4, 1], 4, 1],
  [[1, 4, 1], 0, -1],
  [[2, 6, 9, 7, 3], 7, 3],
  [[1, 5, 8, 12, 10, 8, 3], 8, 2],
  [[3, 11, 6, 4], 3, 0],
  [[5, 12, 9, 2], 2, 3],
  [Array.from({ length: 10000 }, (_, i) => 2 * Math.min(i, 10000 - i)), 9999, -1],
];

for (const [values, x, expected] of cases) {
  const baseline = new MountainArray(values);
  const candidate = new MountainArray(values);
  assert.equal(scan(baseline, x), expected);
  assert.equal(find(candidate, x), expected);
  assert(candidate.calls <= 100);
  if (values.length === 10000) {
    console.log(`get(10000): scan=${baseline.calls}, binary=${candidate.calls}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```php
<?php

final class MountainArray {
    public int $calls = 0;

    function __construct(private array $values) {}

    function length(): int {
        return count($this->values);
    }

    function get(int $i): int {
        if ($i < 0 || $i >= $this->length()) throw new OutOfBoundsException((string) $i);
        $this->calls++;
        return $this->values[$i];
    }
}

function scan(MountainArray $a, int $x): int {
    for ($i = 0; $i < $a->length(); $i++) if ($a->get($i) === $x) return $i;
    return -1;
}

function searchSide(MountainArray $a, int $x, int $lo, int $hi, bool $ascending): int {
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        $value = $a->get($mid);
        if ($value === $x) return $mid;
        if ($ascending ? $value < $x : $value > $x) $lo = $mid + 1;
        else $hi = $mid;
    }
    return -1;
}

function find(MountainArray $a, int $x): int {
    $lo = 0;
    $hi = $a->length() - 1;
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if ($a->get($mid) < $a->get($mid + 1)) $lo = $mid + 1;
        else $hi = $mid;
    }
    $left = searchSide($a, $x, 0, $lo + 1, true);
    return $left === -1 ? searchSide($a, $x, $lo + 1, $a->length(), false) : $left;
}

$cases = [
    [[1, 4, 1], 1, 0],
    [[1, 4, 1], 4, 1],
    [[1, 4, 1], 0, -1],
    [[2, 6, 9, 7, 3], 7, 3],
    [[1, 5, 8, 12, 10, 8, 3], 8, 2],
    [[3, 11, 6, 4], 3, 0],
    [[5, 12, 9, 2], 2, 3],
    [array_map(fn($i) => 2 * min($i, 10000 - $i), range(0, 9999)), 9999, -1],
];
foreach ($cases as $i => [$values, $x, $expected]) {
    $baseline = new MountainArray($values);
    $candidate = new MountainArray($values);
    if (scan($baseline, $x) !== $expected || find($candidate, $x) !== $expected
            || $candidate->calls > 100) {
        throw new RuntimeException("case " . ($i + 1));
    }
    if (count($values) === 10000) {
        printf("get(10000): scan=%d, binary=%d\n", $baseline->calls, $candidate->calls);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
use std::cell::Cell;

struct MountainArray<'a> {
    values: &'a [i32],
    calls: Cell<usize>,
}

impl<'a> MountainArray<'a> {
    fn new(values: &'a [i32]) -> Self {
        Self {
            values,
            calls: Cell::new(0),
        }
    }

    fn length(&self) -> usize {
        self.values.len()
    }

    fn get(&self, i: usize) -> i32 {
        self.calls.set(self.calls.get() + 1);
        self.values[i]
    }
}

fn scan(a: &MountainArray, x: i32) -> i32 {
    (0..a.length())
        .find(|&i| a.get(i) == x)
        .map_or(-1, |i| i as i32)
}

fn search_side(a: &MountainArray, x: i32, mut lo: usize, mut hi: usize, ascending: bool) -> i32 {
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        let value = a.get(mid);
        if value == x {
            return mid as i32;
        }
        if if ascending { value < x } else { value > x } {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    -1
}

fn find(a: &MountainArray, x: i32) -> i32 {
    let (mut lo, mut hi) = (0, a.length() - 1);
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if a.get(mid) < a.get(mid + 1) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    let left = search_side(a, x, 0, lo + 1, true);
    if left == -1 {
        search_side(a, x, lo + 1, a.length(), false)
    } else {
        left
    }
}

fn main() {
    let largest: Vec<i32> = (0..10000).map(|i| 2 * i.min(10000 - i)).collect();
    let cases: &[(&[i32], i32, i32)] = &[
        (&[1, 4, 1], 1, 0),
        (&[1, 4, 1], 4, 1),
        (&[1, 4, 1], 0, -1),
        (&[2, 6, 9, 7, 3], 7, 3),
        (&[1, 5, 8, 12, 10, 8, 3], 8, 2),
        (&[3, 11, 6, 4], 3, 0),
        (&[5, 12, 9, 2], 2, 3),
        (&largest, 9999, -1),
    ];
    for &(values, x, expected) in cases {
        let (baseline, candidate) = (MountainArray::new(values), MountainArray::new(values));
        assert_eq!(scan(&baseline, x), expected);
        assert_eq!(find(&candidate, x), expected);
        assert!(candidate.calls.get() <= 100);
        if values.len() == 10000 {
            println!(
                "get(10000): scan={}, binary={}",
                baseline.calls.get(),
                candidate.calls.get()
            );
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
get(10000): scan=10000, binary=53
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Chỉ đọc `mid+1` khi `lo < hi`. Khi đó `mid < hi`, nên ô kế tiếp vẫn hợp lệ.
- Tìm sườn giảm trước có thể trả chỉ số 5 khi giá trị 8 cũng xuất hiện ở chỉ số 2.
- Trong sườn giảm, giá trị giữa lớn hơn đích thì loại trái. Dùng nguyên nhánh so sánh của sườn tăng sẽ bỏ nhầm nửa.
- Trong Rust, `Cell<usize>` cho phép mô phỏng đếm số lượt mà vẫn dùng `get(&self,...)`. Lời giải làm việc qua giao diện sẵn có của LeetCode.

## Câu hỏi tự kiểm tra

> [!question]- Nếu giá trị giữa nhỏ hơn ô kế tiếp thì đỉnh nằm đâu?
> Từ `mid+1` trở đi. Qua đỉnh thì mọi cặp kế tiếp đều đi xuống.

> [!question]- Tại sao loại ô đỉnh khỏi khoảng sườn giảm?
> Mình đã tìm nó trong sườn tăng và chỉ chạy sườn giảm khi chưa gặp đích.

## Tham khảo

- [LeetCode 1095: Find in Mountain Array](https://leetcode.com/problems/find-in-mountain-array/)
