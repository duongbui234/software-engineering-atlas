---
title: "Stone Game II"
description: "Two players take turns removing the first few piles of a row, with a limit that grows with the previous move: recursion on the state (i, M) with suffix sums, memoization, a table filled from the end, and the score-difference formulation, with a measurement and the traps around memo keys."
date: 2026-12-11
tags: [algorithms, neetcode, dynamic-programming, game-theory]
type: problem
lc: 1140
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/stone-game-ii/
  - https://docs.python.org/3/library/functools.html#functools.lru_cache
  - https://www.php.net/manual/en/language.references.pass.php
---

> [!tldr] Quick read
> - This time stones come only from the **left end**: each turn takes the first X whole piles, with 1 ≤ X ≤ 2M, and then M becomes max(M, X). M starts at 1. The question is how many stones Alice, moving first, can collect at most.
> - Where the game stands is fully described by the **state (i, M)**: the piles from i onward are left, and the current limit is M. Who took what before does not matter.
> - The key trick: the [[en/concepts/suffix-sum|suffix sum]] `suffix[i]` is the number of stones left. The player to move gets `suffix[i]` minus the most the opponent can collect after their move, so `best(i, M) = max over X of suffix[i] − best(i + X, max(M, X))`.
> - Once i + 2M ≥ n you take everything, so M really only goes up to about n/2: O(n²) states, each trying up to 2M moves, O(n³) in total. For n ≤ 100 that is on the order of a million operations.
> - You can write it as a [[en/concepts/score-difference|score difference]] like the other problems on the station, then convert to Alice's stones with (total + difference) / 2. The usual traps live in the cache: a wrong key, a "not computed" marker that equals a valid answer, or a cache shared between two inputs.

> [!info] Context
> LeetCode problem 1140, on [[en/posts/2026-12-11-neetcode-game-dp|station 8: Game DP]] of **the NeetCode Line: Dynamic Programming**. It keeps the idea of [[en/problems/stone-game|Stone Game]] (the player to move gets what is left minus the opponent's share) but adds a variable M to the state. You need memoized recursion as in [[en/concepts/memoized-dfs|Memoized DFS]] and prefix sums as in [[en/concepts/prefix-sum|Prefix Sum]].

> [!abstract]- Quick glossary for this post (click to open)
> - **First player**: Alice, who moves on the first turn.
> - **Turn**: one removal of stones; Alice and Bob alternate turns.
> - **Play optimally**: on every turn, pick the move with the best final result, knowing the opponent does the same. See [[en/concepts/minimax|Minimax]].
> - **State (i, M)**: the pair of numbers that is enough to know the rest of the game: the first remaining pile is i, and each turn may take up to 2M piles.
> - [[en/concepts/suffix-sum|Suffix sum]]: `suffix[i]` is the total of the piles from i to the end. Computed once from right to left.
> - [[en/concepts/memoized-dfs|Memoization]]: store the result of each state the first time it is computed and return it straight away the next time.
> - [[en/concepts/score-difference|Score difference]]: the stones the player to move collects minus the stones the opponent collects, from this turn to the end of the game.

## Picture it first: taking plates of cake from the front of a tray, with a growing allowance

A tray holds plates of cake in a row, each plate with a few slices. Two friends alternate, taking **the plates at the front** of the row, whole plates only. The rule: each turn you may take 1 to 2M plates, and whoever takes X plates sets M to max(M, X) from then on. Taking more gives you more right away, but it also widens the limit for your friend. The friend who goes first asks: "If I take X plates, `suffix[i + X]` is left on the tray; how much of it will my friend take at most? My share is everything left on the tray minus their share."

| Everyday life | Concept |
|---|---|
| A row of cake plates, a few slices each | the array `piles` |
| Cake left on the tray from plate i onward | [[en/concepts/suffix-sum\|suffix sum]] `suffix[i]` |
| Standing at plate i, allowed to take up to 2M plates | state (i, M) |
| Taking X plates makes the limit max(M, X) | move to state (i + X, max(M, X)) |
| "My share = the whole tray left − my friend's share" | `suffix[i] − best(i + X, max(M, X))` |
| Allowed enough plates to clear the tray, so clear it | i + 2M ≥ n: return `suffix[i]` |
| Write down the result of each position so it is never rethought | [[en/concepts/memoized-dfs\|memoization]] |

```mermaid
flowchart TB
  A["state (i, M)"]
  B["i + 2M ≥ n?"]
  C["take everything:<br/>suffix[i]"]
  D["try X = 1 … 2M"]
  E["opponent at<br/>(i + X, max(M, X))"]
  F["I get suffix[i] −<br/>best(opponent)"]
  G["best(i, M) =<br/>the largest"]
  A --> B
  B -->|"yes"| C
  B -->|"no"| D
  D --> E --> F --> G
```

## The problem: take the front piles, with a growing limit

There is a row of n piles of stones; pile i holds `piles[i]` stones. Alice and Bob alternate, Alice first, and M starts at 1. On each turn, the player takes the **first X remaining piles** whole, with 1 ≤ X ≤ 2M, and M is then updated to max(M, X). The game ends when the stones run out. Both play optimally; return the largest number of stones Alice can collect.

Limits: 1 ≤ n ≤ 100, 1 ≤ `piles[i]` ≤ 10⁴. Original problem: [LeetCode 1140](https://leetcode.com/problems/stone-game-ii/).

My own example: `[4, 6, 2, 8, 5]`. Alice takes 1 pile (4). Bob, with M = 1, takes 1 pile (6). Alice takes 2 piles (2 and 8), and M becomes 2. Bob takes the last pile (5). Alice has 14, Bob 11. If Alice greedily takes 2 piles at the start (4 and 6), M becomes 2 and Bob may take up to 4 piles, collecting all of 2 + 8 + 5 = 15; Alice is left with 10.

I used to think the state had to remember both Alice's and Bob's scores. It doesn't: the stones left are `suffix[i]`, and they are split entirely between the two players. Knowing what one collects tells you what the other collects.

## How it works

### Approach 1: plain recursion

Let `best(i, M)` be the most stones the player to move can collect from pile i to the end when the limit is M:

- if i + 2M ≥ n, that player takes everything: `best(i, M) = suffix[i]`;
- otherwise, try every X from 1 to 2M. After that move the opponent stands at (i + X, max(M, X)) and collects `best(i + X, max(M, X))`; you get the rest of `suffix[i]`.

`best(i, M) = max(suffix[i] − best(i + X, max(M, X)))` with X running from 1 to 2M. The answer is `best(0, 1)`.

Without memory, the same state is computed over and over: Alice takes 1 then Bob takes 2, or Alice takes 2 then Bob takes 1, both lead to (3, 2). The call count grows exponentially.

### Approach 2: memoized recursion

How many states are there? i runs from 0 to n − 1. M only matters while i + 2M < n, that is M < n/2; a larger M has already fallen into the "take everything" branch before the cache is touched. So there are only O(n²) states, each looping up to 2M < n times: O(n³) time, O(n²) memory. For n = 100 that is under a million operations.

The memo key: a two-dimensional array `memo[i][M]`, or a flat array `memo[i * (n + 1) + M]`. The answer is always ≥ 1 because every pile holds at least one stone, so 0 or −1 works as a "not computed" marker.

### Approach 3: a table filled from the end

`best(i, M)` only reads states with a larger i. Filling a table `dp[i][M]` with i from n − 1 down to 0 and M from 1 to n is enough of an order. Same O(n³) time, and no recursion, so no depth limit to worry about.

### Approach 4: the score-difference formulation

The other problems on the station use the [[en/concepts/score-difference|score difference]]. Here: `diff(i, M) = max(taken − diff(i + X, max(M, X)))`, with `taken = suffix[i] − suffix[i + X]`. Alice has `a`, Bob has `b`, `a + b = total`, `a − b = diff(0, 1)`, so `a = (total + diff(0, 1)) / 2`. Both formulations give the same answer on every test case. The practical difference: a score difference can be negative or 0, so the "not computed" marker has to be a value that can never be an answer (`null`, `None`, `Option`, `Integer.MIN_VALUE`, or a separate `seen` array).

```mermaid
flowchart TB
  S0["Alice: (0, 1)"]
  S1["Bob: (1, 1)"]
  S2["Bob: (2, 2)"]
  S3["Alice: (2, 1)<br/>takes 2 and 8"]
  S4["Bob: (4, 2)<br/>takes the rest: 5"]
  S5["Bob takes the rest:<br/>2 + 8 + 5"]
  S0 -->|"X = 1: takes 4"| S1
  S0 -->|"X = 2: takes 4, 6"| S2
  S1 -->|"X = 1: takes 6"| S3
  S3 -->|"X = 2"| S4
  S2 -->|"2M = 4 ≥ 3 piles"| S5
```

### Comparison

| Approach | Time | Extra memory | Notes |
|---|---|---|---|
| Plain recursion | exponential | O(n) call stack | only runs for small n |
| Memoized recursion | O(n³) | O(n²) | the shortest to write |
| Table from the end | O(n³) | O(n²) | no recursion |
| Score difference | O(n³) | O(n²) | the same template as the other problems on the station |

The TypeScript file counts the calls of plain recursion and times both, on random rows with up to 10⁴ stones per pile:

| Piles | Plain recursion: calls | Plain recursion: time | Memoized |
|---|---|---|---|
| 20 | 20,431 | 0.7 ms | 0.01 ms |
| 26 | 794,375 | 8.3 ms | 0.01 ms |
| 32 | 34,542,605 | 288.0 ms | 0.02 ms |

Six more piles multiply the call count by about 40. At n = 100, plain recursion never finishes.

## Runnable example

Each file runs the four approaches on 22 cases. Five hand-written cases have answers worked out by hand, including a single pile, two piles that M = 1 already lets you take whole, and `[4, 6, 2, 8, 5]` from above. Ten random cases, each 100 rows of 1 to 12 piles, require all four approaches to agree. Four large random cases (up to 100 piles, up to 10⁴ stones each) compare the three memoized approaches. The last three cases compare plain recursion with the memoized version; the TypeScript and JavaScript versions use these three to time.

[TypeScript](../code/neetcode-stone-game-ii/solution.ts) · [Python](../code/neetcode-stone-game-ii/solution.py) · [Go](../code/neetcode-stone-game-ii/solution.go) · [Java](../code/neetcode-stone-game-ii/solution.java) · [JavaScript](../code/neetcode-stone-game-ii/solution.js) · [PHP](../code/neetcode-stone-game-ii/solution.php) · [Rust](../code/neetcode-stone-game-ii/solution.rs)

```ts
// suffix[i] = stones from pile i to the end. The player to move at i, against an opponent
// who plays optimally, gets suffix[i] minus the best the opponent can take from what is left.
function suffixSums(piles: number[]): number[] {
  const suffix = new Array(piles.length + 1).fill(0);
  for (let i = piles.length - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + piles[i];
  return suffix;
}

// Approach 1, plain recursion: try every X from 1 to 2M and remember nothing. The call count grows exponentially.
function stonesNaive(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const best = (i: number, m: number): number => {
    if (i + 2 * m >= n) return suffix[i]; // if you can take everything that is left, take it all
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    return res;
  };
  return best(0, 1);
}

// Approach 2, memoized recursion: state (i, M) has only n · n values, because once i + 2M ≥ n you take everything.
// Flat array memo[i * (n + 1) + m]; -1 means not computed yet (the answer here is always ≥ 1).
// O(n²) states, each trying up to 2M moves: O(n³) time, O(n²) memory.
function stonesMemo(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const memo = new Array(n * (n + 1)).fill(-1);
  const best = (i: number, m: number): number => {
    if (i + 2 * m >= n) return suffix[i];
    const key = i * (n + 1) + m;
    if (memo[key] !== -1) return memo[key];
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    memo[key] = res;
    return res;
  };
  return best(0, 1);
}

// Approach 3, a table filled from the end: dp[i][m] only needs dp[j][·] with j > i, so i runs from n - 1 down to 0.
// No recursion. O(n³) time, O(n²) memory.
function stonesTable(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let m = 1; m <= n; m++) {
      if (i + 2 * m >= n) {
        dp[i][m] = suffix[i];
        continue;
      }
      let res = 0;
      for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - dp[i + x][Math.max(m, x)]);
      dp[i][m] = res;
    }
  }
  return dp[0][1];
}

// Approach 4, written as a score difference: diff(i, M) = the lead of the player to move over the opponent.
// Alice gets (total + difference) / 2. Same complexity, only the question is phrased differently.
function stonesByDiff(piles: number[]): number {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const memo = new Map<number, number>(); // the difference can be negative or 0, so -1 cannot mean "not computed"
  const diff = (i: number, m: number): number => {
    if (i >= n) return 0;
    const key = i * (n + 1) + m; // x ≤ n - i, so m never exceeds n
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    let res = -Infinity;
    for (let x = 1; x <= 2 * m && i + x <= n; x++) {
      const taken = suffix[i] - suffix[i + x];
      res = Math.max(res, taken - diff(i + x, Math.max(m, x)));
    }
    memo.set(key, res);
    return res;
  };
  return (suffix[0] + diff(0, 1)) / 2;
}
```

```python
# suffix[i] = stones from pile i to the end. The player to move at i, against an opponent
# who plays optimally, gets suffix[i] minus the best the opponent can take from what is left.
def suffix_sums(piles):
    suffix = [0] * (len(piles) + 1)
    for i in range(len(piles) - 1, -1, -1):
        suffix[i] = suffix[i + 1] + piles[i]
    return suffix


# Approach 1, plain recursion: try every X from 1 to 2M and remember nothing. The call count grows exponentially.
def stones_naive(piles):
    n = len(piles)
    suffix = suffix_sums(piles)

    def best(i, m):
        if i + 2 * m >= n:  # if you can take everything that is left, take it all
            return suffix[i]
        return max(suffix[i] - best(i + x, max(m, x)) for x in range(1, 2 * m + 1))

    return best(0, 1)


# Approach 2, memoized recursion: state (i, M) has only n · n values, because once i + 2M ≥ n you take everything.
# lru_cache sits on a nested function, so every call to stones_memo gets its own cache.
# O(n²) states, each trying up to 2M moves: O(n³) time, O(n²) memory.
def stones_memo(piles):
    n = len(piles)
    suffix = suffix_sums(piles)

    @lru_cache(maxsize=None)
    def best(i, m):
        if i + 2 * m >= n:
            return suffix[i]
        return max(suffix[i] - best(i + x, max(m, x)) for x in range(1, 2 * m + 1))

    return best(0, 1)


# Approach 3, a table filled from the end: dp[i][m] only needs dp[j][·] with j > i, so i runs from n - 1 down to 0.
# No recursion. O(n³) time, O(n²) memory.
def stones_table(piles):
    n = len(piles)
    suffix = suffix_sums(piles)
    dp = [[0] * (n + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for m in range(1, n + 1):
            if i + 2 * m >= n:
                dp[i][m] = suffix[i]
                continue
            dp[i][m] = max(suffix[i] - dp[i + x][max(m, x)] for x in range(1, 2 * m + 1))
    return dp[0][1]


# Approach 4, written as a score difference: diff(i, M) = the lead of the player to move over the opponent.
# Alice gets (total + difference) / 2. Same complexity, only the question is phrased differently.
def stones_by_diff(piles):
    n = len(piles)
    suffix = suffix_sums(piles)

    @lru_cache(maxsize=None)
    def diff(i, m):
        if i >= n:
            return 0
        return max(
            (suffix[i] - suffix[i + x]) - diff(i + x, max(m, x))
            for x in range(1, min(2 * m, n - i) + 1)
        )

    return (suffix[0] + diff(0, 1)) // 2
```

```go
// suffix[i] = stones from pile i to the end. The player to move at i, against an opponent
// who plays optimally, gets suffix[i] minus the best the opponent can take from what is left.
func suffixSums(piles []int) []int {
	suffix := make([]int, len(piles)+1)
	for i := len(piles) - 1; i >= 0; i-- {
		suffix[i] = suffix[i+1] + piles[i]
	}
	return suffix
}

// Approach 1, plain recursion: try every X from 1 to 2M and remember nothing. The call count grows exponentially.
func stonesNaive(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	var best func(i, m int) int
	best = func(i, m int) int {
		if i+2*m >= n { // if you can take everything that is left, take it all
			return suffix[i]
		}
		res := 0
		for x := 1; x <= 2*m; x++ {
			res = max(res, suffix[i]-best(i+x, max(m, x)))
		}
		return res
	}
	return best(0, 1)
}

// Approach 2, memoized recursion: state (i, M) has only n · n values, because once i + 2M ≥ n you take everything.
// memo is a 2-D slice; 0 means not computed yet (the answer here is always ≥ 1).
// O(n²) states, each trying up to 2M moves: O(n³) time, O(n²) memory.
func stonesMemo(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	memo := make([][]int, n)
	for i := range memo {
		memo[i] = make([]int, n+1)
	}
	var best func(i, m int) int
	best = func(i, m int) int {
		if i+2*m >= n {
			return suffix[i]
		}
		if memo[i][m] != 0 {
			return memo[i][m]
		}
		res := 0
		for x := 1; x <= 2*m; x++ {
			res = max(res, suffix[i]-best(i+x, max(m, x)))
		}
		memo[i][m] = res
		return res
	}
	return best(0, 1)
}

// Approach 3, a table filled from the end: dp[i][m] only needs dp[j][·] with j > i, so i runs from n - 1 down to 0.
// No recursion. O(n³) time, O(n²) memory.
func stonesTable(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	dp := make([][]int, n+1)
	for i := range dp {
		dp[i] = make([]int, n+1)
	}
	for i := n - 1; i >= 0; i-- {
		for m := 1; m <= n; m++ {
			if i+2*m >= n {
				dp[i][m] = suffix[i]
				continue
			}
			res := 0
			for x := 1; x <= 2*m; x++ {
				res = max(res, suffix[i]-dp[i+x][max(m, x)])
			}
			dp[i][m] = res
		}
	}
	return dp[0][1]
}

// Approach 4, written as a score difference: diff(i, M) = the lead of the player to move over the opponent.
// Alice gets (total + difference) / 2. The difference can be negative or 0, so a separate bool slice marks "computed".
func stonesByDiff(piles []int) int {
	n := len(piles)
	suffix := suffixSums(piles)
	memo := make([][]int, n)
	seen := make([][]bool, n)
	for i := range memo {
		memo[i] = make([]int, n+1)
		seen[i] = make([]bool, n+1)
	}
	var diff func(i, m int) int
	diff = func(i, m int) int {
		if i >= n {
			return 0
		}
		if seen[i][m] {
			return memo[i][m]
		}
		res := math.MinInt
		for x := 1; x <= 2*m && i+x <= n; x++ {
			res = max(res, suffix[i]-suffix[i+x]-diff(i+x, max(m, x)))
		}
		memo[i][m], seen[i][m] = res, true
		return res
	}
	return (suffix[0] + diff(0, 1)) / 2
}
```

```java
    // suffix[i] = stones from pile i to the end. The player to move at i, against an opponent
    // who plays optimally, gets suffix[i] minus the best the opponent can take from what is left.
    static int[] suffixSums(int[] piles) {
        int[] suffix = new int[piles.length + 1];
        for (int i = piles.length - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + piles[i];
        return suffix;
    }

    // Approach 1, plain recursion: try every X from 1 to 2M and remember nothing. The call count grows exponentially.
    static int naive(int[] suffix, int n, int i, int m) {
        if (i + 2 * m >= n) return suffix[i]; // if you can take everything that is left, take it all
        int res = 0;
        for (int x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - naive(suffix, n, i + x, Math.max(m, x)));
        return res;
    }

    static int stonesNaive(int[] piles) {
        return naive(suffixSums(piles), piles.length, 0, 1);
    }

    // Approach 2, memoized recursion: state (i, M) has only n · n values, because once i + 2M ≥ n you take everything.
    // memo is an int[][]; 0 means not computed yet (the answer here is always ≥ 1).
    // O(n²) states, each trying up to 2M moves: O(n³) time, O(n²) memory.
    static int memoBest(int[] suffix, int[][] memo, int n, int i, int m) {
        if (i + 2 * m >= n) return suffix[i];
        if (memo[i][m] != 0) return memo[i][m];
        int res = 0;
        for (int x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - memoBest(suffix, memo, n, i + x, Math.max(m, x)));
        return memo[i][m] = res;
    }

    static int stonesMemo(int[] piles) {
        int n = piles.length;
        return memoBest(suffixSums(piles), new int[n][n + 1], n, 0, 1);
    }

    // Approach 3, a table filled from the end: dp[i][m] only needs dp[j][·] with j > i, so i runs from n - 1 down to 0.
    // No recursion. O(n³) time, O(n²) memory.
    static int stonesTable(int[] piles) {
        int n = piles.length;
        int[] suffix = suffixSums(piles);
        int[][] dp = new int[n + 1][n + 1];
        for (int i = n - 1; i >= 0; i--) {
            for (int m = 1; m <= n; m++) {
                if (i + 2 * m >= n) {
                    dp[i][m] = suffix[i];
                    continue;
                }
                int res = 0;
                for (int x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - dp[i + x][Math.max(m, x)]);
                dp[i][m] = res;
            }
        }
        return dp[0][1];
    }

    // Approach 4, written as a score difference: diff(i, M) = the lead of the player to move over the opponent.
    // Alice gets (total + difference) / 2. The difference can be negative or 0, so "not computed" is Integer.MIN_VALUE.
    static int diff(int[] suffix, int[][] memo, int n, int i, int m) {
        if (i >= n) return 0;
        if (memo[i][m] != Integer.MIN_VALUE) return memo[i][m];
        int res = Integer.MIN_VALUE;
        for (int x = 1; x <= 2 * m && i + x <= n; x++) {
            res = Math.max(res, suffix[i] - suffix[i + x] - diff(suffix, memo, n, i + x, Math.max(m, x)));
        }
        return memo[i][m] = res;
    }

    static int stonesByDiff(int[] piles) {
        int n = piles.length;
        int[] suffix = suffixSums(piles);
        int[][] memo = new int[n][n + 1];
        for (int[] row : memo) Arrays.fill(row, Integer.MIN_VALUE);
        return (suffix[0] + diff(suffix, memo, n, 0, 1)) / 2;
    }
```

```js
// suffix[i] = stones from pile i to the end. The player to move at i, against an opponent
// who plays optimally, gets suffix[i] minus the best the opponent can take from what is left.
function suffixSums(piles) {
  const suffix = new Array(piles.length + 1).fill(0);
  for (let i = piles.length - 1; i >= 0; i--) suffix[i] = suffix[i + 1] + piles[i];
  return suffix;
}

// Approach 1, plain recursion: try every X from 1 to 2M and remember nothing. The call count grows exponentially.
function stonesNaive(piles) {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const best = (i, m) => {
    if (i + 2 * m >= n) return suffix[i]; // if you can take everything that is left, take it all
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    return res;
  };
  return best(0, 1);
}

// Approach 2, memoized recursion: state (i, M) has only n · n values, because once i + 2M ≥ n you take everything.
// Flat array memo[i * (n + 1) + m]; -1 means not computed yet (the answer here is always ≥ 1).
// O(n²) states, each trying up to 2M moves: O(n³) time, O(n²) memory.
function stonesMemo(piles) {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const memo = new Array(n * (n + 1)).fill(-1);
  const best = (i, m) => {
    if (i + 2 * m >= n) return suffix[i];
    const key = i * (n + 1) + m;
    if (memo[key] !== -1) return memo[key];
    let res = 0;
    for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - best(i + x, Math.max(m, x)));
    memo[key] = res;
    return res;
  };
  return best(0, 1);
}

// Approach 3, a table filled from the end: dp[i][m] only needs dp[j][·] with j > i, so i runs from n - 1 down to 0.
// No recursion. O(n³) time, O(n²) memory.
function stonesTable(piles) {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const dp = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let m = 1; m <= n; m++) {
      if (i + 2 * m >= n) {
        dp[i][m] = suffix[i];
        continue;
      }
      let res = 0;
      for (let x = 1; x <= 2 * m; x++) res = Math.max(res, suffix[i] - dp[i + x][Math.max(m, x)]);
      dp[i][m] = res;
    }
  }
  return dp[0][1];
}

// Approach 4, written as a score difference: diff(i, M) = the lead of the player to move over the opponent.
// Alice gets (total + difference) / 2. Same complexity, only the question is phrased differently.
function stonesByDiff(piles) {
  const n = piles.length;
  const suffix = suffixSums(piles);
  const memo = new Map(); // the difference can be negative or 0, so -1 cannot mean "not computed"
  const diff = (i, m) => {
    if (i >= n) return 0;
    const key = i * (n + 1) + m; // x ≤ n - i, so m never exceeds n
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    let res = -Infinity;
    for (let x = 1; x <= 2 * m && i + x <= n; x++) {
      const taken = suffix[i] - suffix[i + x];
      res = Math.max(res, taken - diff(i + x, Math.max(m, x)));
    }
    memo.set(key, res);
    return res;
  };
  return (suffix[0] + diff(0, 1)) / 2;
}
```

```php
// suffix[i] = stones from pile i to the end. The player to move at i, against an opponent
// who plays optimally, gets suffix[i] minus the best the opponent can take from what is left.
function suffixSums(array $piles): array
{
    $n = count($piles);
    $suffix = array_fill(0, $n + 1, 0);
    for ($i = $n - 1; $i >= 0; $i--) $suffix[$i] = $suffix[$i + 1] + $piles[$i];
    return $suffix;
}

// Approach 1, plain recursion: try every X from 1 to 2M and remember nothing. The call count grows exponentially.
function naiveBest(array $suffix, int $n, int $i, int $m): int
{
    if ($i + 2 * $m >= $n) return $suffix[$i]; // if you can take everything that is left, take it all
    $res = 0;
    for ($x = 1; $x <= 2 * $m; $x++) $res = max($res, $suffix[$i] - naiveBest($suffix, $n, $i + $x, max($m, $x)));
    return $res;
}

function stonesNaive(array $piles): int
{
    return naiveBest(suffixSums($piles), count($piles), 0, 1);
}

// Approach 2, memoized recursion: state (i, M) has only n · n values, because once i + 2M ≥ n you take everything.
// memo is passed by reference (&): without &, every call works on its own copy.
// O(n²) states, each trying up to 2M moves: O(n³) time, O(n²) memory.
function memoBest(array $suffix, array &$memo, int $n, int $i, int $m): int
{
    if ($i + 2 * $m >= $n) return $suffix[$i];
    $key = $i * ($n + 1) + $m;
    if (isset($memo[$key])) return $memo[$key];
    $res = 0;
    for ($x = 1; $x <= 2 * $m; $x++) $res = max($res, $suffix[$i] - memoBest($suffix, $memo, $n, $i + $x, max($m, $x)));
    return $memo[$key] = $res;
}

function stonesMemo(array $piles): int
{
    $memo = [];
    return memoBest(suffixSums($piles), $memo, count($piles), 0, 1);
}

// Approach 3, a table filled from the end: dp[i][m] only needs dp[j][·] with j > i, so i runs from n - 1 down to 0.
// No recursion. O(n³) time, O(n²) memory.
function stonesTable(array $piles): int
{
    $n = count($piles);
    $suffix = suffixSums($piles);
    $dp = array_fill(0, $n + 1, array_fill(0, $n + 1, 0));
    for ($i = $n - 1; $i >= 0; $i--) {
        for ($m = 1; $m <= $n; $m++) {
            if ($i + 2 * $m >= $n) {
                $dp[$i][$m] = $suffix[$i];
                continue;
            }
            $res = 0;
            for ($x = 1; $x <= 2 * $m; $x++) $res = max($res, $suffix[$i] - $dp[$i + $x][max($m, $x)]);
            $dp[$i][$m] = $res;
        }
    }
    return $dp[0][1];
}

// Approach 4, written as a score difference: diff(i, M) = the lead of the player to move over the opponent.
// Alice gets (total + difference) / 2. isset tells "not computed" apart from a difference of 0.
function diffBest(array $suffix, array &$memo, int $n, int $i, int $m): int
{
    if ($i >= $n) return 0;
    $key = $i * ($n + 1) + $m;
    if (isset($memo[$key])) return $memo[$key];
    $res = PHP_INT_MIN;
    for ($x = 1; $x <= 2 * $m && $i + $x <= $n; $x++) {
        $res = max($res, $suffix[$i] - $suffix[$i + $x] - diffBest($suffix, $memo, $n, $i + $x, max($m, $x)));
    }
    return $memo[$key] = $res;
}

function stonesByDiff(array $piles): int
{
    $suffix = suffixSums($piles);
    $memo = [];
    return intdiv($suffix[0] + diffBest($suffix, $memo, count($piles), 0, 1), 2);
}
```

```rust
// suffix[i] = stones from pile i to the end. The player to move at i, against an opponent
// who plays optimally, gets suffix[i] minus the best the opponent can take from what is left.
fn suffix_sums(piles: &[i32]) -> Vec<i32> {
    let mut suffix = vec![0; piles.len() + 1];
    for i in (0..piles.len()).rev() {
        suffix[i] = suffix[i + 1] + piles[i];
    }
    suffix
}

// Approach 1, plain recursion: try every X from 1 to 2M and remember nothing. The call count grows exponentially.
fn naive_best(suffix: &[i32], n: usize, i: usize, m: usize) -> i32 {
    if i + 2 * m >= n {
        return suffix[i]; // if you can take everything that is left, take it all
    }
    (1..=2 * m)
        .map(|x| suffix[i] - naive_best(suffix, n, i + x, m.max(x)))
        .max()
        .unwrap()
}

fn stones_naive(piles: &[i32]) -> i32 {
    naive_best(&suffix_sums(piles), piles.len(), 0, 1)
}

// Approach 2, memoized recursion: state (i, M) has only n · n values, because once i + 2M ≥ n you take everything.
// memo is a Vec<Vec<i32>> passed as &mut; 0 means not computed yet (the answer here is always ≥ 1).
// O(n²) states, each trying up to 2M moves: O(n³) time, O(n²) memory.
fn memo_best(suffix: &[i32], memo: &mut Vec<Vec<i32>>, n: usize, i: usize, m: usize) -> i32 {
    if i + 2 * m >= n {
        return suffix[i];
    }
    if memo[i][m] != 0 {
        return memo[i][m];
    }
    let mut res = 0;
    for x in 1..=2 * m {
        res = res.max(suffix[i] - memo_best(suffix, memo, n, i + x, m.max(x)));
    }
    memo[i][m] = res;
    res
}

fn stones_memo(piles: &[i32]) -> i32 {
    let n = piles.len();
    let mut memo = vec![vec![0; n + 1]; n];
    memo_best(&suffix_sums(piles), &mut memo, n, 0, 1)
}

// Approach 3, a table filled from the end: dp[i][m] only needs dp[j][·] with j > i, so i runs from n - 1 down to 0.
// No recursion. O(n³) time, O(n²) memory.
fn stones_table(piles: &[i32]) -> i32 {
    let n = piles.len();
    let suffix = suffix_sums(piles);
    let mut dp = vec![vec![0; n + 1]; n + 1];
    for i in (0..n).rev() {
        for m in 1..=n {
            if i + 2 * m >= n {
                dp[i][m] = suffix[i];
                continue;
            }
            let mut res = 0;
            for x in 1..=2 * m {
                res = res.max(suffix[i] - dp[i + x][m.max(x)]);
            }
            dp[i][m] = res;
        }
    }
    dp[0][1]
}

// Approach 4, written as a score difference: diff(i, M) = the lead of the player to move over the opponent.
// Alice gets (total + difference) / 2. The difference can be negative or 0, so memo holds Option<i32>.
fn diff_best(suffix: &[i32], memo: &mut Vec<Vec<Option<i32>>>, n: usize, i: usize, m: usize) -> i32 {
    if i >= n {
        return 0;
    }
    if let Some(v) = memo[i][m] {
        return v;
    }
    let mut res = i32::MIN;
    let mut x = 1;
    while x <= 2 * m && i + x <= n {
        res = res.max(suffix[i] - suffix[i + x] - diff_best(suffix, memo, n, i + x, m.max(x)));
        x += 1;
    }
    memo[i][m] = Some(res);
    res
}

fn stones_by_diff(piles: &[i32]) -> i32 {
    let n = piles.len();
    let suffix = suffix_sums(piles);
    let mut memo = vec![vec![None; n + 1]; n];
    (suffix[0] + diff_best(&suffix, &mut memo, n, 0, 1)) / 2
}
```

```text
$ node solution.ts
n=20: đệ quy thuần 20431 lần gọi, 0.7 ms; có nhớ 0.01 ms
n=26: đệ quy thuần 794375 lần gọi, 8.3 ms; có nhớ 0.01 ms
n=32: đệ quy thuần 34542605 lần gọi, 288.0 ms; có nhớ 0.02 ms
22/22 ca đúng
```

The output is the files' own Vietnamese: "đệ quy thuần … lần gọi" is plain recursion and its call count, "có nhớ" is the memoized version, and "22/22 ca đúng" means 22 of 22 cases passed. The JavaScript version prints the same four lines (the milliseconds change from run to run). Python, Go, Java, PHP and Rust do not time anything and only print the 22/22 line.

## Misconceptions and common traps

- **Greedily taking many piles at once.** A large X widens M for the opponent. With `[4, 6, 2, 8, 5]`, taking the first 2 piles gives Alice 10 instead of 14.
- **Forgetting that a large M means take everything.** Without the `i + 2M ≥ n` branch, the X loop reads `suffix[i + X]` past the end of the array, and M can exceed n, pushing the memo key past the size of the table.
- **A "not computed" marker that equals an answer.** When counting stones, the answer is always ≥ 1, so 0 or −1 works. With the score difference, 0 and negative numbers are valid answers; using them as the marker does not give a wrong result, but those states are recomputed every time and the cache loses its benefit. Use `None`, `Option`, `Integer.MIN_VALUE` or a separate `seen` array.
- **Python: `@lru_cache` on a top-level function that reads a global.** The cache is keyed by (i, M), not by `piles`. I tried it: the first call with `[1, 2, 3]` returns 3, then changing `piles` to `[5, 5, 5]` and calling again still returns 3, while the right answer is 10. Put the cached function inside the solving function, as the sample file does, so each input gets its own cache; or call `cache_clear()`.
- **PHP: forgetting `&` when passing the memo array.** PHP arrays are passed by value, so everything a child call writes into `$memo` is dropped when it returns. I measured it on 26 piles: without `&`, 794,375 calls, exactly as many as plain recursion; with `&`, 411.
- **JavaScript: string keys.** `` `${i},${m}` `` in a `Map` is correct but slower. I measured 200 rows of 100 piles: a numeric key `i * (n + 1) + m` on a flat array took about 47 to 51 ms, string keys about 153 to 161 ms.
- **Overflow is not an issue here.** The largest total is 100 · 10⁴ = 10⁶, which fits in a 32-bit integer.
- **Neither is recursion depth.** Each recursive call moves forward at least one pile, so the depth is at most n = 100, below the default limit of every language here.

## Self-check questions

> [!question]- Why does the state only need (i, M) and not the two players' current scores?
> The optimal moves from here on depend only on the stones left and the limit M. The stones already collected affect neither the rules nor what is left, so the player to move only has to maximize their share of `suffix[i]`.

> [!question]- With `[3, 1]`, how many stones does Alice get, and why?
> 4. M = 1 allows up to 2M = 2 piles, exactly the number of piles left, so Alice takes everything. This is the i + 2M ≥ n branch.

> [!question]- Switch `best` to the score difference `diff`. Alice and Bob share 25 stones, and `diff(0, 1) = 3`. How many does Alice have?
> (25 + 3) / 2 = 14, and Bob has 11. This is exactly the `[4, 6, 2, 8, 5]` example.

> [!question]- Estimate the number of states and operations for n = 100.
> i below 100, M below 50 (because i + 2M < n): under 5,000 states. Each state tries up to 2M < 100 moves: under 500,000 operations.

> [!question]- Someone writes a Python version with `@lru_cache` on a top-level function; it passes the first case and fails the second. Why?
> The cache stores results by the arguments (i, M), not by `piles`. The second case has different `piles` but the same (0, 1), so the cache returns the first case's result. Put the cached function inside the solving function, or clear the cache between cases.

## References

- [LeetCode 1140: Stone Game II](https://leetcode.com/problems/stone-game-ii/)
- [Python docs: `functools.lru_cache`](https://docs.python.org/3/library/functools.html#functools.lru_cache)
- [PHP manual: Passing by Reference](https://www.php.net/manual/en/language.references.pass.php)
- Other problems on this station: [[en/problems/stone-game|Stone Game]], [[en/problems/stone-game-iii|Stone Game III]]
