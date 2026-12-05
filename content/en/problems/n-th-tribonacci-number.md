---
title: "N-th Tribonacci Number"
description: "Compute the n-th Tribonacci number by adding the three previous values, and compare brute force, memoization, a table, and three rolling variables."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming]
type: problem
lc: 1137
level: beginner
draft: false
lang: en
sources:
  - https://leetcode.com/problems/n-th-tribonacci-number/
  - https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec19/
  - https://oeis.org/A000073
---

> [!tldr] Quick read
> - The sequence starts `T(0) = 0`, `T(1) = 1`, `T(2) = 1`. After that each value is the sum of the **three** values before it: `T(n) = T(n−1) + T(n−2) + T(n−3)`.
> - Calling the formula recursively makes the number of calls grow exponentially: 56.8 million calls at n = 30. Saving each `T(i)` cuts the work to n − 2 additions.
> - Each iteration reads only the three latest values, so three variables are enough. Compute the new sum **before** shifting the window.
> - At the problem's limit, `T(37) = 2,082,876,103` fits a signed 32-bit integer. `T(38)` already overflows.

> [!info] Context
> This is LeetCode 1137, at [[en/posts/2026-11-27-neetcode-linear-dp|station DP-01: One-Dimensional Recurrences]] on **the NeetCode Line: Dynamic Programming**. It is [[en/problems/climbing-stairs|Climbing Stairs]] extended from two previous values to three. You only need loops, arrays, and the idea of a function calling itself.

> [!abstract]- Quick glossary for this post (click to open)
> - A [[en/concepts/recurrence-relation|recurrence]] computes a value from smaller values already known. Here it adds the three previous values.
> - A [[en/concepts/dp-state|DP state]] is a question tied to an index. Here cell i answers "what is T(i)".
> - [[en/concepts/memoization|Memoization]] stores the answer for an argument so a later call reads it instead of recomputing.
> - [[en/concepts/rolling-state|Rolling state]] keeps only the cells the next iteration still reads, here three of them.
> - **Exponential** means that each time n grows by 1, the work multiplies by a fixed factor, here about 1.84.
> - **Overflow** happens when a result exceeds the largest value a type can hold, for example 2,147,483,647 for a signed 32-bit integer.

## Picture it first: a ledger that keeps three pages

A storekeeper writes in a ledger every day. The warehouse rule: today's page holds the sum of the three pages just before it. The first three pages come preprinted with 0, 1, 1. To find page n, the storekeeper does not flip back through the whole book. They hold only the three newest pages, add them, write the new page, and drop the oldest.

| Everyday life | Concept |
|---|---|
| Page i of the ledger | State `T(i)` |
| The rule "add the three previous pages" | Recurrence |
| Three preprinted pages 0, 1, 1 | Base cases |
| Write a number on a page and read it back later | Memoization or a table |
| Hold only the three newest pages | Three rolling variables |
| Drop the old page only after adding | Compute first, shift after |

```mermaid
flowchart TB
  A["Hold the three newest pages:<br/>a = T(i−3), b = T(i−2), c = T(i−1)"]
  B["Add: next = a + b + c"]
  C["Drop the oldest page:<br/>a ← b, b ← c, c ← next"]
  D["Reached page n?"]
  E["Return c"]
  A --> B --> C --> D
  D -- "not yet" --> B
  D -- "yes" --> E
```

## The problem: one integer n, one Tribonacci number

Given an integer n with 0 ≤ n ≤ 37, return `T(n)` as defined above. The problem guarantees the answer fits a 32-bit integer, that is, at most 2³¹ − 1. The sequence opens with 0, 1, 1, 2, 4, 7, 13, 24, so `T(6) = 13`. [Original problem, LeetCode 1137](https://leetcode.com/problems/n-th-tribonacci-number/)

I used to think this problem only needed the formula turned into a recursive function. But at n = 37 that function calls itself billions of times. The real problem is avoiding recomputing the same `T(i)`.

## How it works

### Approach 1: brute force from the formula

`T(n)` calls `T(n−1)`, `T(n−2)` and `T(n−3)`, and each of those splits three ways again. The call tree of `T(4)` already reaches `T(2)` three times and `T(1)` twice:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 12, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  T4["T(4)"] --> T3["T(3)"]
  T4 --> T2a["T(2)"]
  T4 --> T1a["T(1)"]
  T3 --> T2b["T(2)"]
  T3 --> T1b["T(1)"]
  T3 --> T0["T(0)"]
```

The call count `C(n)` satisfies `C(n) = 1 + C(n−1) + C(n−2) + C(n−3)`, so it grows at the same rate as the Tribonacci sequence itself, about 1.84ⁿ. The constant 1.839… is the real root of `x³ = x² + x + 1`. Memory is the O(n) stack depth.

### Approach 2: memoization

Every call to `T(i)` gives the same result, so the first time I compute it I store it in a table keyed by i. The next time i comes up, I read the table. Each i from 3 to n is computed once: O(n) time, O(n) memory for the table and the stack.

### Approach 3: fill the table bottom-up

Reverse the direction: start from `[0, 1, 1]` and fill i = 3, 4, …, n. Cell i reads only three smaller cells that already exist. There is no recursion, so stack depth is not a concern. Still O(n) time and O(n) memory.

### Approach 4: three rolling variables

Iteration i reads only `T(i−1)`, `T(i−2)`, `T(i−3)`. After this iteration, `T(i−3)` is never read again. So I keep just three variables `a, b, c`. The invariant before iteration i is `a = T(i−3)`, `b = T(i−2)`, `c = T(i−1)`. In iteration i, compute `next = a + b + c`, then shift `a ← b`, `b ← c`, `c ← next`. When the loop ends, `c = T(n)`.

| Approach | Time | Extra memory |
|---|---|---|
| Brute force | about 1.84ⁿ calls | O(n) stack |
| Memoization | O(n) | O(n) |
| Bottom-up table | O(n) | O(n) |
| Three rolling variables | O(n) | O(1) |

Raising a 3×3 matrix to the n-th power gives O(log n) multiplications. With n ≤ 37, a 35-iteration loop is already fast enough, so this page does not go that way.

### Measurement: brute force against the loop

The timing section of `solution.ts` counts the brute-force calls on Node 24:

| n | Brute-force calls | Time | Loop iterations |
|---|---|---|---|
| 20 | 128,287 | 0.7 ms | 18 |
| 25 | 2,700,421 | 7.6 ms | 23 |
| 30 | 56,843,233 | 167.6 ms | 28 |

Each time n grows by 5, the call count multiplies by about 21, matching 1.84⁵. At that rate, n = 37 needs about 4 billion calls. The loop needs 35 additions.

## Runnable example

[TypeScript](../code/neetcode-n-th-tribonacci-number/solution.ts) · [Python](../code/neetcode-n-th-tribonacci-number/solution.py) · [Go](../code/neetcode-n-th-tribonacci-number/solution.go) · [Java](../code/neetcode-n-th-tribonacci-number/solution.java) · [JavaScript](../code/neetcode-n-th-tribonacci-number/solution.js) · [PHP](../code/neetcode-n-th-tribonacci-number/solution.php) · [Rust](../code/neetcode-n-th-tribonacci-number/solution.rs)

```ts
// Approach 1: brute force, call the formula directly. The number of calls grows exponentially.
function bruteForce(n: number): number {
    if (n === 0) return 0
    if (n <= 2) return 1
    return bruteForce(n - 1) + bruteForce(n - 2) + bruteForce(n - 3)
}

// Approach 2: memoization, each n is computed once.
function memoized(n: number, memo: Map<number, number> = new Map()): number {
    if (n === 0) return 0
    if (n <= 2) return 1
    const saved = memo.get(n)
    if (saved !== undefined) return saved
    const answer = memoized(n - 1, memo) + memoized(n - 2, memo) + memoized(n - 3, memo)
    memo.set(n, answer)
    return answer
}

// Approach 3: fill the table bottom-up.
function tabulated(n: number): number {
    const t = [0, 1, 1]
    for (let i = 3; i <= n; i++) t[i] = t[i - 1] + t[i - 2] + t[i - 3]
    return t[n]
}

// Approach 4: keep the three latest values. O(n) time, O(1) memory.
function tribonacci(n: number): number {
    if (n === 0) return 0
    let a = 0, b = 1, c = 1 // T(i-3), T(i-2), T(i-1) before iteration i
    for (let i = 3; i <= n; i++) {
        const next = a + b + c // compute first, then shift the window
        a = b
        b = c
        c = next
    }
    return c
}
```

```python
# Approach 1: brute force, call the formula directly. The number of calls grows exponentially.
def brute_force(n: int) -> int:
    if n == 0:
        return 0
    if n <= 2:
        return 1
    return brute_force(n - 1) + brute_force(n - 2) + brute_force(n - 3)


# Approach 2: memoization, each n is computed once.
@lru_cache(maxsize=None)
def memoized(n: int) -> int:
    if n == 0:
        return 0
    if n <= 2:
        return 1
    return memoized(n - 1) + memoized(n - 2) + memoized(n - 3)


# Approach 3: fill the table bottom-up.
def tabulated(n: int) -> int:
    t = [0, 1, 1]
    for i in range(3, n + 1):
        t.append(t[i - 1] + t[i - 2] + t[i - 3])
    return t[n]


# Approach 4: keep the three latest values. O(n) time, O(1) memory.
def tribonacci(n: int) -> int:
    if n == 0:
        return 0
    a, b, c = 0, 1, 1  # T(i-3), T(i-2), T(i-1) before iteration i
    for _ in range(3, n + 1):
        a, b, c = b, c, a + b + c  # the right side is evaluated before assignment
    return c
```

```go
// Approach 1: brute force, call the formula directly. The number of calls grows exponentially.
func bruteForce(n int) int {
	if n == 0 {
		return 0
	}
	if n <= 2 {
		return 1
	}
	return bruteForce(n-1) + bruteForce(n-2) + bruteForce(n-3)
}

// Approach 2: memoization, each n is computed once.
func memoized(n int, memo map[int]int) int {
	if n == 0 {
		return 0
	}
	if n <= 2 {
		return 1
	}
	if v, ok := memo[n]; ok {
		return v
	}
	v := memoized(n-1, memo) + memoized(n-2, memo) + memoized(n-3, memo)
	memo[n] = v
	return v
}

// Approach 3: fill the table bottom-up.
func tabulated(n int) int {
	t := []int{0, 1, 1}
	for i := 3; i <= n; i++ {
		t = append(t, t[i-1]+t[i-2]+t[i-3])
	}
	return t[n]
}

// Approach 4: keep the three latest values. O(n) time, O(1) memory.
func tribonacci(n int) int {
	if n == 0 {
		return 0
	}
	a, b, c := 0, 1, 1 // T(i-3), T(i-2), T(i-1) before iteration i
	for i := 3; i <= n; i++ {
		a, b, c = b, c, a+b+c // the right side is evaluated before assignment
	}
	return c
}
```

```java
// Approach 1: brute force, call the formula directly. The number of calls grows exponentially.
static int bruteForce(int n) {
    if (n == 0) return 0;
    if (n <= 2) return 1;
    return bruteForce(n - 1) + bruteForce(n - 2) + bruteForce(n - 3);
}

// Approach 2: memoization, each n is computed once.
static int memoized(int n, Map<Integer, Integer> memo) {
    if (n == 0) return 0;
    if (n <= 2) return 1;
    Integer saved = memo.get(n);
    if (saved != null) return saved;
    int answer = memoized(n - 1, memo) + memoized(n - 2, memo) + memoized(n - 3, memo);
    memo.put(n, answer);
    return answer;
}

// Approach 3: fill the table bottom-up.
static int tabulated(int n) {
    int[] t = new int[Math.max(3, n + 1)];
    t[1] = t[2] = 1;
    for (int i = 3; i <= n; i++) t[i] = t[i - 1] + t[i - 2] + t[i - 3];
    return t[n];
}

// Approach 4: keep the three latest values. O(n) time, O(1) memory.
static int tribonacci(int n) {
    if (n == 0) return 0;
    int a = 0, b = 1, c = 1; // T(i-3), T(i-2), T(i-1) before iteration i
    for (int i = 3; i <= n; i++) {
        int next = a + b + c; // compute first, then shift the window
        a = b;
        b = c;
        c = next;
    }
    return c;
}
```

```js
// Approach 1: brute force, call the formula directly. The number of calls grows exponentially.
function bruteForce(n) {
    if (n === 0) return 0
    if (n <= 2) return 1
    return bruteForce(n - 1) + bruteForce(n - 2) + bruteForce(n - 3)
}

// Approach 2: memoization, each n is computed once.
function memoized(n, memo = new Map()) {
    if (n === 0) return 0
    if (n <= 2) return 1
    const saved = memo.get(n)
    if (saved !== undefined) return saved
    const answer = memoized(n - 1, memo) + memoized(n - 2, memo) + memoized(n - 3, memo)
    memo.set(n, answer)
    return answer
}

// Approach 3: fill the table bottom-up.
function tabulated(n) {
    const t = [0, 1, 1]
    for (let i = 3; i <= n; i++) t[i] = t[i - 1] + t[i - 2] + t[i - 3]
    return t[n]
}

// Approach 4: keep the three latest values. O(n) time, O(1) memory.
function tribonacci(n) {
    if (n === 0) return 0
    let a = 0, b = 1, c = 1 // T(i-3), T(i-2), T(i-1) before iteration i
    for (let i = 3; i <= n; i++) {
        const next = a + b + c // compute first, then shift the window
        a = b
        b = c
        c = next
    }
    return c
}
```

```php
<?php
// Approach 1: brute force, call the formula directly. The number of calls grows exponentially.
function bruteForce(int $n): int {
    if ($n === 0) return 0;
    if ($n <= 2) return 1;
    return bruteForce($n - 1) + bruteForce($n - 2) + bruteForce($n - 3);
}

// Approach 2: memoization, each n is computed once. $memo is passed by reference.
function memoized(int $n, array &$memo): int {
    if ($n === 0) return 0;
    if ($n <= 2) return 1;
    if (isset($memo[$n])) return $memo[$n];
    return $memo[$n] = memoized($n - 1, $memo) + memoized($n - 2, $memo) + memoized($n - 3, $memo);
}

// Approach 3: fill the table bottom-up.
function tabulated(int $n): int {
    $t = [0, 1, 1];
    for ($i = 3; $i <= $n; $i++) $t[$i] = $t[$i - 1] + $t[$i - 2] + $t[$i - 3];
    return $t[$n];
}

// Approach 4: keep the three latest values. O(n) time, O(1) memory.
function tribonacci(int $n): int {
    if ($n === 0) return 0;
    [$a, $b, $c] = [0, 1, 1]; // T(i-3), T(i-2), T(i-1) before iteration i
    for ($i = 3; $i <= $n; $i++) {
        [$a, $b, $c] = [$b, $c, $a + $b + $c]; // the right side is evaluated before assignment
    }
    return $c;
}
```

```rust
// Approach 1: brute force, call the formula directly. The number of calls grows exponentially.
fn brute_force(n: i32) -> i32 {
    match n {
        0 => 0,
        1 | 2 => 1,
        _ => brute_force(n - 1) + brute_force(n - 2) + brute_force(n - 3),
    }
}

// Approach 2: memoization, each n is computed once.
fn memoized(n: i32, memo: &mut HashMap<i32, i32>) -> i32 {
    if n == 0 {
        return 0;
    }
    if n <= 2 {
        return 1;
    }
    if let Some(&v) = memo.get(&n) {
        return v;
    }
    let v = memoized(n - 1, memo) + memoized(n - 2, memo) + memoized(n - 3, memo);
    memo.insert(n, v);
    v
}

// Approach 3: fill the table bottom-up.
fn tabulated(n: i32) -> i32 {
    let n = n as usize;
    let mut t = vec![0, 1, 1];
    for i in 3..=n {
        t.push(t[i - 1] + t[i - 2] + t[i - 3]);
    }
    t[n]
}

// Approach 4: keep the three latest values. O(n) time, O(1) memory.
fn tribonacci(n: i32) -> i32 {
    if n == 0 {
        return 0;
    }
    let (mut a, mut b, mut c) = (0, 1, 1); // T(i-3), T(i-2), T(i-1) before iteration i
    for _ in 3..=n {
        (a, b, c) = (b, c, a + b + c); // the right side is evaluated before assignment
    }
    c
}
```

Each file checks 7 cases. Six fixed cases cover n = 0, 1, 2, 4, 25 and 37. The seventh runs every approach over the whole range 0..37 and requires them to agree. Brute force runs only up to n = 25 (20–22 in Python and PHP) so the checks finish in a few seconds. All seven languages print "7/7 cases correct":

```text
7/7 ca đúng
```

The TypeScript version also prints the measurement above (brute-force calls, time, loop iterations):

```text
n=20: vét cạn 128287 lời gọi, 0.7 ms; vòng lặp 18 lượt
n=25: vét cạn 2700421 lời gọi, 7.6 ms; vòng lặp 23 lượt
n=30: vét cạn 56843233 lời gọi, 167.6 ms; vòng lặp 28 lượt
```

## Misconceptions and common traps

- **Wrong base cases.** `T(0) = 0` but `T(1) = T(2) = 1`. If I write only `if n < 2 return n`, the function computes `T(2) = T(1) + T(0) + T(−1) = 1 + 0 + (−1) = 0`, and every later value is off (the broken version gives `T(4) = 2` instead of 4).
- **Shifting before adding.** If I assign `a = b` before computing `a + b + c`, the sum reads the same value twice. Compute `next` first, or assign simultaneously as in `a, b, c = b, c, a + b + c` in Python and Go, or `(a, b, c) = (b, c, a + b + c)` in Rust.
- **Thinking recursion is "just a bit slower".** Each extra unit of n makes brute force about 1.84 times slower. At n = 30 it already takes 167 ms, and n = 37 needs about 4 billion calls.
- **Overflow when the limit grows.** `T(38) = 3,831,006,429` exceeds 2³¹ − 1. Java `int` wraps around to a negative number without any error. Rust `i32` panics in a debug build but wraps silently when built with `-O`. Go `int` is 64 bits on a 64-bit machine, so it does not overflow yet. JavaScript is exact up to 2⁵³, and Python has no limit.
- **PHP passes arrays by value.** A memo function taking `array $memo` writes into a copy and loses every result on return. Declare `array &$memo`.
- **Python `lru_cache` lives for the whole program.** The cache on a global function is reused between calls. That is harmless here because `T(i)` never changes. For a problem whose parameters differ between runs, call `cache_clear()` or use a local memo.

## Self-check questions

> [!question]- Why does brute force make about 1.84ⁿ calls and not 3ⁿ?
> The three branches have different depths: the `n−3` branch bottoms out sooner than the `n−1` branch. The call count follows the same recurrence as the Tribonacci sequence, so it grows by the root of `x³ = x² + x + 1`, about 1.839.

> [!question]- After iteration i of the rolling version, why can T(i−3) be dropped?
> Iteration i+1 reads `T(i)`, `T(i−1)`, `T(i−2)`. No later iteration reads `T(i−3)`.

> [!question]- If n went up to 100, what would need to change?
> The result exceeds even 64 bits. You need big integers: `BigInt` in JavaScript and TypeScript, `BigInteger` in Java, `math/big` in Go. Python needs no change.

## References

- [LeetCode 1137, N-th Tribonacci Number](https://leetcode.com/problems/n-th-tribonacci-number/)
- [MIT 6.006, lecture on subproblems and memoization](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec19/)
- [OEIS A000073, the Tribonacci sequence](https://oeis.org/A000073)
