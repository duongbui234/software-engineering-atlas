---
title: "Stone Game"
description: "Two players take turns removing a pile from either end of a row: from minimax that tries every move, to interval DP on the score difference, to the parity argument that shows the first player always wins, with a measurement and the traps that appear once the problem changes a condition."
date: 2026-12-11
tags: [algorithms, neetcode, dynamic-programming, game-theory]
type: problem
lc: 877
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/stone-game/
  - https://docs.python.org/3/library/functools.html#functools.lru_cache
  - https://docs.python.org/3/library/sys.html#sys.setrecursionlimit
---

> [!tldr] Quick read
> - Two players take turns removing one pile from the **left end or the right end** of a row; whoever holds more stones wins. The question is whether the first player (Alice) wins when both play optimally.
> - Don't track each player's score. Track the [[en/concepts/score-difference|score difference]] of the player to move: take a pile from one end, gain its stones, and subtract the score difference the opponent achieves on what is left. That is [[en/concepts/minimax|minimax]] packed into one formula.
> - What is left is always a contiguous range [l, r], so there are only n(n + 1)/2 states: [[en/concepts/interval-dp|interval DP]] in O(n²) time, and one row of O(n) memory is enough.
> - Under the exact conditions of the problem (an even number of piles, an odd total), the [[en/concepts/parity-strategy|parity strategy]] proves Alice always wins, so `return true` is an O(1) answer. The DP is still worth learning: it tells you by how much Alice wins, and it stays correct when the problem drops either condition.
> - Trap: trusting `return true` for every variant. With an odd number of piles, `[1, 5, 1]` makes the first player lose by 3.

> [!info] Context
> LeetCode problem 877, on [[en/posts/2026-12-11-neetcode-game-dp|station 8: Game DP]] of **the NeetCode Line: Dynamic Programming**. It opens the station: a two-player game with full information, no luck, and the question "who wins under optimal play". You need recursion and a two-dimensional DP table at the level met in [[en/concepts/interval-dp|Interval DP]].

> [!abstract]- Quick glossary for this post (click to open)
> - **First player**: the player who moves first, here Alice.
> - **Turn**: one removal of stones; the two players alternate turns.
> - **Play optimally**: on every turn, pick the move with the best final result for yourself, knowing the opponent does the same.
> - [[en/concepts/minimax|Minimax]]: how to value a game when both players play optimally: you pick your largest option, assuming the opponent answers with the move that is worst for you.
> - [[en/concepts/score-difference|Score difference]]: the score of the player to move minus the opponent's score, counted from the current turn to the end of the game.
> - **Swap roles**: after a move, the former "opponent" becomes "the player to move". Seen from your side, their score difference flips sign.
> - **Tie**: both players end with the same score. The problem rules out ties by making the total number of stones odd.
> - [[en/concepts/interval-dp|Interval DP]]: the state is a contiguous range [l, r]; short ranges are computed first so long ranges can reuse them.

## Picture it first: two friends eating a row of candy boxes from both ends

A row of candy boxes sits on the table, each labeled with how many candies it holds. Two friends alternate, and on each turn they may only pick up the box at **one of the two ends** of the row. Whoever collects more candies wins. The friend who goes first asks: "If I take the left box, the rest belongs to my friend, who moves first on it; by how much will they beat me there?" The candies just taken minus that lead is how far ahead I end up. Do this for both ends and take the better one.

There is one more trick. Paint the boxes at even positions red and the boxes at odd positions blue. When the number of boxes is even, the two ends always have different colors on the first friend's turn, so that friend can collect every box of one color, choose the color with more candy, and never lose.

| Everyday life | Concept |
|---|---|
| A row of candy boxes, each labeled with a count | the array `piles` |
| Only the boxes at the two ends can be taken | what is left is always a contiguous range [l, r] |
| "How far ahead of my friend am I" | [[en/concepts/score-difference\|score difference]] |
| After my pick, my friend becomes the chooser | swap roles: subtract the opponent's score difference |
| Try both ends, take the better one | [[en/concepts/minimax\|minimax]] |
| Write down the result for each range so it is never recomputed | [[en/concepts/interval-dp\|interval DP]] |
| Paint by parity, then collect one whole color | [[en/concepts/parity-strategy\|parity strategy]] |

```mermaid
flowchart TB
  A["range piles[l..r],<br/>my turn"]
  B["take the left pile:<br/>piles[l] − dp[l+1][r]"]
  C["take the right pile:<br/>piles[r] − dp[l][r−1]"]
  D["dp[l][r] = the larger one"]
  E["dp[0][n−1] > 0<br/>means Alice wins"]
  A --> B
  A --> C
  B --> D
  C --> D
  D --> E
```

## The problem: take stones from both ends, who wins?

There is a row of n piles of stones; pile i holds `piles[i]` stones. Alice moves first, then Bob, then Alice… On each turn, the player takes a whole pile from the **left end or the right end** of the remaining row. When the stones run out, whoever holds more stones wins. Assuming both play optimally, return `true` if Alice wins.

Limits: 2 ≤ n ≤ 500, **n is even**, 1 ≤ `piles[i]` ≤ 500, and **the total is odd**, so a tie is impossible. Original problem: [LeetCode 877](https://leetcode.com/problems/stone-game/).

My own example: with `[2, 1, 2, 4]`, Alice takes 4 from the right end. Bob is left with `[2, 1, 2]`, takes a 2 from either end, which leaves `[1, 2]` or `[2, 1]`; Alice takes the 2 and Bob takes the 1. Alice has 6 stones, Bob has 3, and Alice wins by 3.

I used to think greed was enough: always take the larger end. With `[1, 1, 3, 2]` it fails. Greed tells Alice to take the 2 on the right, which exposes the 3 to Bob; after that each takes a 1, Alice has 3, Bob has 4, and Alice loses. If Alice takes the 1 on the left instead, Bob faces `[1, 3, 2]` with ends 1 and 2: whichever end he takes, the 3 is exposed for Alice. Alice gets 4, Bob 3, and Alice wins. To be sure, you have to try both ends and let recursion answer for the rest.

## How it works

### Approach 1: minimax, trying both ends on every turn

Let `diff(l, r)` be the best score difference the player to move can reach on `piles[l..r]`. That player has two options:

- take the left pile: gain `piles[l]`, then the opponent moves first on `[l + 1, r]` and leads by `diff(l + 1, r)`;
- take the right pile: gain `piles[r]`, and the opponent leads by `diff(l, r − 1)` on what is left.

So `diff(l, r) = max(piles[l] − diff(l + 1, r), piles[r] − diff(l, r − 1))`, with `diff(l, r) = 0` for an empty range. Alice wins when `diff(0, n − 1) > 0`.

One number replaces two scoreboards because the game is **constant-sum**: every stone that goes to one player does not go to the other. Your lead is exactly the opponent's deficit, so the subtraction also does the work of swapping roles.

Without memory, each call spawns two child calls until the range is empty: 2<sup>n+1</sup> − 1 calls in total. For n = 500 that number is meaningless.

### Approach 2: interval DP

There are two ways to reach the same range: take left then right, or right then left, both leave `[l + 1, r − 1]`. The whole recursion tree touches only n(n + 1)/2 distinct ranges. Store `dp[l][r]` and fill it by increasing length: a range of length 1 is `dp[i][i] = piles[i]`, and a longer range uses two ranges one shorter.

| Length | Ranges needed | Already known because |
|---|---|---|
| 1 | none | `dp[i][i] = piles[i]` |
| 2 | `[l+1, r]`, `[l, r−1]` of length 1 | filled in the previous pass |
| k | two ranges of length k − 1 | filled in the previous pass |

O(n²) time, O(n²) memory. For n = 500 that is 125,250 cells, two subtractions each.

### Approach 3: one row is enough

Cell `dp[l][r]` only needs the two cells one length shorter. Keep a one-dimensional array `dp`: before the pass for length k, `dp[l]` holds the answer for the range of length k − 1 starting at l. Walking l from left to right, `dp[l + 1]` has not been overwritten yet, so it is still `[l + 1, r]`, and the old `dp[l]` is `[l, r − 1]`. Overwrite `dp[l]` with the new result. O(n²) time, O(n) memory.

### Approach 4: the parity strategy, `return true`

Number the piles from 0. Call the piles at even indices "red" and those at odd indices "blue". When n is even, the left end (index 0) is red and the right end (index n − 1) is blue: the two ends have **different colors**.

- Alice wants all the red piles: she takes pile 0. The two remaining ends are 1 and n − 1, **both blue**, so Bob has to take a blue pile.
- After Bob's move, the row again has an even number of piles and the two ends again differ in color, just like at the start. Alice takes the red end again.
- Repeat to the end: Alice collects every red pile. To collect blue instead, she mirrors this from the right end.

Alice adds up red and blue in advance and picks the larger color. The total is odd, so the two color sums cannot be equal, and Alice wins for certain. Because this strategy is **always available** to Alice, optimal play can only do better, so the answer is always `true`.

The argument needs **both** conditions of the problem. With an odd number of piles, the two ends share a color from the start, and Alice cannot collect a whole color: `[1, 5, 1]` gives a difference of −3. With an even total, the two colors can be equal: `[3, 3]` is a tie with difference 0. The code files check both cases.

```mermaid
flowchart TB
  A["n even: left end red,<br/>right end blue"]
  B["Alice takes the end<br/>of her color"]
  C["two ends left,<br/>both the other color"]
  D["Bob must take<br/>the other color"]
  E["the two ends<br/>differ again"]
  F["no stones left: Alice<br/>holds one whole color"]
  A --> B --> C --> D --> E
  E -->|"stones left"| B
  E -->|"empty"| F
```

### Comparison

| Approach | Time | Extra memory | What it answers |
|---|---|---|---|
| Plain minimax | O(2ⁿ) | O(n) call stack | the score difference, but only for small n |
| Interval DP | O(n²) | O(n²) | the score difference of every range |
| One-row DP | O(n²) | O(n) | the score difference of the whole row |
| Parity | O(1) | O(1) | only "Alice wins", and only when n is even and the total odd |

The TypeScript file measures plain minimax against the one-row DP on the same row of stones:

| Piles | Plain minimax: calls | Plain minimax: time | One-row DP |
|---|---|---|---|
| 16 | 131,071 | 1.1 ms | 0.002 ms |
| 20 | 2,097,151 | 9.8 ms | 0.002 ms |
| 24 | 33,554,431 | 141.4 ms | 0.003 ms |

Every 4 extra piles multiply the call count by 16, exactly 2<sup>n+1</sup> − 1. At the problem's limit of n = 500, plain minimax never finishes, while the DP stays under a millisecond.

## Runnable example

Each file runs the four approaches on 22 cases. Five hand-written cases have their score difference worked out by hand, including `[2, 9, 4, 3]`, `[3, 3]` (even total, a tie) and `[1, 5, 1]` (odd number of piles, the first player loses). Ten random cases, each 100 rows of 2 to 14 piles, compare plain minimax with both DP versions and check that `difference > 0` matches `return true`. Four large random cases (up to 500 piles, up to 500 stones each) compare the two DP versions. The last three cases compare plain minimax with the DP on longer rows; the TypeScript and JavaScript versions use these three to time.

[TypeScript](../code/neetcode-stone-game/solution.ts) · [Python](../code/neetcode-stone-game/solution.py) · [Go](../code/neetcode-stone-game/solution.go) · [Java](../code/neetcode-stone-game/solution.java) · [JavaScript](../code/neetcode-stone-game/solution.js) · [PHP](../code/neetcode-stone-game/solution.php) · [Rust](../code/neetcode-stone-game/solution.rs)

```ts
// Approach 1, plain minimax: try both ends on every turn and remember nothing. O(2^n).
// Returns the score difference of the player to move on piles[l..r].
function diffNaive(piles: number[], l = 0, r = piles.length - 1): number {
  if (l > r) return 0;
  const takeLeft = piles[l] - diffNaive(piles, l + 1, r);
  const takeRight = piles[r] - diffNaive(piles, l, r - 1);
  return Math.max(takeLeft, takeRight);
}

// Approach 2, interval DP: dp[l][r] is the score difference of the player who moves first on [l, r].
// Short ranges first, long ranges reuse them. O(n²) time, O(n²) memory.
function diffTable(piles: number[]): number {
  const n = piles.length;
  const dp: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dp[i][i] = piles[i];
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      dp[l][r] = Math.max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1]);
    }
  }
  return dp[0][n - 1];
}

// Approach 3, the same recurrence on one row: while handling len,
// dp[l] still holds the answer for [l, l + len - 2] and dp[l + 1] for [l + 1, l + len - 1].
// O(n²) time, O(n) memory.
function diffRow(piles: number[]): number {
  const n = piles.length;
  const dp = piles.slice();
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      dp[l] = Math.max(piles[l] - dp[l + 1], piles[r] - dp[l]);
    }
  }
  return dp[0];
}

// Approach 4, parity: with an even number of piles and an odd total, the first player always wins. O(1).
function stoneGame(piles: number[]): boolean {
  return true;
}
```

```python
# Approach 1, plain minimax: try both ends on every turn and remember nothing. O(2^n).
# Returns the score difference of the player to move on piles[l..r].
def diff_naive(piles, l=0, r=None):
    if r is None:
        r = len(piles) - 1
    if l > r:
        return 0
    take_left = piles[l] - diff_naive(piles, l + 1, r)
    take_right = piles[r] - diff_naive(piles, l, r - 1)
    return max(take_left, take_right)


# Approach 2, interval DP: dp[l][r] is the score difference of the player who moves first on [l, r].
# Short ranges first, long ranges reuse them. O(n²) time, O(n²) memory.
def diff_table(piles):
    n = len(piles)
    dp = [[0] * n for _ in range(n)]
    for i in range(n):
        dp[i][i] = piles[i]
    for length in range(2, n + 1):
        for l in range(n - length + 1):
            r = l + length - 1
            dp[l][r] = max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1])
    return dp[0][n - 1]


# Approach 3, the same recurrence on one row: while handling length,
# dp[l] still holds the answer for [l, l + length - 2] and dp[l + 1] for [l + 1, l + length - 1].
# O(n²) time, O(n) memory.
def diff_row(piles):
    n = len(piles)
    dp = piles[:]
    for length in range(2, n + 1):
        for l in range(n - length + 1):
            r = l + length - 1
            dp[l] = max(piles[l] - dp[l + 1], piles[r] - dp[l])
    return dp[0]


# Approach 4, parity: with an even number of piles and an odd total, the first player always wins. O(1).
def stone_game(piles):
    return True
```

```go
// Approach 1, plain minimax: try both ends on every turn and remember nothing. O(2^n).
// Returns the score difference of the player to move on piles[l..r].
func diffNaive(piles []int, l, r int) int {
	if l > r {
		return 0
	}
	takeLeft := piles[l] - diffNaive(piles, l+1, r)
	takeRight := piles[r] - diffNaive(piles, l, r-1)
	return max(takeLeft, takeRight)
}

// Approach 2, interval DP: dp[l][r] is the score difference of the player who moves first on [l, r].
// Short ranges first, long ranges reuse them. O(n²) time, O(n²) memory.
func diffTable(piles []int) int {
	n := len(piles)
	dp := make([][]int, n)
	for i := range dp {
		dp[i] = make([]int, n)
		dp[i][i] = piles[i]
	}
	for length := 2; length <= n; length++ {
		for l := 0; l+length-1 < n; l++ {
			r := l + length - 1
			dp[l][r] = max(piles[l]-dp[l+1][r], piles[r]-dp[l][r-1])
		}
	}
	return dp[0][n-1]
}

// Approach 3, the same recurrence on one row: while handling length,
// dp[l] still holds the answer for [l, l+length-2] and dp[l+1] for [l+1, l+length-1].
// O(n²) time, O(n) memory.
func diffRow(piles []int) int {
	n := len(piles)
	dp := append([]int(nil), piles...)
	for length := 2; length <= n; length++ {
		for l := 0; l+length-1 < n; l++ {
			r := l + length - 1
			dp[l] = max(piles[l]-dp[l+1], piles[r]-dp[l])
		}
	}
	return dp[0]
}

// Approach 4, parity: with an even number of piles and an odd total, the first player always wins. O(1).
func stoneGame(piles []int) bool {
	return true
}
```

```java
    // Approach 1, plain minimax: try both ends on every turn and remember nothing. O(2^n).
    // Returns the score difference of the player to move on piles[l..r].
    static int diffNaive(int[] piles, int l, int r) {
        if (l > r) return 0;
        int takeLeft = piles[l] - diffNaive(piles, l + 1, r);
        int takeRight = piles[r] - diffNaive(piles, l, r - 1);
        return Math.max(takeLeft, takeRight);
    }

    // Approach 2, interval DP: dp[l][r] is the score difference of the player who moves first on [l, r].
    // Short ranges first, long ranges reuse them. O(n²) time, O(n²) memory.
    static int diffTable(int[] piles) {
        int n = piles.length;
        int[][] dp = new int[n][n];
        for (int i = 0; i < n; i++) dp[i][i] = piles[i];
        for (int len = 2; len <= n; len++) {
            for (int l = 0; l + len - 1 < n; l++) {
                int r = l + len - 1;
                dp[l][r] = Math.max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1]);
            }
        }
        return dp[0][n - 1];
    }

    // Approach 3, the same recurrence on one row: while handling len,
    // dp[l] still holds the answer for [l, l + len - 2] and dp[l + 1] for [l + 1, l + len - 1].
    // O(n²) time, O(n) memory.
    static int diffRow(int[] piles) {
        int n = piles.length;
        int[] dp = piles.clone();
        for (int len = 2; len <= n; len++) {
            for (int l = 0; l + len - 1 < n; l++) {
                int r = l + len - 1;
                dp[l] = Math.max(piles[l] - dp[l + 1], piles[r] - dp[l]);
            }
        }
        return dp[0];
    }

    // Approach 4, parity: with an even number of piles and an odd total, the first player always wins. O(1).
    static boolean stoneGame(int[] piles) {
        return true;
    }
```

```js
// Approach 1, plain minimax: try both ends on every turn and remember nothing. O(2^n).
// Returns the score difference of the player to move on piles[l..r].
function diffNaive(piles, l = 0, r = piles.length - 1) {
  if (l > r) return 0;
  const takeLeft = piles[l] - diffNaive(piles, l + 1, r);
  const takeRight = piles[r] - diffNaive(piles, l, r - 1);
  return Math.max(takeLeft, takeRight);
}

// Approach 2, interval DP: dp[l][r] is the score difference of the player who moves first on [l, r].
// Short ranges first, long ranges reuse them. O(n²) time, O(n²) memory.
function diffTable(piles) {
  const n = piles.length;
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dp[i][i] = piles[i];
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      dp[l][r] = Math.max(piles[l] - dp[l + 1][r], piles[r] - dp[l][r - 1]);
    }
  }
  return dp[0][n - 1];
}

// Approach 3, the same recurrence on one row: while handling len,
// dp[l] still holds the answer for [l, l + len - 2] and dp[l + 1] for [l + 1, l + len - 1].
// O(n²) time, O(n) memory.
function diffRow(piles) {
  const n = piles.length;
  const dp = piles.slice();
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      dp[l] = Math.max(piles[l] - dp[l + 1], piles[r] - dp[l]);
    }
  }
  return dp[0];
}

// Approach 4, parity: with an even number of piles and an odd total, the first player always wins. O(1).
function stoneGame(piles) {
  return true;
}
```

```php
// Approach 1, plain minimax: try both ends on every turn and remember nothing. O(2^n).
// Returns the score difference of the player to move on piles[l..r].
function diffNaive(array $piles, int $l, int $r): int
{
    if ($l > $r) return 0;
    $takeLeft = $piles[$l] - diffNaive($piles, $l + 1, $r);
    $takeRight = $piles[$r] - diffNaive($piles, $l, $r - 1);
    return max($takeLeft, $takeRight);
}

// Approach 2, interval DP: dp[l][r] is the score difference of the player who moves first on [l, r].
// Short ranges first, long ranges reuse them. O(n²) time, O(n²) memory.
function diffTable(array $piles): int
{
    $n = count($piles);
    $dp = array_fill(0, $n, array_fill(0, $n, 0));
    for ($i = 0; $i < $n; $i++) $dp[$i][$i] = $piles[$i];
    for ($len = 2; $len <= $n; $len++) {
        for ($l = 0; $l + $len - 1 < $n; $l++) {
            $r = $l + $len - 1;
            $dp[$l][$r] = max($piles[$l] - $dp[$l + 1][$r], $piles[$r] - $dp[$l][$r - 1]);
        }
    }
    return $dp[0][$n - 1];
}

// Approach 3, the same recurrence on one row: while handling len,
// dp[l] still holds the answer for [l, l + len - 2] and dp[l + 1] for [l + 1, l + len - 1].
// O(n²) time, O(n) memory.
function diffRow(array $piles): int
{
    $n = count($piles);
    $dp = $piles; // assigning an array in PHP copies it (copy-on-write), so piles stays unchanged
    for ($len = 2; $len <= $n; $len++) {
        for ($l = 0; $l + $len - 1 < $n; $l++) {
            $r = $l + $len - 1;
            $dp[$l] = max($piles[$l] - $dp[$l + 1], $piles[$r] - $dp[$l]);
        }
    }
    return $dp[0];
}

// Approach 4, parity: with an even number of piles and an odd total, the first player always wins. O(1).
function stoneGame(array $piles): bool
{
    return true;
}
```

```rust
// Approach 1, plain minimax: try both ends on every turn and remember nothing. O(2^n).
// Returns the score difference of the player to move on piles[l..=r].
// l and r are i64 so an empty range (r = l - 1) does not underflow a usize.
fn diff_naive(piles: &[i32], l: i64, r: i64) -> i32 {
    if l > r {
        return 0;
    }
    let take_left = piles[l as usize] - diff_naive(piles, l + 1, r);
    let take_right = piles[r as usize] - diff_naive(piles, l, r - 1);
    take_left.max(take_right)
}

// Approach 2, interval DP: dp[l][r] is the score difference of the player who moves first on [l, r].
// Short ranges first, long ranges reuse them. O(n²) time, O(n²) memory.
fn diff_table(piles: &[i32]) -> i32 {
    let n = piles.len();
    let mut dp = vec![vec![0i32; n]; n];
    for i in 0..n {
        dp[i][i] = piles[i];
    }
    for len in 2..=n {
        for l in 0..=n - len {
            let r = l + len - 1;
            dp[l][r] = (piles[l] - dp[l + 1][r]).max(piles[r] - dp[l][r - 1]);
        }
    }
    dp[0][n - 1]
}

// Approach 3, the same recurrence on one row: while handling len,
// dp[l] still holds the answer for [l, l + len - 2] and dp[l + 1] for [l + 1, l + len - 1].
// O(n²) time, O(n) memory.
fn diff_row(piles: &[i32]) -> i32 {
    let n = piles.len();
    let mut dp = piles.to_vec();
    for len in 2..=n {
        for l in 0..=n - len {
            let r = l + len - 1;
            dp[l] = (piles[l] - dp[l + 1]).max(piles[r] - dp[l]);
        }
    }
    dp[0]
}

// Approach 4, parity: with an even number of piles and an odd total, the first player always wins. O(1).
fn stone_game(_piles: &[i32]) -> bool {
    true
}
```

```text
$ node solution.ts
n=16: minimax thuần 131071 lần gọi, 1.1 ms; DP một hàng 0.002 ms
n=20: minimax thuần 2097151 lần gọi, 9.8 ms; DP một hàng 0.002 ms
n=24: minimax thuần 33554431 lần gọi, 141.4 ms; DP một hàng 0.003 ms
22/22 ca đúng
```

The output is the files' own Vietnamese: "minimax thuần … lần gọi" is plain minimax and its call count, "DP một hàng" is the one-row DP, and "22/22 ca đúng" means 22 of 22 cases passed. The JavaScript version prints the same four lines (the milliseconds change from run to run). Python, Go, Java, PHP and Rust do not time anything and only print the 22/22 line.

## Misconceptions and common traps

- **Greedily taking the larger end.** Grabbing the biggest pile in sight can expose an even bigger pile to the opponent, as in `[1, 1, 3, 2]`: greed loses by 1, correct play wins by 1. Compare both ends **after subtracting** what the opponent gets from the rest.
- **Tracking two separate scoreboards.** Writing `alice(l, r)` and `bob(l, r)` that call each other works, but it is easy to mix up whose turn it is. Because the game is constant-sum, one score difference does the whole job, and the formula never needs to know whose turn it is.
- **Trusting `return true` for every variant.** The parity argument needs n even **and** an odd total. Drop the first condition and `[1, 5, 1]` makes Alice lose by 3; drop the second and `[3, 3]` is a tie. The DP is right in both.
- **Confusing the parity strategy with optimal play.** Collecting one whole color only guarantees that Alice wins, not that she wins by the most. In `[2, 1, 2, 4]`, red is 4 and blue is 5, so the color strategy wins by 1; the DP gives a difference of 3.
- **Walking the one-row version the wrong way.** The formula reads `dp[l + 1]` (old range) and `dp[l]` (old range). Walking l from left to right, `dp[l + 1]` has not been overwritten yet; walking right to left reads a value from the new pass.
- **Python: `lru_cache` and the recursion limit.** Writing the interval DP as recursion with `@lru_cache` goes n levels deep. I tried it on Python 3.12: n = 500 runs under the default limit of 1000, n = 1200 raises `RecursionError`. The version in the file uses loops, so it does not depend on that limit.
- **Rust: empty ranges with `usize`.** Writing `diff(l, r)` with `usize` indices, the call `diff(l, r − 1)` at r = 0 underflows and panics in a debug build. My version uses `i64` for l and r in the recursive function.
- **Overflow is not an issue here.** The largest total is 500 · 500 = 250,000, which fits in a 32-bit integer in every language.

## Self-check questions

> [!question]- Fill in `dp` for `[3, 7, 2, 4]`. By how much does Alice win?
> Length 1: 3, 7, 2, 4. Length 2: `[3,7]` = max(3 − 7, 7 − 3) = 4, `[7,2]` = 5, `[2,4]` = 2. Length 3: `[3,7,2]` = max(3 − 5, 2 − 4) = −2, `[7,2,4]` = max(7 − 2, 4 − 5) = 5. Length 4: max(3 − 5, 4 − (−2)) = 6. Alice takes the 4 first and wins by 6.

> [!question]- Why is the formula `piles[l] − dp[l + 1][r]` and not `piles[l] + dp[l + 1][r]`?
> `dp[l + 1][r]` is the score difference of the player who moves first on that range, and after you take `piles[l]` that player is your opponent. The opponent's lead is your deficit, so it is subtracted.

> [!question]- With `[1, 5, 1]`, why can't the parity strategy save Alice?
> The number of piles is odd, so the two ends (indices 0 and 2) are both red. Whichever end Alice takes, Bob gets to choose between two ends of different colors, and he takes the 5. Alice gets 2, Bob gets 5, a difference of −3.

> [!question]- The problem changes: n may be odd, and it asks for the largest lead Alice can get. Which approaches still work?
> Interval DP or one-row DP, unchanged: the formula does not use the parity of n. The answer is `dp[0][n − 1]`, which can be negative. `return true` is no longer right.

> [!question]- How many calls does plain minimax make for n = 30?
> 2<sup>31</sup> − 1, about 2.1 billion. The DP has only 30 · 31 / 2 = 465 cells.

## References

- [LeetCode 877: Stone Game](https://leetcode.com/problems/stone-game/)
- [Python docs: `functools.lru_cache`](https://docs.python.org/3/library/functools.html#functools.lru_cache)
- [Python docs: `sys.setrecursionlimit`](https://docs.python.org/3/library/sys.html#sys.setrecursionlimit) (the default limit is 1000)
- Other problems on this station: [[en/problems/stone-game-ii|Stone Game II]], [[en/problems/stone-game-iii|Stone Game III]]
