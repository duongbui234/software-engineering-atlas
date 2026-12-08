---
title: "Bit Manipulation"
description: "Nine NeetCode problems use bit positions to cancel pairs, count set bits, reverse a word, propagate a carry, keep a common prefix, and fill bits into free slots."
date: 2026-12-01T23:48:00+07:00
tags: [algorithms, neetcode, bits]
type: learn
level: intermediate
series: neetcode-misc
part: 8
draft: false
lang: en
sources:
  - https://leetcode.com/problems/single-number/
  - https://leetcode.com/problems/number-of-1-bits/
  - https://leetcode.com/problems/counting-bits/
  - https://leetcode.com/problems/reverse-bits/
  - https://leetcode.com/problems/missing-number/
  - https://leetcode.com/problems/sum-of-two-integers/
  - https://leetcode.com/problems/add-binary/
  - https://leetcode.com/problems/bitwise-and-of-numbers-range/
  - https://leetcode.com/problems/minimum-array-end/
  - https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR
---

> [!tldr] Quick read
> - XOR a value with itself and you get zero. Single Number uses this to cancel matching pairs, and Missing Number pairs observed values with the range that should be present.
> - `x & (x - 1)` clears the lowest set bit. Number of 1 Bits counts those clears. Counting Bits reuses the answer for the value after one clear.
> - Reverse Bits moves all 32 positions, including leading zeros. The same bit pattern can be read as signed or unsigned.
> - Sum of Two Integers splits addition into two parts. XOR produces a partial sum, and AND followed by a left shift produces the carry. Each round pushes the carry into a higher bit.
> - Three extra NeetCode 250 problems reuse those columns in other ways. Add Binary does column addition on strings longer than any machine word. Bitwise AND of Numbers Range keeps only the common prefix of the range's two ends. Minimum Array End keeps the 1 bits of `x` and spreads `n - 1` over its 0 bits.

> [!info] Context
> This is the final station on [[en/series/neetcode-misc|the NeetCode line: Mixed Techniques]], after [[en/posts/2026-12-01-neetcode-arithmetic|station MISC-07: Arithmetic]]. I reuse the graph paper from the last station, this time with a 0 or a 1 in each square. You need loops, arrays, and the ability to read powers of two.

> [!abstract]- Quick glossary for this post (click to open)
> - The **least significant bit** is the rightmost bit, with a weight of 1. Bit `k`, counted from zero, has weight `2^k` when read as unsigned.
> - **AND** (`&`) sets a bit when both input bits are 1. **OR** sets it when at least one is 1. **XOR** (`^` in the examples) sets it when exactly one is 1.
> - [[en/concepts/xor-cancellation|XOR Cancellation]] uses `x ^ x = 0` to eliminate pairs of equal values.
> - [[en/concepts/clear-lowest-set-bit|Clear Lowest Set Bit]] applies `x & (x - 1)` to a positive integer.
> - The [[en/concepts/bit-count-recurrence|Bit Count Recurrence]] reuses a result for a smaller bit pattern to count the current one.
> - [[en/concepts/fixed-width-bits|Fixed-Width Bits]] keeps a set number of positions. The numeric type determines how to read the highest bit.
> - [[en/concepts/bitwise-carry|Bitwise Carry]] finds carries with AND and moves them up a position with a left shift.

## Picture it first: a row of black and white cards

I lay out two rows of cards on the paper. A black card is 1, and a white card is 0. Overlay the rows and XOR leaves a black card in each column that had exactly one. A column with two black cards sends one black card left, since two units there equal one unit in the next column. On the same paper I can count the black cards, reuse a count from another row, or move every card to a new row in reverse order.

| Everyday life | Concept |
|---|---|
| Overlay two identical rows and cancel every column | [[en/concepts/xor-cancellation\|XOR Cancellation]] |
| Lift the rightmost black card | [[en/concepts/clear-lowest-set-bit\|Clear Lowest Set Bit]] |
| Add one to a count from a known row | [[en/concepts/bit-count-recurrence\|Bit Count Recurrence]] |
| Reverse the cards over all 32 positions | [[en/concepts/fixed-width-bits\|Fixed-Width Bits]] |
| Two black cards in a column send one card left | [[en/concepts/bitwise-carry\|Bitwise Carry]] |

```mermaid
flowchart TB
  A["Line up<br/>the columns"]
  B["Read, move, or join<br/>each column"]
  C["Keep the result<br/>the next step uses"]
  A --> B --> C
```

## The problem: what does the representation need to retain?

I used to think converting a number to a binary string would take care of the hard part. The string `"110"` shows the bits in 6, but Reverse Bits also needs the 29 leading zeros. Single Number needs the parity of each value's occurrence count, and Sum of Two Integers needs to know where carries remain. Keeping only what the next step uses can fit the state into a few machine words.

## How it works

### Anchor problem Sum of Two Integers: form a partial sum, then move the carry

For two bits in the same column, XOR gives the digit to write and AND tells us whether to carry a 1 to the left. This works because `0 + 0`, `1 + 0`, and `0 + 1` fit in a single bit, while `1 + 1 = 10₂`. For a 32-bit word, each iteration turns `(a, b)` into `(a XOR b, (a & b) << 1)`, using the old pair for both expressions. Their sum stays the same modulo `2^32`. If the new carry has a set bit, its lowest set bit is above the old carry's lowest set bit. The carry disappears after at most 32 iterations.

| Step | Partial sum | Carry still to add |
|---|---|---|
| Start with 7 and 1 | `0111` | `0001` |
| Carry from bit 0 | `0110` | `0010` |
| Carry from bit 1 | `0100` | `0100` |
| Carry from bit 2 | `0000` | `1000` |
| Incorporate the final bit | `1000` | `0000` |

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/neetcode-bit-manipulation/carry-chain.en.html" title="Trace the carry when adding 7 and 1" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> The carry moves from bit 0 to bit 3 before it joins the sum.</span><a href="../diagrams/neetcode-bit-manipulation/carry-chain.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

The diagram uses four columns to make the carry easy to follow, with `1000` read as unsigned 8. The problem adds two values in `[-1000, 1000]`, so their result fits in a signed 32-bit integer. The Python and 64-bit PHP versions enforce that width with the mask `0xFFFFFFFF`. If bit 31 is set, the pattern `v` represents `v - 2^32`. The expression `~(v ^ mask)` computes that value using bit operations.

### What state does each problem reuse?

| Problem | Enough information for the next step |
|---|---|
| [[en/problems/single-number\|Single Number]] | A running XOR. Each duplicate pair cancels. |
| [[en/problems/number-of-1-bits\|Number of 1 Bits]] | The remaining pattern after clearing the lowest set bit and the number of clears so far. |
| [[en/problems/counting-bits\|Counting Bits]] | The result table through the previous index. The station version adds 1 to the bit count for `i & (i - 1)`. |
| [[en/problems/reverse-bits\|Reverse Bits]] | The output pattern assembled so far and the number of positions still to move. |
| [[en/problems/missing-number\|Missing Number]] | The XOR of `0..n` and the XOR of the observed values, folded into one variable. |
| [[en/problems/sum-of-two-integers\|Sum of Two Integers]] | The partial sum and the carry still to add. |
| [[en/problems/add-binary\|Add Binary]] | Two indexes moving back from the end of both strings, and a carry of 0 or 1. Write `sum & 1`, carry `sum >> 1`. |
| [[en/problems/bitwise-and-of-numbers-range\|Bitwise AND of Numbers Range]] | The number of right shifts so far. Shift both ends of the range until they are equal; what is left is the common prefix, then shift it back. |
| [[en/problems/minimum-array-end\|Minimum Array End]] | The result being built and the part of `n - 1` not yet placed. Each 0 bit of `x`, from low to high, takes the next bit of `n - 1`. |

**Cancel pairs.** XOR is commutative and associative, with 0 as its identity. We can group matching values without sorting. In Missing Number, `[4,1,0,3]` is checked against `0..4`. Start at 4 and XOR both the index and the value in each iteration. The present values cancel, leaving 2. Both problems use O(n) time and O(1) extra space.

**Clear one set bit.** Subtracting 1 from `101100₂` clears the lowest set bit and sets the two zero bits to its right. The bits to its left stay the same. AND with the original value gives `101000₂`. The counting loop takes exactly `k` iterations for a word with `k` set bits. For the range from 0 to n, `j = i & (i - 1)` is less than `i`, so `counts[j]` is already available. Filling each entry once takes O(n) time and O(n) space for the output.

**Reverse the full width.** At every iteration, append the input's rightmost bit to the output after shifting it left. After exactly `W` iterations, bit `k` has moved to position `W-1-k`. The value 6 has bits 2 and 1 set, so its 32-bit reversal sets bits 29 and 30, which represents 1,610,612,736. This takes O(W) time and O(1) extra space, with `W = 32` here.

**Three extra problems.** Add Binary is the anchor problem's addition when the numbers are up to 10,000 bits long, too wide for a machine word. It goes back to [[en/concepts/carry-propagation|carrying]] column by column on strings. The XOR-and-AND loop still runs on bit arrays, but a long carry chain makes it cost O(n²). In Bitwise AND of Numbers Range, every bit below the common prefix of `left` and `right` changes at least once within the range, so it becomes 0 in the AND. Besides shifting, the problem can also be solved by clearing the lowest set bit: keep clearing low bits of `right` until it is no longer greater than `left`. Minimum Array End goes the other way: the 1 bits of `x` must appear in every element, so only the 0 bits of `x` are left for counting from 0 to `n - 1`. The three problem pages have their own code.

## Runnable example

Each version checks 16 cases for the first six problems in the table, including a negative singleton, missing values at both ends of the range, a count table for zero, a reversal with only the lowest bit set, and a carry chain from adding `-1` and `1`. Reversing 1 demonstrates a full-width pattern outside the problem's even-input constraint. The Java test reads the result pattern as unsigned for that case.

Download [TypeScript](../code/neetcode-bit-manipulation/station.ts), [Python](../code/neetcode-bit-manipulation/station.py), [Go](../code/neetcode-bit-manipulation/station.go), [Java](../code/neetcode-bit-manipulation/station.java), [JavaScript](../code/neetcode-bit-manipulation/station.js), [PHP](../code/neetcode-bit-manipulation/station.php), or [Rust](../code/neetcode-bit-manipulation/station.rs).

```ts
import { deepStrictEqual, strictEqual } from "node:assert";

function singleNumber(nums: number[]): number {
  let result = 0;
  for (const n of nums) result ^= n;
  return result;
}

function missingNumber(nums: number[]): number {
  let result = nums.length;
  for (let i = 0; i < nums.length; i++) result ^= i ^ nums[i];
  return result;
}

function hammingWeight(n: number): number {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}

function countBits(n: number): number[] {
  const counts = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) counts[i] = 1 + counts[i & (i - 1)];
  return counts;
}

function reverseBits(n: number): number {
  let result = 0;
  for (let i = 0; i < 32; i++) {
    result = (result << 1) | (n & 1);
    n >>>= 1;
  }
  return result >>> 0;
}

function getSum(a: number, b: number): number {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;
    b = carry;
  }
  return a;
}

strictEqual(singleNumber([4, -7, 8, 4, 8]), -7);
strictEqual(singleNumber([0, 6, 6]), 0);
strictEqual(missingNumber([4, 1, 0, 3]), 2);
strictEqual(missingNumber([1]), 0);
strictEqual(missingNumber([0]), 1);
strictEqual(hammingWeight(44), 3);
strictEqual(hammingWeight(2147483647), 31);
strictEqual(hammingWeight(0), 0);
deepStrictEqual(countBits(5), [0, 1, 1, 2, 1, 2]);
deepStrictEqual(countBits(0), [0]);
strictEqual(reverseBits(6), 1610612736);
strictEqual(reverseBits(1), 2147483648);
strictEqual(reverseBits(0), 0);
strictEqual(getSum(7, 1), 8);
strictEqual(getSum(-1, 1), 0);
strictEqual(getSum(-28, -3), -31);
console.log("16/16 ca đúng");
```
```py
MASK = 0xFFFFFFFF
SIGN = 0x80000000


def single_number(nums):
    result = 0
    for n in nums:
        result ^= n
    return result


def missing_number(nums):
    result = len(nums)
    for i, n in enumerate(nums):
        result ^= i ^ n
    return result


def hamming_weight(n):
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count


def count_bits(n):
    counts = [0] * (n + 1)
    for i in range(1, n + 1):
        counts[i] = 1 + counts[i & (i - 1)]
    return counts


def reverse_bits(n):
    result = 0
    for _ in range(32):
        result = (result << 1) | (n & 1)
        n >>= 1
    return result


def get_sum(a, b):
    a &= MASK
    b &= MASK
    while b:
        carry = ((a & b) << 1) & MASK
        a ^= b
        b = carry
    return ~(a ^ MASK) if a & SIGN else a


assert single_number([4, -7, 8, 4, 8]) == -7
assert single_number([0, 6, 6]) == 0
assert missing_number([4, 1, 0, 3]) == 2
assert missing_number([1]) == 0
assert missing_number([0]) == 1
assert hamming_weight(44) == 3
assert hamming_weight(2147483647) == 31
assert hamming_weight(0) == 0
assert count_bits(5) == [0, 1, 1, 2, 1, 2]
assert count_bits(0) == [0]
assert reverse_bits(6) == 1610612736
assert reverse_bits(1) == 2147483648
assert reverse_bits(0) == 0
assert get_sum(7, 1) == 8
assert get_sum(-1, 1) == 0
assert get_sum(-28, -3) == -31
print("16/16 ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
)

func singleNumber(nums []int32) int32 {
	var result int32
	for _, n := range nums {
		result ^= n
	}
	return result
}

func missingNumber(nums []int) int {
	result := len(nums)
	for i, n := range nums {
		result ^= i ^ n
	}
	return result
}

func hammingWeight(n uint32) int {
	count := 0
	for n != 0 {
		n &= n - 1
		count++
	}
	return count
}

func countBits(n int) []int {
	counts := make([]int, n+1)
	for i := 1; i <= n; i++ {
		counts[i] = 1 + counts[i&(i-1)]
	}
	return counts
}

func reverseBits(n uint32) uint32 {
	var result uint32
	for i := 0; i < 32; i++ {
		result = (result << 1) | (n & 1)
		n >>= 1
	}
	return result
}

func getSum(a, b int32) int32 {
	for b != 0 {
		carry := (a & b) << 1
		a ^= b
		b = carry
	}
	return a
}

func main() {
	cases := []bool{
		singleNumber([]int32{4, -7, 8, 4, 8}) == -7,
		singleNumber([]int32{0, 6, 6}) == 0,
		missingNumber([]int{4, 1, 0, 3}) == 2,
		missingNumber([]int{1}) == 0,
		missingNumber([]int{0}) == 1,
		hammingWeight(44) == 3,
		hammingWeight(2147483647) == 31,
		hammingWeight(0) == 0,
		slices.Equal(countBits(5), []int{0, 1, 1, 2, 1, 2}),
		slices.Equal(countBits(0), []int{0}),
		reverseBits(6) == 1610612736,
		reverseBits(1) == 2147483648,
		reverseBits(0) == 0,
		getSum(7, 1) == 8,
		getSum(-1, 1) == 0,
		getSum(-28, -3) == -31,
	}
	for i, passed := range cases {
		if !passed {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.Arrays;

class Station {
    static int singleNumber(int[] nums) {
        int result = 0;
        for (int n : nums) result ^= n;
        return result;
    }

    static int missingNumber(int[] nums) {
        int result = nums.length;
        for (int i = 0; i < nums.length; i++) result ^= i ^ nums[i];
        return result;
    }

    static int hammingWeight(int n) {
        int count = 0;
        while (n != 0) {
            n &= n - 1;
            count++;
        }
        return count;
    }

    static int[] countBits(int n) {
        int[] counts = new int[n + 1];
        for (int i = 1; i <= n; i++) counts[i] = 1 + counts[i & (i - 1)];
        return counts;
    }

    static int reverseBits(int n) {
        int result = 0;
        for (int i = 0; i < 32; i++) {
            result = (result << 1) | (n & 1);
            n >>>= 1;
        }
        return result;
    }

    static int getSum(int a, int b) {
        while (b != 0) {
            int carry = (a & b) << 1;
            a ^= b;
            b = carry;
        }
        return a;
    }

    public static void main(String[] args) {
        boolean[] cases = {
            singleNumber(new int[]{4, -7, 8, 4, 8}) == -7,
            singleNumber(new int[]{0, 6, 6}) == 0,
            missingNumber(new int[]{4, 1, 0, 3}) == 2,
            missingNumber(new int[]{1}) == 0,
            missingNumber(new int[]{0}) == 1,
            hammingWeight(44) == 3,
            hammingWeight(2147483647) == 31,
            hammingWeight(0) == 0,
            Arrays.equals(countBits(5), new int[]{0, 1, 1, 2, 1, 2}),
            Arrays.equals(countBits(0), new int[]{0}),
            reverseBits(6) == 1610612736,
            Integer.toUnsignedLong(reverseBits(1)) == 2147483648L,
            reverseBits(0) == 0,
            getSum(7, 1) == 8,
            getSum(-1, 1) == 0,
            getSum(-28, -3) == -31
        };
        for (int i = 0; i < cases.length; i++) {
            if (!cases[i]) throw new AssertionError("case " + (i + 1));
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import { deepStrictEqual, strictEqual } from "node:assert";

function singleNumber(nums) {
  let result = 0;
  for (const n of nums) result ^= n;
  return result;
}

function missingNumber(nums) {
  let result = nums.length;
  for (let i = 0; i < nums.length; i++) result ^= i ^ nums[i];
  return result;
}

function hammingWeight(n) {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}

function countBits(n) {
  const counts = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) counts[i] = 1 + counts[i & (i - 1)];
  return counts;
}

function reverseBits(n) {
  let result = 0;
  for (let i = 0; i < 32; i++) {
    result = (result << 1) | (n & 1);
    n >>>= 1;
  }
  return result >>> 0;
}

function getSum(a, b) {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;
    b = carry;
  }
  return a;
}

strictEqual(singleNumber([4, -7, 8, 4, 8]), -7);
strictEqual(singleNumber([0, 6, 6]), 0);
strictEqual(missingNumber([4, 1, 0, 3]), 2);
strictEqual(missingNumber([1]), 0);
strictEqual(missingNumber([0]), 1);
strictEqual(hammingWeight(44), 3);
strictEqual(hammingWeight(2147483647), 31);
strictEqual(hammingWeight(0), 0);
deepStrictEqual(countBits(5), [0, 1, 1, 2, 1, 2]);
deepStrictEqual(countBits(0), [0]);
strictEqual(reverseBits(6), 1610612736);
strictEqual(reverseBits(1), 2147483648);
strictEqual(reverseBits(0), 0);
strictEqual(getSum(7, 1), 8);
strictEqual(getSum(-1, 1), 0);
strictEqual(getSum(-28, -3), -31);
console.log("16/16 ca đúng");
```
```php
<?php

const MASK = 0xFFFFFFFF;
const SIGN = 0x80000000;

function singleNumber(array $nums): int {
    $result = 0;
    foreach ($nums as $n) $result ^= $n;
    return $result;
}

function missingNumber(array $nums): int {
    $result = count($nums);
    foreach ($nums as $i => $n) $result ^= $i ^ $n;
    return $result;
}

function hammingWeight(int $n): int {
    $count = 0;
    while ($n !== 0) {
        $n &= $n - 1;
        $count++;
    }
    return $count;
}

function countBits(int $n): array {
    $counts = array_fill(0, $n + 1, 0);
    for ($i = 1; $i <= $n; $i++) $counts[$i] = 1 + $counts[$i & ($i - 1)];
    return $counts;
}

function reverseBits(int $n): int {
    $result = 0;
    for ($i = 0; $i < 32; $i++) {
        $result = ($result << 1) | ($n & 1);
        $n >>= 1;
    }
    return $result;
}

function getSum(int $a, int $b): int {
    $a &= MASK;
    $b &= MASK;
    while ($b !== 0) {
        $carry = (($a & $b) << 1) & MASK;
        $a ^= $b;
        $b = $carry;
    }
    return ($a & SIGN) !== 0 ? ~($a ^ MASK) : $a;
}

$cases = [
    singleNumber([4, -7, 8, 4, 8]) === -7,
    singleNumber([0, 6, 6]) === 0,
    missingNumber([4, 1, 0, 3]) === 2,
    missingNumber([1]) === 0,
    missingNumber([0]) === 1,
    hammingWeight(44) === 3,
    hammingWeight(2147483647) === 31,
    hammingWeight(0) === 0,
    countBits(5) === [0, 1, 1, 2, 1, 2],
    countBits(0) === [0],
    reverseBits(6) === 1610612736,
    reverseBits(1) === 2147483648,
    reverseBits(0) === 0,
    getSum(7, 1) === 8,
    getSum(-1, 1) === 0,
    getSum(-28, -3) === -31,
];
foreach ($cases as $i => $passed) {
    if (!$passed) throw new RuntimeException('case ' . ($i + 1));
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn single_number(nums: &[i32]) -> i32 {
    nums.iter().fold(0, |result, &n| result ^ n)
}

fn missing_number(nums: &[usize]) -> usize {
    let mut result = nums.len();
    for (i, &n) in nums.iter().enumerate() {
        result ^= i ^ n;
    }
    result
}

fn hamming_weight(mut n: u32) -> u32 {
    let mut count = 0;
    while n != 0 {
        n &= n - 1;
        count += 1;
    }
    count
}

fn count_bits(n: usize) -> Vec<u32> {
    let mut counts = vec![0; n + 1];
    for i in 1..=n {
        counts[i] = 1 + counts[i & (i - 1)];
    }
    counts
}

fn reverse_bits(mut n: u32) -> u32 {
    let mut result = 0;
    for _ in 0..32 {
        result = (result << 1) | (n & 1);
        n >>= 1;
    }
    result
}

fn get_sum(a: i32, b: i32) -> i32 {
    let (mut a, mut b) = (a as u32, b as u32);
    while b != 0 {
        let carry = (a & b) << 1;
        a ^= b;
        b = carry;
    }
    a as i32
}

fn main() {
    assert_eq!(single_number(&[4, -7, 8, 4, 8]), -7);
    assert_eq!(single_number(&[0, 6, 6]), 0);
    assert_eq!(missing_number(&[4, 1, 0, 3]), 2);
    assert_eq!(missing_number(&[1]), 0);
    assert_eq!(missing_number(&[0]), 1);
    assert_eq!(hamming_weight(44), 3);
    assert_eq!(hamming_weight(2147483647), 31);
    assert_eq!(hamming_weight(0), 0);
    assert_eq!(count_bits(5), vec![0, 1, 1, 2, 1, 2]);
    assert_eq!(count_bits(0), vec![0]);
    assert_eq!(reverse_bits(6), 1610612736);
    assert_eq!(reverse_bits(1), 2147483648);
    assert_eq!(reverse_bits(0), 0);
    assert_eq!(get_sum(7, 1), 8);
    assert_eq!(get_sum(-1, 1), 0);
    assert_eq!(get_sum(-28, -3), -31);
    println!("16/16 ca đúng");
}
```

```text
16/16 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- XOR tracks odd and even occurrence counts. A value that occurs three times contributes exactly as if it occurred once. Single Number relies on the problem's multiplicity guarantee.
- The lowest set bit is cleared by `x & (x - 1)`. Replacing AND with XOR sets every position that changed during subtraction.
- In bit reversal, stopping when the unread input becomes 0 skips shifts that move already copied bits into high positions. The value `110₂` reverses to `011₂` over three bits, while this problem uses 32 bits.
- Bit operators on JavaScript and TypeScript `Number` values work at 32-bit width. Use `>>> 0` to get the unsigned interpretation. Python integers have arbitrary precision, so the carry loop needs a mask. The PHP sample uses 64-bit integers, which hold the mask and the shifted carry before masking.
- The addition identity is used at a fixed width here. Inputs outside the problem's range may overflow when the result is read as signed. To signal overflow, add an explicit policy such as the previous station's [[en/concepts/overflow-guard|overflow guard]].

## Self-check questions

> [!question]- Why does Missing Number initialize the XOR to n?
> The loop only visits indices 0 through n−1, while the reference range includes n. Starting at n puts that value on the reference side exactly once.

> [!question]- Why is `counts[i & (i - 1)]` already available?
> The AND clears a set bit, so the new index is smaller than i. Filling left to right means the smaller entry is ready.

> [!question]- Why calculate the carry before updating the partial sum?
> AND uses the columns that have two set bits in the old operands. The XOR update clears those columns in the partial sum.

> [!question]- Does reading `0x80000000` as unsigned change its bits?
> The bits stay the same. As signed, that pattern represents −2³¹. As unsigned, it represents 2³¹.

## References

- Original prompts and constraints. [Single Number](https://leetcode.com/problems/single-number/), [Number of 1 Bits](https://leetcode.com/problems/number-of-1-bits/), [Counting Bits](https://leetcode.com/problems/counting-bits/), [Reverse Bits](https://leetcode.com/problems/reverse-bits/), [Missing Number](https://leetcode.com/problems/missing-number/), [Sum of Two Integers](https://leetcode.com/problems/sum-of-two-integers/), [Add Binary](https://leetcode.com/problems/add-binary/), [Bitwise AND of Numbers Range](https://leetcode.com/problems/bitwise-and-of-numbers-range/), [Minimum Array End](https://leetcode.com/problems/minimum-array-end/).
- The lowest-set-bit operation for counting bits. [Sean Eron Anderson, Bit Twiddling Hacks](https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan).
- Bit width, shifts, and signed representations. [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR), [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19), [Go Specification](https://go.dev/ref/spec#Integer_operators), [Python Built-in Types](https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types), [PHP Bitwise Operators](https://www.php.net/manual/en/language.operators.bitwise.php), [Rust u32](https://doc.rust-lang.org/std/primitive.u32.html).
