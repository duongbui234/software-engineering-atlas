---
title: "Number of 1 Bits"
description: "Count set bits by reading right to left or clearing exactly one set bit per iteration."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: beginner
draft: false
type: problem
lc: 191
lang: en
sources:
  - https://leetcode.com/problems/number-of-1-bits/
  - https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift
  - https://www.php.net/manual/en/language.operators.bitwise.php
---

> [!tldr] Quick read
> - Use `n & 1` to read the rightmost bit, then shift right one position. Each iteration processes one bit position.
> - `n & (n - 1)` clears exactly the lowest set bit when `n > 0`. Count the iterations until zero to find the number of set bits.
> - Both methods use O(1) extra space. Clearing bits takes fewer iterations when many zeros sit between the set bits.

> [!info] Context
> This is LeetCode 191, part of [[en/posts/2026-12-01-neetcode-bit-manipulation|station MISC-08: Bit Manipulation]] on **the NeetCode line: Mixed Techniques**. I picture the bits as a row of lights, each on or off. You only need binary numbers and loops.

> [!abstract]- Quick glossary for this post (click to open)
> - A **set bit** is a position with value 1. The **Hamming weight** counts those positions in the binary representation.
> - The **lowest bit** is the rightmost position. The **lowest set bit** is the first position containing 1 when you read from the right.
> - `&` is AND at each position. An output position is 1 when both inputs have 1 at that position.
> - For a nonnegative integer, shifting right one position is equivalent to dividing by two and dropping the fractional part.

## Picture it first: inspecting a row of lights

I can start at the right edge and tally each light that's on. I can also find the rightmost lit bulb, switch it off, and click a counter once. When the row is dark, the number of clicks equals the number of lights that were on at the start.

| Everyday life | Concept |
|---|---|
| Inspect every bulb from the right edge | Read `n & 1` and shift right |
| Switch off the rightmost lit bulb | [[en/concepts/clear-lowest-set-bit\|Clear the lowest set bit]] |
| The whole row is dark | `n = 0` |

```mermaid
flowchart TB
  A["101010<br/>Three lights on"] --> B["101000<br/>One switched off"]
  B --> C["100000<br/>Two switched off"]
  C --> D["000000<br/>Three switched off"]
```

## The problem: count the positions equal to 1

Given a positive integer `1 ≤ n ≤ 2³¹ − 1`, count the positions equal to 1 in its binary representation. For `42 = 101010₂`, three positions are lit, so the answer is 3. [Original LeetCode 191 problem](https://leetcode.com/problems/number-of-1-bits/)

## How it works

### Direct scan: read each bit

`n & 1` keeps the lowest bit because every other position in the mask 1 is zero. Add that value to the counter, then shift right one position. After each iteration, the counter holds the number of set bits visited so far, and `n` holds the unread portion. The loop stops once that portion is zero.

### Kernighan's method: clear the lowest set bit

Write `n` as a prefix, a set bit, and a run of trailing zeros. Subtracting 1 leaves the prefix alone, changes that set bit to 0, and turns the trailing zeros into ones. AND keeps the prefix and zeros out the rest. For example, `101010₂ & 101001₂ = 101000₂`. By the time the current result reaches zero, the number of clears equals the starting number of set bits. [Bit Twiddling Hacks](https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan)

| Method | Time as a function of the input | Extra space |
|---|---|---|
| Read and shift | Θ(b), with b the number of bits starting at the highest set bit | O(1) |
| Clear set bits | Θ(k), with k the number of set bits | O(1) |

Under the problem bound, b and k are both at most 31. I counted loop iterations in Node.js. For `2³⁰`, shifting did 31 iterations and clearing did 1. For `2³¹ − 1`, both did 31 because every bit in the representation is 1. These are iteration counts, and I did not measure elapsed time.

## Runnable example

[TypeScript](../code/neetcode-number-of-1-bits/weight.ts) · [Python](../code/neetcode-number-of-1-bits/weight.py) · [Go](../code/neetcode-number-of-1-bits/weight.go) · [Java](../code/neetcode-number-of-1-bits/weight.java) · [JavaScript](../code/neetcode-number-of-1-bits/weight.js) · [PHP](../code/neetcode-number-of-1-bits/weight.php) · [Rust](../code/neetcode-number-of-1-bits/weight.rs)

```ts
function hammingWeight(n: number): number {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}
```
```py
def hamming_weight(n: int) -> int:
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count
```
```go
func hammingWeight(n uint32) int {
	count := 0
	for n != 0 {
		n &= n - 1
		count++
	}
	return count
}
```
```java
class Weight {
    static int hammingWeight(int n) {
        int count = 0;
        while (n != 0) {
            n &= n - 1;
            count++;
        }
        return count;
    }
}
```
```js
function hammingWeight(n) {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}
```
```php
<?php

function hammingWeight(int $n): int {
    $count = 0;
    while ($n !== 0) {
        $n &= $n - 1;
        $count++;
    }
    return $count;
}
```
```rust
fn hamming_weight(mut n: u32) -> u32 {
    let mut count = 0;
    while n != 0 {
        n &= n - 1;
        count += 1;
    }
    count
}
```

The tabs show the function that clears set bits. Each downloadable file checks both methods on eight inputs, including zero to exercise the empty loop, the problem's upper bound, and a value with just one high bit set. All seven files print:

```text
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- The rightmost bit can be zero. The scan still has to shift again, as when reading `101010₂`.
- `n - 1` changes the entire suffix. The following AND preserves the high bits and clears exactly one set bit.
- TypeScript and JavaScript use `>>> 1` to shift right and fill the high end with zeros. On a 32-bit word with the high bit set, `>> 1` copies the sign bit. Java also offers both operators. Go and Rust use the unsigned types `uint32` and `u32`. Python and PHP use `>>` over the example's nonnegative domain. [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift) · [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19) · [PHP Manual](https://www.php.net/manual/en/language.operators.bitwise.php)
- For frequent counting outside this exercise, library methods include `Integer.bitCount`, `bits.OnesCount32`, `int.bit_count()`, and `u32::count_ones`. [Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#bitCount(int)) · [Go](https://pkg.go.dev/math/bits#OnesCount32) · [Python](https://docs.python.org/3/library/stdtypes.html#int.bit_count) · [Rust](https://doc.rust-lang.org/std/primitive.u32.html#method.count_ones)

## Self-check questions

> [!question]- Why does `100000₂` become zero after one AND with its predecessor?
> Its predecessor is `011111₂`. The two numbers share no position where both contain a 1.

> [!question]- For `1111₂`, how many iterations does each method need?
> Both take four iterations. One reads all four positions. The other clears all four set bits.

## References

- Positive input, upper bound, and the follow-up about frequent calls. [LeetCode 191](https://leetcode.com/problems/number-of-1-bits/)
- Counting by clearing the lowest set bit. [Bit Twiddling Hacks](https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan)
