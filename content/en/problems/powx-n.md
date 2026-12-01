---
title: "Pow(x, n)"
description: "Compute negative integer powers by taking a reciprocal and repeatedly squaring, including at the 32-bit integer boundary."
date: 2026-12-01
tags: [algorithms, neetcode, arithmetic]
level: intermediate
draft: false
type: problem
lc: 50
lang: en
sources:
  - https://leetcode.com/problems/powx-n/
  - https://leetcode.cn/problems/powx-n/solutions/238559/powx-n-by-leetcode-solution/
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.15.4
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-number-signedRightShift
  - https://www.php.net/manual/en/function.intdiv.php
---

> [!tldr] Quick read
> - Multiplying by the base one factor at a time takes O(|n|) operations. [[en/concepts/binary-exponentiation|Binary exponentiation]] halves the remaining exponent per iteration, for O(log(|n| + 1)) time and O(1) extra memory.
> - For a negative exponent, take the reciprocal of the base first and work with the magnitude of the exponent.
> - The smallest exponent is −2³¹. Widen a signed 32-bit exponent before taking its absolute value.

> [!info] Context
> This is LeetCode problem 50, part of [[en/posts/2026-12-01-neetcode-arithmetic|station MISC-07: Arithmetic]] on **the NeetCode line: Mixed Techniques**. I picture bundles of 1, 2, 4, and 8 identical factors and pick exactly the bundles I need to multiply. You only need to know multiplication, integer division, and loops.

> [!abstract]- Quick glossary for this post (click to open)
> - Base: the number repeatedly multiplied. A positive integer exponent counts how many times that number appears as a factor.
> - The reciprocal of `x` is `1/x` when `x ≠ 0`.
> - Invariant: a statement that holds before and after each iteration.
> - A floating-point number represents a real number approximately. Different multiplication orders can round differently.

## Picture it first: pick bundles of factors

I need exactly 13 factors to compute 1.2¹³. The table holds bundles of 1, 2, 4, and 8. I can combine two bundles of the same size by squaring the value of one of them. Since 13 = 8 + 4 + 1, I take those three bundles and skip the bundle of 2.

| Everyday life | Concept |
|---|---|
| Combine two bundles of the same size | Square the current base |
| Take bundles 1, 4, and 8 | Multiply the running product by the powers selected by 1 bits |
| Replace each factor with its reciprocal | Convert a negative exponent to a positive one |

```mermaid
flowchart TB
  A["Bundle of 1: take"] --> B["Bundle of 2: skip"]
  B --> C["Bundle of 4: take"]
  C --> D["Bundle of 8: take"]
  D --> E["Exactly 13 factors"]
```

## The problem: compute an integer power

Compute `xⁿ` with a base in (−100, 100), an integer exponent in [−2³¹, 2³¹ − 1], and a result in [−10⁴, 10⁴]. If the base is zero, the problem only allows positive exponents. For example, `4⁻³ = 1/64` and `(−3)³ = −27`. [Original problem: LeetCode 50](https://leetcode.com/problems/powx-n/)

I used to write a loop that multiplied by `x` exactly `|n|` times. It handles small exponents but takes more than two billion iterations with base −1 and exponent −2³¹, even though the answer is 1.

## How it works

### Brute force: multiply one factor at a time

Normalize the input by using `1/x` when `n < 0`. Start with the empty product of 1, then multiply by the normalized base exactly `|n|` times. When `n = 0`, the empty product is already the answer. This uses O(1) extra memory and O(|n| + 1) time.

### Main approach: square and halve

For the running product `answer`, current base `base`, and remaining exponent `e`, maintain `answer × baseᵉ = xⁿ` in exact arithmetic. Write `e = 2q + r`, where `r` is 0 or 1. If `r = 1`, multiply `answer` by `base` to take out one factor. The remaining factors form `(base²)ᑫ`, so square the base and set `e = q`. At `e = 0`, `answer` is the entire product. The code skips the last square because the new base would go unused.

```mermaid
flowchart TB
  A["e = 2q + r"] --> B["r = 1?<br/>Take one base"]
  B --> C["If e > 1<br/>base ← base²"]
  C --> D["e ← q<br/>Repeat if e > 0"]
```

With `e = 13`, the exponents are `13 → 6 → 3 → 1 → 0`. The three odd values correspond to the three bundles I picked. There are O(log(|n| + 1)) iterations when `n ≠ 0`, while `n = 0` returns right after initialization. The base, exponent, and running product take O(1) extra memory.

I added counters to the multiplications in the JavaScript implementation and ran it with `x = 1` and `n = 1_000_000`. Both approaches returned 1. The linear loop took **1,000,000** multiplications. Binary exponentiation took **26**, with 19 squares and 7 bundle multiplications. These are operation counts.

## Runnable example

The tabs show the algorithms from files with standalone checks at the bottom. Both approaches run on the same seven small cases in each file, including a negative base, fractions, a zero exponent, and a result that requires rounding. The binary approach alone runs on the two additional 32-bit boundary cases.

```ts
function powerLinear(x: number, n: number): number {
  if (n < 0) x = 1 / x
  let answer = 1
  for (let e = Math.abs(n); e > 0; e--) answer *= x
  return answer
}

function powerBinary(x: number, n: number): number {
  if (n < 0) x = 1 / x
  let answer = 1
  for (let e = Math.abs(n); e > 0; e = Math.floor(e / 2)) {
    if (e % 2 === 1) answer *= x
    if (e > 1) x *= x
  }
  return answer
}
```

```python
def power_linear(x, n):
    if n < 0:
        x = 1 / x
    answer = 1.0
    for _ in range(abs(n)):
        answer *= x
    return answer

def power_binary(x, n):
    if n < 0:
        x = 1 / x
    answer, e = 1.0, abs(n)
    while e > 0:
        if e % 2 == 1:
            answer *= x
        if e > 1:
            x *= x
        e //= 2
    return answer
```

```go
func powerLinear(x float64, n int32) float64 {
	e := int64(n)
	if e < 0 {
		x, e = 1/x, -e
	}
	answer := 1.0
	for ; e > 0; e-- {
		answer *= x
	}
	return answer
}

func powerBinary(x float64, n int32) float64 {
	e := int64(n)
	if e < 0 {
		x, e = 1/x, -e
	}
	answer := 1.0
	for ; e > 0; e /= 2 {
		if e%2 == 1 {
			answer *= x
		}
		if e > 1 {
			x *= x
		}
	}
	return answer
}
```

```java
static double powerLinear(double x, int n) {
    if (n < 0) x = 1 / x;
    double answer = 1;
    for (long e = Math.abs((long) n); e > 0; e--) answer *= x;
    return answer;
}

static double powerBinary(double x, int n) {
    if (n < 0) x = 1 / x;
    double answer = 1;
    for (long e = Math.abs((long) n); e > 0; e /= 2) {
        if (e % 2 == 1) answer *= x;
        if (e > 1) x *= x;
    }
    return answer;
}
```

```js
function powerLinear(x, n) {
  if (n < 0) x = 1 / x
  let answer = 1
  for (let e = Math.abs(n); e > 0; e--) answer *= x
  return answer
}

function powerBinary(x, n) {
  if (n < 0) x = 1 / x
  let answer = 1
  for (let e = Math.abs(n); e > 0; e = Math.floor(e / 2)) {
    if (e % 2 === 1) answer *= x
    if (e > 1) x *= x
  }
  return answer
}
```

```php
function powerLinear(float $x, int $n): float {
    if ($n < 0) $x = 1 / $x;
    $answer = 1.0;
    for ($e = abs($n); $e > 0; $e--) $answer *= $x;
    return $answer;
}

function powerBinary(float $x, int $n): float {
    if ($n < 0) $x = 1 / $x;
    $answer = 1.0;
    for ($e = abs($n); $e > 0; $e = intdiv($e, 2)) {
        if ($e % 2 === 1) $answer *= $x;
        if ($e > 1) $x *= $x;
    }
    return $answer;
}
```

```rust
fn power_linear(mut x: f64, n: i32) -> f64 {
    if n < 0 {
        x = 1.0 / x;
    }
    let mut answer = 1.0;
    for _ in 0..i64::from(n).abs() {
        answer *= x;
    }
    answer
}

fn power_binary(mut x: f64, n: i32) -> f64 {
    if n < 0 {
        x = 1.0 / x;
    }
    let mut e = i64::from(n).abs();
    let mut answer = 1.0;
    while e > 0 {
        if e % 2 == 1 {
            answer *= x;
        }
        if e > 1 {
            x *= x;
        }
        e /= 2;
    }
    answer
}
```

Download the source: [TypeScript](../code/neetcode-powx-n/power.ts) · [Python](../code/neetcode-powx-n/power.py) · [Go](../code/neetcode-powx-n/power.go) · [Java](../code/neetcode-powx-n/power.java) · [JavaScript](../code/neetcode-powx-n/power.js) · [PHP](../code/neetcode-powx-n/power.php) · [Rust](../code/neetcode-powx-n/power.rs).

Each language reports:

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Inverting the base before the loop avoids computing a huge positive power only to take its reciprocal. The base's sign and the exponent's parity still determine the sign of the result.
- In Java, `Math.abs(Integer.MIN_VALUE)` is still negative. The Rust and Go examples widen the `i32` or `int32` to 64 bits before negating it or taking the absolute value.
- TypeScript and JavaScript can represent 2³¹ exactly as a `number`, but `>>` coerces its operand to a signed 32-bit integer. Use `Math.floor(e / 2)` to handle a magnitude of 2³¹. Python uses `//`, while 64-bit PHP uses `intdiv` to keep the exponent integral.
- Floating-point results can differ in the last digits. The checks use a relative tolerance for nonzero results and an exact check for the zero result.

## Self-check questions

> [!question]- With exponent 10, which bundles of the original base go into the product?
> 10 = 8 + 2. The product gets the two bundles corresponding to the two 1 bits.

> [!question]- After removing one factor for odd e, why square the base before halving the exponent?
> Two old factors become one new factor. When e = 2q + 1, q pairs remain.

> [!question]- Why is it too late to widen the type after taking the absolute value of −2³¹?
> The absolute value operation already ran on the 32-bit type. Positive 2³¹ doesn't fit in that type.

## References

- [LeetCode 50: Pow(x, n)](https://leetcode.com/problems/powx-n/)
- [LeetCode: repeated squaring editorial](https://leetcode.cn/problems/powx-n/solutions/238559/powx-n-by-leetcode-solution/)
- [Java Language Specification: unary minus](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.15.4)
- [ECMAScript: signed right shift](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-number-signedRightShift)
- [PHP: integer division](https://www.php.net/manual/en/function.intdiv.php)
