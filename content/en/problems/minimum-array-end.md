---
title: "Minimum Array End"
description: "Build an increasing array of n numbers whose AND is exactly x, with the smallest last element: keep the set bits of x and write n − 1 into its free 0 bits."
date: 2026-12-08
tags: [algorithms, neetcode, bit-manipulation]
type: problem
lc: 3133
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/minimum-array-end/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_OR
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt
  - https://www.felixcloutier.com/x86/pdep
---

> [!tldr] Quick read
> - We need a strictly increasing array of n positive integers whose AND over the whole array is exactly x, with the smallest possible last element. The problem asks only for that last element.
> - For the AND to equal x, **every** element must contain all the set bits of x. Only the columns where x has 0 are free, and the numbers that "contain x", in increasing order, are exactly x with 0, 1, 2, … written into the free columns.
> - So the answer is x with **n − 1 written into the 0 bits of x**, from the low end up. The best array is the n smallest numbers containing x, starting from x itself.
> - The jump `cur = (cur + 1) | x` also reaches the next number correctly, but takes n steps: with n = 10⁸ it costs anywhere from a few hundred milliseconds to over a second. The deposit visits at most 53 columns.
> - The answer can exceed 2³²: with n = 100 and x = 2²⁶ − 1, the answer is 6,710,886,399. JavaScript must use `BigInt`, Java uses `long`.

> [!info] Context
> This is LeetCode problem 3133, at [[en/posts/2026-12-01-neetcode-bit-manipulation|station MISC-08: Bit Manipulation]] on **the NeetCode Line: Mixed Techniques**. The other problems on this station read the bits of numbers they are given. Here I have to build numbers, and the trick is to treat the 0 bits of x as a separate counter. You only need binary numbers and the AND, OR and shift operations.

> [!abstract]- Quick glossary for this post (click to open)
> - **Bitwise AND** (`&`): a column stays 1 when every number has 1 there. **OR** (`|`): a column is 1 when at least one number has 1 there.
> - **a contains x**: every set bit of x is also a set bit of a, that is `a & x == x`.
> - **Free column**: a column where x has a 0 bit. A number containing x may set it to 0 or 1 freely.
> - [[en/concepts/bit-deposit|Bit Deposit]] is this problem's technique: spread the bits of a counter into the columns a mask leaves free.
> - [[en/concepts/fixed-width-bits|Fixed-width words]]: the answer needs 64 bits, while JavaScript's bitwise operators on `number` work on only 32 bits.

## Picture it first: a ticket printer with pre-stamped boxes

A ticket printer prints a row of boxes on each ticket, each box 0 or 1. A few boxes are **pre-stamped with 1** on every ticket: that is the signature of the print run. The other boxes are left blank and serve as a counter. The first ticket writes 0 into the blank boxes, the second writes 1, the third writes 2, and so on in binary, from the lowest blank box up.

Every ticket carries the full signature, so stacking all the tickets (AND) keeps the stamped boxes at 1. The first ticket has all 0s in the blank boxes, so those boxes drop to 0. To find the number on ticket n, just write n − 1 into the blank boxes.

| Everyday life | Concept |
|---|---|
| A box pre-stamped on every ticket | A set bit of x |
| A blank box used as a counter | A free column, where x has 0 |
| Ticket k (counting from 0) | The k-th smallest number containing x |
| Writing k into the blank boxes | Writing the bits of k into the free columns |
| Stacking all tickets, a box stays 1 only if all are 1 | The AND of the whole array |
| The number on the last ticket | The answer, writing n − 1 |

```mermaid
flowchart TB
  A["x = 9 = 1001<br/>n = 6, write n − 1 = 5 = 101"]
  B["Free columns, low to high:<br/>columns 1, 2, 4, 5, ..."]
  C["Bit 0 of 5 is 1:<br/>set column 1"]
  D["Bit 1 of 5 is 0:<br/>column 2 stays 0"]
  E["Bit 2 of 5 is 1:<br/>set column 4"]
  F["Result 11011 = 27"]
  A --> B --> C --> D --> E --> F
```

## The problem: an increasing array with a given AND

Given two integers n and x, 1 ≤ n, x ≤ 10⁸, build an array `nums` of n positive integers, strictly increasing (`nums[i] < nums[i + 1]`), whose bitwise AND over all elements is exactly x. Return the smallest possible value of `nums[n − 1]`. [Original problem, LeetCode 3133](https://leetcode.com/problems/minimum-array-end/)

My own example: n = 4, x = 2 = `010`. The numbers containing x, in order, are `010, 011, 110, 111`, that is 2, 3, 6, 7. The answer is 7.

I used to think the answer was `x + n − 1`: start at x and keep adding 1. For x = 4, n = 3 that does give 6. But for x = 7, n = 2, the next number 8 = `1000` contains no bit of 7, and the AND of `7, 8` is 0. The smallest number above 7 that contains 7 is `1111 = 15`.

## How it works

### Why writing n − 1 is enough

- **Every element must contain x.** If one element misses a set bit of x, the AND of the whole array misses it too.
- **The numbers containing x, in increasing order, are a counter in the free columns.** A number containing x is fully determined by its bits in the free columns. Comparing two numbers that contain x is the same as comparing what they hold in the free columns, because the fixed columns are identical. So the k-th smallest number containing x (counting from 0) is x with k written into the free columns.
- **The best array is the n smallest numbers containing x.** A strictly increasing array of n numbers containing x has a last element no smaller than the (n − 1)-th smallest number containing x. Choosing exactly the n smallest makes the first element x itself, which has 0 in every free column, so the AND is exactly x.

This is [[en/concepts/bit-deposit|Bit Deposit]]. x86 processors have a dedicated `PDEP` instruction that does it on 64 bits.

### Approach 1: scan one number at a time

Start from x. For each new element, step up by one until reaching a number that contains x. Time grows with the answer itself and can exceed 10¹¹ steps when x has many low set bits. Memory is O(1).

### Approach 2: jump straight to the next number

When `cur` contains x, the next number containing x is `(cur + 1) | x`. The reason: `+ 1` adds to the counter. The carry runs through every column that is 1, including the stamped ones, turns them to 0, and stops at the lowest 0 column. That column is free, because every fixed column of `cur` is 1. The free columns are now correctly incremented, and `| x` restores the fixed columns that were cleared.

O(n) time, O(1) memory. Fast enough for LeetCode, but it takes n steps.

### Approach 3: deposit the bits directly

Walk the columns from the low end with `bit = 1, 2, 4, …`. At each column where x has 0, take the lowest bit of `rest = n − 1`. If it is 1, set that column, then shift `rest` right. Stop once `rest` reaches 0.

The number of rounds equals the number of columns visited. Within the problem's limits, x has at most 26 set bits and n − 1 has at most 27 bits, so at most 53 columns. Memory is O(1).

| Approach | Time | Extra memory |
|---|---|---|
| Scan one number at a time | O(answer) | O(1) |
| Jump straight to the next number | O(n) | O(1) |
| Deposit into free columns | O(log x + log n) | O(1) |

### Measurement: scan, jump and deposit

The measurement in `solution.ts` on Node 24. Every approach uses `BigInt`. With x = 4095 the twelve low bits are all 1, so the scan skips 4095 numbers between two neighboring elements:

| n, x | Scan | Jump | Deposit |
|---|---|---|---|
| 200, 4095 | 13.5 ms | under 0.01 ms | 0.004 ms |
| 2,000, 4095 | 143.1 ms | 0.03 ms | 0.007 ms |
| 10⁸, 1 | not measured | 1,475.7 ms | 0.005 ms |

At n = 10⁸, the problem's limit, the jump took 1.5 seconds in this run, while the machine was busy with other work. A run on a quieter machine took 341 ms. The deposit stays under 0.01 ms.

## Runnable example

[TypeScript](../code/neetcode-minimum-array-end/solution.ts) · [Python](../code/neetcode-minimum-array-end/solution.py) · [Go](../code/neetcode-minimum-array-end/solution.go) · [Java](../code/neetcode-minimum-array-end/solution.java) · [JavaScript](../code/neetcode-minimum-array-end/solution.js) · [PHP](../code/neetcode-minimum-array-end/solution.php) · [Rust](../code/neetcode-minimum-array-end/solution.rs)

```ts
// Approach 1: scan one number at a time. Each new element is the smallest number above the previous one that contains every set bit of x.
function minEndScan(n: number, x: number): bigint {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) {
        cur++
        while ((cur & X) !== X) cur++
    }
    return cur
}

// Approach 2: jump straight there. (cur + 1) | x is the smallest number above cur that still contains x.
function minEndJump(n: number, x: number): bigint {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) cur = (cur + 1n) | X
    return cur
}

// Approach 3: bit deposit. Element k (counting from 0) is x with k written into the 0 bits of x.
// The last element is k = n − 1: walk up from the low bit, and at each 0 bit of x take the next bit of n − 1.
function minEnd(n: number, x: number): bigint {
    let rest = BigInt(n - 1)
    let result = BigInt(x)
    for (let bit = 1n; rest > 0n; bit <<= 1n) {
        if ((result & bit) === 0n) {
            if (rest & 1n) result |= bit
            rest >>= 1n
        }
    }
    return result
}
```

```python
# Approach 1: scan one number at a time. Each new element is the smallest number above the previous one that contains every set bit of x.
def min_end_scan(n: int, x: int) -> int:
    cur = x
    for _ in range(n - 1):
        cur += 1
        while cur & x != x:
            cur += 1
    return cur


# Approach 2: jump straight there. (cur + 1) | x is the smallest number above cur that still contains x.
def min_end_jump(n: int, x: int) -> int:
    cur = x
    for _ in range(n - 1):
        cur = (cur + 1) | x
    return cur


# Approach 3: bit deposit. Element k (counting from 0) is x with k written into the 0 bits of x.
# The last element is k = n − 1: walk up from the low bit, and at each 0 bit of x take the next bit of n − 1.
def min_end(n: int, x: int) -> int:
    rest = n - 1
    result = x
    bit = 1
    while rest:
        if result & bit == 0:
            if rest & 1:
                result |= bit
            rest >>= 1
        bit <<= 1
    return result
```

```go
// Approach 1: scan one number at a time. Each new element is the smallest number above the previous one that contains every set bit of x.
// Use int64 explicitly: the answer can exceed 2^32.
func minEndScan(n int, x int) int64 {
	X := int64(x)
	cur := X
	for k := 1; k < n; k++ {
		cur++
		for cur&X != X {
			cur++
		}
	}
	return cur
}

// Approach 2: jump straight there. (cur + 1) | x is the smallest number above cur that still contains x.
func minEndJump(n int, x int) int64 {
	X := int64(x)
	cur := X
	for k := 1; k < n; k++ {
		cur = (cur + 1) | X
	}
	return cur
}

// Approach 3: bit deposit. Element k (counting from 0) is x with k written into the 0 bits of x.
// The last element is k = n − 1: walk up from the low bit, and at each 0 bit of x take the next bit of n − 1.
func minEnd(n int, x int) int64 {
	rest := int64(n - 1)
	result := int64(x)
	for bit := int64(1); rest > 0; bit <<= 1 {
		if result&bit == 0 {
			if rest&1 == 1 {
				result |= bit
			}
			rest >>= 1
		}
	}
	return result
}
```

```java
// Approach 1: scan one number at a time. Each new element is the smallest number above the previous one that contains every set bit of x.
static long minEndScan(int n, int x) {
    long cur = x;
    for (int k = 1; k < n; k++) {
        cur++;
        while ((cur & x) != x) cur++;
    }
    return cur;
}

// Approach 2: jump straight there. (cur + 1) | x is the smallest number above cur that still contains x.
static long minEndJump(int n, int x) {
    long cur = x;
    for (int k = 1; k < n; k++) cur = (cur + 1) | x;
    return cur;
}

// Approach 3: bit deposit. Element k (counting from 0) is x with k written into the 0 bits of x.
// The last element is k = n − 1: walk up from the low bit, and at each 0 bit of x take the next bit of n − 1.
// bit must be a long: with an int, 1 << 40 becomes 1 << 8.
static long minEnd(int n, int x) {
    long rest = n - 1;
    long result = x;
    for (long bit = 1L; rest > 0; bit <<= 1) {
        if ((result & bit) == 0) {
            if ((rest & 1) == 1) result |= bit;
            rest >>= 1;
        }
    }
    return result;
}
```

```js
// Approach 1: scan one number at a time. Each new element is the smallest number above the previous one that contains every set bit of x.
function minEndScan(n, x) {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) {
        cur++
        while ((cur & X) !== X) cur++
    }
    return cur
}

// Approach 2: jump straight there. (cur + 1) | x is the smallest number above cur that still contains x.
function minEndJump(n, x) {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) cur = (cur + 1n) | X
    return cur
}

// Approach 3: bit deposit. Element k (counting from 0) is x with k written into the 0 bits of x.
// The last element is k = n − 1: walk up from the low bit, and at each 0 bit of x take the next bit of n − 1.
function minEnd(n, x) {
    let rest = BigInt(n - 1)
    let result = BigInt(x)
    for (let bit = 1n; rest > 0n; bit <<= 1n) {
        if ((result & bit) === 0n) {
            if (rest & 1n) result |= bit
            rest >>= 1n
        }
    }
    return result
}
```

```php
// Approach 1: scan one number at a time. Each new element is the smallest number above the previous one that contains every set bit of x.
function minEndScan(int $n, int $x): int {
    $cur = $x;
    for ($k = 1; $k < $n; $k++) {
        $cur++;
        while (($cur & $x) !== $x) $cur++;
    }
    return $cur;
}

// Approach 2: jump straight there. (cur + 1) | x is the smallest number above cur that still contains x.
function minEndJump(int $n, int $x): int {
    $cur = $x;
    for ($k = 1; $k < $n; $k++) $cur = ($cur + 1) | $x;
    return $cur;
}

// Approach 3: bit deposit. Element k (counting from 0) is x with k written into the 0 bits of x.
// The last element is k = n − 1: walk up from the low bit, and at each 0 bit of x take the next bit of n − 1.
function minEnd(int $n, int $x): int {
    $rest = $n - 1;
    $result = $x;
    for ($bit = 1; $rest > 0; $bit <<= 1) {
        if (($result & $bit) === 0) {
            if ($rest & 1) $result |= $bit;
            $rest >>= 1;
        }
    }
    return $result;
}
```

```rust
// Approach 1: scan one number at a time. Each new element is the smallest number above the previous one that contains every set bit of x.
fn min_end_scan(n: i32, x: i32) -> i64 {
    let x = x as i64;
    let mut cur = x;
    for _ in 1..n {
        cur += 1;
        while cur & x != x {
            cur += 1;
        }
    }
    cur
}

// Approach 2: jump straight there. (cur + 1) | x is the smallest number above cur that still contains x.
fn min_end_jump(n: i32, x: i32) -> i64 {
    let x = x as i64;
    let mut cur = x;
    for _ in 1..n {
        cur = (cur + 1) | x;
    }
    cur
}

// Approach 3: bit deposit. Element k (counting from 0) is x with k written into the 0 bits of x.
// The last element is k = n − 1: walk up from the low bit, and at each 0 bit of x take the next bit of n − 1.
fn min_end(n: i32, x: i32) -> i64 {
    let mut rest = (n - 1) as i64;
    let mut result = x as i64;
    let mut bit: i64 = 1;
    while rest > 0 {
        if result & bit == 0 {
            if rest & 1 == 1 {
                result |= bit;
            }
            rest >>= 1;
        }
        bit <<= 1;
    }
    result
}
```

Each file checks 9 cases. Eight fixed cases cover (3, 4), (2, 7), (1, 5), (1, 1), (5, 1), (4, 2), a case whose answer exceeds 2³², (100, 2²⁶ − 1), and the edge case (10⁸, 10⁸) with answer 409,632,367,103. That last answer was cross-checked by running the jump for the full 10⁸ steps in Python. The scan and the jump run only when n · x ≤ 10⁶. The ninth case generates 300 random pairs with the same Park-Miller generator in every language, and requires all three approaches to agree. The result in all seven languages:

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the `number` trap and the measurement above:

```text
n=100, x=67108863: number gives -1879048193, BigInt gives 6710886399
n=200, x=4095: scan 13.5 ms; jump 0.00 ms; deposit 0.004 ms; match: true
n=2000, x=4095: scan 143.1 ms; jump 0.03 ms; deposit 0.007 ms; match: true
n=100000000, x=1: jump 1475.7 ms; deposit 0.005 ms; match: true
```

## Misconceptions and common traps

- **Thinking the answer is `x + n − 1`.** Adding 1 can clear bits of x through the carry. For x = 7, n = 2, the number 8 contains no bit of 7.
- **Worrying about inserting extra numbers so the AND is not larger than x.** Not needed. The first element is x itself, so every free column already has a number holding 0.
- **JavaScript: `|` on `number` truncates to signed 32 bits.** The same jump with n = 100, x = 2²⁶ − 1 gives −1,879,048,193 instead of 6,710,886,399. Use `BigInt` for every variable in the bitwise operations.
- **Java: `1 << b` on an `int`.** Java uses only the low 5 bits of the shift count, so `1 << 40` becomes `1 << 8`. The variable `bit` must be a `long` starting from `1L`. The return type must be `long` too.
- **Go, Rust: 32-bit types.** The answer needs `int64` or `i64`. Overflowing an `i32` in Rust panics in a debug build and wraps around in a `-O` build.
- **Writing n instead of n − 1.** The first element corresponds to k = 0, so the n-th element corresponds to k = n − 1. Writing n produces element n + 1.
- **Taking bits of `rest` at the fixed columns too.** Shift `rest` only at a free column. Shifting at every column loses counter bits into columns where x already has 1.

## Self-check questions

> [!question]- For x = 5 = 101 and n = 4, what is the best array?
> The free columns are 1, 3, 4, … Writing 0, 1, 2, 3 into them gives `0101, 0111, 1101, 1111`, that is 5, 7, 13, 15. The answer is 15.

> [!question]- Why does (cur + 1) | x never skip a number containing x?
> Treat the free columns as a counter k. `+ 1` turns k into k + 1 in the free columns, and the only extra damage is clearing the fixed columns below where the carry stopped. `| x` restores those. The result is the number containing x that corresponds to k + 1, exactly the next one.

> [!question]- Can the largest answer exceed 2⁵³? Then where does JavaScript's `number` break?
> No. The top bit of the answer sits at column (bit length of n − 1) − 1 plus the number of set bits of x below it, at most 26 + 26 = 52. For example x = 2²⁶ − 1, n = 10⁸ gives about 6.7 · 10¹⁵, below 2⁵³ ≈ 9 · 10¹⁵. `number` holds that value exactly, so plain addition and multiplication stay correct. What breaks is the bitwise operators, because they convert their operands to 32 bits.

> [!question]- For x = 7 and n = 3, what is the answer?
> The three low columns are already 1, so the free columns start at column 3. Writing n − 1 = 2 = `10` into columns 3 and 4: column 3 gets 0, column 4 gets 1. The result is `10111 = 23`. The array is 7, 15, 23.

## References

- [LeetCode 3133: Minimum Array End](https://leetcode.com/problems/minimum-array-end/)
- [MDN: Bitwise OR (|), operands converted to 32-bit integers](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_OR)
- [MDN: BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)
- [x86 PDEP: Parallel Bits Deposit](https://www.felixcloutier.com/x86/pdep)
