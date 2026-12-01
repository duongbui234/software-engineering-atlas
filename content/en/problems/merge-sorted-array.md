---
title: "Merge Sorted Array"
description: "Merge two sorted sequences backward into the destination while preserving unread values."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
level: beginner
draft: false
type: problem
lc: 88
lang: en
sources:
  - https://leetcode.com/problems/merge-sorted-array/
  - https://tc39.es/ecma262/#sec-array.prototype.sort
  - https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference
---

> [!tldr] Quick read
> - Both inputs are sorted. Only the first `m` slots of `nums1` hold input data. Its final `n` slots make room for the result.
> - Merge from the back and place the larger remaining value in the last open slot. Reading and writing right to left protects unread values.
> - Once `nums2` is exhausted, the rest of `nums1` is already in place. This takes O(m+n) time and O(1) extra space.

> [!info] Context
> This is LeetCode problem 88 at [[en/posts/2026-11-23-neetcode-two-pointers|station ARR-04: Two Pointers]] on **the NeetCode line: Arrays and Strings**. Picture two trays of cards sorted by number. One tray has enough slots for both stacks. You only need loops, indices, and integer comparisons.

> [!abstract]- Quick glossary for this post (click to open)
> - **Merge** means selecting values from two sorted sequences to form a single sorted sequence.
> - A **buffer** is an extra array that protects a copy of data that might be overwritten.
> - The **padding in nums1** is the final `n` slots reserved for the output. The boundary `m` tells us which original values are valid.

## Picture it first: fill a tray from the back

Pulling the smallest card into the front of the long tray could destroy an unread card. The long tray has open slots at the back, so I place the largest remaining card there first. The next open slot moves leftward.

| Everyday life | Concept |
|---|---|
| Open space at the end of the long tray | Start writing at `m+n−1` |
| Look at the two largest remaining cards | [[en/concepts/two-pointers\|Two pointers]] at the ends of the sequences |
| Put the larger card in the last open spot | Complete one more slot of the suffix |
| Exhaust the short tray | The long tray's remaining prefix is in place |

```mermaid
flowchart TB
  A["Long: 3, 8, blank, blank<br/>Short: 1, 10"]
  B["Put 10 in the last slot"]
  C["Place 8, then 3"]
  D["Put 1 in the first slot"]
  E["Result: 1, 3, 8, 10"]
  A --> B --> C --> D --> E
```

## The problem: write the merged sequence into nums1

`nums1` has length `m+n`, with `m` nondecreasing values at the front. `nums2` has exactly `n` nondecreasing values. Update all of `nums1` to store the merged result, preserving the count of every value. The constraints are `0 ≤ m,n ≤ 200`, `1 ≤ m+n ≤ 200`, and values in `−10⁹..10⁹`. For example, `nums1 = [3,8,0,0]`, `m = 2`, and `nums2 = [1,10]` produce `[1,3,8,10]`. The code below calls the two arrays `a` and `b`. [Original LeetCode 88 problem](https://leetcode.com/problems/merge-sorted-array/)

I first wanted to begin at index 0 because the smallest value goes there. In this example, writing `1` at index 0 overwrites `3` before I have saved it.

## How it works

### Append and sort

Copy `b` into the final `n` slots of `a` and sort `a`. This method leaves the input order unused. With an O(N log N) comparison sort, it costs O(N log N) for `N = m+n`. Extra storage depends on the runtime's sort.

### Copy one side and merge forward

Copy `left = a[0..m)` to protect the input values during writes back into `a`. Choose the smaller value from the fronts of the two unread parts. Once one part is exhausted, take from the other. This fills all `m+n` slots in O(m+n) time with O(m) extra space.

### Merge backward into open space

Set `i = m`, `j = n`, and `write = m+n` to the remaining lengths. While `j > 0`, compare the last values at `a[i−1]` and `b[j−1]` if both sides have data. Write the larger value at `write−1`, then decrement the count for its source and `write`.

The [[en/concepts/loop-invariant|loop invariant]] is `write = i+j`, with the finished suffix in `a[write..m+n)`. Since `j > 0`, `write−1 ≥ i`. The write always lands outside the unread range `a[0..i)`. Once `j = 0`, `write = i` and `a[0..i)` is exactly the remaining prefix. It can stay in place. The loop writes one slot per step, so worst-case time is O(m+n), with O(1) extra space.

### Count writes into nums1

I used a JavaScript Proxy to count index assignments in the output array. Both sources contain 100 values. The table counts writes into `a`, excluding the copy of `left` and any comparisons made by sort.

| Valid prefix of a | b | Buffered forward merge | Backward merge |
|---|---|---:|---:|
| 100 ones | 100 fours | 200 | 100 |
| 100 fours | 100 ones | 200 | 200 |

When every value in `a` comes before `b`, backward merge only places `b` into the padding. If all the values in `a` must move, both versions write `m+n` slots.

## Runnable example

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

All three approaches run the same seven cases. They include an empty source, genuine zeros, equal values, and boundary values. The checks read the complete destination after each call. All seven versions print:

```text
21/21 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Use `m` to find the padding boundary. For example, `[-6,0,0,0]` with `m = 2` has a genuine zero at index 1. Merging it with `[-5,0]` must keep two zeros.
- If the left side runs out first, the right side still needs to be copied. The loop condition is `j > 0`.
- The check `i > 0` protects index `i−1`. Rust uses `usize` and cannot represent `−1` as a sentinel.
- JavaScript and TypeScript use the numeric comparator `(x, y) => x - y` in the sorting approach. The default order compares string representations.
- PHP needs the reference parameter `&$a`. All seven versions write to the original destination and return no array value.

## Self-check questions

> [!question]- Why is the write safe while b still has data?
> `write−1 = i+j−1 ≥ i` when `j > 0`. The unread portion of a ends at index `i−1`.

> [!question]- How many writes does the backward merge make when n is zero?
> Zero writes. `a` is already the result.

## References

- [LeetCode 88 – Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array/)
- [ECMAScript – Array.prototype.sort](https://tc39.es/ecma262/#sec-array.prototype.sort)
- [PHP – Passing arguments by reference](https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference)
