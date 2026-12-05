---
title: "Perfect Squares"
description: "Find the fewest perfect squares that add up to n with an unbounded knapsack, a level-by-level BFS, and then the four-square theorem in O(√n)."
date: 2026-12-05T10:10:00+07:00
tags: [algorithms, neetcode, dynamic-programming, knapsack, math]
type: problem
lc: 279
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/perfect-squares/
  - https://en.wikipedia.org/wiki/Lagrange%27s_four-square_theorem
  - https://en.wikipedia.org/wiki/Legendre%27s_three-square_theorem
---

> [!tldr] Quick read
> - The perfect squares 1, 4, 9, … are "coins" you can reuse, and the problem asks for the fewest coins adding up to `n`. It is [[en/problems/coin-change|Coin Change]] with squares as denominations.
> - Taking the largest square that still fits is wrong: `12 = 9 + 1 + 1 + 1` (4 squares) but `12 = 4 + 4 + 4` (3). Greedy is wrong for 6,440 of the first 10,000 values.
> - The DP `best[i] = 1 + min(best[i − k²])` costs `O(n√n)`. A BFS over the remaining amount stops at the first level that reaches 0.
> - The [[en/concepts/four-square-theorem|four-square theorem]] says the answer is always between 1 and 4. Check 1, 4, then 2 in that order, otherwise 3. The whole problem drops to `O(√n)`.

> [!info] Context
> LeetCode 279 belongs to [[en/posts/2026-11-27-neetcode-knapsack|station DP-03: Knapsack and Coin Change]] on **the NeetCode Dynamic Programming line**. That station solved Coin Change with an unbounded knapsack. This problem uses the same template, then shows a number-theory result that replaces the whole table. You need arrays, loops and a queue.

> [!abstract]- Quick glossary for this post (click to open)
> - **Perfect square**: the square of an integer, such as 1, 4, 9, 16.
> - [[en/concepts/unbounded-knapsack|Unbounded knapsack]]: each item type can be reused many times.
> - [[en/concepts/breadth-first-search|BFS]]: a level-by-level traversal with a queue, so the first time it reaches the goal is the shortest path in steps.
> - [[en/concepts/four-square-theorem|Four-square theorem]]: every natural number is a sum of at most four perfect squares.
> - `isqrt`: the square root rounded down, computed on integers.

## Picture it first: paying with square coins

A country only mints coins worth 1, 4, 9, 16, 25, … You must pay exactly `n` and want as few coins as possible. A hurried cashier keeps picking the largest coin that still fits, but that is not always fewest. A mathematician standing nearby says: "Stop counting, you never need more than four coins."

| Everyday life | Concept |
|---|---|
| Coins worth 1, 4, 9, … | The perfect squares `k²` |
| Fewest coins to pay `i` | `best[i]` |
| Picking the largest coin that fits | Greedy, wrong |
| Writing down the coin count for every smaller amount | Unbounded-knapsack DP |
| Trying every coin, one level per coin | BFS over the remaining amount |
| "Never more than four coins" | The four-square theorem |

```mermaid
flowchart TB
  A["Must pay n"]
  B["Pick the last coin k²"]
  C["Still owe n − k²"]
  D["best[n] = 1 + min<br/>over every k"]
  A --> B --> C --> D
```

## The problem: fewest perfect squares

Given an integer `n` from 1 to 10⁴, return the fewest perfect squares (repeats allowed) whose sum is `n`. My examples: `n = 13` needs 2 (`9 + 4`), `n = 43` needs 3 (`25 + 9 + 9`), `n = 7` needs 4 (`4 + 1 + 1 + 1`). The original problem is [LeetCode 279](https://leetcode.com/problems/perfect-squares/).

## How it works

### Why greedy fails

Take the largest square that fits: `12 → 9`, leaving 3, then `1 + 1 + 1`, 4 squares in total. But `4 + 4 + 4` needs only 3. Taking 9 first leaves 3, and 3 needs three squares. The TypeScript file runs greedy on every `n` from 1 to 10,000 and finds 6,440 wrong values.

### Approach 1: unbounded knapsack

`best[0] = 0`. For each `i`, try every last square `k²` (`k² ≤ i`): `best[i] = min(best[i], best[i − k²] + 1)`. This is right because any optimal way to make `i` has a last square `k²`, and the part before it must be optimal for `i − k²`. Time `O(n√n)`, about 6.7 · 10⁵ comparisons for `n = 10⁴`. Memory `O(n)`.

### Approach 2: BFS over the remaining amount

Level 0 is `n`. From each number `r` in a level, subtract every `k² ≤ r` to get the next level. The first time it reaches 0 at level `d`, `d` is the answer, because BFS finishes level `d − 1` before level `d`. Mark the amounts already seen so no remainder enters the queue twice. The worst case is still `O(n√n)`, but BFS stops as soon as it finds 0, and the answer never exceeds 4.

```mermaid
flowchart TB
  A["Level 0: 12"]
  B["Level 1: 11, 8, 3"]
  C["Level 2: 10, 7, 2, 4, …"]
  D["Level 3: reaches 0<br/>(12 − 4 − 4 − 4)"]
  A --> B --> C --> D
```

### Approach 3: math

Two theorems answer almost the whole problem:

- **Lagrange (1770):** every natural number is a sum of four perfect squares (zero allowed). So the answer is at most 4.
- **Legendre (1798):** `n` is a sum of three perfect squares if and only if `n` is **not** of the form `4ᵃ(8b + 7)`.

The algorithm, in order:

| Step | Check | Answer |
|---|---|---|
| step 1 | `n` is a perfect square | 1 |
| step 2 | divide `n` by 4 until it is no longer divisible, and the rest leaves 7 mod 8 | 4 |
| step 3 | some `k` makes `n − k²` a perfect square | 2 |
| step 4 | none of the above | 3 |

Step 2 comes before step 3 because a number of the form `4ᵃ(8b + 7)` is never a sum of two squares, so 4 can be returned at once. Step 3 tries at most `√n` values of `k`, so the whole algorithm costs `O(√n)` time and `O(1)` memory. Over the first 10,000 values, the answer is 1 for 100 of them, 2 for 2,649, 3 for 5,586 and 4 for 1,665.

### Measuring the three approaches

TypeScript on Node 24, median of 7 runs:

| n | Answer | DP | BFS | Math |
|---|---:|---:|---:|---:|
| 9,999 | 4 | 2.52 ms | 0.38 ms | 0.0002 ms |
| 9,998 | 3 | 2.46 ms | 0.03 ms | 0.0004 ms |

Python is much slower with the DP: `n = 9,999` takes 82 ms, while the math approach takes 0.008 ms. A Python solution that reruns the DP from scratch for every test case can time out on LeetCode.

## Runnable example

The tabs show the DP and the math approach. The downloadable files also have the BFS (and greedy in the TypeScript version), and each checks 13 cases: 12 chosen values (all three approaches must agree), plus one case comparing the math approach with a DP table for every `n` from 1 to 10,000.

[TypeScript](../code/neetcode-perfect-squares/solution.ts) · [Python](../code/neetcode-perfect-squares/solution.py) · [Go](../code/neetcode-perfect-squares/solution.go) · [Java](../code/neetcode-perfect-squares/solution.java) · [JavaScript](../code/neetcode-perfect-squares/solution.js) · [PHP](../code/neetcode-perfect-squares/solution.php) · [Rust](../code/neetcode-perfect-squares/solution.rs)

```ts
// Approach 1: unbounded knapsack, fewest items. best[i] = 1 + min(best[i - k²]).
function numSquaresDp(n: number): number {
  const best = Array<number>(n + 1).fill(Infinity)
  best[0] = 0
  for (let i = 1; i <= n; i++) {
    for (let k = 1; k * k <= i; k++) best[i] = Math.min(best[i], best[i - k * k] + 1)
  }
  return best[n]
}

// Approach 3: math. Lagrange: every number is a sum of at most 4 perfect squares.
// Legendre: exactly 4 are needed if and only if n = 4^a (8b + 7).
function isSquare(x: number): boolean {
  const r = Math.floor(Math.sqrt(x))
  return r * r === x
}

function numSquaresMath(n: number): number {
  if (isSquare(n)) return 1
  let m = n
  while (m % 4 === 0) m /= 4
  if (m % 8 === 7) return 4
  for (let k = 1; k * k <= n; k++) if (isSquare(n - k * k)) return 2
  return 3
}
```

```python
# Approach 1: unbounded knapsack, fewest items. best[i] = 1 + min(best[i - k²]).
def num_squares_dp(n):
    best = [0] + [math.inf] * n
    for i in range(1, n + 1):
        k = 1
        while k * k <= i:
            best[i] = min(best[i], best[i - k * k] + 1)
            k += 1
    return best[n]

# Approach 3: math. Lagrange: every number is a sum of at most 4 perfect squares.
# Legendre: exactly 4 are needed if and only if n = 4^a (8b + 7).
def is_square(x):
    r = math.isqrt(x)
    return r * r == x

def num_squares_math(n):
    if is_square(n):
        return 1
    m = n
    while m % 4 == 0:
        m //= 4
    if m % 8 == 7:
        return 4
    k = 1
    while k * k <= n:
        if is_square(n - k * k):
            return 2
        k += 1
    return 3
```

```go
// Approach 1: unbounded knapsack, fewest items. best[i] = 1 + min(best[i - k²]).
func numSquaresDp(n int) int {
	best := make([]int, n+1)
	for i := 1; i <= n; i++ {
		best[i] = math.MaxInt
		for k := 1; k*k <= i; k++ {
			best[i] = min(best[i], best[i-k*k]+1)
		}
	}
	return best[n]
}

// Approach 3: math. Lagrange: every number is a sum of at most 4 perfect squares.
// Legendre: exactly 4 are needed if and only if n = 4^a (8b + 7).
func isSquare(x int) bool {
	r := int(math.Sqrt(float64(x)))
	for r*r > x {
		r--
	}
	for (r+1)*(r+1) <= x {
		r++
	}
	return r*r == x
}

func numSquaresMath(n int) int {
	if isSquare(n) {
		return 1
	}
	m := n
	for m%4 == 0 {
		m /= 4
	}
	if m%8 == 7 {
		return 4
	}
	for k := 1; k*k <= n; k++ {
		if isSquare(n - k*k) {
			return 2
		}
	}
	return 3
}
```

```java
// Approach 1: unbounded knapsack, fewest items. best[i] = 1 + min(best[i - k²]).
static int numSquaresDp(int n) {
    int[] best = new int[n + 1];
    for (int i = 1; i <= n; i++) {
        best[i] = Integer.MAX_VALUE;
        for (int k = 1; k * k <= i; k++) best[i] = Math.min(best[i], best[i - k * k] + 1);
    }
    return best[n];
}

// Approach 3: math. Lagrange: every number is a sum of at most 4 perfect squares.
// Legendre: exactly 4 are needed if and only if n = 4^a (8b + 7).
static boolean isSquare(int x) {
    int r = (int) Math.sqrt(x);
    return r * r == x;
}

static int numSquaresMath(int n) {
    if (isSquare(n)) return 1;
    int m = n;
    while (m % 4 == 0) m /= 4;
    if (m % 8 == 7) return 4;
    for (int k = 1; k * k <= n; k++) if (isSquare(n - k * k)) return 2;
    return 3;
}
```

```js
// Approach 1: unbounded knapsack, fewest items. best[i] = 1 + min(best[i - k²]).
function numSquaresDp(n) {
  const best = Array(n + 1).fill(Infinity)
  best[0] = 0
  for (let i = 1; i <= n; i++) {
    for (let k = 1; k * k <= i; k++) best[i] = Math.min(best[i], best[i - k * k] + 1)
  }
  return best[n]
}

// Approach 3: math. Lagrange: every number is a sum of at most 4 perfect squares.
// Legendre: exactly 4 are needed if and only if n = 4^a (8b + 7).
function isSquare(x) {
  const r = Math.floor(Math.sqrt(x))
  return r * r === x
}

function numSquaresMath(n) {
  if (isSquare(n)) return 1
  let m = n
  while (m % 4 === 0) m /= 4
  if (m % 8 === 7) return 4
  for (let k = 1; k * k <= n; k++) if (isSquare(n - k * k)) return 2
  return 3
}
```

```php
// Approach 1: unbounded knapsack, fewest items. best[i] = 1 + min(best[i - k²]).
function numSquaresDp(int $n): int
{
    $best = array_fill(0, $n + 1, PHP_INT_MAX);
    $best[0] = 0;
    for ($i = 1; $i <= $n; $i++) {
        for ($k = 1; $k * $k <= $i; $k++) $best[$i] = min($best[$i], $best[$i - $k * $k] + 1);
    }
    return $best[$n];
}

// Approach 3: math. Lagrange: every number is a sum of at most 4 perfect squares.
// Legendre: exactly 4 are needed if and only if n = 4^a (8b + 7).
function isSquare(int $x): bool
{
    $r = (int) sqrt($x);
    return $r * $r === $x;
}

function numSquaresMath(int $n): int
{
    if (isSquare($n)) return 1;
    $m = $n;
    while ($m % 4 === 0) $m = intdiv($m, 4);
    if ($m % 8 === 7) return 4;
    for ($k = 1; $k * $k <= $n; $k++) if (isSquare($n - $k * $k)) return 2;
    return 3;
}
```

```rust
// Approach 1: unbounded knapsack, fewest items. best[i] = 1 + min(best[i - k²]).
fn num_squares_dp(n: i32) -> i32 {
    let n = n as usize;
    let mut best = vec![i32::MAX; n + 1];
    best[0] = 0;
    for i in 1..=n {
        let mut k = 1;
        while k * k <= i {
            best[i] = best[i].min(best[i - k * k] + 1);
            k += 1;
        }
    }
    best[n]
}

// Approach 3: math. Lagrange: every number is a sum of at most 4 perfect squares.
// Legendre: exactly 4 are needed if and only if n = 4^a (8b + 7).
fn is_square(x: i32) -> bool {
    let r = (x as f64).sqrt() as i32;
    r * r == x
}

fn num_squares_math(n: i32) -> i32 {
    if is_square(n) {
        return 1;
    }
    let mut m = n;
    while m % 4 == 0 {
        m /= 4;
    }
    if m % 8 == 7 {
        return 4;
    }
    let mut k = 1;
    while k * k <= n {
        if is_square(n - k * k) {
            return 2;
        }
        k += 1;
    }
    3
}
```

The TypeScript version prints the lines below. The program output stays in Vietnamese: "ca đúng" means "cases passed", "tham lam sai ở" means "greedy is wrong for", "đáp án" means "answer" and "toán" means "math".

```text
13/13 ca đúng
Tham lam sai ở 6440/10000 giá trị, ví dụ 12: tham lam 4, đúng 3
n = 9999 (đáp án 4): DP 2.52 ms, BFS 0.38 ms, toán 0.0002 ms
n = 9998 (đáp án 3): DP 2.46 ms, BFS 0.03 ms, toán 0.0004 ms
```

The Python version prints:

```text
13/13 ca đúng
n = 9999: DP 82 ms, toán 0.008 ms
```

Go, Java, JavaScript, PHP and Rust print `13/13 ca đúng`. Run with `node solution.ts`, `python3 solution.py`, `go run solution.go`, `java solution.java`, `node solution.js`, `php solution.php` or `rustc --edition 2021 -O solution.rs -o /tmp/ps && /tmp/ps`.

## Misconceptions and common traps

- **Greedy is enough.** It is wrong for 12, and for 6,440 of the first 10,000 values.
- **The answer can be as large as √n.** It never exceeds 4. Knowing this, the BFS needs at most four levels.
- **Testing for a square with a floating-point root.** For `n ≤ 10⁴`, `Math.floor(Math.sqrt(x))` is always right. For very large numbers (above about 2⁵²), a floating-point root can be off by one. Python has `math.isqrt`, which works on integers. My Go version nudges `r` up or down one step to be safe.
- **Python and the DP.** The nested `O(n√n)` loop takes about 80 ms in Python for one `n`. The math approach, or one DP table shared across calls, avoids it.
- **Check order in the math approach.** If you return 3 by default before checking "sum of two squares", every number that needs 2 is reported as 3. Check 1, then 4, then 2, and only then return 3.
- **Forgetting to divide out 4.** `28 = 4 · 7` needs 4 squares, yet `28 mod 8 = 4`. Divide out every factor of 4 before looking at `mod 8`.

## Self-check questions

> [!question]- Why does greedy give 4 squares for `n = 12`?
> It takes 9 first, leaving 3, and 3 can only be written as `1 + 1 + 1`. The optimal `4 + 4 + 4` does not use 9.

> [!question]- How does this problem differ from Coin Change?
> Only in the denominations: the perfect squares up to `n`. There is always a coin worth 1, so there is always an answer and no need to return −1.

> [!question]- How many perfect squares does `n = 112` need?
> `112 = 16 · 7 = 4² · 7`. Dividing out the 4s leaves 7, and `7 mod 8 = 7`, so it needs 4.

> [!question]- Why does the BFS only need an array of `n + 1` marks?
> Every remaining amount lies between 0 and `n`, and each remainder only needs to enter the queue once, at its lowest level.

## References

- [LeetCode 279, the original problem](https://leetcode.com/problems/perfect-squares/)
- [Lagrange's four-square theorem (Wikipedia)](https://en.wikipedia.org/wiki/Lagrange%27s_four-square_theorem)
- [Legendre's three-square theorem (Wikipedia)](https://en.wikipedia.org/wiki/Legendre%27s_three-square_theorem)
