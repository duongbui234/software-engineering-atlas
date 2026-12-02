---
title: "Contains Duplicate II"
date: 2026-12-02
description: "Find a duplicate within index distance k using the last seen index or a sliding hash set."
tags: [algorithms, neetcode, sliding-window]
draft: false
type: problem
level: beginner
lc: 219
lang: en
sources:
  - https://leetcode.com/problems/contains-duplicate-ii/
---

> [!tldr] Quick read
> - An eligible pair has distinct indices, equal values, and distance at most k.
> - The last-index map keeps the most recent occurrence because it is closest to the current position.
> - A sliding set holds at most k prior indices immediately before the lookup and then admits the current one.

> [!info] Context
> LeetCode 219 belongs to [[en/posts/2026-11-23-neetcode-sliding-window|station ARR-05 on sliding windows]] on **the NeetCode Arrays and Strings line**. I picture consecutive badge scans at a gate and ask whether a badge came back too soon. You only need arrays, loops, and set membership.

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/last-seen-index|Last-seen Index]] is the most recent position for each value.
> - A [[en/concepts/sliding-window|Sliding Window]] holds a contiguous range of the input.
> - A [[en/concepts/hash-set|Hash Set]] tests membership in O(1) average time.

## Picture it first: a badge log

An attendant can reread the last k scans, record only the latest scan for each badge, or keep the badges from the last k scans in memory. For `[7, -2, 7]` and k equal to 2, badge 7 at scan 2 matches scan 0 right at the allowed boundary.

| Everyday life | Concept |
|---|---|
| Reread up to k lines | Scan all possible partner indices |
| Record each badge’s latest scan | [[en/concepts/last-seen-index\|Last-index map]] |
| Discard old badges before checking | [[en/concepts/sliding-window\|Window of prior indices]] |

```mermaid
flowchart TB
  A["Read badge 7 at index 2"] --> B["Keep indices 0 and 1"]
  B --> C["Badge 7 is at index 0"]
  C --> D["Distance 2 is valid"]
```

## The problem: bound the distance between occurrences

The array has 1 to 100,000 integers in `[-10⁹, 10⁹]`, and k is in `[0, 100,000]`. Check whether two distinct indices hold the same value and are at most k apart. `[6, 1, 4, 6]` gives `true` for k equal to 3 and `false` for k equal to 2. [Original problem](https://leetcode.com/problems/contains-duplicate-ii/)

## How it works

### Rescan the last k positions

At i, compare `a[i]` with each element in `[max(0,i-k), i-1]`. Every eligible pair is considered once from its right endpoint. Worst-case time is O(n(1+min(n,k))), including k equal to 0. Extra space is O(1).

### Keep the most recent index

If `last[x]=j` before processing x at i, every older occurrence of x has `j' ≤ j`, so `i-j' ≥ i-j`. Checking j is sufficient. Query the map before writing i, or read the previous value returned by the write as Java and Rust do. Average time is O(n), and space is O(u), where u is the number of distinct values seen.

### Maintain an index window with a set

Before checking at i, remove `a[i-k-1]` if that index exists. The remaining keys represent `[max(0,i-k),i-1]`. If x is already present, return `true`. Otherwise, insert x. Before termination each value in the active range has only one representative. If two copies had shared the range, the second insertion would already have returned `true`, so removal by value is sufficient. Average time is O(n). Space is O(min(n,k+1)), including the moment after inserting the current value.

I counted operations with 10,000 distinct values and k equal to 100. The rescan performs 994,950 comparisons. The last-index map performs 10,000 lookups and holds 10,000 keys. The sliding set peaks at 101 keys. These are operation and storage counts. Runtime depends on the implementation.

## Runnable example

Each file runs all three approaches against eight cases, including k equal to 0, duplicates exactly on and outside the boundary, and negative values. [TypeScript](../code/neetcode-contains-duplicate-ii/solution.ts) · [Python](../code/neetcode-contains-duplicate-ii/solution.py) · [Go](../code/neetcode-contains-duplicate-ii/solution.go) · [Java](../code/neetcode-contains-duplicate-ii/solution.java) · [JavaScript](../code/neetcode-contains-duplicate-ii/solution.js) · [PHP](../code/neetcode-contains-duplicate-ii/solution.php) · [Rust](../code/neetcode-contains-duplicate-ii/solution.rs).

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
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Removing index `i-k` before checking loses pairs exactly on the boundary. The expired index is `i-k-1`.
- In JavaScript, `if (last.get(x))` misses index 0. Compare with `undefined` as the example does.
- Rust uses unsigned indices. The rescan computes its left boundary with `saturating_sub` so i can safely be smaller than k.

## Self-check questions

> [!question]- Why are two adjacent equal values invalid when k is zero?
> The indices must be distinct, so their smallest possible distance is 1.

> [!question]- When would removing a value require frequency counts?
> If the algorithm kept multiple copies of a value in the window, removing one copy would have to leave the key for the others.

## References

- [LeetCode 219: Contains Duplicate II](https://leetcode.com/problems/contains-duplicate-ii/)
