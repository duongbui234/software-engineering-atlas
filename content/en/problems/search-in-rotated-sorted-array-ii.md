---
title: "Search in Rotated Sorted Array II"
description: "Search a rotated array by resolving repeated checkpoints before discarding a half."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search]
type: problem
level: intermediate
draft: false
lc: 81
lang: en
sources:
  - https://leetcode.com/problems/search-in-rotated-sorted-array-ii/
---

> [!tldr] Quick read
> - A linear scan gives an O(n) reference solution.
> - Once one half is known to be sorted, use its endpoints to exclude one side from the search.
> - When the endpoints and midpoint agree after the equality check, drop the endpoints. Many such rounds can make the worst case O(n).

> [!info] Context
> LeetCode 81 belongs to [[en/posts/2026-11-23-neetcode-binary-search|station SRCH-01: Binary Search]] on **the NeetCode line: Search and Heaps**. Picture cutting a sorted stack of slips into two pieces and swapping them. Duplicate labels can hide the cut when I see only three slips.

> [!abstract]- Quick glossary for this post (click to open)
> - Rotating an array moves a prefix to the end and preserves the order inside each piece.
> - A nondecreasing run can include repeated elements.

## Picture it first: a stack with duplicate labels

The stack is `[3, 1, 3, 3, 3]` and I need 1. The first, middle, and last slips all show 3. After testing the middle slip, I discard the endpoints and search what remains.

| Everyday life | Concept |
|---|---|
| Half the slips are still in label order | [[en/concepts/binary-search\|Binary search]] over a monotone run |
| The three visible labels agree | Ambiguity from duplicates |
| Remove two slips already known to miss | Shrink the remaining interval |

```mermaid
flowchart TB
  A["First, middle, last<br/>all show 3"] --> B["Need 1, so remove<br/>the endpoints"]
  B --> C["Inspect remaining<br/>1, 3, 3"]
  C --> D["Found 1"]
```

## The problem: search a rotated array with repeats

The array has 1 to 5,000 elements. The original data is nondecreasing, can have repeats, and is rotated at an arbitrary position, including 0. Elements and the target are between −10,000 and 10,000. Return `true` if the target is present. [Original problem](https://leetcode.com/problems/search-in-rotated-sorted-array-ii/)

## How it works

### Scan the entire array

Read each slot until it matches or the array ends. Worst-case time is O(n), with O(1) extra space.

### Halve the interval, resolving equality first

Keep an interval that could still contain the target. When the middle value matches, return `true`. If all three checkpoints agree, their values match the already-checked middle. Dropping the two endpoints preserves every possible target position. In the other cases, compare the left endpoint with the middle. If `a[lo] <= a[mid]`, the left half is nondecreasing. Keep that half if the target lies between its left value and the middle value, with the latter excluded. Otherwise, keep the right. If `a[lo] > a[mid]`, the cut is on the left and the right half is nondecreasing. Apply the symmetric range check.

Identifying a sorted half roughly halves the remaining interval. When every round has enough information, time is O(log n). With all values 1 and target 2, each round discards only two endpoints, so the worst case is O(n). Both methods use O(1) extra space.

I counted element accesses in the JavaScript files. On the distinct values `0..4999` rotated at 1,733 with target 5,000, the scan read 5,000 times and binary search read 82 times. On 5,000 ones with target 2, the figures were 5,000 and 12,500 because the binary code repeatedly checks its three checkpoints. The counter includes repeated reads of the same slot.

## Runnable example

Each file runs eight cases covering two cuts hidden by repeats, an all-equal array, and single-element arrays.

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
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Immediately applying the distinct-elements rule when the first and middle values agree can discard 1 in `[3, 1, 3, 3, 3]`.
- Test the middle value before dropping equal endpoints. The shared value may be the target.
- Rust uses `[lo, hi)` and reads the right endpoint at `hi-1`. This avoids assigning `hi = mid-1` when `mid` is 0, which would underflow an unsigned index.

## Self-check questions

> [!question]- Why can we discard both endpoints when all three checkpoints agree?
> The middle equality check already failed, so both endpoints also miss the target.

> [!question]- When does the algorithm lose the benefit of halving?
> When the checkpoints are equal in many rounds. Searching for 2 in an array of ones produces that behavior.

## References

- [LeetCode 81: Search in Rotated Sorted Array II](https://leetcode.com/problems/search-in-rotated-sorted-array-ii/)
