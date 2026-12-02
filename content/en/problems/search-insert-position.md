---
title: "Search Insert Position"
description: "Find the insertion index with a lower-bound search over a half-open interval."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search]
type: problem
level: beginner
draft: false
lc: 35
lang: en
sources:
  - https://leetcode.com/problems/search-insert-position/
---

> [!tldr] Quick read
> - Return the first index with a value greater than or equal to `target`. Return `n` if no slot qualifies.
> - A scan finds the same lower bound in O(n). Halving the interval meets the O(log n) requirement.
> - With a half-open interval, `hi = mid` keeps a qualifying middle index as a candidate.

> [!info] Context
> LeetCode 35 belongs to [[en/posts/2026-11-23-neetcode-binary-search|station SRCH-01: Binary Search]] on **the NeetCode line: Search and Heaps**. I use a shelf of numbered folders to find the slot for a new folder. You only need array indices and increasing order.

> [!abstract]- Quick glossary for this post (click to open)
> - A half-open interval `[lo, hi)` includes `lo` and ends before `hi`. When it has no slots left, `lo = hi`.
> - A [[en/concepts/lower-bound|lower bound]] is the first position whose value meets the threshold.

## Picture it first: placing a folder on the shelf

The labels are `-8, -2, 4, 11`. Folder 0 goes immediately before folder 4. If every label is smaller than the new one, its slot is after the last folder.

| Everyday life | Concept |
|---|---|
| Find the spot before the first label that meets the threshold | [[en/concepts/lower-bound\|Lower bound]] |
| Allow a position after the final folder | The answer can be `n` |
| Inspect the shelf's middle and discard the known half | [[en/concepts/binary-search\|Binary search]] |

```mermaid
flowchart TB
  A["Start with lo=0, hi=4"] --> B["Index 2 has 4<br/>Set hi=2"]
  B --> C["Index 1 has -2<br/>Set lo=2"]
  C --> D["Return index 2"]
```

## The problem: find the insertion point

The array contains 1 to 10,000 distinct integers in increasing order. Each element and the target are between −10,000 and 10,000. Return the target's index if present, or its insertion index in sorted order. The problem requires O(log n) time. [Original problem](https://leetcode.com/problems/search-insert-position/)

## How it works

### Scan to the first qualifying slot

Read from the left and return when `a[i] >= target`. Return `n` if the scan reaches the end. This takes O(1) extra space and can read all n elements.

### Halve the half-open interval

I start with `lo = 0, hi = n`. Every element before `lo` is below the target. Every element from `hi` onward meets the threshold, if any such elements exist. When `a[mid] < target`, every slot through `mid` can be excluded and `lo` moves to `mid+1`. When `a[mid] >= target`, set `hi = mid`. The middle slot is a candidate, and an earlier slot could still qualify.

When the boundaries meet, the preceding slots are below the target and those at or after the boundary qualify. Return `lo`. Each round roughly halves the interval, using O(log n) time and O(1) extra space.

On an array from 0 through 9,999 with target 10,000, a Node counter recorded 10,000 element reads for the scan and 13 for binary search. The counter measures element reads.

## Runnable example

Each file checks six cases covering a match, a middle insertion, both ends, and single-element arrays.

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
6/6 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Starting at `hi = n - 1` with a half-open interval loses the insertion position after the final element. During the loop `mid < hi <= n`, so the code never reads slot `n`.
- Setting `hi = mid - 1` in the qualifying branch can skip the answer. With `[2, 7, 9]` and target 7, the middle candidate is index 1.
- Use `intdiv` in PHP for an integer index. Python uses `//`, and JavaScript uses `Math.floor` without coercing to a 32-bit integer through bitwise operators.

## Self-check questions

> [!question]- Where does the loop stop if the target exceeds every element?
> Each read takes the branch that increases `lo`, so the final value of `lo` is `n`.

> [!question]- Why does qualifying mean greater than or equal to?
> When the target is already present, its own slot must qualify.

## References

- [LeetCode 35: Search Insert Position](https://leetcode.com/problems/search-insert-position/)
