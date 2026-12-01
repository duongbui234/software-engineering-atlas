---
title: "Counting Bits"
description: "Count set bits for a range by reusing the shifted prefix's count and adding the last bit."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: beginner
draft: false
type: problem
lc: 338
lang: en
sources:
  - https://leetcode.com/problems/counting-bits/
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift
---

> [!tldr] Quick read
> - Counting each number from scratch by reading the lowest bit and shifting right takes Θ(n log n) iterations as n grows.
> - `count[i] = count[i >> 1] + (i & 1)`. The shifted prefix has a smaller index than i, so its count is already in the array.
> - Fill each slot from 1 to n once. This takes Θ(n + 1) time including slot 0 and O(1) extra space beyond the result.

> [!info] Context
> This is LeetCode 338, part of [[en/posts/2026-12-01-neetcode-bit-manipulation|station MISC-08: Bit Manipulation]] on **the NeetCode line: Mixed Techniques**. In [[en/problems/number-of-1-bits|Number of 1 Bits]], I counted one row of lights. This time I have an entire ledger, and rows that share a prefix can reuse the same count. You only need arrays, loops, and the lowest bit.

> [!abstract]- Quick glossary for this post (click to open)
> - The **lowest bit** is the rightmost position. `i & 1` reads its value, either 0 or 1.
> - `i >> 1` drops the lowest bit, equivalent to taking the whole part of `i / 2` for nonnegative i.
> - A **recurrence** computes a value from entries with smaller indices.
> - **Dynamic programming** here means keeping completed counts so later entries can reuse them.

## Picture it first: a ledger of lights

The ledger already shows two lit bulbs for the row `110`. To fill in `1101`, I take those two lights and add one at the end. The row `1100` starts from the same count and adds zero.

| Everyday life | Concept |
|---|---|
| Drop the last bulb and look up the prefix | `count[i >> 1]` |
| Add one if the last bulb is lit | `i & 1` |
| Write the updated count on a new row | [[en/concepts/bit-count-recurrence\|Bit Count Recurrence]] |

```mermaid
flowchart TB
  A["Fill slot 13<br/>1101"] --> B["Drop the last bit<br/>110 remains, or 6"]
  B --> C["Read slot 6<br/>Two set bits"]
  C --> D["Add the last bit, 1<br/>Write 3 in slot 13"]
```

## The problem: build a table from 0 through n

Given an integer `0 ≤ n ≤ 100,000`, create an array with `n + 1` entries. Entry i stores the number of set bits in i. For n = 6, the result is `[0, 1, 1, 2, 1, 2, 2]`. The solution must count bits without a built-in popcount function. [Original LeetCode 338 problem](https://leetcode.com/problems/counting-bits/)

## How it works

### Direct approach: scan each number

For each i, put a copy of i in a working variable. Add the rightmost bit to entry i and shift the working variable one place. Repeat until it reaches zero. In the range from 1 to n, values at or above n/2 make up at least half the inputs. Each has Θ(log n) bits as n grows. The total number of scan steps is Θ(n log n).

### Fill the table using the known prefix

Every i has the form `2q + r`, where `q = i >> 1` and `r = i & 1`. In binary, i appends bit r at the right of the representation of q. The number of set bits in i equals the count for q plus r. For every positive i, q is smaller than i. When I fill the array from left to right, the answer for q is already there. Entry 0 is the base case and has value 0.

| i | Binary | Look up | Last bit | Result |
|---|---|---|---|---|
| 6 | `110` | 3 | 0 | 2 |
| 7 | `111` | 3 | 1 | 3 |
| 8 | `1000` | 4 | 0 | 1 |

Both approaches allocate Θ(n + 1) space for the result and use O(1) auxiliary variables. The recurrence takes Θ(n + 1) time because every entry needs a fixed amount of work. When n = 0, both only initialize entry 0. I counted iterations in Node.js for n = 100,000. The bit-by-bit scan enters its inner loop 1,568,946 times. The recurrence fills the 100,000 entries after the base case, with one lookup and one update apiece. These counts describe loop work. Elapsed time is a separate measurement.

## Runnable example

[TypeScript](../code/neetcode-counting-bits/counts.ts) · [Python](../code/neetcode-counting-bits/counts.py) · [Go](../code/neetcode-counting-bits/counts.go) · [Java](../code/neetcode-counting-bits/counts.java) · [JavaScript](../code/neetcode-counting-bits/counts.js) · [PHP](../code/neetcode-counting-bits/counts.php) · [Rust](../code/neetcode-counting-bits/counts.rs)

```ts
function countBits(n: number): number[] {
  const counts = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    counts[i] = counts[i >>> 1] + (i & 1);
  }
  return counts;
}
```
```py
def count_bits(n: int) -> list[int]:
    counts = [0] * (n + 1)
    for i in range(1, n + 1):
        counts[i] = counts[i >> 1] + (i & 1)
    return counts
```
```go
func countBits(n int) []int {
	counts := make([]int, n+1)
	for i := 1; i <= n; i++ {
		counts[i] = counts[i>>1] + (i & 1)
	}
	return counts
}
```
```java
class Counts {
    static int[] countBits(int n) {
        int[] counts = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            counts[i] = counts[i >>> 1] + (i & 1);
        }
        return counts;
    }
}
```
```js
function countBits(n) {
  const counts = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    counts[i] = counts[i >>> 1] + (i & 1);
  }
  return counts;
}
```
```php
<?php

function countBits(int $n): array {
    $counts = array_fill(0, $n + 1, 0);
    for ($i = 1; $i <= $n; $i++) {
        $counts[$i] = $counts[$i >> 1] + ($i & 1);
    }
    return $counts;
}
```
```rust
fn count_bits(n: usize) -> Vec<i32> {
    let mut counts = vec![0; n + 1];
    for i in 1..=n {
        counts[i] = counts[i >> 1] + (i & 1) as i32;
    }
    counts
}
```

The tabs show the recurrence. Each downloadable file runs both methods on eight inputs from 0 to the upper bound of 100,000. It checks every entry against an independent value from a binary string or a library bit count. That comparison lives in the test harness. All seven files print:

```text
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Start filling at i = 1. For i = 0 the lookup index would still be zero, so the base entry needs initialization first.
- Fill in increasing order so the shifted prefix is available. An odd i adds 1, and an even i takes the prefix's count unchanged.
- TypeScript and JavaScript need to fill a newly allocated array with zeros so `counts[0]` has a value. Bitwise operators on `number` use 32-bit words, and the problem's upper bound of 100,000 fits the safe range for these operations. [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift)
- Rust indexes arrays with `usize` and casts the lowest bit to `i32`, the result's count type. Java and Go allocate integer arrays initialized to zero.

## Self-check questions

> [!question]- Why do 12 and 13 both look up entry 6?
> Shifting either `1100₂` or `1101₂` right gives `110₂`. They differ only at the lowest bit, so 13 has exactly one more set bit.

> [!question]- What would change if we only needed the number of set bits for one i?
> You can count directly on i as in Number of 1 Bits. The table pays off when the whole range is required.

## References

- Input bounds, the ban on popcount in the solution, and the linear-time follow-up. [LeetCode 338](https://leetcode.com/problems/counting-bits/)
- Zero-filling right shift for `number`. [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift)
