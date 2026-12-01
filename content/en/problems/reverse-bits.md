---
title: "Reverse Bits"
description: "Reverse exactly 32 bit positions by shifting one bit at a time or swapping groups with masks."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: beginner
draft: false
type: problem
lc: 190
lang: en
sources:
  - https://leetcode.com/problems/reverse-bits/
  - https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/lang/Integer.java
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift
  - https://go.dev/ref/spec#Operators
  - https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators
---

> [!tldr] Quick read
> - Reverse the positions in a 32-slot word. The leading zeros also have positions and move to the end.
> - Each round reads the rightmost bit with `n & 1`, shifts the result left, and writes the new bit into the opening.
> - For repeated calls, five swaps of groups of 1, 2, 4, 8, and 16 bits reverse the entire word.

> [!info] Context
> This is LeetCode problem 190 at [[en/posts/2026-12-01-neetcode-bit-manipulation|station MISC-08: Bit Manipulation]] on **the NeetCode line: Mixed Techniques**. I picture a 32-slot strip holding cards labeled 0 or 1. You only need loops and the ability to read a binary number.

> [!abstract]- Quick glossary for this post (click to open)
> - The least significant bit is the rightmost one, with a weight of 1. The most significant bit is the leftmost one, at position 31 when counting from 0.
> - A mask is a bit pattern that selects positions to read or keep. AND with a mask bit of 1 preserves the input bit at that position.
> - A logical right shift fills from the left with zeros. An arithmetic right shift fills from the left with copies of the sign bit.
> - The weight of a bit in an unsigned word is two raised to the power of its position.

## Picture it first: flipping a strip of cards

Put a strip of cards in a tray with a fixed number of slots. I can take each card from right to left and lay it into a second tray, or reverse the strip by swapping cards in pairs and then swapping progressively larger groups.

| Everyday life | Concept |
|---|---|
| The strip has exactly 32 positions | [[en/concepts/fixed-width-bits\|Fixed-width word]] |
| Lift the rightmost card | Read the least significant bit with `n & 1` |
| Shift cards already placed and add the new card on the right | Left shift, then append with OR |
| Swap the two halves of each group | Swap groups with a mask |

```mermaid
flowchart TB
  A["8-slot strip<br/>00010110"]
  B["Take the rightmost card<br/>and shift the source"]
  C["Shift the new strip left<br/>and append the card"]
  D["After 8 rounds<br/>01101000"]
  A --> B --> C --> D
```

## The problem: reversing positions in a 32-bit word

LeetCode currently accepts an even integer from 0 through 2³¹ − 2. Move the bit at position `i` to position `31 - i` and return the resulting value. For example, `6` gives `0x60000000` (1,610,612,736) because the two set bits at positions 1 and 2 move to 30 and 29. [LeetCode problem 190](https://leetcode.com/problems/reverse-bits/)

I used to reverse the short string `110` for 6 and read it back as 3. The full 32-bit form of 6 has 29 leading zeros. Reversal moves those 29 zeros after `011`, which changes the value considerably. An even input has bit 0 equal to 0, so the result always has a sign bit of 0.

## How it works

### Direct approach: format as a fixed-width string

Format the input as a 32-character binary string, padding it with zeros on the left if needed. Reverse the characters and parse in base 2. With `W` bit positions and the same word model used below, traversing the string takes O(W) time and O(W) auxiliary space.

### Keep the result in one machine word

Start at zero. In each round, read the input's rightmost bit with `n & 1`. Shift the result left one position and OR the new bit into the empty slot. Shift the input right to expose the next bit. After `k` rounds, the result contains exactly the original `k` lowest bits in reverse order. Run all 32 rounds, even after the remaining input reaches zero. This uses O(W) word operations and O(1) extra words.

### For repeated calls: swap groups of bits

Initially, every one-bit group is already reversed. Swap adjacent bits to reverse each two-bit group. Then swap the two reversed halves of each four-bit group. Swapping a group's two halves preserves the order inside each half and exchanges the halves' positions. Repeat to reverse the 8-, 16-, and 32-bit groups.

In the first round, the `0x55555555` mask selects positions 0, 2, 4, and so on. The left-shift branch sends bits from even to odd positions. The right-shift and mask branch sends bits from odd to even positions. Join the two branches with OR because the sets of positions are disjoint. The remaining four rounds apply the same pattern to halves of width 2, 4, 8, and 16. When `W` is a power of two, this takes O(log W) operations on a `W`-bit word and O(1) extra words. The 32-bit code spells out five rounds.

I measured the three JavaScript versions on 100,000 valid even inputs. Start at `seed = 1`, update with `(Math.imul(seed, 1664525) + 1013904223) | 0`, and use `seed & 0x7ffffffe` as each input. The three versions agreed on every input. The medians of 5 timed runs after 3 warmup runs on Node.js 24.22.1 were **90.59 ms** for the string, **1.51 ms** for one-bit shifts, and **0.39 ms** for group swaps. These figures are from one run and depend on the machine and runtime.

## Runnable example

The tabs contain all three approaches and check 7 inputs, including zero, bits close to either edge, alternating bits, and the upper bound.

[TypeScript](../code/neetcode-reverse-bits/reverse.ts) · [Python](../code/neetcode-reverse-bits/reverse.py) · [Go](../code/neetcode-reverse-bits/reverse.go) · [Java](../code/neetcode-reverse-bits/reverse.java) · [JavaScript](../code/neetcode-reverse-bits/reverse.js) · [PHP](../code/neetcode-reverse-bits/reverse.php) · [Rust](../code/neetcode-reverse-bits/reverse.rs)

```ts
function reverseString(n: number): number {
  const word = n.toString(2).padStart(32, "0");
  return parseInt(word.split("").reverse().join(""), 2);
}

function reverseBits(n: number): number {
  let reversed = 0;
  for (let step = 0; step < 32; step++) {
    reversed = (reversed << 1) | (n & 1);
    n >>>= 1;
  }
  return reversed;
}

function reverseGroups(word: number): number {
  word = ((word >>> 1) & 0x55555555) | ((word & 0x55555555) << 1);
  word = ((word >>> 2) & 0x33333333) | ((word & 0x33333333) << 2);
  word = ((word >>> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4);
  word = ((word >>> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8);
  return (word >>> 16) | (word << 16);
}

const cases = [
  [0, 0],
  [2, 0x40000000],
  [6, 0x60000000],
  [0x40000000, 2],
  [0x7ffffffe, 0x7ffffffe],
  [0x01020304, 0x20c04080],
  [0x55555554, 0x2aaaaaaa],
];
for (const [input, expected] of cases) {
  for (const solve of [reverseString, reverseBits, reverseGroups]) {
    if (solve(input) !== expected) throw new Error(`${solve.name}: ${input}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```python
def reverse_string(n):
    return int(f"{n:032b}"[::-1], 2)


def reverse_bits(n):
    reversed_bits = 0
    for _ in range(32):
        reversed_bits = (reversed_bits << 1) | (n & 1)
        n >>= 1
    return reversed_bits


def reverse_groups(word):
    word = ((word >> 1) & 0x55555555) | ((word & 0x55555555) << 1)
    word = ((word >> 2) & 0x33333333) | ((word & 0x33333333) << 2)
    word = ((word >> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4)
    word = ((word >> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8)
    return (word >> 16) | ((word & 0xffff) << 16)


cases = [
    (0, 0), (2, 0x40000000), (6, 0x60000000),
    (0x40000000, 2), (0x7ffffffe, 0x7ffffffe),
    (0x01020304, 0x20c04080), (0x55555554, 0x2aaaaaaa),
]
for n, expected in cases:
    for solve in (reverse_string, reverse_bits, reverse_groups):
        assert solve(n) == expected, (solve.__name__, n)
print(f"{len(cases)}/{len(cases)} ca đúng")
```

```go
package main

import (
	"fmt"
	"strconv"
)

func reverseString(n int) int {
	digits := []byte(fmt.Sprintf("%032b", n))
	for i, j := 0, len(digits)-1; i < j; i, j = i+1, j-1 {
		digits[i], digits[j] = digits[j], digits[i]
	}
	reversed, err := strconv.ParseUint(string(digits), 2, 32)
	if err != nil {
		panic(err)
	}
	return int(reversed)
}

func reverseBits(n int) int {
	word, reversed := uint32(n), uint32(0)
	for step := 0; step < 32; step++ {
		reversed = (reversed << 1) | (word & 1)
		word >>= 1
	}
	return int(reversed)
}

func reverseGroups(n int) int {
	word := uint32(n)
	word = ((word >> 1) & 0x55555555) | ((word & 0x55555555) << 1)
	word = ((word >> 2) & 0x33333333) | ((word & 0x33333333) << 2)
	word = ((word >> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4)
	word = ((word >> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8)
	return int((word >> 16) | (word << 16))
}

func main() {
	cases := [][2]int{
		{0, 0}, {2, 0x40000000}, {6, 0x60000000},
		{0x40000000, 2}, {0x7ffffffe, 0x7ffffffe},
		{0x01020304, 0x20c04080}, {0x55555554, 0x2aaaaaaa},
	}
	for _, c := range cases {
		for method, solve := range []func(int) int{reverseString, reverseBits, reverseGroups} {
			if got := solve(c[0]); got != c[1] {
				panic(fmt.Sprintf("method %d, input %d: %d != %d", method, c[0], got, c[1]))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```

```java
class ReverseBits {
    static int reverseString(int n) {
        String word = Integer.toBinaryString(n);
        word = "0".repeat(32 - word.length()) + word;
        return Integer.parseUnsignedInt(new StringBuilder(word).reverse().toString(), 2);
    }

    static int reverseBits(int n) {
        int reversed = 0;
        for (int step = 0; step < 32; step++) {
            reversed = (reversed << 1) | (n & 1);
            n >>>= 1;
        }
        return reversed;
    }

    static int reverseGroups(int word) {
        word = ((word >>> 1) & 0x55555555) | ((word & 0x55555555) << 1);
        word = ((word >>> 2) & 0x33333333) | ((word & 0x33333333) << 2);
        word = ((word >>> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4);
        word = ((word >>> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8);
        return (word >>> 16) | (word << 16);
    }

    public static void main(String[] args) {
        int[][] cases = {
            {0, 0}, {2, 0x40000000}, {6, 0x60000000},
            {0x40000000, 2}, {0x7ffffffe, 0x7ffffffe},
            {0x01020304, 0x20c04080}, {0x55555554, 0x2aaaaaaa}
        };
        for (int[] c : cases) {
            if (reverseString(c[0]) != c[1] || reverseBits(c[0]) != c[1] ||
                reverseGroups(c[0]) != c[1]) {
                throw new AssertionError(c[0]);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```

```js
function reverseString(n) {
  const word = n.toString(2).padStart(32, "0");
  return parseInt(word.split("").reverse().join(""), 2);
}

function reverseBits(n) {
  let reversed = 0;
  for (let step = 0; step < 32; step++) {
    reversed = (reversed << 1) | (n & 1);
    n >>>= 1;
  }
  return reversed;
}

function reverseGroups(word) {
  word = ((word >>> 1) & 0x55555555) | ((word & 0x55555555) << 1);
  word = ((word >>> 2) & 0x33333333) | ((word & 0x33333333) << 2);
  word = ((word >>> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4);
  word = ((word >>> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8);
  return (word >>> 16) | (word << 16);
}

const cases = [
  [0, 0],
  [2, 0x40000000],
  [6, 0x60000000],
  [0x40000000, 2],
  [0x7ffffffe, 0x7ffffffe],
  [0x01020304, 0x20c04080],
  [0x55555554, 0x2aaaaaaa],
];
for (const [input, expected] of cases) {
  for (const solve of [reverseString, reverseBits, reverseGroups]) {
    if (solve(input) !== expected) throw new Error(`${solve.name}: ${input}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```php
<?php

function reverseString(int $n): int {
    return bindec(strrev(str_pad(decbin($n), 32, '0', STR_PAD_LEFT)));
}

function reverseBits(int $n): int {
    $reversed = 0;
    for ($step = 0; $step < 32; $step++) {
        $reversed = ($reversed << 1) | ($n & 1);
        $n >>= 1;
    }
    return $reversed;
}

function reverseGroups(int $word): int {
    $word = (($word >> 1) & 0x55555555) | (($word & 0x55555555) << 1);
    $word = (($word >> 2) & 0x33333333) | (($word & 0x33333333) << 2);
    $word = (($word >> 4) & 0x0f0f0f0f) | (($word & 0x0f0f0f0f) << 4);
    $word = (($word >> 8) & 0x00ff00ff) | (($word & 0x00ff00ff) << 8);
    return ($word >> 16) | (($word & 0xffff) << 16);
}

$cases = [
    [0, 0], [2, 0x40000000], [6, 0x60000000],
    [0x40000000, 2], [0x7ffffffe, 0x7ffffffe],
    [0x01020304, 0x20c04080], [0x55555554, 0x2aaaaaaa],
];
foreach ($cases as [$input, $expected]) {
    foreach (['reverseString', 'reverseBits', 'reverseGroups'] as $solve) {
        if ($solve($input) !== $expected) {
            throw new RuntimeException($solve . ': ' . $input);
        }
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```

```rust
fn reverse_string(n: i32) -> i32 {
    let word: String = format!("{n:032b}").chars().rev().collect();
    u32::from_str_radix(&word, 2).unwrap() as i32
}

fn reverse_bits(n: i32) -> i32 {
    let (mut word, mut reversed) = (n as u32, 0);
    for _ in 0..32 {
        reversed = (reversed << 1) | (word & 1);
        word >>= 1;
    }
    reversed as i32
}

fn reverse_groups(n: i32) -> i32 {
    let mut word = n as u32;
    word = ((word >> 1) & 0x55555555) | ((word & 0x55555555) << 1);
    word = ((word >> 2) & 0x33333333) | ((word & 0x33333333) << 2);
    word = ((word >> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4);
    word = ((word >> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8);
    ((word >> 16) | (word << 16)) as i32
}

fn main() {
    let cases = [
        (0, 0),
        (2, 0x40000000),
        (6, 0x60000000),
        (0x40000000, 2),
        (0x7ffffffe, 0x7ffffffe),
        (0x01020304, 0x20c04080),
        (0x55555554, 0x2aaaaaaa),
    ];
    for (n, expected) in cases {
        for solve in [reverse_string, reverse_bits, reverse_groups] {
            assert_eq!(solve(n), expected, "{n}");
        }
    }
    println!("{0}/{0} ca đúng", cases.len());
}
```

```text
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Reversing the decimal digits gives a different transformation. Use base 2 and all 32 positions.
- Stopping at `n == 0` before the 32nd round skips leading source zeros that belong at the end of the result.
- TypeScript, JavaScript, and Java have `>>>` to shift zeros in from the left. Go and Rust use unsigned `uint32` or `u32` for shifts. The Python and PHP versions keep the working word nonnegative, so `>>` fills these shifts with zeros. In the final round, both versions use `word & 0xffff` to keep exactly 16 bits before shifting left. Python integer width grows with the value, and PHP uses its platform's integer width.
- The Rust signature takes and returns `i32`. All versions return nonnegative values on the current problem domain. If you extend the problem to arbitrary 32-bit patterns, decide whether to interpret the result as signed or unsigned when bit 31 is set.

## Self-check questions

> [!question]- Why does reversing 2 return 2³⁰?
> Its only set bit starts at position 1 and moves to position 30 in a 32-bit word.

> [!question]- Why does swapping the halves after reversing them separately reverse the entire group?
> Reversing the group moves the right half to the left, moves the left half to the right, and reverses each half internally. Earlier rounds already took care of the internal order.

## References

- Input constraints and the follow-up about repeated calls. [LeetCode 190](https://leetcode.com/problems/reverse-bits/)
- The group swaps in the source for `Integer.reverse`. [OpenJDK](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/lang/Integer.java)
- Shift semantics by language. [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19), [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift), [Go specification](https://go.dev/ref/spec#Operators), [Rust Reference](https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators)
