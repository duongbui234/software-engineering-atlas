---
title: "Game DP: Stone Game, Stone Game II and Stone Game III"
description: "Station 8 of the NeetCode Dynamic Programming line: two players who both play optimally take turns picking up stones, and each state needs just one number, the score difference of the player to move over the opponent."
date: 2026-12-11T20:00:00+07:00
tags: [algorithms, neetcode, dynamic-programming, game-theory]
type: learn
level: advanced
series: neetcode-dp
part: 8
draft: false
lang: en
sources:
  - https://leetcode.com/problems/stone-game-iii/
  - https://leetcode.com/problems/stone-game-ii/
  - https://leetcode.com/problems/stone-game/
  - https://en.wikipedia.org/wiki/Minimax
  - https://en.wikipedia.org/wiki/Negamax
  - https://en.wikipedia.org/wiki/Zero-sum_game
---

> [!tldr] Quick read
> - Pattern: a two-player game where both **play optimally** and take turns picking up stones. Instead of storing each player's score, I store the [[en/concepts/score-difference|score difference]]: how far the player to move is ahead of the opponent on what remains. One state, one number.
> - The shared formula: score difference = what I take **minus** the opponent's score difference on what remains, because on the next turn the two players swap roles. This is [[en/concepts/minimax|minimax]] written compactly.
> - The anchor, Stone Game III: each turn takes the first 1, 2 or 3 piles. `diff[i] = max(take k piles − diff[i + k])`, filled from the end of the row, O(n). The sign of `diff[0]` names the winner.
> - Stone Game II: how many piles you may take depends on M, so the state is (i, M). The score of the player to move is the [[en/concepts/suffix-sum|suffix sum]] minus what the opponent gets.
> - Stone Game: take from either end, an even number of piles, an odd total. An interval table solves it, but the [[en/concepts/parity-strategy|parity strategy]] shows the first player always wins, so the answer is `true`.

> [!info] Context
> Station 8, the last station of [[en/series/neetcode-dp|the NeetCode line: Dynamic Programming]]. At [[en/posts/2026-11-27-neetcode-interval-dp|station 7]], the state was a subarray; at [[en/posts/2026-11-27-neetcode-state-machine-dp|station 6]], memoized recursion found the order of computation by itself. This station adds a second player who plays as well as I do. You need recursion and [[en/concepts/memoization|memoization]]; everything else is in the glossary right below.

> [!abstract]- Quick glossary for this post (click to open)
> - **Play optimally**: each player, on each turn, picks the best move for themselves, knowing the opponent does the same.
> - **First player**: Alice in all three problems. Bob moves second.
> - **State**: what you need to know to keep playing from a given moment: which piles remain, and for Stone Game II the value of M.
> - **Constant-sum game**: the two scores always add up to the total number of stones, so whatever one player gains the other loses. That is why "maximize my score" and "maximize the score difference" are the same thing.
> - **Suffix sum**: the sum of the elements from index i to the end of the array. See [[en/concepts/suffix-sum|Suffix Sum]] and [[en/concepts/prefix-sum|Prefix Sum]].
> - **Swap roles**: after I move, the opponent stands exactly where I stood: the player to move on what remains.

## Picture it first: a row of envelopes on the table

A row of envelopes lies on the table, each marked with an amount of money; a few are penalty slips with a negative amount. Two people take turns picking up 1, 2 or 3 envelopes from the front of the row. Both are sharp: before picking, I think "if I take this much, what is your best reply?". Instead of remembering how much money each of us holds, I keep just one question in mind: **how far ahead of you am I**. On your turn you ask the same question, "how far ahead of you am I", so your number is my number with the sign flipped. To avoid thinking ahead forever, I work backwards from the end of the row: one envelope left is easy, then two, then three…

| Everyday | Concept |
|---|---|
| The row of envelopes, with negative penalty slips | the array `values` |
| Pick 1, 2 or 3 envelopes from the front | one move, k ∈ {1, 2, 3} |
| "How far ahead of you am I" instead of "how much do I have" | [[en/concepts/score-difference\|score difference]] |
| On your turn, your number is mine with the sign flipped | swap roles: subtract `diff[i + k]` |
| Both players foresee the other's best reply | [[en/concepts/minimax\|minimax]] |
| Work backwards from one envelope left | fill the table from the end of the row to the start |
| Knowing the money left on the table, my share follows from yours | [[en/concepts/suffix-sum\|suffix sum]] |
| Taking from either end of an even row: the first player keeps all even slots or all odd slots | [[en/concepts/parity-strategy\|parity strategy]] |

```mermaid
flowchart TB
  A["row remaining<br/>from pile i"] --> B["try taking k piles<br/>k = 1, 2, 3"]
  B --> C["my take:<br/>sum of k piles"]
  C --> D["swap roles: opponent<br/>reaches diff[i + k]"]
  D --> E["value of this move:<br/>take − diff[i + k]"]
  E --> F["diff[i] = largest<br/>value over k"]
```

The analogy stops where people cannot compute everything: at a real table, I guess; in this problem, the machine tries every move, and thanks to the `diff` table each state is tried only once.

## The problem: the opponent is smart too

Stone Game III gives a row of 1 to 5 · 10⁴ piles, each with a value from −1000 to 1000. Alice moves first; on each turn, the player takes the first 1, 2 or 3 remaining piles and adds their values to their score. Both play optimally. Return `"Alice"`, `"Bob"` or `"Tie"`.

I used to think greedy would do: each turn, take the number of piles with the largest sum right now. For the row `[4, -2, 7, 1]`, greedy takes the first three piles (sum 9, the largest of the three options 4, 2, 9) and happens to be right. But for `[1, 2, 3, 7]`, greedy takes the first three piles for 6 and leaves 7 to Bob; taking fewer, Bob still has a way to get 7 together with what remains. It turns out no move of Alice's wins, and you only see that by also computing Bob's reply. The key idea of this station: **the value of a move depends on the opponent's best reply**, and that reply depends on my reply in turn…

## How it works

### The anchor, Stone Game III: score difference on a suffix

Let `diff[i]` be the best score difference the player to move can reach when only piles i to the end remain. It does not matter whether the player to move is Alice or Bob: both follow the same rules and play equally well, so the state is just i.

| Step | What to do |
|---|---|
| 1 | `diff[n] = 0`: no stones left, nobody is ahead |
| 2 | for i from n − 1 down to 0: try k = 1, 2, 3 (as long as i + k ≤ n) |
| 3 | taking k piles gives `taken`; the opponent becomes the player to move from i + k and reaches `diff[i + k]` |
| 4 | my difference with this move is `taken − diff[i + k]`; `diff[i]` is the largest one |
| 5 | `diff[0] > 0`: Alice wins; `< 0`: Bob wins; `= 0`: tie |

Why subtract? After my move, the opponent is `diff[i + k]` ahead of me on what remains. Adding the `taken` I just picked up, I am `taken − diff[i + k]` ahead of the opponent over everything from i. Each cell reads at most three cells after it, so the total is O(n) time; only the last three cells are needed, so memory can drop to O(1).

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/neetcode-game-dp/score-difference.en.html" title="Filling the score-difference table from the end for the four piles 4, −2, 7, 1" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Four piles 4, −2, 7, 1: fill diff from the end to the start, each cell is the take minus the opponent's cell, and diff[0] = 8 says Alice wins 9 points to 1.</span><a href="../diagrams/neetcode-game-dp/score-difference.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Score difference is minimax

The classic way to solve a two-player game is [[en/concepts/minimax|minimax]]: on Alice's turn take the largest value, on Bob's turn take the smallest, counted as Alice's score. This game has a constant sum: every stone goes to exactly one player. So "Bob minimizes Alice's score" and "Bob maximizes Bob's score" are the same thing, and if you always count from the player to move, max and min merge into one: `max(taken − diff[i + k])`. This style is often called negamax.

The code file checks this against a full minimax that remembers nothing and tracks each player's score separately: on 800 random rows, the results match `diff`. That full version only copes with short rows, because it walks into the same state over and over:

| Computing Stone Game III on 24 piles | Function calls |
|---|---|
| plain recursion, no memo | 3,045,153 |
| recursion memoized on i | 70 |

There are only 25 states (i from 0 to 24); the 70 calls include the times a stored cell is read again. Plain recursion grows exponentially because each call spawns up to three child calls.

### Stone Game II: state (i, M) and the suffix sum

In Stone Game II, there are 1 to 100 piles of 1 to 10⁴ stones each; the player to move takes the first X piles with 1 ≤ X ≤ 2M, then M becomes max(M, X), starting with M = 1. Return the most stones Alice can get.

The number of available moves depends on M, so the state must be the pair (i, M). The problem asks for a score rather than a difference, and here the [[en/concepts/suffix-sum|suffix sum]] helps: what remains holds `suffix[i]` stones, so the score of the player to move is `suffix[i]` minus the opponent's best score on what remains.

```text
best(i, M) = suffix[i]                                   if i + 2M ≥ n (take all)
best(i, M) = max over X = 1..2M of suffix[i] − best(i + X, max(M, X))
```

There are O(n²) states (M never exceeds n), each tries up to 2M moves, so O(n³) in total, plenty fast for n ≤ 100. It is the same "take minus the opponent's share" idea, only in points instead of a difference.

### Stone Game: an interval table, then a parity argument

In Stone Game, there are 2 to 500 piles (an even number) of 1 to 500 stones each, and the total number of stones is odd; each turn takes one pile from **either end** of the row. What remains is always a contiguous range, so the state is the range (l, r), exactly the [[en/concepts/interval-dp|interval DP]] of station 7:

```text
d[l][r] = max(piles[l] − d[l + 1][r], piles[r] − d[l][r − 1])
```

O(n²) time and memory. But this problem's answer is always `true`, and the reason is the [[en/concepts/parity-strategy|parity strategy]]. Color the piles alternately by even and odd index. When the number of remaining piles is even, the two ends always have different colors, so the first player gets to pick a color. After that move, the number of remaining piles is odd and both ends share one color, the one the first player did not pick, so the other player must take that color. So Alice can collect an entire color, whichever she wants. The total is odd, so the two colors differ, and Alice picks the heavier one. This argument only proves Alice wins; to know by how many points, you still need the interval table.

### The shared template

```text
1. State = what you need to keep playing
   (i; (i, M); range (l, r)), no matter whose turn it is.
2. Value of a state = the best score difference
   (or score) of the player to move.
3. Try every move: what you take MINUS the value of
   the new state, because the opponent becomes the player to move.
4. Compute the states "with fewer stones" first:
   from the end of the row, or with memoized recursion.
```

### Three problems, three kinds of state

| Problem | What differs |
|---|---|
| [[en/problems/stone-game-iii\|Stone Game III]] | The anchor. The state is i, a move takes the first 1–3 piles, and values can be negative. `diff[i] = max(taken − diff[i + k])`, O(n); the sign of `diff[0]` gives the winner or a tie. |
| [[en/problems/stone-game-ii\|Stone Game II]] | The number of moves depends on M, so the state is (i, M). It asks for Alice's score, so use the suffix sum: `suffix[i] − best(i + X, max(M, X))`. O(n³). |
| [[en/problems/stone-game\|Stone Game]] | Taking from either end makes the state a range (l, r), solved by interval DP in O(n²). An even number of piles and an odd total let the parity strategy settle the answer as always `true`. |

## Runnable example

Each file solves all three problems, then runs 23 checks on itself. Ten hand-written cases cover rows where Alice wins, Bob wins, a tie, a row with a single negative pile, and small rows for Stone Game and Stone Game II. Twelve checks run 200 random rows each and compare against a **full minimax** (no memo, each player's score tracked separately) as the reference answer; for Stone Game, the file also checks that every even-length row with an odd total gives the first player a positive difference. The last check compares plain recursion with memoized recursion and prints the call counts above. The random generator is the same Park–Miller formula in all seven languages.

Download [TypeScript](../code/neetcode-game-dp/station.ts), [Python](../code/neetcode-game-dp/station.py), [Go](../code/neetcode-game-dp/station.go), [Java](../code/neetcode-game-dp/station.java), [JavaScript](../code/neetcode-game-dp/station.js), [PHP](../code/neetcode-game-dp/station.php) or [Rust](../code/neetcode-game-dp/station.rs). The tabs show only the anchor.

```ts
// 1406. Stone Game III (the anchor): each turn takes the first 1, 2 or 3 remaining piles.
// diff[i] = best score difference the player to move reaches on the piles from i to the end.
function stoneGameIII(values: number[]): string {
  const n = values.length;
  const diff = new Array<number>(n + 1).fill(0); // diff[n] = 0: no stones left, a tie
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 1; k <= 3 && i + k <= n; k++) {
      taken += values[i + k - 1];
      // I take `taken`, then swap roles: the opponent reaches difference diff[i + k] on what remains
      best = Math.max(best, taken - diff[i + k]);
    }
    diff[i] = best;
  }
  if (diff[0] > 0) return "Alice";
  if (diff[0] < 0) return "Bob";
  return "Tie";
}
```

```python
# 1406. Stone Game III (the anchor): each turn takes the first 1, 2 or 3 remaining piles.
# diff[i] = best score difference the player to move reaches on the piles from i to the end.
def stone_game_iii(values: list[int]) -> str:
    n = len(values)
    diff = [0] * (n + 1)  # diff[n] = 0: no stones left, a tie
    for i in range(n - 1, -1, -1):
        best = float("-inf")
        taken = 0
        for k in range(1, 4):
            if i + k > n:
                break
            taken += values[i + k - 1]
            # I take `taken`, then swap roles: the opponent reaches difference diff[i + k] on what remains
            best = max(best, taken - diff[i + k])
        diff[i] = best
    if diff[0] > 0:
        return "Alice"
    if diff[0] < 0:
        return "Bob"
    return "Tie"
```

```go
// 1406. Stone Game III (the anchor): each turn takes the first 1, 2 or 3 remaining piles.
// diff[i] = best score difference the player to move reaches on the piles from i to the end.
func stoneGameIII(values []int) string {
	n := len(values)
	diff := make([]int, n+1) // diff[n] = 0: no stones left, a tie
	for i := n - 1; i >= 0; i-- {
		best := math.MinInt
		taken := 0
		for k := 1; k <= 3 && i+k <= n; k++ {
			taken += values[i+k-1]
			// I take `taken`, then swap roles: the opponent reaches difference diff[i+k] on what remains
			best = max(best, taken-diff[i+k])
		}
		diff[i] = best
	}
	if diff[0] > 0 {
		return "Alice"
	}
	if diff[0] < 0 {
		return "Bob"
	}
	return "Tie"
}
```

```java
// 1406. Stone Game III (the anchor): each turn takes the first 1, 2 or 3 remaining piles.
// diff[i] = best score difference the player to move reaches on the piles from i to the end.
static String stoneGameIII(int[] values) {
    int n = values.length;
    int[] diff = new int[n + 1]; // diff[n] = 0: no stones left, a tie
    for (int i = n - 1; i >= 0; i--) {
        int best = Integer.MIN_VALUE;
        int taken = 0;
        for (int k = 1; k <= 3 && i + k <= n; k++) {
            taken += values[i + k - 1];
            // I take `taken`, then swap roles: the opponent reaches difference diff[i + k] on what remains
            best = Math.max(best, taken - diff[i + k]);
        }
        diff[i] = best;
    }
    if (diff[0] > 0) return "Alice";
    if (diff[0] < 0) return "Bob";
    return "Tie";
}
```

```js
// 1406. Stone Game III (the anchor): each turn takes the first 1, 2 or 3 remaining piles.
// diff[i] = best score difference the player to move reaches on the piles from i to the end.
function stoneGameIII(values) {
  const n = values.length;
  const diff = new Array(n + 1).fill(0); // diff[n] = 0: no stones left, a tie
  for (let i = n - 1; i >= 0; i--) {
    let best = -Infinity;
    let taken = 0;
    for (let k = 1; k <= 3 && i + k <= n; k++) {
      taken += values[i + k - 1];
      // I take `taken`, then swap roles: the opponent reaches difference diff[i + k] on what remains
      best = Math.max(best, taken - diff[i + k]);
    }
    diff[i] = best;
  }
  if (diff[0] > 0) return "Alice";
  if (diff[0] < 0) return "Bob";
  return "Tie";
}
```

```php
// 1406. Stone Game III (the anchor): each turn takes the first 1, 2 or 3 remaining piles.
// diff[i] = best score difference the player to move reaches on the piles from i to the end.
function stoneGameIII(array $values): string
{
    $n = count($values);
    $diff = array_fill(0, $n + 1, 0); // diff[n] = 0: no stones left, a tie
    for ($i = $n - 1; $i >= 0; $i--) {
        $best = PHP_INT_MIN;
        $taken = 0;
        for ($k = 1; $k <= 3 && $i + $k <= $n; $k++) {
            $taken += $values[$i + $k - 1];
            // I take $taken, then swap roles: the opponent reaches difference diff[i + k] on what remains
            $best = max($best, $taken - $diff[$i + $k]);
        }
        $diff[$i] = $best;
    }
    if ($diff[0] > 0) return "Alice";
    if ($diff[0] < 0) return "Bob";
    return "Tie";
}
```

```rust
// 1406. Stone Game III (the anchor): each turn takes the first 1, 2 or 3 remaining piles.
// diff[i] = best score difference the player to move reaches on the piles from i to the end.
fn stone_game_iii(values: &[i32]) -> String {
    let n = values.len();
    let mut diff = vec![0i32; n + 1]; // diff[n] = 0: no stones left, a tie
    for i in (0..n).rev() {
        let mut best = i32::MIN;
        let mut taken = 0;
        for k in 1..=3 {
            if i + k > n {
                break;
            }
            taken += values[i + k - 1];
            // I take `taken`, then swap roles: the opponent reaches difference diff[i + k] on what remains
            best = best.max(taken - diff[i + k]);
        }
        diff[i] = best;
    }
    match diff[0] {
        d if d > 0 => "Alice".to_string(),
        d if d < 0 => "Bob".to_string(),
        _ => "Tie".to_string(),
    }
}
```

```text
$ node station.ts
24 đống, Stone Game III: đệ quy trơn 3045153 lời gọi, có nhớ 70 lời gọi
23/23 ca đúng
```

The first line reads "24 piles, Stone Game III: plain recursion 3045153 calls, memoized 70 calls"; the second counts the passing checks. Python, Go, Java, JavaScript, PHP and Rust print exactly these two lines.

## Misconceptions and common traps

- **"Just take as much as you can each turn."** Greedy ignores the opponent's reply. With `[1, 2, 3, 7]`, taking the first three piles gets 6 but leaves 7; in fact every move of Alice's loses, and only computing all the replies shows it.
- **Storing Alice's and Bob's scores in two separate tables.** It works, but you have to track whose turn it is and swap max and min at every level. The score difference merges the two tables into one and does not care whose turn it is.
- **Adding instead of subtracting.** `taken + diff[i + k]` treats the opponent as a teammate. I flipped exactly that one sign in a copy of the TypeScript file: 6 of 23 checks failed.
- **Starting with `best = 0` in Stone Game III.** Values can be negative, and the player to move **must** take at least one pile. With `[-3]`, the answer is `diff[0] = −3` (Bob wins); starting at 0 gives a tie. Start from negative infinity (`-Infinity`, `math.MinInt`, `Integer.MIN_VALUE`, `PHP_INT_MIN`, `i32::MIN`).
- **Leaving M out of the Stone Game II state.** At the same index i with a different M, the set of moves differs, so memoizing on i alone is wrong. And remember the `i + 2M ≥ n` case: there, taking everything is optimal because every pile is positive.
- **"Returning `true` for Stone Game is cheating."** It is a proof, not a trick: it holds only when the number of piles is even **and** the total is odd. Change either condition (for example, allow ties) and you have to solve it with the interval table.
- **Python: deep recursion.** A memoized recursive Stone Game III on 5 · 10⁴ piles exceeds Python's default recursion limit of 1000. Filling the table from the end with a loop avoids that.

## Self-check questions

> [!question]- Stone Game III with `[2, -1, 3]`: fill `diff` from the end and say who wins.
> `diff[3] = 0`. `diff[2] = 3`. `diff[1] = max(−1 − 3, 2 − 0) = 2`. `diff[0] = max(2 − 2, 1 − 3, 4 − 0) = 4`. Alice takes all three piles and wins by 4 points.

> [!question]- Why is the formula `taken − diff[i + k]` and not `taken + diff[i + k]`?
> After my move, the opponent is the player to move on what remains and is `diff[i + k]` ahead of me. My difference is what I just took minus how far the opponent is ahead of me afterwards.

> [!question]- In Stone Game II, why does the state need M and not just i?
> M decides the most piles you may take. Standing at the same i twice with different M gives different sets of moves, so different values.

> [!question]- The row `[5, 1, 2, 9]` in Stone Game: which color should Alice pick under the parity strategy?
> Even indices: 5 + 2 = 7; odd indices: 1 + 9 = 10. Alice picks odd, takes the last pile (9) first, and always keeps 10 points against 7.

> [!question]- If Stone Game allowed an odd number of piles, would the parity argument still work?
> No. With an odd number of piles, both ends share a color from the start, so the first player does not get to pick a color. Then you have to solve it with the interval table `d[l][r]`.

## References

- LeetCode: [1406. Stone Game III](https://leetcode.com/problems/stone-game-iii/), [1140. Stone Game II](https://leetcode.com/problems/stone-game-ii/), [877. Stone Game](https://leetcode.com/problems/stone-game/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (problem list and groups)
- Wikipedia, [Minimax](https://en.wikipedia.org/wiki/Minimax), [Negamax](https://en.wikipedia.org/wiki/Negamax) (merging max and min into one by counting from the player to move) and [Zero-sum game](https://en.wikipedia.org/wiki/Zero-sum_game)
- Stephen K. Park, Keith W. Miller, "Random number generators: good ones are hard to find", *Communications of the ACM* 31(10), 1988 (the generator used in the test file)
