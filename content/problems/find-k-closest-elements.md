---
title: "Find K Closest Elements"
description: "Tìm cửa sổ dài k gần đích nhất bằng cách chia đôi chỉ số đầu."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search]
type: problem
level: intermediate
draft: false
lc: 658
sources:
  - https://leetcode.com/problems/find-k-closest-elements/
---

> [!tldr] Đọc nhanh
> - Xếp hạng theo cặp `(khoảng cách tới x, giá trị)`. Khi khoảng cách bằng nhau, số nhỏ hơn được chọn trước.
> - Có thể giữ một đoạn liên tiếp dài `k` trong mảng đã sắp. Cách gọt hai đầu giữ đúng đoạn đó.
> - Chia đôi vị trí bắt đầu của cửa sổ. So khoảng cách **có dấu** ở hai đầu để xử lý cả phần tử trùng và đích ngoài mảng.

> [!info] Bối cảnh
> Bài LeetCode 658 thuộc [[posts/2026-11-23-neetcode-binary-search|ga SRCH-01: Tìm kiếm nhị phân]] trên **tuyến NeetCode: Tìm kiếm và heap**. Mình đặt một khung có đúng `k` ô lên dãy nhà nằm dọc một con đường. Khi hai nhà cách mốc như nhau, mình ưu tiên nhà có số nhỏ hơn.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Cửa sổ dài `k` chứa `k` phần tử kề nhau.
> - Khoảng cách có dấu giữ cả hướng. Chẳng hạn, `a[i]-x` âm khi ngôi nhà nằm bên trái mốc.
> - Điều kiện đơn điệu đổi từ đúng sang sai theo một chiều duy nhất.

## Hình dung trước: dịch khung hai ô trên phố

Dãy số nhà là `[-3, -1, 1, 3, 5]`, mốc là 0 và khung có hai ô. Khi dịch khung sang phải một vị trí, chỉ một nhà rời khung và một nhà đi vào. Mình có thể so đúng hai nhà đó.

| Đời thường | Khái niệm |
|---|---|
| Dịch khung thêm một nhà | Hai cửa sổ kề nhau |
| So nhà rời khung và nhà vào khung | Hai đầu ở `mid` và `mid+k` |
| Tìm điểm đầu tiên nên dừng | [[concepts/binary-search\|Tìm kiếm nhị phân]] theo vị trí bắt đầu |

```mermaid
flowchart TB
  A["Khung [-3, -1]"] --> B["So -3 với 1<br/>Dịch phải"]
  B --> C["Khung [-1, 1]"]
  C --> D["So -1 với 3<br/>Giữ khung"]
```

## Vấn đề: lấy đúng k giá trị gần nhất

Mảng đã xếp không giảm, dài từ 1 đến 10.000. Giá trị trong mảng và `x` nằm từ −10.000 đến 10.000. Chọn `k` giá trị với `1 <= k <= n`, giữ ưu tiên số nhỏ hơn ở khoảng cách bằng nhau và trả theo thứ tự tăng. Ví dụ ở trên trả `[-1, 1]`. [Đề gốc](https://leetcode.com/problems/find-k-closest-elements/)

## Cơ chế

### Xếp hạng toàn bộ

Sắp bản sao theo độ xa tăng dần, phá hòa bằng giá trị. Lấy `k` phần tử đứng đầu rồi sắp chúng theo giá trị. Bản so sánh tốn O(n log n) thời gian và O(n) bộ nhớ phụ.

### Gọt từ hai đầu

Trong một đoạn đã sắp, giá trị xa `x` nhất luôn có ở một trong hai đầu. Khi `x` nằm trong đoạn, độ xa lớn dần từ mốc về hai phía. Khi `x` nằm ngoài đoạn, đầu xa hơn cũng là đầu ở xa mốc nhất. Bỏ đầu xa hơn, hòa thì bỏ đầu phải. Lặp n−k lần. Mảng nguyên thứ tự, nên kết quả là một đoạn liên tiếp dài k. Bản này tốn O(n−k) lượt quyết định, O(k) để sao chép kết quả và O(1) bộ nhớ làm việc ngoài kết quả.

### Chia đôi vị trí bắt đầu

Hai cửa sổ ở `mid` và `mid+1` chung k−1 ô. Dịch phải thay `a[mid]` bằng `a[mid+k]`. Dịch khi `x - a[mid] > a[mid+k] - x`, tức `2*x > a[mid] + a[mid+k]`. Tổng bên phải không giảm khi `mid` tăng. Vì vậy một khi điều kiện dịch sai, nó sai cho mọi vị trí xa hơn về bên phải. Tìm vị trí dừng đầu tiên trong `[0, n-k]`. Khi hai vế bằng nhau, giữ cửa sổ trái để ưu tiên giá trị nhỏ hơn.

Chi phí là O(log(n−k+1)+k) thời gian và O(1) bộ nhớ làm việc ngoài mảng kết quả. Với dãy 0 tới 9.999, `k=32`, `x=4.200`, mã JavaScript đọc 19.968 lượt ở bản gọt hai đầu và 60 lượt ở bản chia đôi. Phép đếm gồm cả 32 lượt đọc để sao chép kết quả.

## Ví dụ chạy được

Mỗi ngôn ngữ chạy cả ba cách trên bảy ca. Ca kiểm có số trùng, hòa khoảng cách, đích ở ngoài hai đầu và `k=n`.

[TypeScript](../code/neetcode-find-k-closest-elements/example.ts) · [Python](../code/neetcode-find-k-closest-elements/example.py) · [Go](../code/neetcode-find-k-closest-elements/example.go) · [Java](../code/neetcode-find-k-closest-elements/example.java) · [JavaScript](../code/neetcode-find-k-closest-elements/example.js) · [PHP](../code/neetcode-find-k-closest-elements/example.php) · [Rust](../code/neetcode-find-k-closest-elements/example.rs)

```ts
import assert from "node:assert/strict";

function rank(a: number[], k: number, x: number): number[] {
  return a.slice().sort((u, v) => Math.abs(u - x) - Math.abs(v - x) || u - v)
    .slice(0, k).sort((u, v) => u - v);
}

function trim(a: number[], k: number, x: number): number[] {
  let lo = 0;
  let hi = a.length - 1;
  while (hi - lo + 1 > k) {
    if (x - a[lo] <= a[hi] - x) hi--;
    else lo++;
  }
  return a.slice(lo, hi + 1);
}

function windowSearch(a: number[], k: number, x: number): number[] {
  let lo = 0;
  let hi = a.length - k;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (x - a[mid] > a[mid + k] - x) lo = mid + 1;
    else hi = mid;
  }
  return a.slice(lo, lo + k);
}

const cases: [number[], number, number, number[]][] = [
  [[-3, -1, 1, 3, 5], 2, 0, [-1, 1]],
  [[1, 2, 4, 5, 6, 7], 3, 5, [4, 5, 6]],
  [[2, 3, 3, 3, 8], 3, 4, [3, 3, 3]],
  [[1, 1, 7, 11], 1, 9, [7]],
  [[-8, -3, -3, 2], 2, -10, [-8, -3]],
  [[-8, -3, -3, 2], 2, 20, [-3, 2]],
  [[2, 2, 4], 3, 0, [2, 2, 4]],
];
for (const [a, k, x, expected] of cases) {
  assert.deepStrictEqual(rank(a, k, x), expected);
  assert.deepStrictEqual(trim(a, k, x), expected);
  assert.deepStrictEqual(windowSearch(a, k, x), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
def rank(a, k, x):
    return sorted(sorted(a, key=lambda value: (abs(value - x), value))[:k])


def trim(a, k, x):
    lo, hi = 0, len(a) - 1
    while hi - lo + 1 > k:
        if x - a[lo] <= a[hi] - x:
            hi -= 1
        else:
            lo += 1
    return a[lo:hi + 1]


def window_search(a, k, x):
    lo, hi = 0, len(a) - k
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if x - a[mid] > a[mid + k] - x:
            lo = mid + 1
        else:
            hi = mid
    return a[lo:lo + k]

cases = [
    ([-3, -1, 1, 3, 5], 2, 0, [-1, 1]),
    ([1, 2, 4, 5, 6, 7], 3, 5, [4, 5, 6]),
    ([2, 3, 3, 3, 8], 3, 4, [3, 3, 3]),
    ([1, 1, 7, 11], 1, 9, [7]),
    ([-8, -3, -3, 2], 2, -10, [-8, -3]),
    ([-8, -3, -3, 2], 2, 20, [-3, 2]),
    ([2, 2, 4], 3, 0, [2, 2, 4]),
]
for a, k, x, expected in cases:
    assert rank(a, k, x) == expected
    assert trim(a, k, x) == expected
    assert window_search(a, k, x) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
)

func distance(value, x int) int {
	delta := value - x
	if delta < 0 {
		return -delta
	}
	return delta
}

func rank(a []int, k, x int) []int {
	best := slices.Clone(a)
	slices.SortFunc(best, func(u, v int) int {
		diff := distance(u, x) - distance(v, x)
		if diff != 0 {
			return diff
		}
		return u - v
	})
	best = best[:k]
	slices.Sort(best)
	return best
}

func trim(a []int, k, x int) []int {
	lo, hi := 0, len(a)-1
	for hi-lo+1 > k {
		if x-a[lo] <= a[hi]-x {
			hi--
		} else {
			lo++
		}
	}
	return slices.Clone(a[lo : hi+1])
}

func windowSearch(a []int, k, x int) []int {
	lo, hi := 0, len(a)-k
	for lo < hi {
		mid := lo + (hi-lo)/2
		if x-a[mid] > a[mid+k]-x {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	return slices.Clone(a[lo : lo+k])
}

func main() {
	cases := []struct {
		a        []int
		k, x     int
		expected []int
	}{
		{[]int{-3, -1, 1, 3, 5}, 2, 0, []int{-1, 1}},
		{[]int{1, 2, 4, 5, 6, 7}, 3, 5, []int{4, 5, 6}},
		{[]int{2, 3, 3, 3, 8}, 3, 4, []int{3, 3, 3}},
		{[]int{1, 1, 7, 11}, 1, 9, []int{7}},
		{[]int{-8, -3, -3, 2}, 2, -10, []int{-8, -3}},
		{[]int{-8, -3, -3, 2}, 2, 20, []int{-3, 2}},
		{[]int{2, 2, 4}, 3, 0, []int{2, 2, 4}},
	}
	for i, c := range cases {
		if !slices.Equal(rank(c.a, c.k, c.x), c.expected) || !slices.Equal(trim(c.a, c.k, c.x), c.expected) || !slices.Equal(windowSearch(c.a, c.k, c.x), c.expected) {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.Arrays;
import java.util.Comparator;

class Demo {
    static int[] rank(int[] a, int k, int x) {
        Integer[] ordered = Arrays.stream(a).boxed().toArray(Integer[]::new);
        Arrays.sort(ordered, Comparator.<Integer>comparingInt(v -> Math.abs(v - x)).thenComparingInt(v -> v));
        int[] best = new int[k];
        for (int i = 0; i < k; i++) best[i] = ordered[i];
        Arrays.sort(best);
        return best;
    }

    static int[] trim(int[] a, int k, int x) {
        int lo = 0, hi = a.length - 1;
        while (hi - lo + 1 > k) {
            if (x - a[lo] <= a[hi] - x) hi--;
            else lo++;
        }
        return Arrays.copyOfRange(a, lo, hi + 1);
    }

    static int[] windowSearch(int[] a, int k, int x) {
        int lo = 0, hi = a.length - k;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (x - a[mid] > a[mid + k] - x) lo = mid + 1;
            else hi = mid;
        }
        return Arrays.copyOfRange(a, lo, lo + k);
    }

    record Case(int[] a, int k, int x, int[] expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{-3, -1, 1, 3, 5}, 2, 0, new int[]{-1, 1}),
            new Case(new int[]{1, 2, 4, 5, 6, 7}, 3, 5, new int[]{4, 5, 6}),
            new Case(new int[]{2, 3, 3, 3, 8}, 3, 4, new int[]{3, 3, 3}),
            new Case(new int[]{1, 1, 7, 11}, 1, 9, new int[]{7}),
            new Case(new int[]{-8, -3, -3, 2}, 2, -10, new int[]{-8, -3}),
            new Case(new int[]{-8, -3, -3, 2}, 2, 20, new int[]{-3, 2}),
            new Case(new int[]{2, 2, 4}, 3, 0, new int[]{2, 2, 4}),
        };
        for (int i = 0; i < cases.length; i++) {
            Case c = cases[i];
            if (!Arrays.equals(rank(c.a(), c.k(), c.x()), c.expected()) || !Arrays.equals(trim(c.a(), c.k(), c.x()), c.expected()) || !Arrays.equals(windowSearch(c.a(), c.k(), c.x()), c.expected())) {
                throw new AssertionError("case " + (i + 1));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict";

function rank(a, k, x) {
  return a.slice().sort((u, v) => Math.abs(u - x) - Math.abs(v - x) || u - v)
    .slice(0, k).sort((u, v) => u - v);
}

function trim(a, k, x) {
  let lo = 0;
  let hi = a.length - 1;
  while (hi - lo + 1 > k) {
    if (x - a[lo] <= a[hi] - x) hi--;
    else lo++;
  }
  return a.slice(lo, hi + 1);
}

function windowSearch(a, k, x) {
  let lo = 0;
  let hi = a.length - k;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (x - a[mid] > a[mid + k] - x) lo = mid + 1;
    else hi = mid;
  }
  return a.slice(lo, lo + k);
}

const cases = [
  [[-3, -1, 1, 3, 5], 2, 0, [-1, 1]],
  [[1, 2, 4, 5, 6, 7], 3, 5, [4, 5, 6]],
  [[2, 3, 3, 3, 8], 3, 4, [3, 3, 3]],
  [[1, 1, 7, 11], 1, 9, [7]],
  [[-8, -3, -3, 2], 2, -10, [-8, -3]],
  [[-8, -3, -3, 2], 2, 20, [-3, 2]],
  [[2, 2, 4], 3, 0, [2, 2, 4]],
];
for (const [a, k, x, expected] of cases) {
  assert.deepStrictEqual(rank(a, k, x), expected);
  assert.deepStrictEqual(trim(a, k, x), expected);
  assert.deepStrictEqual(windowSearch(a, k, x), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```php
<?php

function rank(array $a, int $k, int $x): array {
    usort($a, fn($u, $v) => (abs($u - $x) <=> abs($v - $x)) ?: ($u <=> $v));
    $best = array_slice($a, 0, $k);
    sort($best, SORT_NUMERIC);
    return $best;
}

function trimEnds(array $a, int $k, int $x): array {
    $lo = 0;
    $hi = count($a) - 1;
    while ($hi - $lo + 1 > $k) {
        if ($x - $a[$lo] <= $a[$hi] - $x) $hi--;
        else $lo++;
    }
    return array_slice($a, $lo, $k);
}

function windowSearch(array $a, int $k, int $x): array {
    $lo = 0;
    $hi = count($a) - $k;
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if ($x - $a[$mid] > $a[$mid + $k] - $x) $lo = $mid + 1;
        else $hi = $mid;
    }
    return array_slice($a, $lo, $k);
}

$cases = [
    [[-3, -1, 1, 3, 5], 2, 0, [-1, 1]],
    [[1, 2, 4, 5, 6, 7], 3, 5, [4, 5, 6]],
    [[2, 3, 3, 3, 8], 3, 4, [3, 3, 3]],
    [[1, 1, 7, 11], 1, 9, [7]],
    [[-8, -3, -3, 2], 2, -10, [-8, -3]],
    [[-8, -3, -3, 2], 2, 20, [-3, 2]],
    [[2, 2, 4], 3, 0, [2, 2, 4]],
];
foreach ($cases as $i => [$a, $k, $x, $expected]) {
    if (rank($a, $k, $x) !== $expected || trimEnds($a, $k, $x) !== $expected || windowSearch($a, $k, $x) !== $expected) {
        throw new RuntimeException("case " . ($i + 1));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn rank(a: &[i32], k: usize, x: i32) -> Vec<i32> {
    let mut ordered = a.to_vec();
    ordered.sort_unstable_by_key(|&v| (v.abs_diff(x), v));
    ordered.truncate(k);
    ordered.sort_unstable();
    ordered
}

fn trim(a: &[i32], k: usize, x: i32) -> Vec<i32> {
    let (mut lo, mut hi) = (0, a.len() - 1);
    while hi - lo + 1 > k {
        if x - a[lo] <= a[hi] - x {
            hi -= 1;
        } else {
            lo += 1;
        }
    }
    a[lo..=hi].to_vec()
}

fn window_search(a: &[i32], k: usize, x: i32) -> Vec<i32> {
    let (mut lo, mut hi) = (0, a.len() - k);
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if x - a[mid] > a[mid + k] - x {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    a[lo..lo + k].to_vec()
}

fn main() {
    let cases: &[(&[i32], usize, i32, &[i32])] = &[
        (&[-3, -1, 1, 3, 5], 2, 0, &[-1, 1]),
        (&[1, 2, 4, 5, 6, 7], 3, 5, &[4, 5, 6]),
        (&[2, 3, 3, 3, 8], 3, 4, &[3, 3, 3]),
        (&[1, 1, 7, 11], 1, 9, &[7]),
        (&[-8, -3, -3, 2], 2, -10, &[-8, -3]),
        (&[-8, -3, -3, 2], 2, 20, &[-3, 2]),
        (&[2, 2, 4], 3, 0, &[2, 2, 4]),
    ];
    for &(a, k, x, expected) in cases {
        assert_eq!(rank(a, k, x), expected);
        assert_eq!(trim(a, k, x), expected);
        assert_eq!(window_search(a, k, x), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- So khoảng cách tuyệt đối tại biên tìm kiếm có thể dừng ở một vùng trùng xa mốc. Với `[1, 1, 1, 9]`, `k=1`, `x=8`, cặp `1, 1` hòa khoảng cách tuyệt đối nhưng vẫn cần dịch phải. Hai khoảng cách có dấu là 7 và −7, nên điều kiện vẫn dẫn về phía đúng.
- Biên phải là `n-k`, vị trí khởi đầu cuối cùng hợp lệ. Trong vòng lặp `mid < hi`, phép đọc `a[mid+k]` còn nằm trên mảng.
- JavaScript dùng comparator số cho cả hai lượt sắp. Go sao chép cửa sổ trả về bằng `slices.Clone` để kết quả có bộ nhớ riêng.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao dịch cửa sổ chỉ cần so hai giá trị?
> Hai cửa sổ kề chung k−1 ô. Chỉ giá trị đầu trái rời đi và giá trị ngay sau cửa sổ đi vào.

> [!question]- Khi k bằng n, vòng chia đôi có chạy không?
> Không. Hai biên cùng bằng 0. Kết quả là bản sao cả mảng.

## Tham khảo

- [LeetCode 658: Find K Closest Elements](https://leetcode.com/problems/find-k-closest-elements/)
