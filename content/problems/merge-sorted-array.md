---
title: "Merge Sorted Array"
description: "Trộn ngược hai dãy có thứ tự vào mảng đích mà vẫn giữ nguyên phần chưa đọc."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
level: beginner
draft: false
type: problem
lc: 88
sources:
  - https://leetcode.com/problems/merge-sorted-array/
  - https://tc39.es/ecma262/#sec-array.prototype.sort
  - https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference
---

> [!tldr] Đọc nhanh
> - Hai mảng đầu vào đã sắp xếp. Chỉ `m` ô đầu của `nums1` có dữ liệu, còn `n` ô cuối dành cho kết quả.
> - Trộn từ cuối và đặt giá trị lớn hơn vào ô trống cuối cùng. Đọc và ghi từ phải sang trái để bảo toàn phần chưa đọc.
> - Khi dùng hết `nums2`, phần còn lại của `nums1` đã ở đúng chỗ. Cách này dùng O(m+n) thời gian và O(1) bộ nhớ phụ.

> [!info] Bối cảnh
> Bài LeetCode 88 thuộc [[posts/2026-11-23-neetcode-two-pointers|ga ARR-04: Hai con trỏ]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình hình dung hai khay thẻ đã sắp theo số, một khay dài sẵn để chứa cả hai xấp. Bạn chỉ cần biết vòng lặp, chỉ số và cách so sánh hai số.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Trộn** nghĩa là chọn lần lượt từ hai dãy có thứ tự để tạo một dãy có thứ tự.
> - **Bộ đệm** là mảng phụ giữ bản sao của dữ liệu có thể bị ghi đè.
> - **Ô đệm của nums1** là `n` ô dành cho kết quả ở cuối mảng. Khi đọc dữ liệu ban đầu, `m` xác định ranh giới phần hợp lệ.

## Hình dung trước: xếp thẻ từ cuối khay

Nếu kéo thẻ nhỏ nhất vào đầu khay dài ngay, mình có thể đẩy mất một thẻ chưa đọc. Ở cuối khay có ô trống, nên mình đặt thẻ lớn nhất còn lại vào đó trước. Ô trống kế tiếp cứ dời về bên trái.

| Đời thường | Khái niệm |
|---|---|
| Ô trống bên phải khay dài | Vị trí ghi bắt đầu ở `m+n−1` |
| Nhìn hai thẻ lớn nhất còn lại | [[concepts/two-pointers\|Hai con trỏ]] chạy từ cuối hai dãy |
| Đặt thẻ lớn hơn vào ô trống cuối | Chốt thêm một ô của hậu tố |
| Hết thẻ khay ngắn | Tiền tố còn lại của khay dài đã đúng |

```mermaid
flowchart TB
  A["Khay dài: 3, 8, trống, trống<br/>Khay ngắn: 1, 10"]
  B["Đặt 10 vào ô cuối"]
  C["Đặt 8 rồi 3"]
  D["Đặt 1 vào ô đầu"]
  E["Kết quả: 1, 3, 8, 10"]
  A --> B --> C --> D --> E
```

## Vấn đề: ghi dãy đã trộn vào nums1

`nums1` có độ dài `m+n`, với `m` giá trị không giảm ở đầu. `nums2` có đúng `n` giá trị không giảm. Cập nhật toàn bộ `nums1` để chứa kết quả trộn, giữ mọi lần xuất hiện. Đề cho `0 ≤ m,n ≤ 200`, `1 ≤ m+n ≤ 200` và mỗi giá trị nằm trong `−10⁹..10⁹`. Ví dụ `nums1 = [3,8,0,0]`, `m = 2` và `nums2 = [1,10]` cho `[1,3,8,10]`. Mã bên dưới dùng `a` và `b` cho hai mảng. [Đề gốc LeetCode 88](https://leetcode.com/problems/merge-sorted-array/)

Mình từng muốn bắt đầu ở ô 0 vì đó là vị trí của số nhỏ nhất. Trong ví dụ trên, ghi `1` vào ô 0 sẽ làm mất `3` khi chưa có bản sao.

## Cơ chế

### Nối rồi sắp xếp

Chép `b` vào `n` ô cuối của `a`, sau đó gọi sort trên `a`. Cách này bỏ qua lợi thế hai đoạn đã sắp xếp. Với sort so sánh O(N log N), chi phí là O(N log N) với `N = m+n`; bộ nhớ phụ theo sort của runtime.

### Sao chép một phần rồi trộn xuôi

Tạo bản sao `left = a[0..m)` để bảo toàn các giá trị đầu vào khi ghi trở lại `a`. Chọn giá trị nhỏ hơn ở đầu hai phần chưa đọc. Nếu đã hết một phần, lấy từ phần còn lại. Duyệt đủ `m+n` ô, tổng thời gian là O(m+n) và bộ nhớ phụ O(m).

### Trộn ngược vào chỗ trống

Đặt `i = m`, `j = n`, `write = m+n` là các độ dài còn lại. Khi `j > 0`, so hai giá trị cuối ở `a[i−1]` và `b[j−1]` nếu cả hai phía còn dữ liệu. Ghi số lớn hơn ở ô `write−1` rồi giảm chỉ số của nguồn vừa dùng và `write`.

[[concepts/loop-invariant|Bất biến]] là `write = i+j`, và `a[write..m+n)` đã chứa dãy hậu tố đúng. Vì `j > 0` nên `write−1 ≥ i`. Lần ghi luôn ở ngoài phần `a[0..i)` chưa đọc. Khi `j = 0`, `write = i` và tiền tố `a[0..i)` chính là phần còn lại. Không cần chép nó. Mỗi lượt ghi một ô, nên mất O(m+n) thời gian trong ca xấu nhất và O(1) bộ nhớ phụ.

### Đo số ô ghi vào nums1

Mình dùng Proxy JavaScript để đếm phép gán vào chỉ số mảng đích. Mỗi nguồn có 100 phần tử; bảng chỉ đếm số lần ghi vào `a`, chưa tính bản sao `left` hay số lần so sánh của sort.

| Đoạn hợp lệ của a | b | Trộn xuôi có bộ đệm | Trộn ngược |
|---|---|---:|---:|
| 100 số 1 | 100 số 4 | 200 | 100 |
| 100 số 4 | 100 số 1 | 200 | 200 |

Khi mọi phần tử của `a` đứng trước `b`, trộn ngược chỉ điền `b` vào phần ô trống. Nếu tất cả phần tử `a` phải dời, cả hai cách đều ghi `m+n` ô.

## Ví dụ chạy được

[TypeScript](../code/neetcode-merge-sorted-array/solution.ts) · [Python](../code/neetcode-merge-sorted-array/solution.py) · [Go](../code/neetcode-merge-sorted-array/solution.go) · [Java](../code/neetcode-merge-sorted-array/solution.java) · [JavaScript](../code/neetcode-merge-sorted-array/solution.js) · [PHP](../code/neetcode-merge-sorted-array/solution.php) · [Rust](../code/neetcode-merge-sorted-array/solution.rs)

```ts
import assert from "node:assert/strict";

function mergeBySorting(a: number[], m: number, b: number[], n: number): void {
  for (let j = 0; j < n; j++) a[m + j] = b[j];
  a.sort((x, y) => x - y);
}

function mergeWithBuffer(a: number[], m: number, b: number[], n: number): void {
  const left = a.slice(0, m);
  let i = 0;
  let j = 0;
  for (let write = 0; write < m + n; write++) {
    if (i < m && (j === n || left[i] <= b[j])) a[write] = left[i++];
    else a[write] = b[j++];
  }
}

function merge(a: number[], m: number, b: number[], n: number): void {
  let i = m;
  let j = n;
  let write = m + n;
  while (j > 0) {
    write--;
    if (i > 0 && a[i - 1] > b[j - 1]) a[write] = a[--i];
    else a[write] = b[--j];
  }
}
```
```py
def merge_by_sorting(a, m, b, n):
    for j in range(n):
        a[m + j] = b[j]
    a.sort()


def merge_with_buffer(a, m, b, n):
    left = a[:m]
    i, j = 0, 0
    for write in range(m + n):
        if i < m and (j == n or left[i] <= b[j]):
            a[write] = left[i]
            i += 1
        else:
            a[write] = b[j]
            j += 1


def merge(a, m, b, n):
    i, j, write = m, n, m + n
    while j > 0:
        write -= 1
        if i > 0 and a[i - 1] > b[j - 1]:
            i -= 1
            a[write] = a[i]
        else:
            j -= 1
            a[write] = b[j]
```
```go
package main

import (
	"fmt"
	"slices"
)

func mergeBySorting(a []int, m int, b []int, n int) {
	copy(a[m:m+n], b[:n])
	slices.Sort(a)
}

func mergeWithBuffer(a []int, m int, b []int, n int) {
	left := slices.Clone(a[:m])
	i, j := 0, 0
	for write := 0; write < m+n; write++ {
		if i < m && (j == n || left[i] <= b[j]) {
			a[write] = left[i]
			i++
		} else {
			a[write] = b[j]
			j++
		}
	}
}

func merge(a []int, m int, b []int, n int) {
	i, j, write := m, n, m+n
	for j > 0 {
		write--
		if i > 0 && a[i-1] > b[j-1] {
			i--
			a[write] = a[i]
		} else {
			j--
			a[write] = b[j]
		}
	}
}
```
```java
import java.util.Arrays;

class Solution {
  static void mergeBySorting(int[] a, int m, int[] b, int n) {
    for (int j = 0; j < n; j++) a[m + j] = b[j];
    Arrays.sort(a);
  }

  static void mergeWithBuffer(int[] a, int m, int[] b, int n) {
    int[] left = Arrays.copyOf(a, m);
    int i = 0;
    int j = 0;
    for (int write = 0; write < m + n; write++) {
      if (i < m && (j == n || left[i] <= b[j])) a[write] = left[i++];
      else a[write] = b[j++];
    }
  }

  static void merge(int[] a, int m, int[] b, int n) {
    int i = m;
    int j = n;
    int write = m + n;
    while (j > 0) {
      write--;
      if (i > 0 && a[i - 1] > b[j - 1]) a[write] = a[--i];
      else a[write] = b[--j];
    }
  }
}
```
```js
import assert from "node:assert/strict";

function mergeBySorting(a, m, b, n) {
  for (let j = 0; j < n; j++) a[m + j] = b[j];
  a.sort((x, y) => x - y);
}

function mergeWithBuffer(a, m, b, n) {
  const left = a.slice(0, m);
  let i = 0;
  let j = 0;
  for (let write = 0; write < m + n; write++) {
    if (i < m && (j === n || left[i] <= b[j])) a[write] = left[i++];
    else a[write] = b[j++];
  }
}

function merge(a, m, b, n) {
  let i = m;
  let j = n;
  let write = m + n;
  while (j > 0) {
    write--;
    if (i > 0 && a[i - 1] > b[j - 1]) a[write] = a[--i];
    else a[write] = b[--j];
  }
}
```
```php
<?php

function mergeBySorting(array &$a, int $m, array $b, int $n): void {
    for ($j = 0; $j < $n; $j++) {
        $a[$m + $j] = $b[$j];
    }
    sort($a, SORT_NUMERIC);
}

function mergeWithBuffer(array &$a, int $m, array $b, int $n): void {
    $left = array_slice($a, 0, $m);
    $i = 0;
    $j = 0;
    for ($write = 0; $write < $m + $n; $write++) {
        if ($i < $m && ($j === $n || $left[$i] <= $b[$j])) {
            $a[$write] = $left[$i++];
        } else {
            $a[$write] = $b[$j++];
        }
    }
}

function merge(array &$a, int $m, array $b, int $n): void {
    $i = $m;
    $j = $n;
    $write = $m + $n;
    while ($j > 0) {
        $write--;
        if ($i > 0 && $a[$i - 1] > $b[$j - 1]) {
            $a[$write] = $a[--$i];
        } else {
            $a[$write] = $b[--$j];
        }
    }
}
```
```rs
fn merge_by_sorting(a: &mut [i32], m: usize, b: &[i32], n: usize) {
    a[m..m + n].copy_from_slice(&b[..n]);
    a.sort_unstable();
}

fn merge_with_buffer(a: &mut [i32], m: usize, b: &[i32], n: usize) {
    let left = a[..m].to_vec();
    let (mut i, mut j) = (0, 0);
    for slot in &mut a[..m + n] {
        if i < m && (j == n || left[i] <= b[j]) {
            *slot = left[i];
            i += 1;
        } else {
            *slot = b[j];
            j += 1;
        }
    }
}

fn merge(a: &mut [i32], m: usize, b: &[i32], n: usize) {
    let (mut i, mut j, mut write) = (m, n, m + n);
    while j > 0 {
        write -= 1;
        if i > 0 && a[i - 1] > b[j - 1] {
            i -= 1;
            a[write] = a[i];
        } else {
            j -= 1;
            a[write] = b[j];
        }
    }
}
```

Ba cách chạy cùng bảy ca với cả trường hợp một nguồn rỗng, số 0 thật, phần tử bằng nhau và giá trị tại biên. Bộ kiểm tra đọc toàn bộ mảng đích sau lệnh gọi. Cả bảy bản in:

```text
21/21 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Đừng lọc các số 0 để tìm ô trống. Ví dụ `[-6,0,0,0]` với `m = 2` có một số 0 thật ở ô 1. Sau khi trộn với `[-5,0]` cần hai số 0 trong kết quả.
- Khi phía trái hết trước, vẫn phải điền hết phía phải. Điều kiện vòng lặp là `j > 0`.
- Điều kiện `i > 0` bảo vệ chỉ số `i−1`. Đặc biệt, Rust dùng `usize` nên không thể biểu diễn `−1` làm lính canh.
- Bản nối rồi sort trên JavaScript và TypeScript dùng comparator số `(x, y) => x - y`. Bỏ comparator sẽ sắp xếp theo biểu diễn chuỗi.
- PHP cần tham chiếu `&$a`. Cả bảy bản ghi vào mảng đích ban đầu, và hàm merge chỉ trả điều khiển.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao lần ghi luôn an toàn khi còn phần tử ở b?
> `write−1 = i+j−1 ≥ i` nếu `j > 0`, còn phần chưa đọc ở a kết thúc tại chỉ số `i−1`.

> [!question]- Nếu n bằng 0 thì cách trộn ngược ghi bao nhiêu lần?
> Không lần nào. `a` đã là dãy kết quả.

## Tham khảo

- [LeetCode 88 – Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array/)
- [ECMAScript – Array.prototype.sort](https://tc39.es/ecma262/#sec-array.prototype.sort)
- [PHP – Passing arguments by reference](https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference)
