---
title: "Plus One"
description: "Increment an array of decimal digits by propagating the carry right to left and stopping as soon as it clears."
date: 2026-12-01
tags: [algorithms, neetcode, arithmetic]
level: beginner
draft: false
type: problem
lc: 66
lang: en
sources:
  - https://leetcode.com/problems/plus-one/
  - https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-number.max_safe_integer
---

> [!tldr] Quick read
> - The array can contain 100 digits, so I add directly to the digits.
> - Walk right to left and carry through the trailing nines. At the first digit below 9, increment it and stop.
> - If the carry crosses the whole array, the result needs a new leading 1.

> [!info] Context
> This is LeetCode problem 66 at [[en/posts/2026-12-01-neetcode-arithmetic|station MISC-07: Arithmetic]] on **the NeetCode line: Mixed Techniques**. Picture a row of counter wheels, each able to display a single digit. All you need is how to read an array from the end toward the beginning.

> [!abstract]- Quick glossary for this post (click to open)
> - The ones place is the rightmost digit of a decimal number.
> - The carry is the amount that moves one column to the left when the sum in the current column reaches 10.
> - In-place mutation writes directly into the existing slots and reuses the input array for the result when it has enough room.

## Picture it first: counter wheels

Press the button once at the ones place. If the wheel displays 9, it rolls back to 0 and moves the wheel to its left by one notch. A wheel showing 2 advances to 3 and the chain stops. When every wheel rolls to 0, I need a new wheel on the left showing 1.

| Everyday life | Concept |
|---|---|
| The rightmost wheel receives the first push | Start at the last index |
| A 9 rolls to 0 and moves the wheel to its left | [[en/concepts/carry-propagation\|Carry Propagation]] |
| A 2 advances to 3 and stops | The carry clears |
| Add a wheel showing 1 at the front | The result grows by one digit |

```mermaid
flowchart TB
  A["One push: 1299"]
  B["Ones: 9 → 0"]
  C["Tens: 9 → 0"]
  D["Hundreds: 2 → 3"]
  E["Read the result: 1300"]
  A --> B -->|"carry 1"| C -->|"carry 1"| D --> E
```

## The problem: increment the digit array

You are given an array of 1 to 100 elements, each a digit from 0 through 9. Digits go from most significant to least significant, with no leading zero except for `[0]`, the representation of zero itself. Return the digits of the original number plus one. For example, `[9,0,9]` gives `[9,1,0]`. [Original LeetCode 66 problem](https://leetcode.com/problems/plus-one/)

I first wanted to turn the array into a number and add one. In Node, `Number("9007199254740992") + 1` still gives `9007199254740992` because the arithmetic is outside the safe integer range. The problem allows up to 100 digits. Working on the array needs only a carry of 0 or 1. [ECMAScript – Number.MAX_SAFE_INTEGER](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-number.max_safe_integer)

## How it works

### Scan the whole array with column addition

Allocate `n + 1` output slots and start with a carry of 1. For each slot from right to left, compute `sum = digit + carry`, write `sum % 10`, and send the integer quotient of `sum / 10` leftward. After the scan, write the remaining carry into the first slot and drop that slot if it is zero. This is ordinary column addition and visits every input digit.

### Stop as soon as the carry clears

On reaching a slot, all digits already scanned to its right were originally 9 and are now 0. The pending carry is always 1. If the current digit is below 9, incrementing it completes the addition because the new carry is zero. If the current digit is 9, write 0 and continue. Reaching the end of the loop means all input digits were 9, so return 1 followed by `n` zeros.

| Approach | Digits read | Extra space |
|---|---|---|
| Full scan | n | O(n) for the output buffer |
| Early stop | k + 1 if exactly k trailing digits are 9 and k < n, n if all digits are 9 | O(1) beyond the result when in-place updates are possible |

Both approaches take O(n) time in the worst case, and an all-nine input needs an `n + 1`-digit result. Passing a PHP array by value can copy the array on write if its storage is shared.

### Count digit visits

I instrumented the loops of the two TypeScript functions. On `10⁹⁹`, the full scan read 100 slots and the early stop read 1. On an array of 100 nines, both read 100 slots. Counting visits shows the work that depends on the trailing nines. The count excludes allocation and array-copy costs.

## Runnable example

[TypeScript](../code/neetcode-plus-one/increment.ts) · [Python](../code/neetcode-plus-one/increment.py) · [Go](../code/neetcode-plus-one/increment.go) · [Java](../code/neetcode-plus-one/increment.java) · [JavaScript](../code/neetcode-plus-one/increment.js) · [PHP](../code/neetcode-plus-one/increment.php) · [Rust](../code/neetcode-plus-one/increment.rs)

```ts
function plusOne(digits: number[]): number[] {
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] < 9) {
      digits[i]++
      return digits
    }
    digits[i] = 0
  }
  return [1, ...digits]
}
```
```py
def plus_one(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits
```
```go
func plusOne(digits []int) []int {
	for i := len(digits) - 1; i >= 0; i-- {
		if digits[i] < 9 {
			digits[i]++
			return digits
		}
		digits[i] = 0
	}
	result := make([]int, len(digits)+1)
	result[0] = 1
	return result
}
```
```java
class Increment {
    static int[] plusOne(int[] digits) {
        for (int i = digits.length - 1; i >= 0; i--) {
            if (digits[i] < 9) {
                digits[i]++;
                return digits;
            }
            digits[i] = 0;
        }
        int[] result = new int[digits.length + 1];
        result[0] = 1;
        return result;
    }
}
```
```js
function plusOne(digits) {
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] < 9) {
      digits[i]++
      return digits
    }
    digits[i] = 0
  }
  return [1, ...digits]
}
```
```php
<?php

function plusOne(array $digits): array {
    for ($i = count($digits) - 1; $i >= 0; --$i) {
        if ($digits[$i] < 9) {
            ++$digits[$i];
            return $digits;
        }
        $digits[$i] = 0;
    }
    return [1, ...$digits];
}
```
```rust
fn plus_one(mut digits: Vec<i32>) -> Vec<i32> {
    for digit in digits.iter_mut().rev() {
        if *digit < 9 {
            *digit += 1;
            return digits;
        }
        *digit = 0;
    }
    digits.push(0);
    digits[0] = 1;
    digits
}
```

The tabs show the early-stop implementation. The downloadable files include the full scan, and each file checks both on seven cases, including zero, an initial 9, trailing nines, and two 100-digit inputs. All seven languages print:

```text
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- An internal zero absorbs the carry and ends the scan. For 909, only the ones and tens places change.
- An all-nine input requires a longer result. A Java `int[]` has fixed length, so the implementation allocates a new array with a leading 1. Rust's `Vec` can grow. This implementation appends a 0 once all old slots are 0, then sets the first slot to 1.
- In JavaScript, TypeScript, Python, Go, and Java, the caller can see the changed slots. The tests pass a copy to each implementation so both start from the same input.

## Self-check questions

> [!question]- Which positions change when incrementing 79299?
> The two trailing nines become zeros, the 2 before them becomes 3, and the carry clears. The result is 79300.

> [!question]- Why does an all-nine input require n + 1 slots?
> Each column adds up to 10, writes 0, and carries 1. After n columns, the remaining carry is 1 and belongs in a new place to the left.

## References

- [LeetCode 66 – Plus One](https://leetcode.com/problems/plus-one/)
- [ECMAScript – Number.MAX_SAFE_INTEGER](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-number.max_safe_integer)
