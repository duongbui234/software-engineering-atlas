---
title: "Guess Number Higher or Lower"
description: "Find a hidden number through a comparison API by halving the candidate interval."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search]
type: problem
level: beginner
draft: false
lc: 374
lang: en
sources:
  - https://leetcode.com/problems/guess-number-higher-or-lower/
---

> [!tldr] Quick read
> - The API returns `1` when the hidden number is higher than your guess and `-1` when it is lower.
> - Keep a closed interval `[lo, hi]` containing the answer. Ask about the midpoint and discard the half that can no longer contain it.
> - Compute `mid = lo + floor((hi - lo)/2)` for safety near the signed 32-bit limit.

> [!info] Context
> LeetCode 374 belongs to [[en/posts/2026-11-23-neetcode-binary-search|station SRCH-01: Binary Search on Arrays]] on the NeetCode line for search and heaps. I play a game where I look for a hidden number by asking “higher or lower?”. You need loops and integer division.

> [!abstract]- Quick glossary for this post (click to open)
> - The **`guess` API** takes a candidate and returns one of three signals. LeetCode supplies the real API. The downloadable examples simulate it and count calls.
> - A **closed interval** includes both endpoints, `lo` and `hi`.

## Picture it first: guessing a locker

There are 11 lockers. I ask about locker 6 first. If the key holder says the hidden locker is higher, I keep 7 through 11. If they say lower, I keep 1 through 5.

| Everyday life | Concept |
|---|---|
| The lockers that can still hold the key | The invariant that `pick` is in `[lo, hi]` |
| Ask about the middle locker | [[en/concepts/binary-search\|Binary search]] |
| Cross out one side after each question | Eliminate candidates using the response sign |

```mermaid
flowchart TB
  A["Numbers 1 through 11"] --> B["Ask about midpoint 6"]
  B --> C["Response is higher<br/>Keep 7 through 11"]
  C --> D["Ask about midpoint 9"]
```

## The problem: find a number through a comparison interface

A hidden `pick` is fixed in `1..n`, with `n ≤ 2³¹−1`. The function `guess(x)` returns 0 for a match, 1 when `x < pick`, and −1 when `x > pick`. Return the hidden number. For example, if `n=11` and `pick=6`, guessing 6 returns 0 immediately. [Original problem](https://leetcode.com/problems/guess-number-higher-or-lower/)

## How it works

### Ask in order

Ask about each number from 1 until the API returns 0. This takes O(n) calls in the worst case and O(1) extra space. If `pick=n`, it makes exactly n calls.

### Halve the possible interval

The invariant is that the answer is in `[lo,hi]`. A response of 1 at `mid` means all numbers ≤ `mid` are too small, so set `lo=mid+1`. A response of −1 means all numbers ≥ `mid` are too large, so set `hi=mid-1`. Each nonzero response leaves at most half as many candidates. The API guarantees an answer, so asking about the last remaining candidate must return 0.

The maximum number of calls is `floor(log₂(n))+1`, which is at most 31 under the problem's limits. Extra space is O(1). With `n=pick=1000`, the ordered scan makes 1,000 calls and binary search makes 10.

## Runnable example

All seven files simulate the API and check eight cases. The two cases near the 32-bit limit run only binary search to avoid a scan of billions of numbers. The smaller cases check both approaches and verify the call counts.

[TypeScript](../code/neetcode-guess-number-higher-or-lower/solution.ts) · [Python](../code/neetcode-guess-number-higher-or-lower/solution.py) · [Go](../code/neetcode-guess-number-higher-or-lower/solution.go) · [Java](../code/neetcode-guess-number-higher-or-lower/solution.java) · [JavaScript](../code/neetcode-guess-number-higher-or-lower/solution.js) · [PHP](../code/neetcode-guess-number-higher-or-lower/solution.php) · [Rust](../code/neetcode-guess-number-higher-or-lower/solution.rs)

```ts
import { strictEqual } from "node:assert";

type Guess = (candidate: number) => number;

function linearGuess(n: number, guess: Guess): number {
  for (let i = 1; i <= n; i++) {
    if (guess(i) === 0) return i;
  }
  throw new Error("No match");
}

function guessNumber(n: number, guess: Guess): number {
  let lo = 1;
  let hi = n;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const response = guess(mid);
    if (response === 0) return mid;
    if (response > 0) lo = mid + 1;
    else hi = mid - 1;
  }
  throw new Error("No match");
}

const cases = [[1,1], [2,2], [9,1], [9,9], [11,6], [1000,1000], [2147483647,2147483646], [2147483647,2147483647]];
for (const [n, pick] of cases) {
  let calls = 0;
  const judge = (mid: number) => {
    if (mid < 1 || mid > n) throw new Error("Out of range");
    calls++;
    return Math.sign(pick - mid);
  };
  strictEqual(guessNumber(n, judge), pick);
  if (calls > 31) throw new Error("Too many calls");
  if (n <= 1000) {
    calls = 0;
    strictEqual(linearGuess(n, judge), pick);
    strictEqual(calls, pick);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
def linear_guess(n, guess):
    for i in range(1, n + 1):
        if guess(i) == 0:
            return i
    raise ValueError("No match")


def guess_number(n, guess):
    lo, hi = 1, n
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        response = guess(mid)
        if response == 0:
            return mid
        if response > 0:
            lo = mid + 1
        else:
            hi = mid - 1
    raise ValueError("No match")


def check(n, pick):
    calls = 0

    def judge(mid):
        nonlocal calls
        assert 1 <= mid <= n
        calls += 1
        return (pick > mid) - (pick < mid)

    assert guess_number(n, judge) == pick and calls <= 31
    if n <= 1000:
        calls = 0
        assert linear_guess(n, judge) == pick and calls == pick


cases = [(1,1), (2,2), (9,1), (9,9), (11,6), (1000,1000), (2147483647,2147483646), (2147483647,2147483647)]
for n, pick in cases:
    check(n, pick)
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"cmp"
	"fmt"
)

func linearGuess(n int32, guess func(int32) int) int32 {
	for i := int32(1); i <= n; i++ {
		if guess(i) == 0 {
			return i
		}
	}
	panic("No match")
}

func guessNumber(n int32, guess func(int32) int) int32 {
	lo, hi := int32(1), n
	for lo <= hi {
		mid := lo + (hi-lo)/2
		response := guess(mid)
		if response == 0 {
			return mid
		}
		if response > 0 {
			lo = mid + 1
		} else {
			hi = mid - 1
		}
	}
	panic("No match")
}

func main() {
	cases := [][2]int32{{1, 1}, {2, 2}, {9, 1}, {9, 9}, {11, 6}, {1000, 1000}, {2147483647, 2147483646}, {2147483647, 2147483647}}
	for _, c := range cases {
		n, pick := c[0], c[1]
		calls := 0
		judge := func(mid int32) int {
			if mid < 1 || mid > n {
				panic("Out of range")
			}
			calls++
			return cmp.Compare(pick, mid)
		}
		if guessNumber(n, judge) != pick || calls > 31 {
			panic(c)
		}
		if n <= 1000 {
			calls = 0
			if linearGuess(n, judge) != pick || calls != int(pick) {
				panic(c)
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.function.IntUnaryOperator;

class Solution {
    static int linearGuess(int n, IntUnaryOperator guess) {
        for (int i = 1; i <= n; i++) {
            if (guess.applyAsInt(i) == 0) return i;
        }
        throw new AssertionError("No match");
    }

    static int guessNumber(int n, IntUnaryOperator guess) {
        int lo = 1, hi = n;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int response = guess.applyAsInt(mid);
            if (response == 0) return mid;
            if (response > 0) lo = mid + 1;
            else hi = mid - 1;
        }
        throw new AssertionError("No match");
    }

    static class Judge implements IntUnaryOperator {
        final int n, pick;
        int calls;
        Judge(int n, int pick) { this.n = n; this.pick = pick; }
        public int applyAsInt(int mid) {
            if (mid < 1 || mid > n) throw new AssertionError("Out of range");
            calls++;
            return Integer.compare(pick, mid);
        }
    }

    public static void main(String[] args) {
        int[][] cases = {{1,1}, {2,2}, {9,1}, {9,9}, {11,6}, {1000,1000}, {2147483647,2147483646}, {2147483647,2147483647}};
        for (int[] c : cases) {
            int n = c[0], pick = c[1];
            Judge judge = new Judge(n, pick);
            if (guessNumber(n, judge) != pick || judge.calls > 31) throw new AssertionError(pick);
            if (n <= 1000) {
                judge.calls = 0;
                if (linearGuess(n, judge) != pick || judge.calls != pick) throw new AssertionError(pick);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import { strictEqual } from "node:assert";


function linearGuess(n, guess) {
  for (let i = 1; i <= n; i++) {
    if (guess(i) === 0) return i;
  }
  throw new Error("No match");
}

function guessNumber(n, guess) {
  let lo = 1;
  let hi = n;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const response = guess(mid);
    if (response === 0) return mid;
    if (response > 0) lo = mid + 1;
    else hi = mid - 1;
  }
  throw new Error("No match");
}

const cases = [[1,1], [2,2], [9,1], [9,9], [11,6], [1000,1000], [2147483647,2147483646], [2147483647,2147483647]];
for (const [n, pick] of cases) {
  let calls = 0;
  const judge = (mid) => {
    if (mid < 1 || mid > n) throw new Error("Out of range");
    calls++;
    return Math.sign(pick - mid);
  };
  strictEqual(guessNumber(n, judge), pick);
  if (calls > 31) throw new Error("Too many calls");
  if (n <= 1000) {
    calls = 0;
    strictEqual(linearGuess(n, judge), pick);
    strictEqual(calls, pick);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```php
<?php

function linearGuess(int $n, callable $guess): int {
    for ($i = 1; $i <= $n; $i++) {
        if ($guess($i) === 0) return $i;
    }
    throw new RuntimeException('No match');
}

function guessNumber(int $n, callable $guess): int {
    $lo = 1;
    $hi = $n;
    while ($lo <= $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        $response = $guess($mid);
        if ($response === 0) return $mid;
        if ($response > 0) $lo = $mid + 1;
        else $hi = $mid - 1;
    }
    throw new RuntimeException('No match');
}

$cases = [[1,1], [2,2], [9,1], [9,9], [11,6], [1000,1000], [2147483647,2147483646], [2147483647,2147483647]];
foreach ($cases as [$n, $pick]) {
    $calls = 0;
    $judge = function (int $mid) use ($n, $pick, &$calls): int {
        if ($mid < 1 || $mid > $n) throw new RuntimeException('Out of range');
        $calls++;
        return $pick <=> $mid;
    };
    if (guessNumber($n, $judge) !== $pick || $calls > 31) throw new RuntimeException((string) $pick);
    if ($n <= 1000) {
        $calls = 0;
        if (linearGuess($n, $judge) !== $pick || $calls !== $pick) throw new RuntimeException((string) $pick);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn linear_guess(n: i32, mut guess: impl FnMut(i32) -> i32) -> i32 {
    for i in 1..=n {
        if guess(i) == 0 {
            return i;
        }
    }
    panic!("No match");
}

fn guess_number(n: i32, mut guess: impl FnMut(i32) -> i32) -> i32 {
    let (mut lo, mut hi) = (1, n);
    while lo <= hi {
        let mid = lo + (hi - lo) / 2;
        let response = guess(mid);
        if response == 0 {
            return mid;
        }
        if response > 0 {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    panic!("No match");
}

fn main() {
    let cases = [
        (1, 1),
        (2, 2),
        (9, 1),
        (9, 9),
        (11, 6),
        (1000, 1000),
        (2147483647, 2147483646),
        (2147483647, 2147483647),
    ];
    for (n, pick) in cases {
        let mut calls = 0;
        let judge = |mid| {
            assert!((1..=n).contains(&mid));
            calls += 1;
            pick.cmp(&mid) as i32
        };
        assert_eq!(guess_number(n, judge), pick);
        assert!(calls <= 31);
        if n <= 1000 {
            calls = 0;
            assert_eq!(
                linear_guess(n, |mid| {
                    calls += 1;
                    pick.cmp(&mid) as i32
                }),
                pick
            );
            assert_eq!(calls, pick);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- The response sign describes the hidden value relative to the guess. If you ask about 6 and receive 1, search higher.
- With `lo == hi`, a closed interval still contains one candidate. Use `lo <= hi` as the loop condition.
- Computing `lo+hi` before dividing can cause [[en/concepts/midpoint-overflow|midpoint overflow]]. The Java and Go examples use signed 32-bit integers. TypeScript and JavaScript use `Math.floor` to keep arithmetic in `number`.

## Self-check questions

> [!question]- If the interval is 1 through 11 and guessing 6 returns −1, what remains?
> Keep 1 through 5 because the hidden number is lower than 6 and 6 has already been checked.

> [!question]- Why does the solver not need the hidden value when the API is simulated?
> The solver receives only the `guess` function. The test keeps the hidden value inside that function to compute responses and count calls.

## References

- [LeetCode 374: Guess Number Higher or Lower](https://leetcode.com/problems/guess-number-higher-or-lower/)
