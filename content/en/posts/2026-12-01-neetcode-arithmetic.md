---
title: "Arithmetic"
description: "Eight NeetCode problems show how processing one digit or bit at a time gives you control over carries, cycles, and overflow."
date: 2026-12-01T21:00:00+07:00
tags: [algorithms, neetcode, arithmetic]
type: learn
level: intermediate
series: neetcode-misc
part: 7
draft: false
lang: en
sources:
  - https://leetcode.com/problems/happy-number/
  - https://leetcode.com/problems/plus-one/
  - https://leetcode.com/problems/powx-n/
  - https://leetcode.com/problems/multiply-strings/
  - https://leetcode.com/problems/reverse-integer/
  - https://leetcode.com/problems/excel-sheet-column-title/
  - https://leetcode.com/problems/greatest-common-divisor-of-strings/
  - https://leetcode.com/problems/roman-to-integer/
  - https://xlinux.nist.gov/dads/HTML/repeatedSquaring.html
---

> [!tldr] Quick read
> - Happy Number extracts digits with remainder and sums their squares. Seeing a value again means the sequence has entered a cycle.
> - Plus One works right to left and passes a carry through trailing 9s. Multiply Strings adds digit-pair products to their columns, then carries from right to left.
> - Pow(x, n) checks whether the exponent is odd, then halves it each round. Widen a signed 32-bit exponent before negating it.
> - Reverse Integer peels off digits from the right and checks the bounds before multiplying the result by 10 and appending each digit.
> - Three added problems reuse the same moves: Excel Sheet Column Title splits a number in base 26 with no zero digit, Greatest Common Divisor of Strings runs Euclid on the string lengths, and Roman to Integer adds or subtracts each symbol depending on the symbol after it.

> [!info] Context
> This is the seventh station on [[en/series/neetcode-misc|the NeetCode line: Mixed Techniques]], after [[en/posts/2026-11-28-neetcode-matrices|station MISC-06: Matrices]]. The examples are arithmetic exercises, starting with familiar long multiplication. You need loops, arrays, and the remainder operation.

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/digit-decomposition|Digit Decomposition]] splits a number into digits using quotient and remainder.
> - [[en/concepts/carry-propagation|Carry Propagation]] moves any amount beyond a single digit to the next column.
> - [[en/concepts/happy-number-cycle|Digit-Square Cycle]] is a loop produced by repeatedly replacing a number with the sum of its squared digits.
> - [[en/concepts/binary-exponentiation|Binary Exponentiation]] computes a power by squaring and processing one exponent bit at a time.
> - An [[en/concepts/overflow-guard|Overflow Guard]] checks the bounds before an operation that could overflow.
> - An **invariant** is a condition that holds before and after each loop iteration. It helps you check that the loop preserves the meaning of the calculation.

## Picture it first: a sheet of graph paper

I get one digit per square on the page. When a column holds 21, I write 1 and carry 2 to the left. If I need to repeat an operation many times, I combine two repetitions into a block, two blocks into four repetitions, and pick the blocks I need. The page has a fixed number of columns, so I check whether the part I've already written will still fit after shifting it left and appending the next digit.

| Everyday life | Concept |
|---|---|
| Lift the rightmost digit and shift the rest over | [[en/concepts/digit-decomposition\|Digit Decomposition]] |
| Write 1 in a square holding 21 and carry 2 left | [[en/concepts/carry-propagation\|Carry Propagation]] |
| Apply the same rule and spot a value you've already seen | [[en/concepts/happy-number-cycle\|Digit-Square Cycle]] |
| Assemble repetitions from blocks of size 1, 2, 4, and 8 | [[en/concepts/binary-exponentiation\|Binary Exponentiation]] |
| Compare the next entry with the bounds of the sheet | [[en/concepts/overflow-guard\|Overflow Guard]] |

```mermaid
flowchart TB
  A["Read one digit<br/>or the last bit"]
  B["Find the carry or<br/>check bounds as needed"]
  C["Update the<br/>processed part"]
  D["Drop the part<br/>just read"]
  A --> B --> C --> D
```

## The problem: how much fits in the numeric type?

I used to turn the input into a number, compute the answer, then convert back to the output type. Try adding 1 to a string of 100 nines. JavaScript's `Number` type guarantees exact representation of every integer only within `-(2^53 - 1)` through `2^53 - 1`. Multiply Strings requires working directly with digit strings. Reverse Integer constrains the computation to signed 32-bit integers. Pow(x, n) has a different constraint. Multiplying `|n|` times can take billions of steps, even for a small answer.

## How it works

I start with the smallest unit that still carries meaning. For a decimal number, that's a digit and its place value. For a power, I check whether the exponent is odd. After each iteration, I want to know what the processed part represents and how much smaller the remaining work has become.

### Anchor problem Multiply Strings: accumulate by column before carrying

Index both strings from the left and allocate `m+n` slots for strings of length `m` and `n`. The product of digits at `i` and `j` goes into slot `i+j+1`, with place value `10^(m+n-2-i-j)`. For `23 × 47`, that's `8` in the hundreds column, `26` in the tens from `2×7 + 3×4`, and `21` in the ones.

| Step | Columns from left to right |
|---|---|
| Add each product, leaving one slot at the front | `[0, 8, 26, 21]` |
| Carry 2 from the ones column to the tens | `[0, 8, 28, 1]` |
| Carry 2 from the tens column to the hundreds | `[0, 10, 8, 1]` |
| Carry 1 from the hundreds column to the thousands | `[1, 0, 8, 1]` |

Moving ten units from a column to one unit in the column on its left preserves the value. Scan right to left so each column has received its carry before you finalize it. Accumulation takes O(m·n) time, the carry pass takes O(m+n), and the column array uses O(m+n) space. At a maximum of 200 digits per input, each raw column sum has up to 200 products, each at most 81.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/neetcode-arithmetic/digit-columns.en.html" title="Accumulation and carries for 23 times 47" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Finalizing columns from right to left sends each carry to a column you can still change.</span><a href="../diagrams/neetcode-arithmetic/digit-columns.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Same breakdown, different state to keep

| Problem | What changes |
|---|---|
| [[en/problems/happy-number\|Happy Number]] | One pass over the digits produces a new number. Move two values at different rates to detect a cycle. |
| [[en/problems/plus-one\|Plus One]] | Carry through the trailing 9s and stop at the first digit below 9. You may need a new slot at the front. |
| [[en/problems/powx-n\|Pow(x, n)]] | Keep `result × base^exponent` equal to the target value. When the exponent is odd, multiply one `base` into the result, then halve the remaining exponent and square the base. |
| [[en/problems/multiply-strings\|Multiply Strings]] | Keep a sum for each place value. Normalize each column to a digit after accumulating the products. |
| [[en/problems/reverse-integer\|Reverse Integer]] | Keep the reversed prefix and append the next digit with `result × 10 + digit`. Guard against overflow before doing that operation. |
| [[en/problems/excel-sheet-column-title\|Excel Sheet Column Title]] | Split the number in base 26, but with digits from 1 to 26. Subtract 1 before every remainder and division: the last letter is `'A' + (n − 1) % 26`. |
| [[en/problems/greatest-common-divisor-of-strings\|Greatest Common Divisor of Strings]] | A common divisor exists if and only if `str1 + str2 == str2 + str1`. Then the answer is the prefix of length `gcd(m, n)`, computed by Euclid on the two lengths. |
| [[en/problems/roman-to-integer\|Roman to Integer]] | Read left to right. Subtract a symbol that is smaller than the symbol right after it, add the others. |

For Happy Number, a positive 32-bit integer has at most 10 digits, so the first sum is at most `10×81 = 810`. Subsequent values stay within a finite range. Each value determines the next one, so the sequence reaches 1 or repeats. Two fast steps for each slow step guarantee the two values meet in the cycle. The fixed point 1 is the successful cycle.

For Plus One, `[2,9,9]` becomes `[3,0,0]`, and `[9,9]` needs a new leading digit to become `[1,0,0]`. The number of columns touched is the number of trailing 9s plus at most one. The worst case takes O(n) time.

For Pow(x, n), `13 = 8 + 4 + 1`, so I need the blocks `x^8`, `x^4`, and `x`. Each iteration halves the remaining exponent, taking O(log |n|) steps when `|n| ≥ 2` and O(1) space. For a negative exponent, I use the reciprocal base and a positive exponent. The type must be able to represent `-(-2147483648)`.

For Reverse Integer, the target range is `[-2147483648, 2147483647]`. If the reversed prefix is exactly `214748364`, the next digit can be at most 7. If it's `-214748364`, the next digit must be at least −8. Checking those limits first keeps every intermediate result in range. Each iteration drops one digit, taking O(d) time for `d` digits and O(1) space.

The three added problems reuse these moves with one small twist. Excel Sheet Column Title is still [[en/concepts/digit-decomposition|Digit Decomposition]], but the number system has no zero digit, so I subtract 1 before splitting. Greatest Common Divisor of Strings reduces the string problem to the greatest common divisor of two lengths, after a two-way join check. Roman to Integer reads symbols left to right and only needs to look one symbol ahead to decide whether to add or subtract. The three problem pages have their own code.

## Runnable example

All seven versions check the first five problems in the table above on the same 11 cases, including an unsuccessful digit-square cycle, an all-9 array, the smallest exponent, multiplication by zero, a negative number with trailing zeros, and a reversal that overflows. Download [TypeScript](../code/neetcode-arithmetic/station.ts), [Python](../code/neetcode-arithmetic/station.py), [Go](../code/neetcode-arithmetic/station.go), [Java](../code/neetcode-arithmetic/station.java), [JavaScript](../code/neetcode-arithmetic/station.js), [PHP](../code/neetcode-arithmetic/station.php), or [Rust](../code/neetcode-arithmetic/station.rs).

```ts
import { deepStrictEqual, strictEqual } from "node:assert";

function digitSquareSum(n: number): number {
  let sum = 0;
  while (n > 0) {
    const digit = n % 10;
    sum += digit * digit;
    n = Math.trunc(n / 10);
  }
  return sum;
}

function isHappy(n: number): boolean {
  let slow = n;
  let fast = n;
  do {
    slow = digitSquareSum(slow);
    fast = digitSquareSum(digitSquareSum(fast));
  } while (slow !== fast);
  return slow === 1;
}

function plusOne(digits: number[]): number[] {
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] < 9) {
      digits[i]++;
      return digits;
    }
    digits[i] = 0;
  }
  return [1, ...digits];
}

function pow(base: number, exponent: number): number {
  if (exponent < 0) {
    base = 1 / base;
    exponent = -exponent;
  }
  let result = 1;
  while (exponent > 0) {
    if (exponent % 2 === 1) result *= base;
    exponent = Math.trunc(exponent / 2);
    if (exponent > 0) base *= base;
  }
  return result;
}

function multiply(a: string, b: string): string {
  const columns = new Array<number>(a.length + b.length).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      columns[i + j + 1] += Number(a[i]) * Number(b[j]);
    }
  }
  for (let i = columns.length - 1; i > 0; i--) {
    columns[i - 1] += Math.trunc(columns[i] / 10);
    columns[i] %= 10;
  }
  return columns.join("").replace(/^0+/, "") || "0";
}

function reverse(n: number): number {
  let result = 0;
  while (n !== 0) {
    const digit = n % 10;
    n = Math.trunc(n / 10);
    if (result > 214748364 || (result === 214748364 && digit > 7) ||
        result < -214748364 || (result === -214748364 && digit < -8)) return 0;
    result = result * 10 + digit;
  }
  return result;
}

strictEqual(isHappy(7), true);
strictEqual(isHappy(2), false);
deepStrictEqual(plusOne([2, 9, 9]), [3, 0, 0]);
deepStrictEqual(plusOne([9, 9]), [1, 0, 0]);
strictEqual(pow(2, -3), 0.125);
strictEqual(pow(-1, -2147483648), 1);
strictEqual(multiply("23", "47"), "1081");
strictEqual(multiply("0", "88"), "0");
strictEqual(reverse(-1200), -21);
strictEqual(reverse(1534236469), 0);
strictEqual(reverse(-2147483412), -2143847412);
console.log("11/11 ca đúng");
```
```py
def digit_square_sum(n):
    total = 0
    while n:
        n, digit = divmod(n, 10)
        total += digit * digit
    return total


def is_happy(n):
    slow = fast = n
    while True:
        slow = digit_square_sum(slow)
        fast = digit_square_sum(digit_square_sum(fast))
        if slow == fast:
            return slow == 1


def plus_one(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1, *digits]


def power(base, exponent):
    if exponent < 0:
        base = 1 / base
        exponent = -exponent
    result = 1.0
    while exponent:
        if exponent % 2:
            result *= base
        exponent //= 2
        if exponent:
            base *= base
    return result


def multiply(a, b):
    columns = [0] * (len(a) + len(b))
    for i, left in enumerate(a):
        for j, right in enumerate(b):
            columns[i + j + 1] += int(left) * int(right)
    for i in range(len(columns) - 1, 0, -1):
        carry, columns[i] = divmod(columns[i], 10)
        columns[i - 1] += carry
    return "".join(map(str, columns)).lstrip("0") or "0"


def reverse(n):
    result = 0
    while n:
        digit = n % (-10 if n < 0 else 10)
        n = (n - digit) // 10
        if (
            result > 214748364 or (result == 214748364 and digit > 7)
            or result < -214748364 or (result == -214748364 and digit < -8)
        ):
            return 0
        result = result * 10 + digit
    return result


assert is_happy(7)
assert not is_happy(2)
assert plus_one([2, 9, 9]) == [3, 0, 0]
assert plus_one([9, 9]) == [1, 0, 0]
assert power(2, -3) == 0.125
assert power(-1, -2147483648) == 1
assert multiply("23", "47") == "1081"
assert multiply("0", "88") == "0"
assert reverse(-1200) == -21
assert reverse(1534236469) == 0
assert reverse(-2147483412) == -2143847412
print("11/11 ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
	"strings"
)

func digitSquareSum(n int) int {
	sum := 0
	for n > 0 {
		digit := n % 10
		sum += digit * digit
		n /= 10
	}
	return sum
}

func isHappy(n int) bool {
	slow, fast := n, n
	for {
		slow = digitSquareSum(slow)
		fast = digitSquareSum(digitSquareSum(fast))
		if slow == fast {
			return slow == 1
		}
	}
}

func plusOne(digits []int) []int {
	for i := len(digits) - 1; i >= 0; i-- {
		if digits[i] < 9 {
			digits[i]++
			return digits
		}
		digits[i] = 0
	}
	return append([]int{1}, digits...)
}

func power(base float64, n int32) float64 {
	exponent := int64(n)
	if exponent < 0 {
		base = 1 / base
		exponent = -exponent
	}
	result := 1.0
	for exponent > 0 {
		if exponent%2 == 1 {
			result *= base
		}
		exponent /= 2
		if exponent > 0 {
			base *= base
		}
	}
	return result
}

func multiply(a, b string) string {
	columns := make([]int, len(a)+len(b))
	for i := range a {
		for j := range b {
			columns[i+j+1] += int(a[i]-'0') * int(b[j]-'0')
		}
	}
	for i := len(columns) - 1; i > 0; i-- {
		columns[i-1] += columns[i] / 10
		columns[i] %= 10
	}
	var result strings.Builder
	for _, digit := range columns {
		if digit != 0 || result.Len() > 0 {
			result.WriteByte(byte(digit) + '0')
		}
	}
	if result.Len() == 0 {
		return "0"
	}
	return result.String()
}

func reverse(n int32) int32 {
	var result int32
	for n != 0 {
		digit := n % 10
		n /= 10
		if result > 214748364 || (result == 214748364 && digit > 7) ||
			result < -214748364 || (result == -214748364 && digit < -8) {
			return 0
		}
		result = result*10 + digit
	}
	return result
}

func main() {
	cases := []bool{
		isHappy(7),
		!isHappy(2),
		slices.Equal(plusOne([]int{2, 9, 9}), []int{3, 0, 0}),
		slices.Equal(plusOne([]int{9, 9}), []int{1, 0, 0}),
		power(2, -3) == 0.125,
		power(-1, -2147483648) == 1,
		multiply("23", "47") == "1081",
		multiply("0", "88") == "0",
		reverse(-1200) == -21,
		reverse(1534236469) == 0,
		reverse(-2147483412) == -2143847412,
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
    static int digitSquareSum(int n) {
        int sum = 0;
        while (n > 0) {
            int digit = n % 10;
            sum += digit * digit;
            n /= 10;
        }
        return sum;
    }

    static boolean isHappy(int n) {
        int slow = n, fast = n;
        do {
            slow = digitSquareSum(slow);
            fast = digitSquareSum(digitSquareSum(fast));
        } while (slow != fast);
        return slow == 1;
    }

    static int[] plusOne(int[] digits) {
        for (int i = digits.length - 1; i >= 0; i--) {
            if (digits[i] < 9) {
                digits[i]++;
                return digits;
            }
            digits[i] = 0;
        }
        int[] longer = new int[digits.length + 1];
        longer[0] = 1;
        return longer;
    }

    static double power(double base, int n) {
        long exponent = n;
        if (exponent < 0) {
            base = 1 / base;
            exponent = -exponent;
        }
        double result = 1;
        while (exponent > 0) {
            if (exponent % 2 == 1) result *= base;
            exponent /= 2;
            if (exponent > 0) base *= base;
        }
        return result;
    }

    static String multiply(String a, String b) {
        int[] columns = new int[a.length() + b.length()];
        for (int i = 0; i < a.length(); i++) {
            for (int j = 0; j < b.length(); j++) {
                columns[i + j + 1] += (a.charAt(i) - '0') * (b.charAt(j) - '0');
            }
        }
        for (int i = columns.length - 1; i > 0; i--) {
            columns[i - 1] += columns[i] / 10;
            columns[i] %= 10;
        }
        StringBuilder result = new StringBuilder();
        for (int digit : columns) {
            if (digit != 0 || result.length() > 0) result.append(digit);
        }
        return result.length() == 0 ? "0" : result.toString();
    }

    static int reverse(int n) {
        int result = 0;
        while (n != 0) {
            int digit = n % 10;
            n /= 10;
            if (result > 214748364 || (result == 214748364 && digit > 7) ||
                result < -214748364 || (result == -214748364 && digit < -8)) return 0;
            result = result * 10 + digit;
        }
        return result;
    }

    public static void main(String[] args) {
        boolean[] cases = {
            isHappy(7),
            !isHappy(2),
            Arrays.equals(plusOne(new int[]{2, 9, 9}), new int[]{3, 0, 0}),
            Arrays.equals(plusOne(new int[]{9, 9}), new int[]{1, 0, 0}),
            power(2, -3) == 0.125,
            power(-1, Integer.MIN_VALUE) == 1,
            multiply("23", "47").equals("1081"),
            multiply("0", "88").equals("0"),
            reverse(-1200) == -21,
            reverse(1534236469) == 0,
            reverse(-2147483412) == -2143847412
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

function digitSquareSum(n) {
  let sum = 0;
  while (n > 0) {
    const digit = n % 10;
    sum += digit * digit;
    n = Math.trunc(n / 10);
  }
  return sum;
}

function isHappy(n) {
  let slow = n;
  let fast = n;
  do {
    slow = digitSquareSum(slow);
    fast = digitSquareSum(digitSquareSum(fast));
  } while (slow !== fast);
  return slow === 1;
}

function plusOne(digits) {
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] < 9) {
      digits[i]++;
      return digits;
    }
    digits[i] = 0;
  }
  return [1, ...digits];
}

function pow(base, exponent) {
  if (exponent < 0) {
    base = 1 / base;
    exponent = -exponent;
  }
  let result = 1;
  while (exponent > 0) {
    if (exponent % 2 === 1) result *= base;
    exponent = Math.trunc(exponent / 2);
    if (exponent > 0) base *= base;
  }
  return result;
}

function multiply(a, b) {
  const columns = new Array(a.length + b.length).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      columns[i + j + 1] += Number(a[i]) * Number(b[j]);
    }
  }
  for (let i = columns.length - 1; i > 0; i--) {
    columns[i - 1] += Math.trunc(columns[i] / 10);
    columns[i] %= 10;
  }
  return columns.join("").replace(/^0+/, "") || "0";
}

function reverse(n) {
  let result = 0;
  while (n !== 0) {
    const digit = n % 10;
    n = Math.trunc(n / 10);
    if (result > 214748364 || (result === 214748364 && digit > 7) ||
        result < -214748364 || (result === -214748364 && digit < -8)) return 0;
    result = result * 10 + digit;
  }
  return result;
}

strictEqual(isHappy(7), true);
strictEqual(isHappy(2), false);
deepStrictEqual(plusOne([2, 9, 9]), [3, 0, 0]);
deepStrictEqual(plusOne([9, 9]), [1, 0, 0]);
strictEqual(pow(2, -3), 0.125);
strictEqual(pow(-1, -2147483648), 1);
strictEqual(multiply("23", "47"), "1081");
strictEqual(multiply("0", "88"), "0");
strictEqual(reverse(-1200), -21);
strictEqual(reverse(1534236469), 0);
strictEqual(reverse(-2147483412), -2143847412);
console.log("11/11 ca đúng");
```
```php
<?php

function digitSquareSum(int $n): int {
    $sum = 0;
    while ($n > 0) {
        $digit = $n % 10;
        $sum += $digit * $digit;
        $n = intdiv($n, 10);
    }
    return $sum;
}

function isHappy(int $n): bool {
    $slow = $fast = $n;
    do {
        $slow = digitSquareSum($slow);
        $fast = digitSquareSum(digitSquareSum($fast));
    } while ($slow !== $fast);
    return $slow === 1;
}

function plusOne(array $digits): array {
    for ($i = count($digits) - 1; $i >= 0; $i--) {
        if ($digits[$i] < 9) {
            $digits[$i]++;
            return $digits;
        }
        $digits[$i] = 0;
    }
    return [1, ...$digits];
}

function power(float $base, int $exponent): float {
    if ($exponent < 0) {
        $base = 1 / $base;
        $exponent = -$exponent;
    }
    $result = 1.0;
    while ($exponent > 0) {
        if ($exponent % 2 === 1) $result *= $base;
        $exponent = intdiv($exponent, 2);
        if ($exponent > 0) $base *= $base;
    }
    return $result;
}

function multiply(string $a, string $b): string {
    $columns = array_fill(0, strlen($a) + strlen($b), 0);
    for ($i = 0; $i < strlen($a); $i++) {
        for ($j = 0; $j < strlen($b); $j++) {
            $columns[$i + $j + 1] += (int) $a[$i] * (int) $b[$j];
        }
    }
    for ($i = count($columns) - 1; $i > 0; $i--) {
        $columns[$i - 1] += intdiv($columns[$i], 10);
        $columns[$i] %= 10;
    }
    return ltrim(implode('', $columns), '0') ?: '0';
}

function reverseDigits(int $n): int {
    $result = 0;
    while ($n !== 0) {
        $digit = $n % 10;
        $n = intdiv($n, 10);
        if ($result > 214748364 || ($result === 214748364 && $digit > 7) ||
            $result < -214748364 || ($result === -214748364 && $digit < -8)) return 0;
        $result = $result * 10 + $digit;
    }
    return $result;
}

$cases = [
    isHappy(7),
    !isHappy(2),
    plusOne([2, 9, 9]) === [3, 0, 0],
    plusOne([9, 9]) === [1, 0, 0],
    power(2, -3) === 0.125,
    power(-1, -2147483648) === 1.0,
    multiply('23', '47') === '1081',
    multiply('0', '88') === '0',
    reverseDigits(-1200) === -21,
    reverseDigits(1534236469) === 0,
    reverseDigits(-2147483412) === -2143847412,
];
foreach ($cases as $i => $passed) {
    if (!$passed) throw new RuntimeException('case ' . ($i + 1));
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn digit_square_sum(mut n: i32) -> i32 {
    let mut sum = 0;
    while n > 0 {
        let digit = n % 10;
        sum += digit * digit;
        n /= 10;
    }
    sum
}

fn is_happy(n: i32) -> bool {
    let (mut slow, mut fast) = (n, n);
    loop {
        slow = digit_square_sum(slow);
        fast = digit_square_sum(digit_square_sum(fast));
        if slow == fast {
            return slow == 1;
        }
    }
}

fn plus_one(mut digits: Vec<u8>) -> Vec<u8> {
    for digit in digits.iter_mut().rev() {
        if *digit < 9 {
            *digit += 1;
            return digits;
        }
        *digit = 0;
    }
    digits.insert(0, 1);
    digits
}

fn power(mut base: f64, n: i32) -> f64 {
    let mut exponent = i64::from(n);
    if exponent < 0 {
        base = 1.0 / base;
        exponent = -exponent;
    }
    let mut result = 1.0;
    while exponent > 0 {
        if exponent % 2 == 1 {
            result *= base;
        }
        exponent /= 2;
        if exponent > 0 {
            base *= base;
        }
    }
    result
}

fn multiply(a: &str, b: &str) -> String {
    let mut columns = vec![0_u32; a.len() + b.len()];
    for (i, left) in a.bytes().enumerate() {
        for (j, right) in b.bytes().enumerate() {
            columns[i + j + 1] += u32::from(left - b'0') * u32::from(right - b'0');
        }
    }
    for i in (1..columns.len()).rev() {
        columns[i - 1] += columns[i] / 10;
        columns[i] %= 10;
    }
    let first = columns
        .iter()
        .position(|&digit| digit != 0)
        .unwrap_or(columns.len() - 1);
    columns[first..]
        .iter()
        .map(|&digit| char::from(b'0' + digit as u8))
        .collect()
}

fn reverse(mut n: i32) -> i32 {
    let mut result = 0;
    while n != 0 {
        let digit = n % 10;
        n /= 10;
        if result > 214748364
            || (result == 214748364 && digit > 7)
            || result < -214748364
            || (result == -214748364 && digit < -8)
        {
            return 0;
        }
        result = result * 10 + digit;
    }
    result
}

fn main() {
    assert!(is_happy(7));
    assert!(!is_happy(2));
    assert_eq!(plus_one(vec![2, 9, 9]), vec![3, 0, 0]);
    assert_eq!(plus_one(vec![9, 9]), vec![1, 0, 0]);
    assert_eq!(power(2.0, -3), 0.125);
    assert_eq!(power(-1.0, i32::MIN), 1.0);
    assert_eq!(multiply("23", "47"), "1081");
    assert_eq!(multiply("0", "88"), "0");
    assert_eq!(reverse(-1200), -21);
    assert_eq!(reverse(1534236469), 0);
    assert_eq!(reverse(-2147483412), -2143847412);
    println!("11/11 ca đúng");
}
```

```text
11/11 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Converting an entire Multiply Strings input to `Number` can lose digits before you multiply. Correct digit-pair products still need to go in the right columns.
- Finalizing the tens column before the ones misses the incoming carry. A zero product must still return one digit, `"0"`.
- In JavaScript, using `>>` to halve the exponent can turn `2147483648` negative because the operator coerces its input to a signed 32-bit integer. Use `Math.trunc(exponent / 2)`.
- Python integer division with `//` rounds down, so `-12 // 10 = -2`. To reverse a negative number with a signed digit, use `n % -10`, then divide `n - digit`, which is already a multiple of 10.
- Checking after calculating `result × 10 + digit` is too late with a fixed-width type. Zero is also a valid answer when the input is zero.

## Self-check questions

> [!question]- Why do 2 × 7 and 3 × 4 land in the same column for 23 × 47?
> Both products combine a tens digit and a ones digit, so both have place value 10.

> [!question]- What does it mean when the two walkers meet in Happy Number?
> They've entered a cycle. The successful cycle for this transformation contains only 1, so return true when they meet at 1.

> [!question]- Why start a power calculation with the reciprocal base?
> For a nonzero base, `x^(-k) = (1/x)^k`. The exponent is now positive and can be reduced by halving.

> [!question]- With `result = -214748364`, what's the difference between appending −8 and −9?
> Appending −8 gives the lower bound `-2147483648`. Appending −9 goes below it, so return 0 before the multiply-add.

## References

- Original problem statements and constraints. [Happy Number](https://leetcode.com/problems/happy-number/), [Plus One](https://leetcode.com/problems/plus-one/), [Pow(x, n)](https://leetcode.com/problems/powx-n/), [Multiply Strings](https://leetcode.com/problems/multiply-strings/), [Reverse Integer](https://leetcode.com/problems/reverse-integer/).
- Definition of repeated squaring. [NIST DADS](https://xlinux.nist.gov/dads/HTML/repeatedSquaring.html).
- Safe integer range and coercion rules for bit shifts. [ECMAScript Number.MAX_SAFE_INTEGER](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-number.max_safe_integer), [ECMAScript Number::signedRightShift](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-signedRightShift).
- Integer division and remainder rules. [Python Language Reference](https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations).
