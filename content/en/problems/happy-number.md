---
title: "Happy Number"
description: "Repeatedly sum the squares of the digits and use a visited set or two pointers to tell whether the sequence reaches 1 or repeats."
date: 2026-12-01
tags: [algorithms, neetcode, arithmetic]
level: beginner
draft: false
type: problem
lc: 202
lang: en
sources:
  - https://leetcode.com/problems/happy-number/
  - https://neetcode.io/solutions/happy-number
---

> [!tldr] Quick read
> - Take each digit with the remainder after division by 10, square it, and add it to the total. The integer quotient removes the digit you just took.
> - Each number has exactly one successor. Once a number repeats, the same steps will repeat from there.
> - Use a visited set to see which number repeats, or use Floyd's two pointers to detect the cycle while keeping just two current values.

> [!info] Context
> This is LeetCode problem 202 at [[en/posts/2026-12-01-neetcode-arithmetic|station MISC-07: Arithmetic]] on **the NeetCode line: Mixed Techniques**. I picture a game in which you feed a card into a scoring machine and it prints the number for the next card. Loops and remainders are enough to follow both solutions.

> [!abstract]- Quick glossary for this post (click to open)
> - Integer division drops the fractional part of the quotient, so 23 divided by 10 gives 2.
> - A visited set stores the values you have already seen and quickly checks whether it contains a value.
> - A fixed point is a value that stays the same after a step. Here, `f(1) = 1`.

## Picture it first: a card-scoring machine

The machine reads the current card, squares each digit, and prints the sum on a new card. I can log each value to spot a repeat or run two machines that follow the same rule at different speeds.

| Everyday life | Concept |
|---|---|
| Read one box at a time, starting at the ones place | [[en/concepts/digit-decomposition\|Digit Decomposition]] |
| A card always prints the same next card | Deterministic transition `f` |
| A number repeats in the log | [[en/concepts/happy-number-cycle\|Digit-Square Cycle]] |
| Two machines reach the same value at different speeds | Floyd's two pointers |

```mermaid
flowchart TB
  A["Card 23"]
  B["Card 13"]
  C["Card 10"]
  D["Card 1"]
  E["Every later card is 1"]
  A -->|"2² + 3²"| B -->|"1² + 3²"| C -->|"1² + 0²"| D --> E
```

## The problem: does the sequence reach 1?

The input is an integer `1 ≤ n ≤ 2³¹ − 1`. Let `f(n)` be the sum of the squares of the decimal digits of `n`. Apply `f` repeatedly and return `true` if the sequence contains 1, including at the start. For example, `23 → 13 → 10 → 1` returns `true`. [Original LeetCode 202 problem](https://leetcode.com/problems/happy-number/)

I expected the number to keep shrinking toward 1. Starting at 4, the next card is already 16. The sequence goes `4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4`, so waiting longer never gets you to 1.

## How it works

### Extract digits and bound the states

In one call to `f`, take `digit = n % 10`, add `digit * digit`, and take the integer quotient of `n / 10`. Repeat until you run out of digits. Each digit contributes at most 81. An input has at most 10 digits, so the first step puts the value in `1..810`. Later steps stay in that finite range, since any number in it has at most three digits and its successor is at most 243. The sequence must therefore reach 1 or revisit a value.

### Track the states with a visited set

Before computing the next step, check whether `n` is 1 or already in the set. If neither condition holds, add `n` and compute `f(n)`. A repeated value means the steps after its previous visit will repeat forever. The set also preserves each distinct visited value for debugging.

### Save space with Floyd's algorithm

Start both pointers at the same state, then advance `slow` by one step and `fast` by two each round. Once both are in the cycle, the gap between them changes by one position per round, modulo the cycle length. This guarantees a meeting. If the sequence reaches 1, that value forms a one-element cycle and is the meeting point. Every other cycle yields a meeting away from 1.

| Approach | Time under the problem bounds | Extra space by state count |
|---|---|---|
| Visited set | O(D), where D is the number of input digits | O(k) for k stored states |
| Floyd | O(D) | O(1) |

After a constant number of initial scans that can process D digits each, the remaining work has a constant bound because the range `1..810` is fixed. Under that limit, even O(k) is bounded by a constant. In practice, the set stores each visited value, while Floyd keeps only two current values. I instrumented the TypeScript code to count calls on the same input, 4. The set called the function 8 times, Floyd called it 24 times, and both returned `false`. These are evaluation counts and exclude set lookup costs.

## Runnable example

[TypeScript](../code/neetcode-happy-number/happy.ts) · [Python](../code/neetcode-happy-number/happy.py) · [Go](../code/neetcode-happy-number/happy.go) · [Java](../code/neetcode-happy-number/happy.java) · [JavaScript](../code/neetcode-happy-number/happy.js) · [PHP](../code/neetcode-happy-number/happy.php) · [Rust](../code/neetcode-happy-number/happy.rs)

```ts
function digitSquareSum(n: number): number {
  let sum = 0
  while (n > 0) {
    const digit = n % 10
    sum += digit * digit
    n = Math.trunc(n / 10)
  }
  return sum
}

function happySet(n: number): boolean {
  const seen = new Set<number>()
  while (n !== 1 && !seen.has(n)) {
    seen.add(n)
    n = digitSquareSum(n)
  }
  return n === 1
}

function happyFloyd(n: number): boolean {
  let slow = n
  let fast = n
  do {
    slow = digitSquareSum(slow)
    fast = digitSquareSum(digitSquareSum(fast))
  } while (slow !== fast)
  return slow === 1
}
```
```py
def digit_square_sum(n):
    total = 0
    while n > 0:
        n, digit = divmod(n, 10)
        total += digit * digit
    return total


def happy_set(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = digit_square_sum(n)
    return n == 1


def happy_floyd(n):
    slow = digit_square_sum(n)
    fast = digit_square_sum(slow)
    while slow != fast:
        slow = digit_square_sum(slow)
        fast = digit_square_sum(digit_square_sum(fast))
    return slow == 1
```
```go
package main

func digitSquareSum(n int) int {
	sum := 0
	for n > 0 {
		digit := n % 10
		sum += digit * digit
		n /= 10
	}
	return sum
}

func happySet(n int) bool {
	seen := make(map[int]bool)
	for n != 1 && !seen[n] {
		seen[n] = true
		n = digitSquareSum(n)
	}
	return n == 1
}

func happyFloyd(n int) bool {
	slow := digitSquareSum(n)
	fast := digitSquareSum(slow)
	for slow != fast {
		slow = digitSquareSum(slow)
		fast = digitSquareSum(digitSquareSum(fast))
	}
	return slow == 1
}
```
```java
import java.util.HashSet;
import java.util.Set;

class Happy {
    static int digitSquareSum(int n) {
        int sum = 0;
        while (n > 0) {
            int digit = n % 10;
            sum += digit * digit;
            n /= 10;
        }
        return sum;
    }

    static boolean happySet(int n) {
        Set<Integer> seen = new HashSet<>();
        while (n != 1 && seen.add(n)) {
            n = digitSquareSum(n);
        }
        return n == 1;
    }

    static boolean happyFloyd(int n) {
        int slow = digitSquareSum(n);
        int fast = digitSquareSum(slow);
        while (slow != fast) {
            slow = digitSquareSum(slow);
            fast = digitSquareSum(digitSquareSum(fast));
        }
        return slow == 1;
    }
}
```
```js
function digitSquareSum(n) {
  let sum = 0
  while (n > 0) {
    const digit = n % 10
    sum += digit * digit
    n = Math.trunc(n / 10)
  }
  return sum
}

function happySet(n) {
  const seen = new Set()
  while (n !== 1 && !seen.has(n)) {
    seen.add(n)
    n = digitSquareSum(n)
  }
  return n === 1
}

function happyFloyd(n) {
  let slow = n
  let fast = n
  do {
    slow = digitSquareSum(slow)
    fast = digitSquareSum(digitSquareSum(fast))
  } while (slow !== fast)
  return slow === 1
}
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

function happySet(int $n): bool {
    $seen = [];
    while ($n !== 1 && !isset($seen[$n])) {
        $seen[$n] = true;
        $n = digitSquareSum($n);
    }
    return $n === 1;
}

function happyFloyd(int $n): bool {
    $slow = digitSquareSum($n);
    $fast = digitSquareSum($slow);
    while ($slow !== $fast) {
        $slow = digitSquareSum($slow);
        $fast = digitSquareSum(digitSquareSum($fast));
    }
    return $slow === 1;
}
```
```rust
use std::collections::HashSet;

fn digit_square_sum(mut n: i32) -> i32 {
    let mut sum = 0;
    while n > 0 {
        let digit = n % 10;
        sum += digit * digit;
        n /= 10;
    }
    sum
}

fn happy_set(mut n: i32) -> bool {
    let mut seen = HashSet::new();
    while n != 1 && seen.insert(n) {
        n = digit_square_sum(n);
    }
    n == 1
}

fn happy_floyd(n: i32) -> bool {
    let mut slow = digit_square_sum(n);
    let mut fast = digit_square_sum(slow);
    while slow != fast {
        slow = digit_square_sum(slow);
        fast = digit_square_sum(digit_square_sum(fast));
    }
    slow == 1
}
```

Each file checks six cases with known results: 1, 7, 23, two values that enter a cycle, and the 32-bit upper bound. It also compares both approaches for every value in `1..10000`. All seven languages print:

```text
6/6 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Stopping on any single digit fails on 7. Its next value is 49 and the sequence eventually reaches 1.
- Comparing the pointers before either has moved always reports a meeting at the input. Advance the pointers before the first comparison.
- TypeScript, JavaScript, and PHP need an explicit way to drop the fraction. The two Node files use `Math.trunc(n / 10)`. PHP uses `intdiv(n, 10)`. Python gets the integer quotient and remainder together with `divmod(n, 10)`.

## Self-check questions

> [!question]- Why can't the sequence keep finding new numbers forever?
> One step sends every input to `1..810` and later steps stay in that range. If 1 has not appeared by then, some value must repeat after finitely many steps.

> [!question]- If Floyd's pointers meet at 37, why can you immediately return false?
> A meeting after the pointers move is inside the cycle. The cycle containing 1 has one member, so the meeting at 37 belongs to a different cycle.

## References

- [LeetCode 202 – Happy Number](https://leetcode.com/problems/happy-number/)
- [NeetCode – Happy Number](https://neetcode.io/solutions/happy-number)
