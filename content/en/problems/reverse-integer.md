---
title: "Reverse Integer"
description: "Reverse a signed 32-bit integer by extracting digits with remainders and checking the bounds before appending each digit."
date: 2026-12-01
tags: [algorithms, neetcode, arithmetic]
level: intermediate
draft: false
type: problem
lc: 7
lang: en
sources:
  - https://leetcode.com/problems/reverse-integer/
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3
  - https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations
  - https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators
  - https://tc39.es/ecma262/#sec-math.trunc
  - https://go.dev/ref/spec#Integer_operators
  - https://www.php.net/manual/en/function.intdiv.php
---

> [!tldr] Quick read
> - Extract the rightmost digit with a signed remainder, then append it with `acc × 10 + digit`.
> - Check the 32-bit bounds **before appending**. At `acc = 214748364`, the next digit can go up to 7. At `acc = -214748364`, it can go down to −8.
> - Keep digits negative when the input is negative. This handles `−2147483648` with 32-bit integers. A string solution also works if it compares digit lengths and order before parsing the result.

> [!info] Context
> This is LeetCode problem 7 at [[en/posts/2026-12-01-neetcode-arithmetic|station MISC-07: Arithmetic]] on **the NeetCode line: Mixed Techniques**. I picture taking digit tiles from the right side of one row and putting them in another. You only need loops and division with remainders.

> [!abstract]- Quick glossary for this post (click to open)
> - Signed 32-bit integer: the range from `−2³¹` to `2³¹−1`, with one extra value on the negative side.
> - Truncate toward zero: discard the fractional part of a quotient. For example, `−48 ÷ 10` gives an integer quotient of `−4`.
> - Overflow: the mathematical result falls outside the range a data type can store.

## Picture it first: moving tiles into the next tray

I put the tiles `4, 8, 0` in the left tray and keep the minus sign at its edge. Moving the rightmost tiles to the destination tray in order `0, 8, 4` gives `−84`. Before adding a tile, I look at the destination tray's limit mark to see whether it can fit the new place.

| Everyday life | Concept |
|---|---|
| Pick up the final tile and shorten the left tray | [[en/concepts/digit-decomposition\|Digit decomposition]] using division and remainders |
| Shift the existing tiles left and add the new one | Append a digit with `acc × 10 + digit` |
| Check the limit mark before adding a tile | [[en/concepts/overflow-guard\|Overflow guard]] |

```mermaid
flowchart TB
  A["Pick up the last tile"] --> B["Check the limit mark"]
  B -- "fits" --> C["Put the tile in the tray"]
  B -- "out of range" --> D["Return 0"]
  C --> E["Repeat until out of tiles"]
```

## The problem: reverse the digits within the 32-bit range

Given an integer `x` in `−2147483648..2147483647`, reverse the order of its decimal digits, keep its sign, and return `0` if the reversed number falls outside that range. The problem assumes an environment without 64-bit integers. For example, `−907` gives `−709`, `32000` gives `23`, and `1563847412` gives `0` because its reversal, `2147483651`, exceeds the upper bound. [Original LeetCode 7 problem](https://leetcode.com/problems/reverse-integer/)

I used to think I could finish the reversal and then check the range. With Java's `int` or Rust's `i32`, the multiply or add during a single append can already overflow. The check needs to use values still inside the representable range.

## How it works

### Direct approach: reverse the string and compare the digits

Format `x` as text, set aside the sign, reverse the digits, and strip leading zeros. An empty string gives zero. Compare the digit string with `"2147483647"` for positive inputs or `"2147483648"` for negative inputs. A reversal can have at most 10 digits because the input is a 32-bit number, so every shorter string fits. For strings of equal length, compare from left to right and decide at the first differing digit. Once it fits, restore the sign and parse the result. With `d` digits, this uses O(d) time and O(d) auxiliary space.

### One-pass approach: take signed remainders

At each step, take a remainder `digit` with the same sign as `x` (or zero), and shorten `x` with division truncated toward zero. After `k` steps, `acc` is the numeric value of the rightmost `k` digits read in reverse order. Here is `−480`:

| Remaining number before step | Extracted digit | Result so far |
|---|---|---|
| `−480` | `0` | `0` |
| `−48` | `−8` | `−8` |
| `−4` | `−4` | `−84` |

Write the upper bound as `214748364 × 10 + 7` and the lower bound as `−214748364 × 10 − 8`. If `acc` is beyond the quotient on the relevant side, every next digit of the same sign takes the result out of range. If `acc` equals the quotient, the result depends on the final digit. The two checks block the unsafe multiply or add before it happens. This approach uses O(d) time and O(1) auxiliary space.

On my machine with Node.js 24, both approaches agreed with a separate `BigInt` test oracle for 100,000 signed 32-bit inputs generated by `(Math.imul(i + 1, 1597334677) ^ 0x5e2ba01d) | 0`. The median over 5 rounds after 2 warmup rounds was 25.7 ms for strings and 9.5 ms for remainders. These timings cover one runtime and dataset. The remainder approach avoids allocating a digit buffer.

## Runnable example

Download the code with both approaches and the self-checks. [TypeScript](../code/neetcode-reverse-integer/reverse.ts) · [Python](../code/neetcode-reverse-integer/reverse.py) · [Go](../code/neetcode-reverse-integer/reverse.go) · [Java](../code/neetcode-reverse-integer/reverse.java) · [JavaScript](../code/neetcode-reverse-integer/reverse.js) · [PHP](../code/neetcode-reverse-integer/reverse.php) · [Rust](../code/neetcode-reverse-integer/reverse.rs).

The tabs show the reversal function that uses division and remainders.

```ts
function reverseDigits(x: number): number {
  let acc = 0;
  while (x !== 0) {
    const digit = x % 10;
    x = Math.trunc(x / 10);
    if (acc > 214748364 || (acc === 214748364 && digit > 7)) return 0;
    if (acc < -214748364 || (acc === -214748364 && digit < -8)) return 0;
    acc = acc * 10 + digit;
  }
  return acc;
}
```

```python
def reverse_digits(x):
    acc = 0
    while x:
        digit = x % 10
        if x < 0 and digit:
            digit -= 10
        x = (x - digit) // 10
        if acc > 214748364 or (acc == 214748364 and digit > 7):
            return 0
        if acc < -214748364 or (acc == -214748364 and digit < -8):
            return 0
        acc = acc * 10 + digit
    return acc
```

```go
func reverseDigits(x int32) int32 {
	var acc int32
	for x != 0 {
		digit := x % 10
		x /= 10
		if acc > 214748364 || (acc == 214748364 && digit > 7) {
			return 0
		}
		if acc < -214748364 || (acc == -214748364 && digit < -8) {
			return 0
		}
		acc = acc*10 + digit
	}
	return acc
}
```

```java
static int reverseDigits(int x) {
    int acc = 0;
    while (x != 0) {
        int digit = x % 10;
        x /= 10;
        if (acc > 214748364 || (acc == 214748364 && digit > 7)) return 0;
        if (acc < -214748364 || (acc == -214748364 && digit < -8)) return 0;
        acc = acc * 10 + digit;
    }
    return acc;
}
```

```js
function reverseDigits(x) {
  let acc = 0;
  while (x !== 0) {
    const digit = x % 10;
    x = Math.trunc(x / 10);
    if (acc > 214748364 || (acc === 214748364 && digit > 7)) return 0;
    if (acc < -214748364 || (acc === -214748364 && digit < -8)) return 0;
    acc = acc * 10 + digit;
  }
  return acc;
}
```

```php
function reverseDigits(int $x): int {
    $acc = 0;
    while ($x !== 0) {
        $digit = $x % 10;
        $x = intdiv($x, 10);
        if ($acc > 214748364 || ($acc === 214748364 && $digit > 7)) return 0;
        if ($acc < -214748364 || ($acc === -214748364 && $digit < -8)) return 0;
        $acc = $acc * 10 + $digit;
    }
    return $acc;
}
```

```rust
fn reverse_digits(mut x: i32) -> i32 {
    let mut acc = 0;
    while x != 0 {
        let digit = x % 10;
        x /= 10;
        if acc > 214748364 || (acc == 214748364 && digit > 7) {
            return 0;
        }
        if acc < -214748364 || (acc == -214748364 && digit < -8) {
            return 0;
        }
        acc = acc * 10 + digit;
    }
    acc
}
```

All seven files print the line below. The suite covers positives, negatives, zero, trailing zeros, both input endpoints, reversals close to either bound, and overflow in both directions. Each case checks both approaches.

```text
12/12 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Taking the absolute value before extracting digits. For `−2147483648`, the magnitude `2147483648` exceeds the positive range of `int` and `i32`. Keeping the sign preserves representable quotients and remainders.
- Using Python's `//` directly. `−48 // 10` gives `−5`, and `−48 % 10` gives 2. If `x < 0` and the remainder is nonzero, subtract 10 from the remainder, then take the exact quotient with `(x - digit) // 10`.
- Using `Math.floor` for a negative quotient in TypeScript or JavaScript. Use `Math.trunc` to truncate toward zero. In PHP, use `intdiv` because `/` can return a float.
- Checking `acc` after appending. Java's `int` may wrap on overflow, and Rust may panic when overflow checks are enabled. Guarding the quotient and the digit keeps the behavior consistent across languages.

## Self-check questions

> [!question]- Why does reversing `32000` give `23`?
> The three zeros become leading zeros and do not change the numeric value. The remainder approach drops them naturally because appending zero to `acc = 0` still gives zero.

> [!question]- What if `acc = -214748364` and the next digit is `−9`?
> Appending would produce `−2147483649`, one below the lower bound. Return 0 before appending. This exercises the boundary condition even though valid inputs do not necessarily visit every boundary state.

> [!question]- Why is comparing `"98"` with `"100"` alphabetically misleading?
> A character comparison can put `"98"` after `"100"`. With no leading zeros, compare lengths first and compare individual digits only for equal lengths.

## References

- [LeetCode 7: Reverse Integer](https://leetcode.com/problems/reverse-integer/)
- [Java Language Specification: division and remainder](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3)
- [Python Language Reference: division and modulo](https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations)
- [Rust Reference: arithmetic operators and overflow](https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators)
- [ECMAScript: Math.trunc](https://tc39.es/ecma262/#sec-math.trunc)
- [Go specification: integer operators](https://go.dev/ref/spec#Integer_operators)
- [PHP manual: intdiv](https://www.php.net/manual/en/function.intdiv.php)
