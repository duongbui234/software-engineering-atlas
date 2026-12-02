---
title: "Sqrt(x)"
description: "Find the integer square root with binary search and test candidates using integer division."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search]
type: problem
level: beginner
draft: false
lc: 69
sources:
  - https://leetcode.com/problems/sqrtx/
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-number-type
  - https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations
  - https://go.dev/ref/spec#Arithmetic_operators
  - https://docs.oracle.com/javase/specs/jls/se16/html/jls-15.html#jls-15.17.2
  - https://www.php.net/manual/en/function.intdiv.php
  - https://doc.rust-lang.org/reference/expressions/operator-expr.html
lang: en
---

> [!tldr] Quick read
> - The answer is the greatest integer `m` for which `m × m ≤ x`.
> - For `m > 0`, test `m ≤ floor(x / m)` to avoid overflowing a product in the middle of the search range.
> - If `mid` fits, keep it with `lo = mid`. Round `mid` up so the range shrinks even when it contains just two numbers.

> [!info] Context
> LeetCode 69 belongs to [[en/posts/2026-11-23-neetcode-binary-search-answer|station SRCH-02: Binary Search on the Answer]] on the NeetCode Search and Heaps line. Here I can find the side of a square with integer division and comparison.

> [!abstract]- Quick glossary for this post (click to open)
> - **Integer square root** is the square root rounded down.
> - **Last true** is the right boundary of `true … true false … false`. See [[en/concepts/monotonic-predicate|monotonic predicate]].
> - **Upper midpoint** is the larger of the two middle integers when the interval has an even number of elements.

## Picture it first: tiling a square patio

I have 31 tiles. A square with side 5 uses 25 tiles, while side 6 needs 36. Once side 6 exceeds the supply, every longer side does too. I need the boundary between the two regions.

| Everyday life | Concept |
|---|---|
| Tiles in stock | Input `x` |
| Side length to try | Candidate `m` |
| Longest side the tiles can cover | Last true in [[en/concepts/search-on-the-answer\|search on the answer]] |

```mermaid
flowchart TB
  A["Start with 31 tiles"] --> B["Side 5 uses 25 tiles"]
  B --> C["Side 6 needs 36 tiles"]
  C --> D["Longest side is 5"]
```

## The problem: find an integer side length

Given an integer `x` in `[0, 2³¹ − 1]`, find the nonnegative integer `r` such that `r × r ≤ x < (r + 1) × (r + 1)`. For example, `x = 17` gives `4` because 16 fits and 25 exceeds the limit. I use arithmetic and avoid built-in square root and exponent functions. [Original problem](https://leetcode.com/problems/sqrtx/)

## How it works

### Try each side length

Start with side 0. Test `root + 1`, increase `root` if it fits, and stop at the first side that exceeds the limit. Squares increase over the nonnegative integers, so one failure rules out every larger side. This takes `r + 1` tests, O(1 + √x) time, and O(1) auxiliary space.

### Binary search for the last true value

For `m > 0`, divide both sides of `m × m ≤ x` by `m` and round the right side down. Since `m` is an integer, the equivalent test is `m ≤ floor(x / m)`. Division keeps the calculation within the input's magnitude, even when the initial midpoint is much larger than 46,340.

Maintain the invariant that the answer belongs to the closed range `[lo, hi]`. Initially `lo = 0` fits and `hi = x` is at least the answer. While `lo < hi`, set `mid = lo + ceil((hi − lo) / 2)`, which ensures `lo < mid ≤ hi` and `mid ≥ 1`. If `mid` fits, the answer is at least `mid`, so keep it with `lo = mid`. If `mid` exceeds the limit, set `hi = mid − 1`. The range shrinks either way. When the endpoints meet, the remaining number is the answer.

This takes O(log(x + 1)) tests for `x ≥ 1` and O(1) auxiliary space. For `x = 0`, the loop never runs. I counted tests in the Python version for `x = 2,147,483,647`: the scan used 46,341 tests including its final failure, and binary search used 31. Both returned 46,340.

## Runnable example

All seven files compare both methods on ten cases, including 0, 1, numbers next to a perfect square, and the largest supported input.

[TypeScript](../code/neetcode-sqrtx/solution.ts) · [Python](../code/neetcode-sqrtx/solution.py) · [Go](../code/neetcode-sqrtx/solution.go) · [Java](../code/neetcode-sqrtx/solution.java) · [JavaScript](../code/neetcode-sqrtx/solution.js) · [PHP](../code/neetcode-sqrtx/solution.php) · [Rust](../code/neetcode-sqrtx/solution.rs)

```ts
import { strictEqual } from "node:assert";

function linearSqrt(x: number): number {
  let root = 0;
  while (root + 1 <= Math.floor(x / (root + 1))) root++;
  return root;
}

function integerSqrt(x: number): number {
  let lo = 0;
  let hi = x;
  while (lo < hi) {
    const mid = lo + Math.ceil((hi - lo) / 2);
    if (mid <= Math.floor(x / mid)) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

const cases = [
  [0, 0], [1, 1], [2, 1], [15, 3], [16, 4], [17, 4],
  [123456789, 11111], [2147395599, 46339], [2147395600, 46340], [2147483647, 46340],
];
for (const [x, expected] of cases) {
  strictEqual(linearSqrt(x), expected);
  strictEqual(integerSqrt(x), expected);
}
console.log(cases.length + "/" + cases.length + " ca đúng");
```
```py
def linear_sqrt(x):
    root = 0
    while root + 1 <= x // (root + 1):
        root += 1
    return root


def integer_sqrt(x):
    lo, hi = 0, x
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        if mid <= x // mid:
            lo = mid
        else:
            hi = mid - 1
    return lo


cases = [
    (0, 0), (1, 1), (2, 1), (15, 3), (16, 4), (17, 4),
    (123456789, 11111), (2147395599, 46339), (2147395600, 46340), (2147483647, 46340),
]
for x, expected in cases:
    assert linear_sqrt(x) == integer_sqrt(x) == expected, x
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import "fmt"

func linearSqrt(x int) int {
	root := 0
	for root+1 <= x/(root+1) {
		root++
	}
	return root
}

func integerSqrt(x int) int {
	lo, hi := 0, x
	for lo < hi {
		gap := hi - lo
		mid := lo + gap/2 + gap%2
		if mid <= x/mid {
			lo = mid
		} else {
			hi = mid - 1
		}
	}
	return lo
}

func main() {
	cases := [][2]int{
		{0, 0}, {1, 1}, {2, 1}, {15, 3}, {16, 4}, {17, 4},
		{123456789, 11111}, {2147395599, 46339}, {2147395600, 46340}, {2147483647, 46340},
	}
	for _, test := range cases {
		x, expected := test[0], test[1]
		if linearSqrt(x) != expected || integerSqrt(x) != expected {
			panic(fmt.Sprintf("x=%d, expected %d", x, expected))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
class Main {
    static int linearSqrt(int x) {
        int root = 0;
        while (root + 1 <= x / (root + 1)) {
            root++;
        }
        return root;
    }

    static int integerSqrt(int x) {
        int lo = 0;
        int hi = x;
        while (lo < hi) {
            int gap = hi - lo;
            int mid = lo + gap / 2 + gap % 2;
            if (mid <= x / mid) {
                lo = mid;
            } else {
                hi = mid - 1;
            }
        }
        return lo;
    }

    public static void main(String[] args) {
        int[][] cases = {
            {0, 0}, {1, 1}, {2, 1}, {15, 3}, {16, 4}, {17, 4},
            {123456789, 11111}, {2147395599, 46339}, {2147395600, 46340}, {2147483647, 46340},
        };
        for (int[] test : cases) {
            int x = test[0];
            int expected = test[1];
            if (linearSqrt(x) != expected || integerSqrt(x) != expected) {
                throw new AssertionError(x);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import { strictEqual } from "node:assert";

function linearSqrt(x) {
  let root = 0;
  while (root + 1 <= Math.floor(x / (root + 1))) root++;
  return root;
}

function integerSqrt(x) {
  let lo = 0;
  let hi = x;
  while (lo < hi) {
    const mid = lo + Math.ceil((hi - lo) / 2);
    if (mid <= Math.floor(x / mid)) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

const cases = [
  [0, 0], [1, 1], [2, 1], [15, 3], [16, 4], [17, 4],
  [123456789, 11111], [2147395599, 46339], [2147395600, 46340], [2147483647, 46340],
];
for (const [x, expected] of cases) {
  strictEqual(linearSqrt(x), expected);
  strictEqual(integerSqrt(x), expected);
}
console.log(cases.length + "/" + cases.length + " ca đúng");
```
```php
<?php

function linearSqrt(int $x): int
{
    $root = 0;
    while ($root + 1 <= intdiv($x, $root + 1)) {
        $root++;
    }
    return $root;
}

function integerSqrt(int $x): int
{
    $lo = 0;
    $hi = $x;
    while ($lo < $hi) {
        $gap = $hi - $lo;
        $mid = $lo + intdiv($gap, 2) + $gap % 2;
        if ($mid <= intdiv($x, $mid)) {
            $lo = $mid;
        } else {
            $hi = $mid - 1;
        }
    }
    return $lo;
}

$cases = [
    [0, 0], [1, 1], [2, 1], [15, 3], [16, 4], [17, 4],
    [123456789, 11111], [2147395599, 46339], [2147395600, 46340], [2147483647, 46340],
];
foreach ($cases as [$x, $expected]) {
    if (linearSqrt($x) !== $expected || integerSqrt($x) !== $expected) {
        throw new RuntimeException("x=$x");
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn linear_sqrt(x: i32) -> i32 {
    let mut root = 0;
    while root + 1 <= x / (root + 1) {
        root += 1;
    }
    root
}

fn integer_sqrt(x: i32) -> i32 {
    let (mut lo, mut hi) = (0, x);
    while lo < hi {
        let gap = hi - lo;
        let mid = lo + gap / 2 + gap % 2;
        if mid <= x / mid {
            lo = mid;
        } else {
            hi = mid - 1;
        }
    }
    lo
}

fn main() {
    let cases = [
        (0, 0),
        (1, 1),
        (2, 1),
        (15, 3),
        (16, 4),
        (17, 4),
        (123456789, 11111),
        (2147395599, 46339),
        (2147395600, 46340),
        (2147483647, 46340),
    ];
    for (x, expected) in cases {
        assert_eq!(linear_sqrt(x), expected, "x={x}");
        assert_eq!(integer_sqrt(x), expected, "x={x}");
    }
    println!("{0}/{0} ca đúng", cases.len());
}
```

```text
10/10 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Updating `lo = mid` with a midpoint rounded down gets stuck at `[4, 5]` if `mid = 4` fits. The upper midpoint gives `5` and makes progress.
- Java, Go, and Rust can compute the upper midpoint as `lo + gap / 2 + gap % 2` for `gap = hi − lo`. The formula `(gap + 1) / 2` can overflow a signed 32-bit integer when `gap = 2³¹ − 1`. See [[en/concepts/midpoint-overflow|midpoint overflow]].
- Python uses `//` and PHP uses `intdiv`. TypeScript and JavaScript use `Math.floor(x / mid)` and `Math.ceil(gap / 2)`. The problem's 32-bit input range is small enough to round the quotient correctly. For values beyond the exact integer range of `Number`, use `BigInt` with integer division.
- If you call the predicate on its own, handle `m = 0` before dividing. This loop only tests `mid > 0`.

## Self-check questions

> [!question]- For x = 63, why does testing 8 rule out all sides of length 8 or more?
> `floor(63 / 8) = 7`, so 8 fails. Squares increase over the nonnegative integers, so larger sides fail too.

> [!question]- Why does x = 0 avoid division by zero?
> Both endpoints start at 0. The loop stops immediately and returns 0.

## References

- [LeetCode 69, Sqrt(x)](https://leetcode.com/problems/sqrtx/)
- [ECMAScript Number type](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-number-type)
- [Python arithmetic operators](https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations)
- [Go arithmetic operators](https://go.dev/ref/spec#Arithmetic_operators)
- [Java division](https://docs.oracle.com/javase/specs/jls/se16/html/jls-15.html#jls-15.17.2)
- [PHP intdiv](https://www.php.net/manual/en/function.intdiv.php)
- [Rust operators and overflow](https://doc.rust-lang.org/reference/expressions/operator-expr.html)
