---
title: "Minimum Size Subarray Sum"
date: 2026-12-02
description: "Tìm đoạn ngắn nhất đủ tổng bằng cửa sổ co giãn, với tổng tiền tố và tìm kiếm nhị phân để đối chiếu."
tags: [algorithms, neetcode, sliding-window]
draft: false
type: problem
level: intermediate
lc: 209
sources:
  - https://leetcode.com/problems/minimum-size-subarray-sum/
---

> [!tldr] Đọc nhanh
> - Các số đều dương, nên mở rộng cửa sổ chỉ tăng tổng và thu hẹp chỉ giảm tổng.
> - Khi tổng đủ, ghi độ dài rồi dời biên trái. Lặp cho đến khi tổng thiếu để xét mọi ứng viên ngắn hơn ở cùng biên phải.
> - Tổng tiền tố tăng dần, nên có thể tìm biên phải đầu tiên đạt ngưỡng bằng tìm kiếm nhị phân.

> [!info] Bối cảnh
> Bài LeetCode 209 thuộc [[posts/2026-11-23-neetcode-sliding-window|ga ARR-05 về cửa sổ trượt]] trên **tuyến NeetCode Mảng và chuỗi**. Mình đứng trước một dãy hộp, mỗi hộp có số viên dương, và muốn lấy ít hộp kề nhau nhất để đủ số viên. Bạn chỉ cần biết mảng và vòng lặp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Đoạn con** là một dãy phần tử liên tiếp.
> - [[concepts/prefix-sum|Prefix Sum]] lưu tổng của những phần tử đứng trước một vị trí.
> - [[concepts/window-invariant|Window Invariant]] là điều luôn đúng về hai biên và dữ liệu đang giữ.

## Hình dung trước: lấy hộp cho đủ số viên

Với dãy `[2, 1, 5, 2, 3, 2]` và ngưỡng 7, khi đã có `[2, 1, 5]`, mình thử bỏ hộp 2 ở trái và tổng tụt xuống 6. Thêm hộp 2 kế tiếp, rồi bỏ hộp 1 sẽ giữ lại `[5, 2]` vừa đủ.

| Đời thường | Khái niệm |
|---|---|
| Chọn dãy hộp liên tiếp | [[concepts/sliding-window\|Cửa sổ co giãn]] |
| Ghi tổng ở từng mốc | [[concepts/prefix-sum\|Tổng tiền tố]] |
| Thử bỏ hộp đầu khi đã đủ | Ghi đáp án rồi thu biên trái |

```mermaid
flowchart TB
  A["Giữ 2, 1, 5<br/>Tổng 8"] --> B["Bỏ 2, thêm 2 kế<br/>Tổng 8"]
  B --> C["Bỏ 1<br/>Giữ 5 và 2, tổng 7"]
  C --> D["Ghi độ dài 2"]
```

## Vấn đề: tìm đoạn ngắn nhất có tổng đủ lớn

Cho mảng dài từ 1 đến 100.000, mỗi giá trị từ 1 đến 10.000 và `target` từ 1 đến 10⁹. Tìm độ dài nhỏ nhất của một đoạn liên tiếp có tổng ít nhất `target`. Nếu mọi đoạn đều thiếu thì trả 0. Ví dụ, ba số `[5,5,5]` cho đáp án 3 với ngưỡng 15 và 0 với ngưỡng 16. [Đề gốc](https://leetcode.com/problems/minimum-size-subarray-sum/)

## Cơ chế

### Chọn biên trái rồi quét

Với mỗi biên trái, cộng dồn khi tiến biên phải. Lần đạt ngưỡng đầu tiên cho đoạn ngắn nhất bắt đầu ở đó, nên có thể dừng lượt quét này. Nếu không đoạn nào đủ, mỗi biên trái phải đi tới cuối mảng. Thời gian O(n²), bộ nhớ phụ O(1).

### Tìm biên phải trong mảng tổng tiền tố

Đặt `prefix[0]=0` và `prefix[r]` là tổng r phần tử đầu tiên. Đoạn nửa mở `[left,right)` có tổng `prefix[right]-prefix[left]` và độ dài `right-left`. Tìm bằng chia đôi vị trí đầu tiên từ `left+1` có `prefix[right] ≥ prefix[left]+target`. Các phần tử dương làm prefix tăng nghiêm ngặt. Chi phí O(n log n) thời gian và O(n) bộ nhớ. Biên tìm kiếm `n+1` là giá trị báo không tìm thấy và không được đọc như một phần tử.

### Thu biên trái khi tổng còn đủ

Thêm `a[right]` vào tổng cửa sổ. Chừng nào tổng còn đạt ngưỡng, cập nhật đáp án, trừ phần tử trái và tăng `left`. Một biên trái đã bị bỏ từng tạo đoạn đủ ở một biên phải sớm hơn, nên giữ nó cho các biên phải sau chỉ làm đoạn dài hơn. Khi tổng thiếu, bỏ thêm số dương sẽ chỉ làm tổng nhỏ đi, nên dừng co. Mỗi phần tử vào một lần và rời tối đa một lần. Thời gian O(n), bộ nhớ phụ O(1).

Mình đếm thao tác trên 2.000 số 1 với ngưỡng 2.001. Bản quét cộng 2.001.000 lần. Bản prefix thăm 17.974 mốc trong tìm kiếm, ngoài bước dựng prefix gồm 2.000 lần cộng. Cửa sổ cộng 2.000 lần và không có lượt bỏ. Đây là đếm thao tác, không phải đo thời gian.

## Ví dụ chạy được

Mỗi file chạy ba cách trên tám ca, gồm ngưỡng đúng bằng tổng, không đủ tổng, một phần tử đủ và phải co nhiều lần. [TypeScript](../code/neetcode-minimum-size-subarray-sum/solution.ts) · [Python](../code/neetcode-minimum-size-subarray-sum/solution.py) · [Go](../code/neetcode-minimum-size-subarray-sum/solution.go) · [Java](../code/neetcode-minimum-size-subarray-sum/solution.java) · [JavaScript](../code/neetcode-minimum-size-subarray-sum/solution.js) · [PHP](../code/neetcode-minimum-size-subarray-sum/solution.php) · [Rust](../code/neetcode-minimum-size-subarray-sum/solution.rs).

```ts
import assert from "node:assert/strict"

function scan(target: number, a: number[]): number {
  let best = a.length + 1
  for (let left = 0; left < a.length; left++) {
    let sum = 0
    for (let right = left; right < a.length; right++) {
      sum += a[right]
      if (sum >= target) {
        best = Math.min(best, right - left + 1)
        break
      }
    }
  }
  return best <= a.length ? best : 0
}

function prefixSearch(target: number, a: number[]): number {
  const prefix = [0]
  for (const x of a) prefix.push(prefix[prefix.length - 1] + x)
  const n = a.length
  let best = n + 1
  for (let left = 0; left < n; left++) {
    let lo = left + 1
    let hi = n + 1
    const need = prefix[left] + target
    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2)
      if (prefix[mid] < need) lo = mid + 1
      else hi = mid
    }
    if (lo <= n) best = Math.min(best, lo - left)
  }
  return best <= n ? best : 0
}

function window(target: number, a: number[]): number {
  let left = 0
  let sum = 0
  let best = a.length + 1
  for (let right = 0; right < a.length; right++) {
    sum += a[right]
    while (sum >= target) {
      best = Math.min(best, right - left + 1)
      sum -= a[left++]
    }
  }
  return best <= a.length ? best : 0
}

const cases: [number, number[], number][] = [
  [7, [2, 1, 5, 2, 3, 2], 2],
  [15, [5, 5, 5], 3],
  [16, [5, 5, 5], 0],
  [9, [1, 9, 1], 1],
  [5, [1, 1, 1, 1, 1, 1], 5],
  [6, [1, 2, 3, 4, 5], 2],
  [1000000000, [10000, 10000, 10000], 0],
  [3, [1, 1, 1, 4], 1],
]
for (const [target, a, expected] of cases) {
  for (const solve of [scan, prefixSearch, window]) assert.equal(solve(target, a), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```py
from bisect import bisect_left


def scan(target, a):
    n = len(a)
    best = n + 1
    for left in range(n):
        total = 0
        for right in range(left, n):
            total += a[right]
            if total >= target:
                best = min(best, right - left + 1)
                break
    return best if best <= n else 0


def prefix_search(target, a):
    prefix = [0]
    for x in a:
        prefix.append(prefix[-1] + x)
    n = len(a)
    best = n + 1
    for left in range(n):
        right = bisect_left(prefix, prefix[left] + target, left + 1)
        if right <= n:
            best = min(best, right - left)
    return best if best <= n else 0


def window(target, a):
    left = total = 0
    best = len(a) + 1
    for right, x in enumerate(a):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= a[left]
            left += 1
    return best if best <= len(a) else 0


cases = [
    (7, [2, 1, 5, 2, 3, 2], 2),
    (15, [5, 5, 5], 3),
    (16, [5, 5, 5], 0),
    (9, [1, 9, 1], 1),
    (5, [1, 1, 1, 1, 1, 1], 5),
    (6, [1, 2, 3, 4, 5], 2),
    (1000000000, [10000, 10000, 10000], 0),
    (3, [1, 1, 1, 4], 1),
]
for target, a, expected in cases:
    for solve in (scan, prefix_search, window):
        assert solve(target, a) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import "fmt"

func scan(target int, a []int) int {
	best := len(a) + 1
	for left := range a {
		sum := 0
		for right := left; right < len(a); right++ {
			sum += a[right]
			if sum >= target {
				best = min(best, right-left+1)
				break
			}
		}
	}
	if best > len(a) {
		return 0
	}
	return best
}

func prefixSearch(target int, a []int) int {
	n := len(a)
	prefix := make([]int, n+1)
	for i, x := range a {
		prefix[i+1] = prefix[i] + x
	}
	best := n + 1
	for left := range a {
		lo, hi := left+1, n+1
		need := prefix[left] + target
		for lo < hi {
			mid := lo + (hi-lo)/2
			if prefix[mid] < need {
				lo = mid + 1
			} else {
				hi = mid
			}
		}
		if lo <= n {
			best = min(best, lo-left)
		}
	}
	if best > n {
		return 0
	}
	return best
}

func window(target int, a []int) int {
	left, sum, best := 0, 0, len(a)+1
	for right, x := range a {
		sum += x
		for sum >= target {
			best = min(best, right-left+1)
			sum -= a[left]
			left++
		}
	}
	if best > len(a) {
		return 0
	}
	return best
}

func main() {
	cases := []struct {
		target   int
		a        []int
		expected int
	}{
		{7, []int{2, 1, 5, 2, 3, 2}, 2},
		{15, []int{5, 5, 5}, 3},
		{16, []int{5, 5, 5}, 0},
		{9, []int{1, 9, 1}, 1},
		{5, []int{1, 1, 1, 1, 1, 1}, 5},
		{6, []int{1, 2, 3, 4, 5}, 2},
		{1000000000, []int{10000, 10000, 10000}, 0},
		{3, []int{1, 1, 1, 4}, 1},
	}
	for i, c := range cases {
		for _, solve := range []func(int, []int) int{scan, prefixSearch, window} {
			if got := solve(c.target, c.a); got != c.expected {
				panic(fmt.Sprintf("ca %d: got %v, want %v", i+1, got, c.expected))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
class Main {
    static int scan(int target, int[] a) {
        int best = a.length + 1;
        for (int left = 0; left < a.length; left++) {
            int sum = 0;
            for (int right = left; right < a.length; right++) {
                sum += a[right];
                if (sum >= target) {
                    best = Math.min(best, right - left + 1);
                    break;
                }
            }
        }
        return best <= a.length ? best : 0;
    }

    static int prefixSearch(int target, int[] a) {
        int n = a.length;
        int[] prefix = new int[n + 1];
        for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + a[i];
        int best = n + 1;
        for (int left = 0; left < n; left++) {
            int lo = left + 1, hi = n + 1;
            int need = prefix[left] + target;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (prefix[mid] < need) lo = mid + 1;
                else hi = mid;
            }
            if (lo <= n) best = Math.min(best, lo - left);
        }
        return best <= n ? best : 0;
    }

    static int window(int target, int[] a) {
        int left = 0, sum = 0, best = a.length + 1;
        for (int right = 0; right < a.length; right++) {
            sum += a[right];
            while (sum >= target) {
                best = Math.min(best, right - left + 1);
                sum -= a[left++];
            }
        }
        return best <= a.length ? best : 0;
    }

    record Case(int target, int[] a, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(7, new int[]{2, 1, 5, 2, 3, 2}, 2),
            new Case(15, new int[]{5, 5, 5}, 3),
            new Case(16, new int[]{5, 5, 5}, 0),
            new Case(9, new int[]{1, 9, 1}, 1),
            new Case(5, new int[]{1, 1, 1, 1, 1, 1}, 5),
            new Case(6, new int[]{1, 2, 3, 4, 5}, 2),
            new Case(1000000000, new int[]{10000, 10000, 10000}, 0),
            new Case(3, new int[]{1, 1, 1, 4}, 1),
        };
        for (var c : cases) {
            if (scan(c.target(), c.a()) != c.expected() || prefixSearch(c.target(), c.a()) != c.expected() || window(c.target(), c.a()) != c.expected()) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict"

function scan(target, a) {
  let best = a.length + 1
  for (let left = 0; left < a.length; left++) {
    let sum = 0
    for (let right = left; right < a.length; right++) {
      sum += a[right]
      if (sum >= target) {
        best = Math.min(best, right - left + 1)
        break
      }
    }
  }
  return best <= a.length ? best : 0
}

function prefixSearch(target, a) {
  const prefix = [0]
  for (const x of a) prefix.push(prefix[prefix.length - 1] + x)
  const n = a.length
  let best = n + 1
  for (let left = 0; left < n; left++) {
    let lo = left + 1
    let hi = n + 1
    const need = prefix[left] + target
    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2)
      if (prefix[mid] < need) lo = mid + 1
      else hi = mid
    }
    if (lo <= n) best = Math.min(best, lo - left)
  }
  return best <= n ? best : 0
}

function window(target, a) {
  let left = 0
  let sum = 0
  let best = a.length + 1
  for (let right = 0; right < a.length; right++) {
    sum += a[right]
    while (sum >= target) {
      best = Math.min(best, right - left + 1)
      sum -= a[left++]
    }
  }
  return best <= a.length ? best : 0
}

const cases = [
  [7, [2, 1, 5, 2, 3, 2], 2],
  [15, [5, 5, 5], 3],
  [16, [5, 5, 5], 0],
  [9, [1, 9, 1], 1],
  [5, [1, 1, 1, 1, 1, 1], 5],
  [6, [1, 2, 3, 4, 5], 2],
  [1000000000, [10000, 10000, 10000], 0],
  [3, [1, 1, 1, 4], 1],
]
for (const [target, a, expected] of cases) {
  for (const solve of [scan, prefixSearch, window]) assert.equal(solve(target, a), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```php
<?php

function scan(int $target, array $a): int {
    $n = count($a);
    $best = $n + 1;
    for ($left = 0; $left < $n; $left++) {
        $sum = 0;
        for ($right = $left; $right < $n; $right++) {
            $sum += $a[$right];
            if ($sum >= $target) {
                $best = min($best, $right - $left + 1);
                break;
            }
        }
    }
    return $best <= $n ? $best : 0;
}

function prefixSearch(int $target, array $a): int {
    $prefix = [0];
    foreach ($a as $i => $x) $prefix[] = $prefix[$i] + $x;
    $n = count($a);
    $best = $n + 1;
    for ($left = 0; $left < $n; $left++) {
        $lo = $left + 1;
        $hi = $n + 1;
        $need = $prefix[$left] + $target;
        while ($lo < $hi) {
            $mid = $lo + intdiv($hi - $lo, 2);
            if ($prefix[$mid] < $need) $lo = $mid + 1;
            else $hi = $mid;
        }
        if ($lo <= $n) $best = min($best, $lo - $left);
    }
    return $best <= $n ? $best : 0;
}

function window(int $target, array $a): int {
    $left = $sum = 0;
    $best = count($a) + 1;
    foreach ($a as $right => $x) {
        $sum += $x;
        while ($sum >= $target) {
            $best = min($best, $right - $left + 1);
            $sum -= $a[$left++];
        }
    }
    return $best <= count($a) ? $best : 0;
}

$cases = [
    [7, [2, 1, 5, 2, 3, 2], 2],
    [15, [5, 5, 5], 3],
    [16, [5, 5, 5], 0],
    [9, [1, 9, 1], 1],
    [5, [1, 1, 1, 1, 1, 1], 5],
    [6, [1, 2, 3, 4, 5], 2],
    [1000000000, [10000, 10000, 10000], 0],
    [3, [1, 1, 1, 4], 1],
];
foreach ($cases as [$target, $a, $expected]) {
    foreach (['scan', 'prefixSearch', 'window'] as $solve) {
        if ($solve($target, $a) !== $expected) throw new RuntimeException('unexpected result');
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn scan(target: i32, a: &[i32]) -> usize {
    let n = a.len();
    let mut best = n + 1;
    for left in 0..n {
        let mut sum = 0;
        for right in left..n {
            sum += a[right];
            if sum >= target {
                best = best.min(right - left + 1);
                break;
            }
        }
    }
    if best <= n {
        best
    } else {
        0
    }
}

fn prefix_search(target: i32, a: &[i32]) -> usize {
    let mut prefix = vec![0];
    for &x in a {
        prefix.push(prefix.last().unwrap() + x);
    }
    let n = a.len();
    let mut best = n + 1;
    for left in 0..n {
        let need = prefix[left] + target;
        let (mut lo, mut hi) = (left + 1, n + 1);
        while lo < hi {
            let mid = lo + (hi - lo) / 2;
            if prefix[mid] < need {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        if lo <= n {
            best = best.min(lo - left);
        }
    }
    if best <= n {
        best
    } else {
        0
    }
}

fn window(target: i32, a: &[i32]) -> usize {
    let (mut left, mut sum, mut best) = (0, 0, a.len() + 1);
    for (right, &x) in a.iter().enumerate() {
        sum += x;
        while sum >= target {
            best = best.min(right - left + 1);
            sum -= a[left];
            left += 1;
        }
    }
    if best <= a.len() {
        best
    } else {
        0
    }
}

fn main() {
    let cases: &[(i32, &[i32], usize)] = &[
        (7, &[2, 1, 5, 2, 3, 2], 2),
        (15, &[5, 5, 5], 3),
        (16, &[5, 5, 5], 0),
        (9, &[1, 9, 1], 1),
        (5, &[1, 1, 1, 1, 1, 1], 5),
        (6, &[1, 2, 3, 4, 5], 2),
        (1000000000, &[10000, 10000, 10000], 0),
        (3, &[1, 1, 1, 4], 1),
    ];
    let solvers: [fn(i32, &[i32]) -> usize; 3] = [scan, prefix_search, window];
    for &(target, a, expected) in cases {
        for solve in solvers {
            assert_eq!(solve(target, a), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Dùng một lần `if` để co cửa sổ chỉ xét một độ dài ở biên phải đó. Dùng `while` để ghi nhận cả các đoạn ngắn hơn vẫn đủ.
- Dùng `> target` sẽ bỏ đoạn vừa đủ. Dùng `>=`.
- Với dữ liệu có số âm, tổng không còn đơn điệu theo biên. Chẳng hạn, ngưỡng 4 và dãy `[3,-2,4]` làm bỏ sót đoạn `[4]` nếu áp dụng nguyên vòng lặp trên.
- Trong giới hạn đề, tổng tối đa 10⁹ và `prefix[left]+target` tối đa 2·10⁹, vẫn vừa `int` 32 bit. Khi tăng giới hạn, bản Go, Java và Rust cần kiểu rộng hơn trước phép cộng.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao dùng right-left trong bản prefix mà dùng right-left+1 trong cửa sổ?
> Prefix đánh dấu ranh giới nửa mở. Cửa sổ giữ hai chỉ số phần tử, nên cả hai đầu đều được tính.

> [!question]- Khi cửa sổ đang thiếu tổng, bỏ phần tử trái có ích không?
> Tổng chỉ giảm vì phần tử dương. Mình tiến biên phải để thử thêm phần tử.

## Tham khảo

- [LeetCode 209: Minimum Size Subarray Sum](https://leetcode.com/problems/minimum-size-subarray-sum/)
