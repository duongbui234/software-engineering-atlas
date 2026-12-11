---
title: "Stone Game III"
description: "Two players take turns taking 1, 2 or 3 stones from the front of a row where some stones are negative: turn the question into the mover's score difference, then go from exponential minimax to an O(n) table that keeps only four slots, with a measurement and the traps of initialization, greed and recursion depth."
date: 2026-12-11
tags: [algorithms, neetcode, dynamic-programming, game-theory]
type: problem
lc: 1406
level: advanced
draft: false
lang: en
sources:
  - https://leetcode.com/problems/stone-game-iii/
  - https://docs.python.org/3/library/sys.html#sys.setrecursionlimit
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2
  - https://doc.rust-lang.org/reference/expressions/operator-expr.html#overflow
---

> [!tldr] Quick read
> - Two players take turns taking 1, 2 or 3 stones **from the front of the row**; values may be negative. Who wins when both play optimally?
> - Don't track two scores. One number is enough: the [[en/concepts/score-difference|score difference]] of the mover over the opponent, counted on the stones from i onward. On the opponent's turn, their difference is yours with the sign flipped.
> - The formula: `dp[i] = max(v[i] + … + v[i+k−1] − dp[i+k])` for k = 1, 2, 3, with `dp[n] = 0`. The sign of `dp[0]` gives the answer: positive is Alice, negative is Bob, 0 is a tie.
> - From [[en/concepts/minimax|minimax]] with no memory (3ⁿ branches) down to an O(n) table, then down to four slots and O(1) memory, because `dp[i]` only looks at the three slots after it.
> - The main trap: initializing `best = 0` instead of minus infinity. For the row `[-2]`, Alice has to take the −2 stone, but the broken version returns "Tie".

> [!info] Context
> LeetCode problem 1406, on [[en/posts/2026-12-11-neetcode-game-dp|station 8: Game DP]] of **the NeetCode Line: Dynamic Programming**. It is the station's anchor: the two earlier Stone Game problems share the idea of "the mover's score difference", but this one has the leanest state, a single index i. You need arrays, loops and having seen a recurrence before; the rest is in the glossary just below.

> [!abstract]- Quick glossary for this post (click to open)
> - **Play optimally**: on every turn, each player picks the move with the best final result for themselves, knowing the opponent does the same.
> - **[[en/concepts/minimax|Minimax]]**: the way to analyze a two-player game: you pick the move that makes the result largest, the opponent picks the move that makes your result smallest.
> - **[[en/concepts/score-difference|Score difference]]**: the mover's score minus the opponent's, counted only on the stones that remain.
> - **Swap roles**: after you take stones, the opponent faces exactly the kind of problem you just faced, only shorter. Their score difference is yours with the sign flipped.
> - **[[en/concepts/suffix-sum|Suffix sum]]**: the sum of the stones from i to the end of the row.
> - **State**: the least information needed to work out the rest of the game. Here it is only i, the position of the first stone nobody has taken.
> - **[[en/concepts/memoized-dfs|Memoized recursion]]**: plain recursion, but storing the result of each state so it is never computed twice.

## Picture it first: a row of bonus cards and penalty cards

A row of cards lies on the table, each with a number: positive cards are a bonus, negative cards are a penalty. Two players take turns drawing 1, 2 or 3 cards from the front of the row, and nobody may pass. Whoever faces some remaining stretch of the row cares about one question only: "from here on, how far ahead of my opponent can I get?". A good player does not think from the front. They start at the end: with one card left, the player to move gets ahead by exactly that card; with two cards left, they compare two choices; and so on back to the front.

| Everyday life | Concept |
|---|---|
| A row of bonus (positive) and penalty (negative) cards | the array `stoneValue`, values in [−1000, 1000] |
| The rest of the row, starting at card i | the [[en/concepts/suffix-sum\|suffix]] `v[i..n−1]`, state i |
| "How far ahead can I get from here" | the [[en/concepts/score-difference\|score difference]] `dp[i]` |
| Draw k cards, then hand over the turn | take `v[i] + … + v[i+k−1]`, minus the opponent's `dp[i+k]` |
| Both think everything through before drawing | optimal play, [[en/concepts/minimax\|minimax]] |
| Start thinking at the end of the row | fill the table from `i = n − 1` back to 0 |
| Only the results of the 3 shorter stretches matter | keep 4 slots, index `i % 4` |
| The row is empty | `dp[n] = 0` |

```mermaid
flowchart TB
  A["dp[n] = 0<br/>row is empty"] --> B["i = n − 1"]
  B --> C["try k = 1, 2, 3:<br/>sum of the first k<br/>minus dp[i + k]"]
  C --> D["dp[i] = the largest<br/>of the choices"]
  D --> E["is i = 0?"]
  E -->|"no"| F["i = i − 1"]
  F --> C
  E -->|"yes"| G["sign of dp[0]:<br/>positive Alice, negative Bob,<br/>0 is a tie"]
```

The comparison stops here: real players may guess, while here both compute every possibility. The problem says "play optimally", so every solution assumes nobody makes a mistake.

## The problem: who wins when some stones are negative

There is a row of n stones, and stone i has the value `stoneValue[i]`. Alice moves first, then the two players alternate. On each turn, the player must take the **first** 1, 2 or 3 of the remaining stones and add their values to their score. The game ends when the stones run out; the higher score wins. Both play optimally; return `"Alice"`, `"Bob"` or `"Tie"`. Limits: 1 ≤ n ≤ 5 · 10⁴ and −1000 ≤ `stoneValue[i]` ≤ 1000. [Original LeetCode problem 1406](https://leetcode.com/problems/stone-game-iii/)

My own examples:
- `[1, 1, 1, 9]` gives `"Bob"`. Whether Alice takes 1, 2 or 3 stones, Bob can still reach the 9. Alice's best is to take all three 1s (scoring 3), and Bob takes the 9.
- `[2, -10, 5]` gives `"Alice"`. Alice takes only the 2; Bob is forced to touch the −10. Taking both −10 and 5 (scoring −5) is still better for Bob than taking the −10 alone and leaving the 5 to Alice.
- `[-1, -2, -3]` gives `"Tie"`. Alice takes −1 and −2 (scoring −3), and Bob is forced to take −3.

I used to think "the more stones you take, the better", because in the other Stone Game problems every stone is positive. Here some stones are negative, so taking one more can mean taking a penalty. I also thought greed might work: on each turn, take the front stretch with the largest sum. The row `[-3, 4, -2, -3]` shows it fails: greed takes `-3, 4` (sum 1), then the two players get −2 and −3 in turn, and the result is a tie. But Alice wins by taking the first three stones (sum −1) and leaving −3 to Bob.

## How it works

### From two scores down to one score difference

The natural approach tracks both scores and whose turn it is. But the total of the remaining stones is fixed, so the mover wanting the highest score for themselves is the same as wanting the largest **difference** (mine minus the opponent's). Let `dp[i]` be the best score difference the mover can reach when stones i to the end remain.

If the mover takes k stones, they get `v[i] + … + v[i+k−1]`. Then the opponent faces the rest from i + k, and by the very same definition the opponent ends up `dp[i+k]` ahead of them. So the difference for this move is the sum of the k stones minus `dp[i+k]`:

```text
dp[n] = 0
dp[i] = max over k in {1, 2, 3}, i + k ≤ n of
        (v[i] + ... + v[i+k−1]) − dp[i+k]
```

There is no "whose turn" variable: swapping roles is the minus sign. The answer comes from the sign of `dp[0]`. If you need the actual scores, Alice gets `(S + dp[0]) / 2`, where S is the sum of all stones, because Alice's score plus Bob's is S and their difference is `dp[0]`.

The same idea can be written with the [[en/concepts/suffix-sum|suffix sum]] `suffix[i] = v[i] + … + v[n−1]`: let `best[i]` be the maximum **score** (not difference) of the mover; they get everything that is left minus what the opponent takes, so `best[i] = max(suffix[i] − best[i+k])`. The two are equivalent; I use the score difference because it needs no suffix array.

### Approach 1: full minimax with no memory

Write the formula straight down as recursion: try three choices, and each one recurses on the rest. This is [[en/concepts/minimax|minimax]] in its leanest form: "my max" and "the opponent's min" merge into a single max thanks to the sign flip.

Without memory, the same i is computed over and over. The number of calls is T(n) = T(n−1) + T(n−2) + T(n−3), which grows like the tribonacci numbers, about 1.84 times per extra stone. At n = 28 it already takes around 140 ms; at n = 5 · 10⁴ it never finishes.

### Approach 2: memoized recursion

Add an array `memo[i]`; once `dp[i]` is computed, store it and return it straight away next time. Each i is computed once, each time trying 3 choices, so O(n) time and O(n) memory. This is [[en/concepts/memoized-dfs|memoized recursion]].

What is left is the recursion depth: calling `go(0)` goes all the way down to `go(n)` before returning, so the call stack is n frames deep. At n = 5 · 10⁴ I measured: Node.js throws `RangeError`, Python throws `RecursionError` (its default limit is 1000 frames), Java throws `StackOverflowError`; Go, Rust and PHP (with Xdebug off) finish.

### Approach 3: fill a table from the end

`dp[i]` depends only on `dp[i+1]`, `dp[i+2]` and `dp[i+3]`, so computing in decreasing order of i is enough: when you compute `dp[i]`, the three slots after it are ready. No recursion, no stack worries. O(n) time, O(n) memory.

Tracing `[1, 1, 1, 9]`:

```mermaid
flowchart TB
  S4["dp[4] = 0"]
  S3["dp[3]: take 9 → 9 − 0 = 9"]
  S2["dp[2]: 1 − 9 = −8<br/>or 10 − 0 = 10<br/>→ 10"]
  S1["dp[1]: 1 − 10 = −9<br/>2 − 9 = −7<br/>11 − 0 = 11 → 11"]
  S0["dp[0]: 1 − 11 = −10<br/>2 − 10 = −8<br/>3 − 9 = −6 → −6"]
  R["dp[0] is negative: Bob wins,<br/>6 points ahead of Alice"]
  S4 --> S3 --> S2 --> S1 --> S0 --> R
```

At `dp[0]`, all three choices are negative. The "least bad" one is taking all three 1s and losing by 6. That is why `best` must start at minus infinity: starting at 0 makes `dp[0]` equal 0 and turns the answer into a wrong "Tie".

### Approach 4: keep only four slots

Since `dp[i]` only looks at the three slots after it, four values are all you need: `dp[i]` and the next three. Put `dp[i]` in slot `i % 4`, and the slot of `dp[i+4]`, which nobody needs any more, is overwritten at exactly the right time. At the start all four slots are 0, so the slot of `dp[n]` is correctly 0. O(n) time, O(1) memory. This is the version behind the main answer function.

### Comparison

| Approach | Time | Extra memory | Notes |
|---|---|---|---|
| minimax with no memory | O(1.84ⁿ) | O(n) stack | only as a reference answer for small n |
| [[en/concepts/memoized-dfs\|memoized recursion]] | O(n) | O(n) memo + O(n) stack | overflows the stack at n = 5 · 10⁴ in Node.js, Python, Java |
| table filled from the end | O(n) | O(n) | no recursion |
| four slots `i % 4` | O(n) | O(1) | the version used by `stoneGameIII` |

The measurement in the TypeScript file (random values in [−1000, 1000], one run, Node.js 24):

| n | minimax with no memory | table |
|---|---|---|
| 20 | 4.2 ms | 0.016 ms |
| 24 | 12.8 ms | 0.002 ms |
| 28 | 140.2 ms | 0.003 ms |
| 50 000 | does not finish | 0.71 ms (four slots: 0.63 ms) |

From n = 24 to 28, minimax slows down about 11 times, matching 1.84⁴ ≈ 11.4. The milliseconds vary between runs, and at small n most of the measured time is warm-up cost; I only read the ratios.

## Runnable example

Each file runs all four approaches on 6 handwritten cases (`[5]`, `[-2]`, `[0]`, `[1, 1, 1, 9]`, `[2, -10, 5]`, `[-1, -2, -3]`) and 12 random cases, each with 300 rows of 1 to 12 stones and values in [−5, 5] so ties come up often. The reference answer is written in a completely different style: it tracks **Alice's actual score**, with Alice choosing to make her score largest and Bob choosing to make Alice's score smallest, and only then derives the difference. The last case compares the table with the four slots on a row of 5 · 10⁴ stones. The file also prints two broken versions (zero initialization and greed) and tries memoized recursion at n = 5 · 10⁴.

[TypeScript](../code/neetcode-stone-game-iii/solution.ts) · [Python](../code/neetcode-stone-game-iii/solution.py) · [Go](../code/neetcode-stone-game-iii/solution.go) · [Java](../code/neetcode-stone-game-iii/solution.java) · [JavaScript](../code/neetcode-stone-game-iii/solution.js) · [PHP](../code/neetcode-stone-game-iii/solution.php) · [Rust](../code/neetcode-stone-game-iii/solution.rs)

```ts
// Score difference when stones i onward remain: the mover's score minus the opponent's, both playing optimally.

// Approach 1, full minimax with no memory: try taking 1, 2 or 3 stones, then swap roles. O(3^n).
function diffBrute(v: number[], i = 0): number {
  if (i >= v.length) return 0;
  let best = -Infinity; // must be minus infinity: every choice may be negative
  let taken = 0;
  for (let k = 0; k < 3 && i + k < v.length; k++) {
    taken += v[i + k];
    best = Math.max(best, taken - diffBrute(v, i + k + 1));
  }
  return best;
}

// Approach 2, memoized recursion: each i is computed once. O(n) time, O(n) memory and recursion depth n.
function diffMemo(v: number[]): number {
  const memo: (number | undefined)[] = new Array(v.length);
  const go = (i: number): number => {
    if (i >= v.length) return 0;
    const cached = memo[i];
    if (cached !== undefined) return cached;
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < v.length; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - go(i + k + 1));
    }
    memo[i] = best;
    return best;
  };
  return go(0);
}

// Approach 3, fill a table from the end: dp[i] only needs dp[i + 1..i + 3]. O(n) time, O(n) memory.
function diffTable(v: number[]): number {
  const n = v.length;
  const dp = new Array<number>(n + 1).fill(0); // dp[n] = 0: no stones left, score difference 0
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < n; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - dp[i + k + 1]);
    }
    dp[i] = best;
  }
  return dp[0];
}

// Approach 4, keep only 4 slots: dp[i] lives in slot i % 4. O(n) time, O(1) memory.
function diffRolling(v: number[]): number {
  const n = v.length;
  const dp = [0, 0, 0, 0];
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < n; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - dp[(i + k + 1) % 4]);
    }
    dp[i % 4] = best;
  }
  return dp[0];
}

function stoneGameIII(stoneValue: number[]): string {
  const d = diffRolling(stoneValue);
  return d > 0 ? "Alice" : d < 0 ? "Bob" : "Tie";
}
```

```python
# Score difference when stones i onward remain: the mover's score minus the opponent's, both playing optimally.
import math


# Approach 1, full minimax with no memory: try taking 1, 2 or 3 stones, then swap roles. O(3^n).
def diff_brute(v: list[int], i: int = 0) -> int:
    if i >= len(v):
        return 0
    best = -math.inf  # must be minus infinity: every choice may be negative
    taken = 0
    for k in range(min(3, len(v) - i)):
        taken += v[i + k]
        best = max(best, taken - diff_brute(v, i + k + 1))
    return best


# Approach 2, memoized recursion: each i is computed once. O(n) time, O(n) memory and recursion depth n.
def diff_memo(v: list[int]) -> int:
    memo: list[int | None] = [None] * len(v)

    def go(i: int) -> int:
        if i >= len(v):
            return 0
        if memo[i] is not None:
            return memo[i]
        best = -math.inf
        taken = 0
        for k in range(min(3, len(v) - i)):
            taken += v[i + k]
            best = max(best, taken - go(i + k + 1))
        memo[i] = best
        return best

    return go(0)


# Approach 3, fill a table from the end: dp[i] only needs dp[i + 1..i + 3]. O(n) time, O(n) memory.
def diff_table(v: list[int]) -> int:
    n = len(v)
    dp = [0] * (n + 1)  # dp[n] = 0: no stones left, score difference 0
    for i in range(n - 1, -1, -1):
        best = -math.inf
        taken = 0
        for k in range(min(3, n - i)):
            taken += v[i + k]
            best = max(best, taken - dp[i + k + 1])
        dp[i] = best
    return dp[0]


# Approach 4, keep only 4 slots: dp[i] lives in slot i % 4. O(n) time, O(1) memory.
def diff_rolling(v: list[int]) -> int:
    n = len(v)
    dp = [0, 0, 0, 0]
    for i in range(n - 1, -1, -1):
        best = -math.inf
        taken = 0
        for k in range(min(3, n - i)):
            taken += v[i + k]
            best = max(best, taken - dp[(i + k + 1) % 4])
        dp[i % 4] = best
    return dp[0]


def stone_game_iii(stone_value: list[int]) -> str:
    d = diff_rolling(stone_value)
    return "Alice" if d > 0 else "Bob" if d < 0 else "Tie"
```

```go
// Score difference when stones i onward remain: the mover's score minus the opponent's, both playing optimally.
// The largest absolute total is 5·10⁴ · 1000 = 5·10⁷, which fits in int.

// Approach 1, full minimax with no memory: try taking 1, 2 or 3 stones, then swap roles. O(3^n).
func diffBrute(v []int, i int) int {
	if i >= len(v) {
		return 0
	}
	best := math.MinInt // must be minus infinity: every choice may be negative
	taken := 0
	for k := 0; k < 3 && i+k < len(v); k++ {
		taken += v[i+k]
		best = max(best, taken-diffBrute(v, i+k+1))
	}
	return best
}

// Approach 2, memoized recursion: each i is computed once. O(n) time, O(n) memory and recursion depth n.
func diffMemo(v []int) int {
	memo := make([]int, len(v))
	seen := make([]bool, len(v))
	var goFrom func(i int) int
	goFrom = func(i int) int {
		if i >= len(v) {
			return 0
		}
		if seen[i] {
			return memo[i]
		}
		best := math.MinInt
		taken := 0
		for k := 0; k < 3 && i+k < len(v); k++ {
			taken += v[i+k]
			best = max(best, taken-goFrom(i+k+1))
		}
		memo[i], seen[i] = best, true
		return best
	}
	return goFrom(0)
}

// Approach 3, fill a table from the end: dp[i] only needs dp[i + 1..i + 3]. O(n) time, O(n) memory.
func diffTable(v []int) int {
	n := len(v)
	dp := make([]int, n+1) // dp[n] = 0: no stones left, score difference 0
	for i := n - 1; i >= 0; i-- {
		best := math.MinInt
		taken := 0
		for k := 0; k < 3 && i+k < n; k++ {
			taken += v[i+k]
			best = max(best, taken-dp[i+k+1])
		}
		dp[i] = best
	}
	return dp[0]
}

// Approach 4, keep only 4 slots: dp[i] lives in slot i % 4. O(n) time, O(1) memory.
func diffRolling(v []int) int {
	n := len(v)
	var dp [4]int
	for i := n - 1; i >= 0; i-- {
		best := math.MinInt
		taken := 0
		for k := 0; k < 3 && i+k < n; k++ {
			taken += v[i+k]
			best = max(best, taken-dp[(i+k+1)%4])
		}
		dp[i%4] = best
	}
	return dp[0]
}

func stoneGameIII(stoneValue []int) string {
	d := diffRolling(stoneValue)
	if d > 0 {
		return "Alice"
	} else if d < 0 {
		return "Bob"
	}
	return "Tie"
}
```

```java
// Score difference when stones i onward remain: the mover's score minus the opponent's, both playing optimally.
// The largest absolute total is 5·10⁴ · 1000 = 5·10⁷, which fits in int.

// Approach 1, full minimax with no memory: try taking 1, 2 or 3 stones, then swap roles. O(3^n).
static int diffBrute(int[] v, int i) {
    if (i >= v.length) return 0;
    int best = Integer.MIN_VALUE; // must be minus infinity: every choice may be negative
    int taken = 0;
    for (int k = 0; k < 3 && i + k < v.length; k++) {
        taken += v[i + k];
        best = Math.max(best, taken - diffBrute(v, i + k + 1));
    }
    return best;
}

// Approach 2, memoized recursion: each i is computed once. O(n) time, O(n) memory and recursion depth n.
static int diffMemo(int[] v) {
    Integer[] memo = new Integer[v.length]; // null means not computed yet
    return memoFrom(v, 0, memo);
}

static int memoFrom(int[] v, int i, Integer[] memo) {
    if (i >= v.length) return 0;
    if (memo[i] != null) return memo[i];
    int best = Integer.MIN_VALUE;
    int taken = 0;
    for (int k = 0; k < 3 && i + k < v.length; k++) {
        taken += v[i + k];
        best = Math.max(best, taken - memoFrom(v, i + k + 1, memo));
    }
    memo[i] = best;
    return best;
}

// Approach 3, fill a table from the end: dp[i] only needs dp[i + 1..i + 3]. O(n) time, O(n) memory.
static int diffTable(int[] v) {
    int n = v.length;
    int[] dp = new int[n + 1]; // dp[n] = 0: no stones left, score difference 0
    for (int i = n - 1; i >= 0; i--) {
        int best = Integer.MIN_VALUE;
        int taken = 0;
        for (int k = 0; k < 3 && i + k < n; k++) {
            taken += v[i + k];
            best = Math.max(best, taken - dp[i + k + 1]);
        }
        dp[i] = best;
    }
    return dp[0];
}

// Approach 4, keep only 4 slots: dp[i] lives in slot i % 4. O(n) time, O(1) memory.
static int diffRolling(int[] v) {
    int n = v.length;
    int[] dp = new int[4];
    for (int i = n - 1; i >= 0; i--) {
        int best = Integer.MIN_VALUE;
        int taken = 0;
        for (int k = 0; k < 3 && i + k < n; k++) {
            taken += v[i + k];
            best = Math.max(best, taken - dp[(i + k + 1) % 4]);
        }
        dp[i % 4] = best;
    }
    return dp[0];
}

static String stoneGameIII(int[] stoneValue) {
    int d = diffRolling(stoneValue);
    return d > 0 ? "Alice" : d < 0 ? "Bob" : "Tie";
}
```

```js
// Score difference when stones i onward remain: the mover's score minus the opponent's, both playing optimally.

// Approach 1, full minimax with no memory: try taking 1, 2 or 3 stones, then swap roles. O(3^n).
function diffBrute(v, i = 0) {
  if (i >= v.length) return 0;
  let best = -Infinity; // must be minus infinity: every choice may be negative
  let taken = 0;
  for (let k = 0; k < 3 && i + k < v.length; k++) {
    taken += v[i + k];
    best = Math.max(best, taken - diffBrute(v, i + k + 1));
  }
  return best;
}

// Approach 2, memoized recursion: each i is computed once. O(n) time, O(n) memory and recursion depth n.
function diffMemo(v) {
  const memo = new Array(v.length);
  const go = (i) => {
    if (i >= v.length) return 0;
    const cached = memo[i];
    if (cached !== undefined) return cached;
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < v.length; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - go(i + k + 1));
    }
    memo[i] = best;
    return best;
  };
  return go(0);
}

// Approach 3, fill a table from the end: dp[i] only needs dp[i + 1..i + 3]. O(n) time, O(n) memory.
function diffTable(v) {
  const n = v.length;
  const dp = new Array(n + 1).fill(0); // dp[n] = 0: no stones left, score difference 0
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < n; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - dp[i + k + 1]);
    }
    dp[i] = best;
  }
  return dp[0];
}

// Approach 4, keep only 4 slots: dp[i] lives in slot i % 4. O(n) time, O(1) memory.
function diffRolling(v) {
  const n = v.length;
  const dp = [0, 0, 0, 0];
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 0; k < 3 && i + k < n; k++) {
      taken += v[i + k];
      best = Math.max(best, taken - dp[(i + k + 1) % 4]);
    }
    dp[i % 4] = best;
  }
  return dp[0];
}

function stoneGameIII(stoneValue) {
  const d = diffRolling(stoneValue);
  return d > 0 ? "Alice" : d < 0 ? "Bob" : "Tie";
}
```

```php
// Score difference when stones i onward remain: the mover's score minus the opponent's, both playing optimally.

// Approach 1, full minimax with no memory: try taking 1, 2 or 3 stones, then swap roles. O(3^n).
function diffBrute(array $v, int $i = 0): int
{
    $n = count($v);
    if ($i >= $n) return 0;
    $best = PHP_INT_MIN; // must be minus infinity: every choice may be negative
    $taken = 0;
    for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
        $taken += $v[$i + $k];
        $best = max($best, $taken - diffBrute($v, $i + $k + 1));
    }
    return $best;
}

// Approach 2, memoized recursion: each i is computed once. O(n) time, O(n) memory and recursion depth n.
function diffMemo(array $v): int
{
    $memo = [];
    $go = function (int $i) use (&$go, &$memo, $v): int {
        if ($i >= count($v)) return 0;
        if (isset($memo[$i])) return $memo[$i];
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 0; $k < 3 && $i + $k < count($v); $k++) {
            $taken += $v[$i + $k];
            $best = max($best, $taken - $go($i + $k + 1));
        }
        return $memo[$i] = $best;
    };
    return $go(0);
}

// Approach 3, fill a table from the end: dp[i] only needs dp[i + 1..i + 3]. O(n) time, O(n) memory.
function diffTable(array $v): int
{
    $n = count($v);
    $dp = array_fill(0, $n + 1, 0); // dp[n] = 0: no stones left, score difference 0
    for ($i = $n - 1; $i >= 0; $i--) {
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
            $taken += $v[$i + $k];
            $best = max($best, $taken - $dp[$i + $k + 1]);
        }
        $dp[$i] = $best;
    }
    return $dp[0];
}

// Approach 4, keep only 4 slots: dp[i] lives in slot i % 4. O(n) time, O(1) memory.
function diffRolling(array $v): int
{
    $n = count($v);
    $dp = [0, 0, 0, 0];
    for ($i = $n - 1; $i >= 0; $i--) {
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 0; $k < 3 && $i + $k < $n; $k++) {
            $taken += $v[$i + $k];
            $best = max($best, $taken - $dp[($i + $k + 1) % 4]);
        }
        $dp[$i % 4] = $best;
    }
    return $dp[0];
}

function stoneGameIII(array $stoneValue): string
{
    $d = diffRolling($stoneValue);
    return $d > 0 ? "Alice" : ($d < 0 ? "Bob" : "Tie");
}
```

```rust
// Score difference when stones i onward remain: the mover's score minus the opponent's, both playing optimally.
// The largest absolute total is 5·10⁴ · 1000 = 5·10⁷, which fits in i32.

// Approach 1, full minimax with no memory: try taking 1, 2 or 3 stones, then swap roles. O(3^n).
fn diff_brute(v: &[i32], i: usize) -> i32 {
    if i >= v.len() {
        return 0;
    }
    let mut best = i32::MIN; // must be minus infinity: every choice may be negative
    let mut taken = 0;
    for k in 0..3.min(v.len() - i) {
        taken += v[i + k];
        best = best.max(taken - diff_brute(v, i + k + 1));
    }
    best
}

// Approach 2, memoized recursion: each i is computed once. O(n) time, O(n) memory and recursion depth n.
fn diff_memo(v: &[i32]) -> i32 {
    fn go(v: &[i32], i: usize, memo: &mut Vec<Option<i32>>) -> i32 {
        if i >= v.len() {
            return 0;
        }
        if let Some(d) = memo[i] {
            return d;
        }
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 0..3.min(v.len() - i) {
            taken += v[i + k];
            best = best.max(taken - go(v, i + k + 1, memo));
        }
        memo[i] = Some(best);
        best
    }
    let mut memo = vec![None; v.len()];
    go(v, 0, &mut memo)
}

// Approach 3, fill a table from the end: dp[i] only needs dp[i + 1..i + 3]. O(n) time, O(n) memory.
fn diff_table(v: &[i32]) -> i32 {
    let n = v.len();
    let mut dp = vec![0i32; n + 1]; // dp[n] = 0: no stones left, score difference 0
    for i in (0..n).rev() {
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 0..3.min(n - i) {
            taken += v[i + k];
            best = best.max(taken - dp[i + k + 1]);
        }
        dp[i] = best;
    }
    dp[0]
}

// Approach 4, keep only 4 slots: dp[i] lives in slot i % 4. O(n) time, O(1) memory.
fn diff_rolling(v: &[i32]) -> i32 {
    let n = v.len();
    let mut dp = [0i32; 4];
    for i in (0..n).rev() {
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 0..3.min(n - i) {
            taken += v[i + k];
            best = best.max(taken - dp[(i + k + 1) % 4]);
        }
        dp[i % 4] = best;
    }
    dp[0]
}

pub fn stone_game_iii(stone_value: Vec<i32>) -> String {
    let d = diff_rolling(&stone_value);
    if d > 0 {
        "Alice".to_string()
    } else if d < 0 {
        "Bob".to_string()
    } else {
        "Tie".to_string()
    }
}
```

```text
$ node solution.ts
khởi tạo best = 0 với [-2]: Tie (đúng là Bob)
tham lam với [-3, 4, -2, -3]: Tie (đúng là Alice)
n=20: không nhớ 4.2 ms; lập bảng 0.016 ms
n=24: không nhớ 12.8 ms; lập bảng 0.002 ms
n=28: không nhớ 140.2 ms; lập bảng 0.003 ms
n=50000: lập bảng 0.71 ms; 4 ô 0.63 ms
n=50000: đệ quy có nhớ lỗi RangeError
19/19 ca đúng
```

The program output stays in Vietnamese, as in the shared code files. Line by line: the zero-initialized version returns Tie for `[-2]` (the right answer is Bob); greed returns Tie for `[-3, 4, -2, -3]` (the right answer is Alice); then the minimax and table timings; at n = 50 000 the table and the four slots; memoized recursion fails with `RangeError`; and finally 19 of 19 cases pass.

JavaScript prints the same lines. Python and Java print the two trap lines, then `RecursionError` and `StackOverflowError` on the memoized-recursion line; Go, Rust and PHP print that memoized recursion finished. All seven files end with 19 of 19 cases passing.

## Misconceptions and common traps

- **Initializing `best = 0`.** It looks harmless because "at worst it's a tie", but the mover **may not pass**: they must take at least one stone. When every choice is negative, the right answer is negative. The code file runs the broken version on `[-2]` and gets "Tie" instead of "Bob".
- **Greedy on the immediate sum.** Taking the front stretch with the largest sum ignores what you leave for the opponent. The counterexample that ran: `[-3, 4, -2, -3]`, where greed gives a tie and optimal play gives Alice the win.
- **Tracking two scores and a "whose turn" flag.** It works, but the state doubles and the signs are easy to get wrong. The score difference folds both players into a single function.
- **Taking minus infinity as `MIN`, then subtracting from it.** The solution here only uses `MIN` as the starting value of a `max` and never subtracts from it. If you slip and write `taken - best` while `best` is still `MIN`: Java and Go overflow silently (I ran `5 - Integer.MIN_VALUE` and got −2147483643), and a Rust debug build panics. Python and JavaScript use a real `-inf`, so nothing overflows.
- **Recursion depth at n = 5 · 10⁴.** Memoized recursion overflows the stack in Node.js (`RangeError`), Python (`RecursionError`) and Java (`StackOverflowError`). In Python 3.12, `sys.setrecursionlimit(200000)` is enough for the recursive version to finish (I tried it), but the table filled from the end is still the safe choice. Go grows its stacks automatically, and Rust uses the main thread's 8 MB stack and finishes.
- **PHP with Xdebug.** The recursive version finishes with Xdebug off, but with Xdebug on the script is stopped at depth 512 with a "possible infinite loop" error. Run it with `php -d xdebug.mode=off`.
- **Number range.** The largest absolute total is 5 · 10⁴ · 1000 = 5 · 10⁷, which fits in a 32-bit integer, so `int` and `i32` are enough.

## Self-check questions

> [!question]- Why is a single function `dp[i]` enough for both players, without knowing whose turn it is?
> The game is symmetric: the mover at position i faces exactly the same problem, whether it is Alice or Bob. The opponent's score difference is yours with the sign flipped, so "the opponent picks what hurts me most" is exactly the minus sign in front of `dp[i+k]`.

> [!question]- Compute `dp` for `[3, -1, -1]` and say who wins.
> `dp[3] = 0`, `dp[2] = −1`, `dp[1] = max(−1 − (−1), −2 − 0) = 0`, `dp[0] = max(3 − 0, 2 − (−1), 1 − 0) = 3`. Alice wins: take the 3 and leave Bob facing the two −1 stones, or take 3 and −1 and leave Bob the last −1; either way she is 3 points ahead.

> [!question]- What does the table version initialized with `best = 0` return for `[-1, -2, -3]`, and why is it right this time?
> The correct version gives `dp[0] = 0` (a tie). The broken one: `dp[2] = max(0, −3) = 0`, `dp[1] = max(0, −2 − 0, −5) = 0`, `dp[0] = max(0, …) = 0`, also a tie. It is right by luck: the true answer happens to be 0 as well, so the 0 left over from initialization matches it. For `[-2]`, the true answer is −2, so the broken version shows itself.

> [!question]- Why are four slots enough, but three are not?
> To compute `dp[i]` you read `dp[i+1]`, `dp[i+2]`, `dp[i+3]` and write `dp[i]`: four values alive at once. With three slots, slot `i % 3` is the same as the slot of `dp[i+3]`, which you still need to read.

> [!question]- If the rules allowed up to 5 stones per turn, what would change?
> The k loop goes up to 5, and you keep 6 slots (`i % 6`). Time becomes O(5n), still linear.

## References

- LeetCode: [1406. Stone Game III](https://leetcode.com/problems/stone-game-iii/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (problem list and groups)
- Python docs, [`sys.setrecursionlimit`](https://docs.python.org/3/library/sys.html#sys.setrecursionlimit): the recursion depth limit
- Java Language Specification (JLS 21), [§15.18.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2): integer addition and subtraction wrap around on overflow without an error
- The Rust Reference, [Overflow](https://doc.rust-lang.org/reference/expressions/operator-expr.html#overflow): integer overflow panics in debug builds
