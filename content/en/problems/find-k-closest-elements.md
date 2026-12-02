---
title: "Find K Closest Elements"
description: "Find the closest length-k window by binary-searching its start."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search]
type: problem
level: intermediate
draft: false
lc: 658
lang: en
sources:
  - https://leetcode.com/problems/find-k-closest-elements/
---

> [!tldr] Quick read
> - Rank by the pair `(distance to x, value)`. When distances tie, take the smaller value first.
> - A contiguous window of length `k` can hold the answer in the sorted array. Trimming the endpoints finds such a window.
> - Binary-search the window start. Compare **signed distances** at the endpoints to handle duplicate values and targets outside the array.

> [!info] Context
> LeetCode 658 belongs to [[en/posts/2026-11-23-neetcode-binary-search|station SRCH-01: Binary Search]] on **the NeetCode line: Search and Heaps**. I place a frame with exactly `k` slots over houses along a road. When two houses are equally far from the landmark, I prefer the lower number.

> [!abstract]- Quick glossary for this post (click to open)
> - A window of length `k` contains `k` adjacent elements.
> - A signed distance preserves direction. For example, `a[i]-x` is negative when the house is to the left of the landmark.
> - A monotone condition changes from true to false in only one direction.

## Picture it first: moving a two-slot frame

The house numbers are `[-3, -1, 1, 3, 5]`, the landmark is 0, and the frame has two slots. Sliding the frame one spot right lets one house leave and another enter. Those two houses are enough to compare the windows.

| Everyday life | Concept |
|---|---|
| Slide the frame by one house | Adjacent windows |
| Compare the house that leaves with the one that enters | Endpoints at `mid` and `mid+k` |
| Find the first place to stop | [[en/concepts/binary-search\|Binary search]] over window starts |

```mermaid
flowchart TB
  A["Window [-3, -1]"] --> B["Compare -3 and 1<br/>Move right"]
  B --> C["Window [-1, 1]"]
  C --> D["Compare -1 and 3<br/>Keep the window"]
```

## The problem: choose exactly k closest values

The array is nondecreasing and has between 1 and 10,000 elements. Array values and `x` range from −10,000 to 10,000. Choose `k` values with `1 <= k <= n`, prefer smaller values on ties, and return them in increasing order. The example above gives `[-1, 1]`. [Original problem](https://leetcode.com/problems/find-k-closest-elements/)

## How it works

### Rank all elements

Sort a copy by increasing distance, breaking ties by value. Take the first `k` entries and sort those by value. The comparison-based version takes O(n log n) time and O(n) extra space.

### Trim both ends

In a sorted interval, a value farthest from `x` is always at one of the endpoints. When `x` is inside, the distances increase from the landmark in both directions. When `x` is outside, the farther endpoint is also farthest from the landmark. Remove the farther endpoint, removing the right one on ties. Repeat n−k times. The array stays in order, so the result is a contiguous segment of length k. This uses O(n−k) decision steps, O(k) to copy the result, and O(1) working space beyond the result.

### Binary-search the start

The windows at `mid` and `mid+1` share k−1 slots. Moving right replaces `a[mid]` with `a[mid+k]`. Move when `x - a[mid] > a[mid+k] - x`, equivalently `2*x > a[mid] + a[mid+k]`. The sum on the right is nondecreasing as `mid` increases. Once moving right fails that test, the test fails for every later start. Find the first stopping position in `[0, n-k]`. On equality, keep the left window to favor the smaller value.

Time is O(log(n−k+1)+k) and working space is O(1) beyond the returned array. For the values 0 through 9,999 with `k=32` and `x=4,200`, the JavaScript version read 19,968 times when trimming and 60 times when using binary search. The count includes the 32 reads used to copy the output.

## Runnable example

Each language runs all three methods on seven cases. Cases include duplicates, equal distances, targets beyond either end, and `k=n`.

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
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Comparing absolute distances at the search boundary can stall on a distant run of repeats. For `[1, 1, 1, 9]`, `k=1`, `x=8`, a pair of ones has equal absolute distances even though the search needs to move right. The signed distances are 7 and −7, so the test still moves toward the answer.
- The upper boundary is `n-k`, the last valid start. During the loop `mid < hi`, so `a[mid+k]` is a valid array entry.
- JavaScript uses numeric comparators for both sorts. Go uses `slices.Clone` to give the returned window its own storage.

## Self-check questions

> [!question]- Why do you only compare two values when moving the window?
> The neighboring windows share k−1 slots. Only the leftmost value leaves and the value just after the window enters.

> [!question]- If k equals n, does the binary-search loop run?
> Both boundaries are 0, so the loop is skipped. The result is a copy of the entire array.

## References

- [LeetCode 658: Find K Closest Elements](https://leetcode.com/problems/find-k-closest-elements/)
