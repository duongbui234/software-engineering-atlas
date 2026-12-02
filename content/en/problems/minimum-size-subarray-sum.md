---
title: "Minimum Size Subarray Sum"
date: 2026-12-02
description: "Find the shortest qualifying subarray with a variable window, with prefix sums and binary search for comparison."
tags: [algorithms, neetcode, sliding-window]
draft: false
type: problem
level: intermediate
lc: 209
lang: en
sources:
  - https://leetcode.com/problems/minimum-size-subarray-sum/
---

> [!tldr] Quick read
> - Every value is positive, so growing the window increases its sum and shrinking it decreases the sum.
> - When the sum qualifies, record the length and move the left boundary. Repeat until the sum falls short to consider every shorter candidate with the same right endpoint.
> - Prefix sums increase strictly, so binary search can find the first right boundary that reaches the threshold.

> [!info] Context
> LeetCode 209 belongs to [[en/posts/2026-11-23-neetcode-sliding-window|station ARR-05 on sliding windows]] on **the NeetCode Arrays and Strings line**. I picture boxes with positive numbers of beads and want the fewest consecutive boxes that supply enough beads. You only need arrays and loops.

> [!abstract]- Quick glossary for this post (click to open)
> - A **subarray** is a contiguous sequence of elements.
> - A [[en/concepts/prefix-sum|Prefix Sum]] records the total of the elements before a position.
> - A [[en/concepts/window-invariant|Window Invariant]] is a property that stays true about the two boundaries and the data between them.

## Picture it first: take enough boxes

With `[2, 1, 5, 2, 3, 2]` and threshold 7, I first hold `[2, 1, 5]`. Dropping the leftmost box of 2 lowers the sum to 6. I add the next box of 2, then drop the box of 1 to leave `[5, 2]`, which qualifies exactly.

| Everyday life | Concept |
|---|---|
| Choose consecutive boxes | [[en/concepts/sliding-window\|Variable window]] |
| Record a total at each boundary | [[en/concepts/prefix-sum\|Prefix sum]] |
| Try dropping the first box once there is enough | Record the answer, then shrink the left boundary |

```mermaid
flowchart TB
  A["Hold 2, 1, 5<br/>Sum 8"] --> B["Drop 2, add next 2<br/>Sum 8"]
  B --> C["Drop 1<br/>Keep 5 and 2, sum 7"]
  C --> D["Record length 2"]
```

## The problem: find the shortest subarray that reaches the threshold

The array has 1 to 100,000 elements, each from 1 to 10,000, and `target` ranges from 1 to 10⁹. Find the shortest contiguous subarray whose sum is at least `target`. Return 0 if every subarray falls short. For example, `[5,5,5]` gives 3 for threshold 15 and 0 for threshold 16. [Original problem](https://leetcode.com/problems/minimum-size-subarray-sum/)

## How it works

### Pick a left endpoint and scan

For each left endpoint, accumulate a sum as the right endpoint advances. The first sum that qualifies gives the shortest subarray starting there, so that scan can stop. If every subarray falls short, every scan reaches the end. Time is O(n²) and extra space is O(1).

### Find the right boundary in the prefix array

Set `prefix[0]=0`, and let `prefix[r]` be the sum of the first r elements. The half-open range `[left,right)` has sum `prefix[right]-prefix[left]` and length `right-left`. Binary search from `left+1` for the first position with `prefix[right] ≥ prefix[left]+target`. Positive inputs make the prefix sums strictly increasing. The method takes O(n log n) time and O(n) space. The search boundary `n+1` marks an unsuccessful search and is never read as an element.

### Shrink from the left while the sum qualifies

Add `a[right]` to the window sum. While the sum reaches the threshold, update the best answer, subtract the left value and advance `left`. A discarded left endpoint already formed a valid subarray with an earlier right endpoint, so keeping it for any later right endpoint would only make the subarray longer. Once the sum falls short, removing another positive value can only lower it, so stop shrinking. Each element enters once and leaves at most once. Time is O(n) and extra space is O(1).

I counted operations on 2,000 ones with threshold 2,001. The direct scan makes 2,001,000 additions. Prefix search probes 17,974 entries in its searches, after 2,000 additions to build the prefix. The window makes 2,000 additions and performs no removals. These are operation counts rather than timings.

## Runnable example

Each file runs the three approaches on eight cases, including an exact threshold, no qualifying sum, a single qualifying value, and repeated shrinking. [TypeScript](../code/neetcode-minimum-size-subarray-sum/solution.ts) · [Python](../code/neetcode-minimum-size-subarray-sum/solution.py) · [Go](../code/neetcode-minimum-size-subarray-sum/solution.go) · [Java](../code/neetcode-minimum-size-subarray-sum/solution.java) · [JavaScript](../code/neetcode-minimum-size-subarray-sum/solution.js) · [PHP](../code/neetcode-minimum-size-subarray-sum/solution.php) · [Rust](../code/neetcode-minimum-size-subarray-sum/solution.rs).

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
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- One `if` for shrinking considers a single length at that right endpoint. A `while` also records shorter subarrays that still qualify.
- Using `> target` skips an exact match. Use `>=`.
- Negative values break monotonicity at the boundaries. For threshold 4 and `[3,-2,4]`, applying the loop unchanged misses `[4]`.
- Under the problem's limits, the sum is at most 10⁹ and `prefix[left]+target` is at most 2·10⁹, which fits a 32-bit `int`. Higher limits require wider types before addition in the Go, Java, and Rust versions.

## Self-check questions

> [!question]- Why does the prefix version use right-left and the window version use right-left+1?
> Prefix indices describe half-open boundaries. The window keeps two element indices, so both endpoints count.

> [!question]- Does removing the leftmost value help when the window sum is too small?
> The sum can only decrease because the value is positive. Advance the right endpoint to try another element.

## References

- [LeetCode 209: Minimum Size Subarray Sum](https://leetcode.com/problems/minimum-size-subarray-sum/)
