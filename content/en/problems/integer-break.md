---
title: "Integer Break"
description: "Cut n into at least two positive integers with the largest product, using DP over the first piece or the argument that only pieces of 2 and 3 matter."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, math]
type: problem
lc: 343
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/integer-break/
  - https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec19/
---

> [!tldr] Quick read
> - Let `dp[i]` be the largest product when i is cut into **at least two** pieces. Pick the first piece j; the rest `i − j` either **stays whole** or is **cut further**: `dp[i] = max(j · max(i − j, dp[i − j]))`. O(n²) time.
> - The main trap is the phrase "at least two pieces". `dp[3] = 2` because a cut is required, yet a piece of length 3 inside a larger number is still worth 3. That is why the formula takes `max(i − j, dp[i − j])`.
> - A math argument shows that only pieces of 2 and 3 are needed, with as many 3s as possible and at most two 2s. That gives a formula by `n mod 3`.
> - Brute force makes exactly 2ⁿ⁻¹ calls: 537 million calls and 2.6 seconds at n = 30. DP needs 435 comparisons.

> [!info] Context
> This is LeetCode 343, at [[en/posts/2026-11-27-neetcode-linear-dp|station DP-01: One-Dimensional Recurrences]] on **the NeetCode Line: Dynamic Programming**. Earlier problems on this station read one or two cells just before. This one reads **every** smaller cell, and it needs a very precise statement of what cell i means. You only need nested loops and multiplication.

> [!abstract]- Quick glossary for this post (click to open)
> - A [[en/concepts/dp-state|DP state]] is a question tied to an index. Here cell i answers "what is the largest product when i is cut into at least two pieces".
> - A [[en/concepts/recurrence-relation|recurrence]] computes a larger cell from smaller ones. Here it takes the max over the first piece j.
> - [[en/concepts/memoization|Memoization]] stores the answer for each i so it is not recomputed.
> - A [[en/concepts/greedy-choice|greedy choice]] takes the locally best option right away and proves it does not spoil the answer. Here it is "take pieces of 3 first".
> - **`n mod 3`** is the remainder when n is divided by 3: 0, 1 or 2.

## Picture it first: cutting a log sold by the product

A workshop has a log n meters long. A customer has an odd rule: the price is the **product** of the piece lengths, and the workshop must make at least one cut. The sawyer faces one question: how long is the first piece, and should the rest be cut again?

| Everyday life | Concept |
|---|---|
| A log i meters long | The number i |
| Best price when at least one cut is required | `dp[i]` |
| First piece of length j | The last choice of the recurrence |
| The rest left as one piece | Term `i − j` |
| The rest cut further | Term `dp[i − j]` |
| A price book for every length | The DP table |
| The veteran's trick: cut it all into 3-meter pieces | The formula by `n mod 3` |

```mermaid
flowchart TB
  A["A log of length i"]
  B["Try a first piece j = 1 … i−1"]
  C["The rest i − j:<br/>keep whole or cut again?"]
  D["Take max(i − j, dp[i − j])"]
  E["Multiply by j, keep the best price"]
  F["Write dp[i]"]
  A --> B --> C --> D --> E --> F
```

## The problem: cut n for the largest product

Given an integer n with 2 ≤ n ≤ 58, write n as the sum of **at least two** positive integers so that their product is as large as possible, and return that product. For instance 8 = 3 + 3 + 2 gives a product of 18, more than 4 + 4 (16) or 2 + 2 + 2 + 2 (16). For 2 the only option is 1 + 1, product 1. [Original problem, LeetCode 343](https://leetcode.com/problems/integer-break/)

At n = 58 the answer is 3¹⁸ · 4 = 1,549,681,956, which still fits a signed 32-bit integer.

I used to think halving was best, because 5 · 5 beats 9 · 1. But 10 = 3 + 3 + 4 gives 36, far more than 25. Several medium pieces beat a few large ones. The question is what "medium" means.

## How it works

### Pin down the state

Two questions are easy to confuse:
- "The largest product when i is cut into **at least two** pieces". This is the problem's answer and is `dp[i]`.
- "The best value of a segment of length i that sits **inside** a larger number". That segment may stay uncut, so its value is `max(i, dp[i])`.

For i ≥ 4, `dp[i] ≥ i`, so the two questions agree. They differ at i = 2 and 3: `dp[2] = 1 < 2`, `dp[3] = 2 < 3`. The formula is correct only when the rest uses the second question.

### Approach 1: brute force

Try every first piece j from 1 to n − 1. The rest `n − j` either stays whole or gets a recursive call:

```text
best(n) = max over j of  j · max(n − j, best(n − j))
```

The call count `C(n) = 1 + C(n−1) + … + C(1)`, with `C(1) = 1`, works out to exactly `C(n) = 2ⁿ⁻¹`. Each call spends O(n) on its loop. Memory is an O(n)-deep stack.

### Approach 2: bottom-up DP

Every call to `best(k)` gives the same result, so store it by k. Fill `dp[2], dp[3], …, dp[n]`; cell i reads every smaller cell:

```text
dp[i] = max over 1 ≤ j < i of  j · max(i − j, dp[i − j])
```

The number of comparisons is 1 + 2 + … + (n − 1) = n(n − 1)/2. O(n²) time, O(n) memory. Memoization gives the same complexity. Unlike the earlier problems on this station, cell i reads **every** smaller cell, so the memory cannot be rolled down to a few variables.

### Approach 3: only pieces of 2 and 3

Take an optimal cut for n ≥ 4 and look at each piece k:
- **A piece k ≥ 5 should always be cut further.** Splitting k into 2 and k − 2 gives a product `2(k − 2) = 2k − 4`, which is larger than k when k > 4.
- **A piece of 4 can become 2 + 2.** The product stays 4, so assume there is no piece of 4.
- **A piece of 1 never helps.** Merging the 1 into another piece x gives `x + 1 > 1 · x`. For n ≥ 4 there is always another piece to merge into.
- **At most two pieces of 2.** Three 2s sum to 6 with product 8. Two 3s with the same sum give 9.

So an optimal cut uses only 3s and at most two 2s. With `q = ⌊n / 3⌋` and `r = n mod 3`, the number of 2s decides the formula:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  A["step 1: n ≤ 3?<br/>yes: return n − 1 (a cut is required)"]
  B["step 2: n mod 3 = 0?<br/>yes: q threes, return 3^q"]
  C["step 3: n mod 3 = 1?<br/>yes: q − 1 threes, two 2s,<br/>return 3^(q−1) · 4"]
  D["otherwise n mod 3 = 2:<br/>q threes, one 2,<br/>return 3^q · 2"]
  A -- "no" --> B
  B -- "no" --> C
  C -- "no" --> D
```

With remainder 1, do not leave a piece of 1: turn one 3 + 1 into 2 + 2, raising the product from 3 to 4. Computing the power by repeated multiplication takes O(n), or O(log n) with repeated squaring. Memory is O(1).

This argument is a [[en/concepts/greedy-choice|greedy choice]] with a proof: each piece swap above never lowers the product, so some optimal cut always has the form of only 3s and at most two 2s. The checks in the code compare the formula with DP over the whole range 2..58.

| Approach | Time | Extra memory |
|---|---|---|
| Brute force | 2ⁿ⁻¹ calls | O(n) stack |
| DP or memoization | O(n²) | O(n) |
| Formula with pieces of 2 and 3 | O(log n) to O(n) | O(1) |

### Measurement: brute force against DP

The timing section of `solution.ts` on Node 24:

| n | Brute-force calls | Time | DP comparisons |
|---|---|---|---|
| 20 | 524,288 | 3.7 ms | 190 |
| 25 | 16,777,216 | 78.3 ms | 300 |
| 30 | 536,870,912 | 2,576.7 ms | 435 |

Each time n grows by 5, brute force gets 32 times slower. At n = 58 it would need 2⁵⁷ calls and could never finish. DP at n = 58 needs only 1,653 comparisons.

## Runnable example

[TypeScript](../code/neetcode-integer-break/solution.ts) · [Python](../code/neetcode-integer-break/solution.py) · [Go](../code/neetcode-integer-break/solution.go) · [Java](../code/neetcode-integer-break/solution.java) · [JavaScript](../code/neetcode-integer-break/solution.js) · [PHP](../code/neetcode-integer-break/solution.php) · [Rust](../code/neetcode-integer-break/solution.rs)

```ts
// Approach 1: brute force. Pick the first piece j; the rest n-j stays whole or is cut further.
function bruteForce(n: number): number {
    let best = 0
    for (let j = 1; j < n; j++) {
        best = Math.max(best, j * Math.max(n - j, bruteForce(n - j)))
    }
    return best
}

// Approach 2: DP. dp[i] = largest product when i is cut into at least two pieces.
// The rest i-j stays whole (i-j) or is cut further (dp[i-j]).
function integerBreakDp(n: number): number {
    const dp = new Array<number>(n + 1).fill(0)
    for (let i = 2; i <= n; i++) {
        for (let j = 1; j < i; j++) {
            dp[i] = Math.max(dp[i], j * Math.max(i - j, dp[i - j]))
        }
    }
    return dp[n]
}

// Approach 3: math. Use only pieces 2 and 3, as many 3s as possible, at most two 2s.
function integerBreak(n: number): number {
    if (n <= 3) return n - 1 // at least one cut is required
    const q = Math.floor(n / 3)
    const r = n % 3
    if (r === 0) return 3 ** q
    if (r === 1) return 3 ** (q - 1) * 4 // turn 3 + 1 into 2 + 2
    return 3 ** q * 2
}
```

```python
# Approach 1: brute force. Pick the first piece j; the rest n-j stays whole or is cut further.
def brute_force(n: int) -> int:
    best = 0
    for j in range(1, n):
        best = max(best, j * max(n - j, brute_force(n - j)))
    return best


# Approach 2: DP. dp[i] = largest product when i is cut into at least two pieces.
# The rest i-j stays whole (i-j) or is cut further (dp[i-j]).
def integer_break_dp(n: int) -> int:
    dp = [0] * (n + 1)
    for i in range(2, n + 1):
        for j in range(1, i):
            dp[i] = max(dp[i], j * max(i - j, dp[i - j]))
    return dp[n]


# Approach 3: math. Use only pieces 2 and 3, as many 3s as possible, at most two 2s.
def integer_break(n: int) -> int:
    if n <= 3:
        return n - 1  # at least one cut is required
    q, r = divmod(n, 3)
    if r == 0:
        return 3 ** q
    if r == 1:
        return 3 ** (q - 1) * 4  # turn 3 + 1 into 2 + 2
    return 3 ** q * 2
```

```go
// Approach 1: brute force. Pick the first piece j; the rest n-j stays whole or is cut further.
func bruteForce(n int) int {
	best := 0
	for j := 1; j < n; j++ {
		best = max(best, j*max(n-j, bruteForce(n-j)))
	}
	return best
}

// Approach 2: DP. dp[i] = largest product when i is cut into at least two pieces.
// The rest i-j stays whole (i-j) or is cut further (dp[i-j]).
func integerBreakDp(n int) int {
	dp := make([]int, n+1)
	for i := 2; i <= n; i++ {
		for j := 1; j < i; j++ {
			dp[i] = max(dp[i], j*max(i-j, dp[i-j]))
		}
	}
	return dp[n]
}

// Approach 3: math. Use only pieces 2 and 3, as many 3s as possible, at most two 2s.
func integerBreak(n int) int {
	if n <= 3 {
		return n - 1 // at least one cut is required
	}
	q, r := n/3, n%3
	power := func(k int) int { // Go has no integer power operator
		p := 1
		for ; k > 0; k-- {
			p *= 3
		}
		return p
	}
	switch r {
	case 0:
		return power(q)
	case 1:
		return power(q-1) * 4 // turn 3 + 1 into 2 + 2
	default:
		return power(q) * 2
	}
}
```

```java
// Approach 1: brute force. Pick the first piece j; the rest n-j stays whole or is cut further.
static int bruteForce(int n) {
    int best = 0;
    for (int j = 1; j < n; j++) {
        best = Math.max(best, j * Math.max(n - j, bruteForce(n - j)));
    }
    return best;
}

// Approach 2: DP. dp[i] = largest product when i is cut into at least two pieces.
// The rest i-j stays whole (i-j) or is cut further (dp[i-j]).
static int integerBreakDp(int n) {
    int[] dp = new int[n + 1];
    for (int i = 2; i <= n; i++) {
        for (int j = 1; j < i; j++) {
            dp[i] = Math.max(dp[i], j * Math.max(i - j, dp[i - j]));
        }
    }
    return dp[n];
}

// Approach 3: math. Use only pieces 2 and 3, as many 3s as possible, at most two 2s.
static int integerBreak(int n) {
    if (n <= 3) return n - 1; // at least one cut is required
    int q = n / 3, r = n % 3;
    int power = 1;
    for (int k = 0; k < (r == 1 ? q - 1 : q); k++) power *= 3; // avoid Math.pow, which returns a double
    if (r == 0) return power;
    if (r == 1) return power * 4; // turn 3 + 1 into 2 + 2
    return power * 2;
}
```

```js
// Approach 1: brute force. Pick the first piece j; the rest n-j stays whole or is cut further.
function bruteForce(n) {
    let best = 0
    for (let j = 1; j < n; j++) {
        best = Math.max(best, j * Math.max(n - j, bruteForce(n - j)))
    }
    return best
}

// Approach 2: DP. dp[i] = largest product when i is cut into at least two pieces.
// The rest i-j stays whole (i-j) or is cut further (dp[i-j]).
function integerBreakDp(n) {
    const dp = new Array(n + 1).fill(0)
    for (let i = 2; i <= n; i++) {
        for (let j = 1; j < i; j++) {
            dp[i] = Math.max(dp[i], j * Math.max(i - j, dp[i - j]))
        }
    }
    return dp[n]
}

// Approach 3: math. Use only pieces 2 and 3, as many 3s as possible, at most two 2s.
function integerBreak(n) {
    if (n <= 3) return n - 1 // at least one cut is required
    const q = Math.floor(n / 3)
    const r = n % 3
    if (r === 0) return 3 ** q
    if (r === 1) return 3 ** (q - 1) * 4 // turn 3 + 1 into 2 + 2
    return 3 ** q * 2
}
```

```php
<?php
// Approach 1: brute force. Pick the first piece j; the rest n-j stays whole or is cut further.
function bruteForce(int $n): int {
    $best = 0;
    for ($j = 1; $j < $n; $j++) {
        $best = max($best, $j * max($n - $j, bruteForce($n - $j)));
    }
    return $best;
}

// Approach 2: DP. dp[i] = largest product when i is cut into at least two pieces.
// The rest i-j stays whole (i-j) or is cut further (dp[i-j]).
function integerBreakDp(int $n): int {
    $dp = array_fill(0, $n + 1, 0);
    for ($i = 2; $i <= $n; $i++) {
        for ($j = 1; $j < $i; $j++) {
            $dp[$i] = max($dp[$i], $j * max($i - $j, $dp[$i - $j]));
        }
    }
    return $dp[$n];
}

// Approach 3: math. Use only pieces 2 and 3, as many 3s as possible, at most two 2s.
function integerBreak(int $n): int {
    if ($n <= 3) return $n - 1; // at least one cut is required
    $q = intdiv($n, 3);
    $r = $n % 3;
    // Use intdiv: $n / 3 gives a float, and 3 ** float returns a float, which breaks the int return type.
    if ($r === 0) return 3 ** $q;
    if ($r === 1) return 3 ** ($q - 1) * 4; // turn 3 + 1 into 2 + 2
    return 3 ** $q * 2;
}
```

```rust
// Approach 1: brute force. Pick the first piece j; the rest n-j stays whole or is cut further.
fn brute_force(n: i32) -> i32 {
    (1..n)
        .map(|j| j * (n - j).max(brute_force(n - j)))
        .max()
        .unwrap_or(0)
}

// Approach 2: DP. dp[i] = largest product when i is cut into at least two pieces.
// The rest i-j stays whole (i-j) or is cut further (dp[i-j]).
fn integer_break_dp(n: i32) -> i32 {
    let n = n as usize;
    let mut dp = vec![0i32; n + 1];
    for i in 2..=n {
        for j in 1..i {
            dp[i] = dp[i].max(j as i32 * ((i - j) as i32).max(dp[i - j]));
        }
    }
    dp[n]
}

// Approach 3: math. Use only pieces 2 and 3, as many 3s as possible, at most two 2s.
fn integer_break(n: i32) -> i32 {
    if n <= 3 {
        return n - 1; // at least one cut is required
    }
    let (q, r) = ((n / 3) as u32, n % 3);
    match r {
        0 => 3i32.pow(q),
        1 => 3i32.pow(q - 1) * 4, // turn 3 + 1 into 2 + 2
        _ => 3i32.pow(q) * 2,
    }
}
```

Each file checks 7 cases. Six fixed cases cover n = 2, 3, 4, 8, 10 and 58. The seventh requires DP and the formula to agree over the whole range 2..58, and brute force to agree with DP up to n = 20 (18 in Python, 16 in PHP). All seven languages print "7/7 cases correct":

```text
7/7 ca đúng
```

The TypeScript version also prints the measurement above (brute-force calls, time, DP comparisons):

```text
n=20: vét cạn 524288 lời gọi, 3.7 ms; DP 190 phép so
n=25: vét cạn 16777216 lời gọi, 78.3 ms; DP 300 phép so
n=30: vét cạn 536870912 lời gọi, 2576.7 ms; DP 435 phép so
```

## Misconceptions and common traps

- **Using `dp[i − j]` and forgetting to keep the rest whole.** Even with `dp[2] = 1` and `dp[3] = 2` preset, the formula `dp[i] = max(j · dp[i − j])` gives `dp[4] = 2` instead of 4 and `dp[6] = 6` instead of 9. The rest needs `max(i − j, dp[i − j])`.
- **Using `dp[j] · dp[i − j]` for both halves.** A worse version of the same mistake: it forces both halves to be cut again. With the same two base cells it gives `dp[4] = 1` and `dp[6] = 4`.
- **Forgetting that at least one cut is required.** The "all 3s" formula returns 3 for n = 3, but the answer is 2 (1 + 2). Likewise n = 2 must return 1.
- **Halving by intuition.** 5 · 5 = 25 loses to 3 · 3 · 4 = 36 at n = 10.
- **Leaving a piece of 1 when `n mod 3 = 1`.** `3^q · 1` loses to `3^(q−1) · 4`. For n = 10: 27 loses to 36.
- **Java `Math.pow` returns a `double`.** `(int) Math.pow(3, 18)` is still correct here, but the cast easily hides rounding errors for larger exponents. The Java version multiplies with integers.
- **PHP `$n / 3` gives a float when the division is not exact.** `3 ** (10 / 3)` is a float, and a function declared to return `int` under `strict_types` throws a `TypeError`. The bug shows only for n not divisible by 3, so a small test set can miss it. Use `intdiv($n, 3)`.
- **Go has no integer power operator.** `math.Pow` takes and returns `float64`. The Go version multiplies in a loop.
- **Rust `3i32.pow(q)` panics on overflow in a debug build.** For n ≤ 58 the largest answer is 3¹⁸ · 4 = 1,549,681,956 at n = 58, which still fits `i32`. A larger limit needs `i64` or `checked_pow`.

## Self-check questions

> [!question]- Why is dp[3] = 2, yet a remainder of length 3 inside dp[6] is worth 3?
> `dp[3]` answers "cut 3 into at least two pieces". When 3 is the remainder of 6, it is already a piece of the cut of 6, so it may stay whole. That is why the formula takes `max(3, dp[3]) = 3`.

> [!question]- Why is a piece of length 5 or more never needed?
> Splitting a piece k ≥ 5 into 2 and k − 2 gives a product `2k − 4 > k`. A cut containing that piece is not optimal.

> [!question]- What is the answer for n = 11 by the formula?
> `11 = 3 · 3 + 2`, remainder 2, so the product is 3³ · 2 = 54.

> [!question]- Can the DP version roll down to a few variables like Climbing Stairs?
> No. Cell i reads every cell from 1 to i − 1, so the whole table must stay. For O(1) memory, use the formula.

## References

- [LeetCode 343, Integer Break](https://leetcode.com/problems/integer-break/)
- [MIT 6.006, lecture on subproblems and memoization](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec19/)
