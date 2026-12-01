---
title: "Sum of Two Integers"
description: "Add integers with XOR for the partial sum and a shifted AND to propagate carries within 32 bits."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: intermediate
draft: false
type: problem
lc: 371
lang: en
sources:
  - https://leetcode.com/problems/sum-of-two-integers/
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-numberbitwiseop
  - https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types
  - https://www.php.net/manual/en/language.operators.bitwise.php
  - https://go.dev/ref/spec#Integer_operators
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19
  - https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators
---

> [!tldr] Quick read
> - XOR produces each column's sum bit before carrying. AND finds columns with two set bits.
> - Shift the AND result left to carry into the next column. Repeat with the partial sum and new carry until the carry is zero.
> - A 32-bit word bounds the number of columns. Python and 64-bit PHP need a mask to keep that width and then interpret the result in two's complement.

> [!info] Context
> This is LeetCode problem 371 at [[en/posts/2026-12-01-neetcode-bit-manipulation|station MISC-08: Bit Manipulation]] on **the NeetCode line: Mixed Techniques**. I picture doing written addition on a grid where each cell holds 0 or 1. You only need decimal addition with carries and the ability to read binary.

> [!abstract]- Quick glossary for this post (click to open)
> - XOR (`^`) returns 1 when two bits differ. AND (`&`) returns 1 when both bits are 1. OR returns 1 when at least one bit is 1.
> - A carry is the value sent one column to the left when a binary column's sum reaches 2.
> - Two's complement is a signed interpretation of a word. For 32 bits, subtract 2³² from the word's unsigned value when bit 31 is set.

## Picture it first: two rows on an addition grid

If exactly one row has a 1 in a column, I write 1 into the partial sum. If both rows have 1, I write 0 and put a 1 in the carry row one column to the left. I repeat both operations in parallel on the partial sum and the carry row until the carry row is empty.

| Everyday life | Concept |
|---|---|
| A column with exactly one 1 | XOR for the partial sum |
| A column with two 1s sends a mark left | [[en/concepts/bitwise-carry\|Carry with AND and a left shift]] |
| A grid with exactly 32 columns | [[en/concepts/fixed-width-bits\|Fixed-width word]] |
| No more marks in the carry row | Loop ends when `b == 0` |

Here are 5 and 3 in the lowest four columns of a 32-bit word. All other columns are zero.

```mermaid
flowchart TB
  A["5 and 3<br/>0101 · 0011"]
  B["Partial sum and carry<br/>0110 · 0010"]
  C["Partial sum and carry<br/>0100 · 0100"]
  D["Partial sum and carry<br/>0000 · 1000"]
  E["No carry left<br/>1000 · 0000"]
  A --> B --> C --> D --> E
```

## The problem: adding with bit operations

Given two integers from −1000 through 1000, return their sum using operations other than `+` and `-` in the solution. For example, `18` and `9` give `27`, while `−9` and `4` give `−5`. The sum is always in the range −2000 through 2000, which fits in a signed 32-bit word. [LeetCode problem 371](https://leetcode.com/problems/sum-of-two-integers/)

I used to think XOR was sufficient because `18 ^ 9` is exactly 27. Those numbers never have a 1 in the same column, so there is no carry. In `5 ^ 3`, the result is 6 while the correct sum is 8, because the lowest column has two 1s and the carry continues into columns to its left.

## How it works

### Add one column at a time

Work from the lowest column to the highest, keeping an incoming carry `c` of 0 or 1. For two bits `x` and `y`, the result bit is `x ^ y ^ c`. The outgoing carry is 1 when at least two of the three bits are 1. In bit operations, that is `(x & y) OR ((x ^ y) & c)`. After writing the current column, shift the mask one place left to select the next column. Process all `W` columns and discard any carry past the highest one because the calculation uses a `W`-bit word.

### Separate the partial sum and the carry row

I can compute all columns in parallel. In one column, the bit pair `00` gives 0, the pairs `01` and `10` give 1, and `11` gives 0 with a carry. A carry belongs one column to the left, so `(a & b) << 1` gives the entire new carry row and `a ^ b` gives the sum before carrying.

The two new rows have the same sum as the previous rows when only the lowest `W` bits are kept. After each round, if a carry remains, the lowest set bit in the carry row moves up by at least one column. The new carry can have multiple set bits, but each is produced where both bits are 1 and then shifted left. The loop therefore stops after at most `W` rounds, with the result in `a`. Compute the carry from both old rows before overwriting either one.

| Approach | Rounds in the machine-word model | Auxiliary space |
|---|---|---|
| Add one column at a time | Exactly W rounds | O(1) words |
| XOR and shift the carry row | At most W rounds, stop when b is zero | O(1) words |

I counted the XOR loop rounds in JavaScript. The pair `(18, 9)` needs 1 round, `(5, 3)` needs 4, `(511, 1)` needs 10, and `(−1, 1)` takes all 32. The column-by-column version always uses 32 rounds. The counts show the benefit of stopping early, while the time per round depends on the runtime and data. Both JavaScript versions also matched built-in addition in a separate check across all 4,004,001 valid ordered pairs.

## Runnable example

All seven files contain both solutions and check 10 cases. The case `−1` with `1` checks the longest carry path in a 32-bit word. Two pairs at the ±1000 bounds check the most negative and most positive possible sums.

[TypeScript](../code/neetcode-sum-of-two-integers/sum.ts) · [Python](../code/neetcode-sum-of-two-integers/sum.py) · [Go](../code/neetcode-sum-of-two-integers/sum.go) · [Java](../code/neetcode-sum-of-two-integers/sum.java) · [JavaScript](../code/neetcode-sum-of-two-integers/sum.js) · [PHP](../code/neetcode-sum-of-two-integers/sum.php) · [Rust](../code/neetcode-sum-of-two-integers/sum.rs)

```ts
function sumOneBitAtATime(a: number, b: number): number {
  let out = 0;
  let carry = 0;
  for (let flag = 1; flag !== 0; flag <<= 1) {
    const left = (a & flag) === 0 ? 0 : 1;
    const right = (b & flag) === 0 ? 0 : 1;
    const different = left ^ right;
    if (different ^ carry) out |= flag;
    carry = (left & right) | (different & carry);
  }
  return out;
}

function getSum(a: number, b: number): number {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;
    b = carry;
  }
  return a;
}

const cases = [
  [0, 0, 0], [5, 3, 8], [18, 9, 27], [-1, 1, 0],
  [-9, 4, -5], [-6, -13, -19], [-1000, -1000, -2000],
  [1000, 1000, 2000], [511, 1, 512], [0, -23, -23],
];
for (const [a, b, expected] of cases) {
  for (const solve of [sumOneBitAtATime, getSum]) {
    if (solve(a, b) !== expected) throw new Error(`${solve.name}: ${a}, ${b}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```python
MASK = 0xffffffff
SIGN = 0x80000000


def as_signed(word):
    return ~(word ^ MASK) if word & SIGN else word


def sum_one_bit_at_a_time(a, b):
    out = carry = 0
    flag = 1
    while flag:
        left = int(bool(a & flag))
        right = int(bool(b & flag))
        different = left ^ right
        if different ^ carry:
            out |= flag
        carry = (left & right) | (different & carry)
        flag = (flag << 1) & MASK
    return as_signed(out)


def get_sum(a, b):
    a &= MASK
    b &= MASK
    while b:
        carry = ((a & b) << 1) & MASK
        a ^= b
        b = carry
    return as_signed(a)


cases = [
    (0, 0, 0), (5, 3, 8), (18, 9, 27), (-1, 1, 0),
    (-9, 4, -5), (-6, -13, -19), (-1000, -1000, -2000),
    (1000, 1000, 2000), (511, 1, 512), (0, -23, -23),
]
for a, b, expected in cases:
    for solve in (sum_one_bit_at_a_time, get_sum):
        assert solve(a, b) == expected, (solve.__name__, a, b)
print(f"{len(cases)}/{len(cases)} ca đúng")
```

```go
package main

import "fmt"

func sumOneBitAtATime(a, b int) int {
	leftWord, rightWord := int32(a), int32(b)
	var out, carry int32
	for flag := int32(1); flag != 0; flag <<= 1 {
		var left, right int32
		if leftWord&flag != 0 {
			left = 1
		}
		if rightWord&flag != 0 {
			right = 1
		}
		different := left ^ right
		if different^carry != 0 {
			out |= flag
		}
		carry = (left & right) | (different & carry)
	}
	return int(out)
}

func getSum(a, b int) int {
	left, right := int32(a), int32(b)
	for right != 0 {
		carry := (left & right) << 1
		left ^= right
		right = carry
	}
	return int(left)
}

func main() {
	cases := [][3]int{
		{0, 0, 0}, {5, 3, 8}, {18, 9, 27}, {-1, 1, 0},
		{-9, 4, -5}, {-6, -13, -19}, {-1000, -1000, -2000},
		{1000, 1000, 2000}, {511, 1, 512}, {0, -23, -23},
	}
	for _, c := range cases {
		for method, solve := range []func(int, int) int{sumOneBitAtATime, getSum} {
			if got := solve(c[0], c[1]); got != c[2] {
				panic(fmt.Sprintf("method %d, inputs %d,%d: %d != %d",
					method, c[0], c[1], got, c[2]))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```

```java
class SumOfTwoIntegers {
    static int sumOneBitAtATime(int a, int b) {
        int out = 0;
        int carry = 0;
        for (int flag = 1; flag != 0; flag <<= 1) {
            int left = (a & flag) == 0 ? 0 : 1;
            int right = (b & flag) == 0 ? 0 : 1;
            int different = left ^ right;
            if ((different ^ carry) != 0) out |= flag;
            carry = (left & right) | (different & carry);
        }
        return out;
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
        int[][] cases = {
            {0, 0, 0}, {5, 3, 8}, {18, 9, 27}, {-1, 1, 0},
            {-9, 4, -5}, {-6, -13, -19}, {-1000, -1000, -2000},
            {1000, 1000, 2000}, {511, 1, 512}, {0, -23, -23}
        };
        for (int[] c : cases) {
            if (sumOneBitAtATime(c[0], c[1]) != c[2] || getSum(c[0], c[1]) != c[2]) {
                throw new AssertionError(java.util.Arrays.toString(c));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```

```js
function sumOneBitAtATime(a, b) {
  let out = 0;
  let carry = 0;
  for (let flag = 1; flag !== 0; flag <<= 1) {
    const left = (a & flag) === 0 ? 0 : 1;
    const right = (b & flag) === 0 ? 0 : 1;
    const different = left ^ right;
    if (different ^ carry) out |= flag;
    carry = (left & right) | (different & carry);
  }
  return out;
}

function getSum(a, b) {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;
    b = carry;
  }
  return a;
}

const cases = [
  [0, 0, 0], [5, 3, 8], [18, 9, 27], [-1, 1, 0],
  [-9, 4, -5], [-6, -13, -19], [-1000, -1000, -2000],
  [1000, 1000, 2000], [511, 1, 512], [0, -23, -23],
];
for (const [a, b, expected] of cases) {
  for (const solve of [sumOneBitAtATime, getSum]) {
    if (solve(a, b) !== expected) throw new Error(`${solve.name}: ${a}, ${b}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```php
<?php

const MASK = 0xffffffff;
const SIGN = 0x80000000;

function asSigned(int $word): int {
    return ($word & SIGN) !== 0 ? ~($word ^ MASK) : $word;
}

function sumOneBitAtATime(int $a, int $b): int {
    $out = $carry = 0;
    for ($flag = 1; $flag !== 0; $flag = ($flag << 1) & MASK) {
        $left = ($a & $flag) === 0 ? 0 : 1;
        $right = ($b & $flag) === 0 ? 0 : 1;
        $different = $left ^ $right;
        if (($different ^ $carry) !== 0) $out |= $flag;
        $carry = ($left & $right) | ($different & $carry);
    }
    return asSigned($out);
}

function getSum(int $a, int $b): int {
    $a &= MASK;
    $b &= MASK;
    while ($b !== 0) {
        $carry = (($a & $b) << 1) & MASK;
        $a ^= $b;
        $b = $carry;
    }
    return asSigned($a);
}

$cases = [
    [0, 0, 0], [5, 3, 8], [18, 9, 27], [-1, 1, 0],
    [-9, 4, -5], [-6, -13, -19], [-1000, -1000, -2000],
    [1000, 1000, 2000], [511, 1, 512], [0, -23, -23],
];
foreach ($cases as [$a, $b, $expected]) {
    foreach (['sumOneBitAtATime', 'getSum'] as $solve) {
        if ($solve($a, $b) !== $expected) {
            throw new RuntimeException("$solve: $a, $b");
        }
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```

```rust
fn sum_one_bit_at_a_time(a: i32, b: i32) -> i32 {
    let (mut out, mut carry, mut flag) = (0, 0, 1);
    while flag != 0 {
        let left = i32::from(a & flag != 0);
        let right = i32::from(b & flag != 0);
        let different = left ^ right;
        if different ^ carry != 0 {
            out |= flag;
        }
        carry = (left & right) | (different & carry);
        flag <<= 1;
    }
    out
}

fn get_sum(mut a: i32, mut b: i32) -> i32 {
    while b != 0 {
        let carry = (a & b) << 1;
        a ^= b;
        b = carry;
    }
    a
}

fn main() {
    let cases = [
        (0, 0, 0),
        (5, 3, 8),
        (18, 9, 27),
        (-1, 1, 0),
        (-9, 4, -5),
        (-6, -13, -19),
        (-1000, -1000, -2000),
        (1000, 1000, 2000),
        (511, 1, 512),
        (0, -23, -23),
    ];
    for (a, b, expected) in cases {
        for solve in [sum_one_bit_at_a_time, get_sum] {
            assert_eq!(solve(a, b), expected, "{a}, {b}");
        }
    }
    println!("{0}/{0} ca đúng", cases.len());
}
```

```text
10/10 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- XOR misses the carry. AND identifies where the carry originates, and a left shift moves it to the receiving column.
- Calculating the carry after `a ^= b` uses the wrong operands. Calculate `(a & b) << 1` from the two old values first.
- Python bit operations act as if two's complement had infinitely many sign bits. Without the mask, `−1` and `1` keep moving the carry to the left with no word boundary. The `0xffffffff` mask keeps only the lowest 32 bits initially and after each carry shift. XOR of two masked words also fits in that width.
- The PHP example uses 64-bit `int` to hold the mask and the unsigned 32-bit intermediate values. In PHP and Python, when bit 31 is set, `~(word ^ MASK)` interprets the 32-bit word as a negative number in two's complement.
- TypeScript and JavaScript use signed 32-bit patterns for XOR and left shifts. Java and Rust use `int` and `i32`, while Go explicitly selects `int32` because `int` width depends on the platform.

## Self-check questions

> [!question]- Why is XOR enough for 18 and 9?
> Their set bits never share a column, so the carry row is zero after the first round.

> [!question]- Why does AND need a left shift when two bits in the same column are 1?
> Two units in the current column represent one unit in the column on the left.

> [!question]- What should the function return when the final 32-bit word is 0xffffffff?
> Bit 31 is set. The unsigned value is 4,294,967,295, while this problem's two's complement interpretation gives −1.

## References

- Problem and input constraints. [LeetCode 371](https://leetcode.com/problems/sum-of-two-integers/)
- Bitwise operations on `Number`, arbitrary-width integers, and platform-width integers. [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-numberbitwiseop), [Python](https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types), [PHP](https://www.php.net/manual/en/language.operators.bitwise.php)
- Shifts and arithmetic on fixed-width words. [Go specification](https://go.dev/ref/spec#Integer_operators), [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19), [Rust Reference](https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators)
