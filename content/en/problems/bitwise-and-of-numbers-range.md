---
title: "Bitwise AND of Numbers Range"
description: "AND every integer in a range without walking the range: the result is the leading bits both endpoints share, with the rest set to 0."
date: 2026-12-08
tags: [algorithms, neetcode, bit-manipulation]
type: problem
lc: 201
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/bitwise-and-of-numbers-range/
  - https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2
---

> [!tldr] Quick read
> - Given two numbers `left ≤ right`, the problem asks for the AND of **every** integer from `left` to `right`. The range can hold up to 2³¹ numbers, so walking it is out.
> - The result is the **common bit prefix** of `left` and `right`, followed by zeros. From the first bit where the two differ downward, every column is 0 at some point while counting from `left` up to `right`, so the AND clears all those columns.
> - To find the prefix: shift both numbers right until they are equal, count the shifts, then shift the shared part back. At most 31 rounds.
> - Another way: clear the lowest set bit of `right` until `right ≤ left`. Each clear removes one bit below the common prefix.
> - Brute force with an early stop at 0 still runs a long time when the two numbers share a high bit: the range [2²⁷, 2²⁸ − 1] holds 134 million numbers and takes about 120 ms. The two approaches above take a few microseconds.

> [!info] Context
> This is LeetCode problem 201, at [[en/posts/2026-12-01-neetcode-bit-manipulation|station MISC-08: Bit Manipulation]] on **the NeetCode Line: Mixed Techniques**. The other problems on this station read the bits of one or a few numbers. Here the question covers a whole range, and the trick is that only the two endpoints matter. You only need binary numbers and the AND and shift operations.

> [!abstract]- Quick glossary for this post (click to open)
> - **Bitwise AND** (`&`): a bit column is 1 in the result when both numbers have 1 there, otherwise 0. For many numbers, a column stays 1 only when **every** number has 1 in it.
> - **Shift right** (`>> 1`): drop the lowest bit and move the remaining bits down one column. **Shift left** (`<< k`): append k zeros.
> - [[en/concepts/common-bit-prefix|Common Bit Prefix]] is this problem's technique: the AND of the whole range keeps only the leading bits where `left` and `right` agree.
> - [[en/concepts/clear-lowest-set-bit|Clearing the lowest set bit]] is the operation `x & (x − 1)`, first met in [[en/problems/number-of-1-bits|Number of 1 Bits]].
> - [[en/concepts/fixed-width-bits|Fixed-width words]]: the numbers here fit in a signed 32-bit word, so `right + 1` can overflow.

## Picture it first: an electricity meter running through a stretch

An electricity meter counts in binary, and each dial is one bit column. It runs from reading `left` to reading `right`. The meter reader only wants to know: **which dials show 1 for the whole stretch**, never once flipping to 0?

The dials on the left, where `left` and `right` already agree, never change: the meter never runs far enough to reach them. The first dial where the two readings differ has certainly flipped, and every dial to its right flips constantly. A dial that has flipped was 0 at some moment.

| Everyday life | Concept |
|---|---|
| The meter running from one reading to another | The range `[left, right]` |
| One dial of the meter | One bit column |
| A dial that shows 1 for the whole stretch | A column still 1 after ANDing every number |
| The dials on the left that never change | The common bit prefix |
| The first dial where the two readings differ | The highest bit where `left` and `right` differ |
| The dials to its right, flipping constantly | The columns that are certainly 0 |

```mermaid
flowchart TB
  A["left = 5 = 101<br/>right = 7 = 111"]
  B["Shift right once:<br/>10 and 11, still differ"]
  C["Shift right twice:<br/>1 and 1, now equal"]
  D["Common prefix is 1,<br/>shift left twice"]
  E["Result 100 = 4"]
  A --> B --> C --> D --> E
```

## The problem: AND a whole range of integers

Given two integers `left` and `right` with 0 ≤ left ≤ right ≤ 2³¹ − 1, return the bitwise AND of every integer from `left` to `right`, both included. [Original problem, LeetCode 201](https://leetcode.com/problems/bitwise-and-of-numbers-range/)

My own example: the range [12, 15] holds `1100, 1101, 1110, 1111`. The leading two bits `11` are shared by all four numbers, and the last two bits are 0 somewhere. The AND is `1100 = 12`.

I used to think ANDing one number at a time and stopping once the result hits 0 was fast enough, since the AND of many numbers usually reaches 0 very early. That holds for the range [1, 2³¹ − 1]: `1 & 2` is already 0. But in [2³⁰, 2³¹ − 1] every number has bit 30, so the result never reaches 0 and the loop has to go through more than a billion numbers.

## How it works

### Why the two endpoints are enough

Let b be the highest bit where `left` and `right` differ. Since `left < right`, column b holds 0 in `left` and 1 in `right`. The bits above b are the same.

- **Every bit above b stays.** Each number in the range lies between `left` and `right`, so it has the same leading bits. The AND keeps them.
- **Bit b and every bit below it become 0.** Column b is already 0 in `left`. For each column c < b, the number `P·2^(b+1) + 2^b` (the shared prefix, bit b set, every bit below b equal to 0) lies in the range: it is greater than `left` because `left` has 0 in column b, and no greater than `right` because `right` has 1 in column b. This number has 0 in every column below b.

So the result is the common prefix followed by zeros. This is [[en/concepts/common-bit-prefix|Common Bit Prefix]].

### Approach 1: brute force with an early stop

AND `left, left + 1, …, right` in turn, stopping once the result is 0. Time is O(right − left) in the worst case, which means up to 2³¹ steps. Memory is O(1).

The loop must stop on `i == right`, not `i <= right`. When `right = 2³¹ − 1`, the `i++` after the last number overflows to the negative −2³¹ in Java, Go `int32` and C, so `i <= right` is still true. Without an early stop the loop runs forever. With one, the result is ANDed with −2³¹ (only the sign bit set), drops to 0, and the function wrongly returns 0.

### Approach 2: shift until equal

Shift `left` and `right` right together. Each shift drops the lowest column. Once the two numbers are equal, what remains is the common prefix, and the shift count is the number of columns dropped. Shift the prefix left by the same amount to put it back in place, and the dropped columns become 0.

At most 31 shifts, so O(log right) time and O(1) memory.

### Approach 3: clear the lowest set bit of right

Repeat `right = right & (right − 1)` until `right ≤ left`. This operation [[en/concepts/clear-lowest-set-bit|clears the lowest set bit]] of `right`.

Why it stops at the right place: while `right > left`, `right` still has at least one set bit at or below column b, and its lowest set bit lies below the common prefix. Clearing it does not touch the prefix. Once every bit below the prefix is cleared, `right` is exactly the prefix followed by zeros, and that value is no greater than `left`.

The number of rounds equals the number of set bits of `right` below the prefix, at most 31.

| i | right (binary) | right > left = 9 (1001)? |
|---|---|---|
| 0 | 1111 = 15 | yes, clear the lowest set bit |
| 1 | 1110 = 14 | yes |
| 2 | 1100 = 12 | yes |
| 3 | 1000 = 8 | no, stop |

The range [9, 15] gives 8: the two numbers share only the leading bit `1`.

| Approach | Time | Extra memory |
|---|---|---|
| Brute force, stop at 0 | O(right − left) | O(1) |
| Shift until equal | O(log right), ≤ 31 rounds | O(1) |
| Clear the lowest set bit | O(set bits of right), ≤ 31 rounds | O(1) |

### Measurement: brute force against the common prefix

The measurement in `solution.ts` on Node 24 uses the range [2ᵏ, 2ᵏ⁺¹ − 1]. Every number in it has bit k, so the result never reaches 0 and brute force has to go all the way:

| k | Numbers in range | Brute force | Shift until equal |
|---|---|---|---|
| 20 | 1,048,576 | 1.4 ms | under 0.001 ms |
| 24 | 16,777,216 | 15.0 ms | 0.001 ms |
| 27 | 134,217,728 | 120.8 ms | 0.001 ms |

Brute-force time grows exactly with the length of the range. At k = 30, the problem's limit, it has to go through more than a billion numbers.

## Runnable example

[TypeScript](../code/neetcode-bitwise-and-of-numbers-range/solution.ts) · [Python](../code/neetcode-bitwise-and-of-numbers-range/solution.py) · [Go](../code/neetcode-bitwise-and-of-numbers-range/solution.go) · [Java](../code/neetcode-bitwise-and-of-numbers-range/solution.java) · [JavaScript](../code/neetcode-bitwise-and-of-numbers-range/solution.js) · [PHP](../code/neetcode-bitwise-and-of-numbers-range/solution.php) · [Rust](../code/neetcode-bitwise-and-of-numbers-range/solution.rs)

```ts
// Approach 1: brute force. AND every number from left to right in turn, stopping early once the result is 0.
// The loop stops on i === right instead of i <= right, so it never computes right + 1.
function rangeBitwiseAndBrute(left: number, right: number): number {
    let acc = left
    for (let i = left; i !== right && acc !== 0; ) {
        i++
        acc &= i
    }
    return acc
}

// Approach 2: common prefix. Shift both numbers right until they are equal,
// count the shifts, then shift the shared part back into place.
function rangeBitwiseAnd(left: number, right: number): number {
    let shift = 0
    while (left !== right) {
        left >>>= 1
        right >>>= 1
        shift++
    }
    return left << shift
}

// Approach 3: clear the lowest set bit of right until right is no longer greater than left.
function rangeBitwiseAndKernighan(left: number, right: number): number {
    while (right > left) right &= right - 1
    return right
}
```

```python
# Approach 1: brute force. AND every number from left to right in turn, stopping early once the result is 0.
def range_bitwise_and_brute(left: int, right: int) -> int:
    acc = left
    i = left
    while i != right and acc != 0:
        i += 1
        acc &= i
    return acc


# Approach 2: common prefix. Shift both numbers right until they are equal,
# count the shifts, then shift the shared part back into place.
def range_bitwise_and(left: int, right: int) -> int:
    shift = 0
    while left != right:
        left >>= 1
        right >>= 1
        shift += 1
    return left << shift


# Approach 3: clear the lowest set bit of right until right is no longer greater than left.
def range_bitwise_and_kernighan(left: int, right: int) -> int:
    while right > left:
        right &= right - 1
    return right
```

```go
// Approach 1: brute force. AND every number from left to right in turn, stopping early once the result is 0.
// Stop on i == right instead of i <= right: with int32, right + 1 overflows to a negative number.
func rangeBitwiseAndBrute(left, right int32) int32 {
	acc := left
	for i := left; i != right && acc != 0; {
		i++
		acc &= i
	}
	return acc
}

// Approach 2: common prefix. Shift both numbers right until they are equal,
// count the shifts, then shift the shared part back into place.
func rangeBitwiseAnd(left, right int32) int32 {
	shift := 0
	for left != right {
		left >>= 1
		right >>= 1
		shift++
	}
	return left << shift
}

// Approach 3: clear the lowest set bit of right until right is no longer greater than left.
func rangeBitwiseAndKernighan(left, right int32) int32 {
	for right > left {
		right &= right - 1
	}
	return right
}
```

```java
// Approach 1: brute force. AND every number from left to right in turn, stopping early once the result is 0.
// Stop on i == right instead of i <= right: right + 1 overflows to a negative number when right = Integer.MAX_VALUE.
static int rangeBitwiseAndBrute(int left, int right) {
    int acc = left;
    for (int i = left; i != right && acc != 0; ) {
        i++;
        acc &= i;
    }
    return acc;
}

// Approach 2: common prefix. Shift both numbers right until they are equal,
// count the shifts, then shift the shared part back into place.
static int rangeBitwiseAnd(int left, int right) {
    int shift = 0;
    while (left != right) {
        left >>= 1;
        right >>= 1;
        shift++;
    }
    return left << shift;
}

// Approach 3: clear the lowest set bit of right until right is no longer greater than left.
static int rangeBitwiseAndKernighan(int left, int right) {
    while (right > left) right &= right - 1;
    return right;
}
```

```js
// Approach 1: brute force. AND every number from left to right in turn, stopping early once the result is 0.
// The loop stops on i === right instead of i <= right, so it never computes right + 1.
function rangeBitwiseAndBrute(left, right) {
    let acc = left
    for (let i = left; i !== right && acc !== 0; ) {
        i++
        acc &= i
    }
    return acc
}

// Approach 2: common prefix. Shift both numbers right until they are equal,
// count the shifts, then shift the shared part back into place.
function rangeBitwiseAnd(left, right) {
    let shift = 0
    while (left !== right) {
        left >>>= 1
        right >>>= 1
        shift++
    }
    return left << shift
}

// Approach 3: clear the lowest set bit of right until right is no longer greater than left.
function rangeBitwiseAndKernighan(left, right) {
    while (right > left) right &= right - 1
    return right
}
```

```php
// Approach 1: brute force. AND every number from left to right in turn, stopping early once the result is 0.
function rangeBitwiseAndBrute(int $left, int $right): int {
    $acc = $left;
    for ($i = $left; $i !== $right && $acc !== 0; ) {
        $i++;
        $acc &= $i;
    }
    return $acc;
}

// Approach 2: common prefix. Shift both numbers right until they are equal,
// count the shifts, then shift the shared part back into place.
function rangeBitwiseAnd(int $left, int $right): int {
    $shift = 0;
    while ($left !== $right) {
        $left >>= 1;
        $right >>= 1;
        $shift++;
    }
    return $left << $shift;
}

// Approach 3: clear the lowest set bit of right until right is no longer greater than left.
function rangeBitwiseAndKernighan(int $left, int $right): int {
    while ($right > $left) $right &= $right - 1;
    return $right;
}
```

```rust
// Approach 1: brute force. AND every number from left to right in turn, stopping early once the result is 0.
// Stop on i == right: `left..=right` is also safe, but `i <= right; i += 1` overflows at i32::MAX.
fn range_bitwise_and_brute(left: i32, right: i32) -> i32 {
    let mut acc = left;
    let mut i = left;
    while i != right && acc != 0 {
        i += 1;
        acc &= i;
    }
    acc
}

// Approach 2: common prefix. Shift both numbers right until they are equal,
// count the shifts, then shift the shared part back into place.
fn range_bitwise_and(mut left: i32, mut right: i32) -> i32 {
    let mut shift = 0;
    while left != right {
        left >>= 1;
        right >>= 1;
        shift += 1;
    }
    left << shift
}

// Approach 3: clear the lowest set bit of right until right is no longer greater than left.
fn range_bitwise_and_kernighan(left: i32, mut right: i32) -> i32 {
    while right > left {
        right &= right - 1;
    }
    right
}
```

Each file checks 10 cases. Nine fixed cases cover [5, 7], [0, 0], [1, 2³¹ − 1], a range holding only 2³¹ − 1, [12, 15], [16, 31], [6, 7], [2³⁰, 2³¹ − 1] and [2³¹ − 3, 2³¹ − 1]. The last one makes brute force run right up to the 32-bit limit. Brute force runs only on ranges shorter than 2²⁸ numbers, 2²⁰ numbers in Python and PHP. The tenth case generates 300 random ranges with the same Park-Miller generator in every language, and requires all three approaches to agree. The result in all seven languages:

```text
10/10 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurement above:

```text
k=20: 1048576 numbers, brute force 1.4 ms; common prefix 0.000 ms; match: true
k=24: 16777216 numbers, brute force 15.0 ms; common prefix 0.001 ms; match: true
k=27: 134217728 numbers, brute force 120.8 ms; common prefix 0.001 ms; match: true
```

## Misconceptions and common traps

- **Brute force with an early stop is enough.** It is fast only when the result reaches 0 early. When the endpoints share a high bit, as in [2³⁰, 2³¹ − 1], it goes through more than a billion numbers.
- **The loop `for (i = left; i <= right; i++)` when right = 2³¹ − 1.** In Java, `i++` after `Integer.MAX_VALUE` becomes −2³¹, so the condition stays true. The loop runs forever, or for [2³¹ − 3, 2³¹ − 1] stops early and returns 0 instead of 2³¹ − 4. Rust's debug build panics on the overflow. The code here stops on `i == right`.
- **Thinking the result is `left & right`.** For [5, 7], `5 & 7 = 5`, but the answer is 4 because 6 = `110` clears bit 0. The endpoints only tell you the prefix, not the columns below it.
- **Thinking a column survives when `left` and `right` both have 1 there.** Wrong for the columns below the first differing bit. In [9, 15], column 0 is 1 in both, but 10 = `1010` has 0 there.
- **Stopping the clearing loop on `right == left`.** It may never be equal: for [9, 15], `right` goes 15 → 14 → 12 → 8 and jumps past 9. The right condition is `right > left`.
- **JavaScript: `>>` versus `>>>`.** Bitwise operators on `number` work on signed 32-bit values. Every number in this problem is below 2³¹, so `>>` is still correct, but the code uses `>>>` so it does not depend on the sign bit.

## Self-check questions

> [!question]- What is the AND of the range [26, 30]? Find it by shifting.
> 26 = `11010`, 30 = `11110`. One shift: `1101` and `1111`. Two: `110` and `111`. Three: `11` and `11`, equal. The prefix is `11`; shifting it left 3 times gives `11000 = 24`.

> [!question]- Why does the number `P·2^(b+1) + 2^b` always lie in the range?
> It has exactly the shared prefix P, bit b set and every bit below b equal to 0. `left` has the same prefix but bit b is 0, so it is smaller. `right` has the same prefix and bit b is 1, so it is not smaller than this number.

> [!question]- If left = 0, what is the result, and how many rounds does the shifting approach take?
> The result is always 0, since 0 is in the range. The shifting approach runs until `right` reaches 0, which takes as many rounds as `right` has bits. You can add `if (left === 0) return 0`, but you don't need to.

> [!question]- What if the AND becomes an OR over the whole range?
> It is symmetric: the common prefix stays, and the columns from bit b down become 1, because every column is 1 at some point. The result is `right | (2^(b+1) − 1)`, with b the highest bit where the two numbers differ.

## References

- [LeetCode 201: Bitwise AND of Numbers Range](https://leetcode.com/problems/bitwise-and-of-numbers-range/)
- [Sean Eron Anderson: Bit Twiddling Hacks, Kernighan's way of counting bits](https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan)
- [Java Language Specification §15.18.2: integer addition overflow](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
