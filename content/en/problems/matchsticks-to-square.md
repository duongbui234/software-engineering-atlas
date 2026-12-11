---
title: "Matchsticks to Square"
description: "Forming a square from every matchstick is the k equal-sum groups problem with k = 4: the problem's own three early rejects, pruned filling of the 4 sides, memoizing over a bitmask and subset DP in O(n·2ⁿ), with real node counts on a 15-stick instance that cannot be formed."
date: 2026-12-11
tags: [algorithms, neetcode, backtracking, bitmask]
type: problem
lc: 473
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/matchsticks-to-square/
  - https://leetcode.com/problems/partition-to-k-equal-sum-subsets/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
---

> [!tldr] Quick read
> - Use every stick, break none, and form a square: that is, split the sticks into **4 groups with equal sums**. This is exactly [[en/problems/partition-to-k-equal-sum-subsets|Partition to K Equal Sum Subsets]] with k = 4 and `side = perimeter / 4`.
> - Three early rejects, each O(n): fewer than 4 sticks, a perimeter not divisible by 4, a stick longer than a side.
> - [[en/concepts/bucket-filling|Filling the 4 sides]] with pruning: [[en/concepts/largest-first-ordering|longest sticks first]], skip a side as long as the previous side, [[en/concepts/empty-bucket-pruning|try only one empty side]]. On a 15-stick instance that cannot be formed, this takes 60,656 nodes.
> - Memoize over a [[en/concepts/bitmask|bitmask]] of "which sticks are used", or use [[en/concepts/subset-bitmask-dp|subset bitmask DP]]: O(n·2ⁿ), about half a million steps for n ≤ 15, and only 20,841 and 6,224 nodes on that same instance.

> [!info] Context
> LeetCode problem 473, on [[en/posts/2026-12-11-neetcode-bucket-backtracking|station 9: Backtracking with Buckets]] of **the NeetCode Line: Mixed Techniques**. The station's anchor problem is [[en/problems/partition-to-k-equal-sum-subsets|LeetCode 698]]; this page focuses on where the matchstick problem differs from it. You need to know [[en/concepts/backtracking|backtracking]] and bitwise AND and OR on integers.

> [!abstract]- Quick glossary for this post (click to open)
> - **Perimeter**: the total length of all sticks. The **side** is `perimeter / 4`, the length of each side of the square to form.
> - **Bucket**: in this problem each side of the square is a bucket, and the **per-bucket target** is the side length.
> - **Branch**, **prune**: each choice of "which side gets this stick" opens a branch; pruning skips a branch you can prove is useless.
> - **Node**: one recursive call, that is, one state visited. I count nodes to compare the methods independently of the machine.
> - [[en/concepts/bitmask|Bitmask]]: an integer whose bit i is set when the i-th stick is used. n ≤ 15 gives 2¹⁵ = 32,768 masks.
> - [[en/concepts/symmetry-pruning|Symmetry pruning]]: the four sides of a square have no names of their own, so two arrangements that differ only in the order of the sides are one.

## Picture it first: laying matchsticks into a square picture frame

You tip a box of matchsticks of different lengths onto the table and want to lay them into a square frame, end to end, breaking no stick and leaving none over. Before you start, you can spot some hopeless cases right away: fewer than 4 sticks is not enough for 4 sides; the total length does not split evenly into 4; or one stick is longer than a whole side.

If those three questions pass, you lay the longest stick first, because it is the pickiest about where it goes. When two sides are equally long, it makes no difference which one gets the stick. And if a stick on one empty side leads nowhere, it leads nowhere on any other empty side.

| Everyday life | Concept |
|---|---|
| A matchstick and its length | `sticks[i]` |
| The four sides of the frame | 4 buckets, the `len` array |
| Every side must be exactly one length | `side = perimeter / 4` |
| The three questions before you start | the three early rejects |
| Put a stick on a side, take it back on failure | [[en/concepts/bucket-filling\|bucket filling]] + [[en/concepts/backtracking\|backtracking]] |
| Lay the longest stick first | [[en/concepts/largest-first-ordering\|largest-first ordering]] |
| Two sides are equally long, so try only one | skip a repeated length ([[en/concepts/symmetry-pruning\|symmetry]]) |
| This empty side failed, so the other empty sides fail too | [[en/concepts/empty-bucket-pruning\|empty bucket pruning]] |
| A note of "which sticks are already used" | [[en/concepts/bitmask\|bitmask]] `mask` |

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 14, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  A["input: the sticks"] --> B["fewer than 4 sticks?"]
  B -->|"yes"| F["false"]
  B -->|"no"| C["perimeter divisible<br/>by 4?"]
  C -->|"no"| F
  C -->|"yes"| D["longest stick<br/>longer than a side?"]
  D -->|"yes"| F
  D -->|"no"| E["search: split the sticks<br/>over 4 sides"]
  E --> G["true or false"]
```

## The problem: four equal sides from uneven sticks

Given an array `matchsticks`, where each element is the length of one stick, can you use **all** of the sticks, each exactly once and none broken, to form a square? Limits: 1 ≤ n ≤ 15, each stick from 1 to 10⁸ long. [Original problem, LeetCode 473](https://leetcode.com/problems/matchsticks-to-square/)

My examples: `[3, 3, 2, 2, 2, 2, 1, 1]` gives `true`: perimeter 16, side 4, four sides `{3, 1}`, `{3, 1}`, `{2, 2}`, `{2, 2}`. `[2, 2, 2, 2, 2, 2]` gives `false`: perimeter 12, side 3, but sticks of length 2 cannot add up to 3. `[8, 1, 1, 1, 1, 4, 4]` gives `false` right away: the side is 5 and there is a stick of length 8.

I used to think this problem needed some geometry. It turns out it does not: a square only needs four equal sides, and each side is the sum of the sticks laid along it. So the question is "can n numbers be split into 4 groups with equal sums", which is problem 698 with k = 4.

## How it works

### The matchstick problem's three early rejects

Problem 698 has two early rejects; this one has three, because the problem does not promise n ≥ k:

1. **Fewer than 4 sticks.** Three sticks cannot make four non-empty sides. Strictly speaking, the next two checks already cover this case: if the perimeter is `4 · side` and no stick is longer than a side, 3 sticks add up to at most `3 · side`, which is not enough. I still check `n < 4` separately because it is cheap and says exactly what the problem means.
2. **The perimeter is not divisible by 4.** There is no integer side length.
3. **A stick is longer than a side.** That stick fits on no side.

The largest perimeter is 15 · 10⁸ = 1.5 · 10⁹, which still fits a signed 32-bit integer (up to about 2.1 · 10⁹), so Java and Rust can use `int`/`i32`; but if you write `cur + sticks[i]` on a variable that is already close to the perimeter, be careful. Here `cur` never exceeds `side`, so the largest sum is `2 · side`, which is safe.

### Approach 1: naive filling of the 4 sides

An array `len` with 4 entries. `place(i)` tries putting `sticks[i]` on each side that still has room, calls `place(i + 1)`, and takes the stick back on failure. When `i = n` you are done: no side went over `side` and the total is `4 · side`, so all four sides are complete. Worst-case time is O(4ⁿ), about 10⁹ branches for n = 15; memory is O(n).

### Approach 2: with pruning

Exactly like approach 2 of problem 698: sort the sticks in descending order, skip a side whose length equals the previous side's, and stop once taking a stick off a side leaves that side empty again. With k = 4, symmetry pruning removes up to 4! = 24 ways of naming the sides for each arrangement.

### Approach 3: finish one side at a time, memoized by mask

The state is `mask` (which sticks are used) and `cur` (the length of the side being built). When a side reaches `side`, `cur` goes back to 0 and the next side starts. Because the finished sides are all exactly `side` long, `cur = sum(mask) % side`, so `mask` alone is a valid memo key for the `dead` array. O(n · 2ⁿ) time, O(2ⁿ) memory.

### Approach 4: subset DP

`dp[mask]` is the length of the half-built side after using exactly the sticks in `mask`, or −1. `dp[0] = 0`; walk `mask` in increasing order, add stick i if `dp[mask] + sticks[i] ≤ side`, and write `(dp[mask] + sticks[i]) % side` into `dp[mask | 1 << i]`. The answer: `dp[full] = 0`. This is [[en/concepts/subset-bitmask-dp|subset bitmask DP]], O(n · 2ⁿ), independent of the data.

### Comparison

| Approach | Time | Extra memory | Notes |
|---|---|---|---|
| naive filling of the 4 sides | O(4ⁿ) | O(n) | correct, but up to 10⁹ branches for n = 15 |
| filling the 4 sides with pruning | still exponential in the worst case | O(n) | often the fastest on "yes" instances |
| finish one side at a time, memoized by mask | O(n · 2ⁿ) | O(2ⁿ) | visits only the masks it needs |
| [[en/concepts/subset-bitmask-dp\|subset bitmask DP]] | O(n · 2ⁿ) | O(2ⁿ) | walks all 32,768 masks |

The TypeScript file counts nodes on two hard "cannot be formed" instances, both of which pass the three early rejects. I found the 15-stick instance by random search, picking the one where approach 2 needed the most nodes:

| Instance | naive | pruned | mask + memo | subset DP (reachable masks) |
|---|---|---|---|---|
| 12 sticks, side 53 | 291,169 nodes | 1,988 nodes | 2,763 nodes | 971 |
| 15 sticks, side 219 | not run (up to 4¹⁵ branches) | 60,656 nodes | 20,841 nodes | 6,224 |

The 12-stick instance is the very same 12-number instance as on the 698 page with k = 4, so the node counts are identical. On the 15-stick instance, pruning still needs 3 times as many nodes as the mask memo and 10 times as many as the masks DP reaches. Every approach runs in under 7 ms here, so I read the node counts, not the milliseconds.

## Runnable example

Each file runs the four approaches on 6 hand-written cases (including one case for each of the three early rejects and one with sticks of length 10⁸), on 10 rounds × 300 small random instances (n ≤ 8) checked against a reference that tries all 4ⁿ assignments, and on 2 rounds × 20 instances of 15 sticks: half cut from four sides of length 60 (they must return `true`), half random; the three fast approaches must agree. The TypeScript and JavaScript versions also print the node-count table.

[TypeScript](../code/neetcode-matchsticks-to-square/solution.ts) · [Python](../code/neetcode-matchsticks-to-square/solution.py) · [Go](../code/neetcode-matchsticks-to-square/solution.go) · [Java](../code/neetcode-matchsticks-to-square/solution.java) · [JavaScript](../code/neetcode-matchsticks-to-square/solution.js) · [PHP](../code/neetcode-matchsticks-to-square/solution.php) · [Rust](../code/neetcode-matchsticks-to-square/solution.rs)

```ts
let nodes = 0; // counts nodes (one recursive call, or one reachable DP mask), only to compare the methods

// Three shared early rejects: fewer than 4 sticks, a perimeter not divisible by 4, a stick longer than a side.
function sideLength(sticks: number[]): number {
  if (sticks.length < 4) return -1;
  const perimeter = sticks.reduce((a, b) => a + b, 0);
  if (perimeter % 4 !== 0) return -1;
  const side = perimeter / 4;
  return Math.max(...sticks) > side ? -1 : side;
}

// Method 1, naive: put each stick on any of the 4 sides with room. Worst case 4^n branches.
function naive(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const len = [0, 0, 0, 0];
  const place = (i: number): boolean => {
    nodes++;
    if (i === sticks.length) return true; // perimeter = 4·side and no side went over: all 4 sides are complete
    for (let s = 0; s < 4; s++) {
      if (len[s] + sticks[i] > side) continue;
      len[s] += sticks[i];
      if (place(i + 1)) return true;
      len[s] -= sticks[i]; // undo the choice
    }
    return false;
  };
  return place(0);
}

// Method 2, with pruning: longest sticks first, skip a side as long as the previous one, try only one empty side.
function pruned(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const xs = [...sticks].sort((a, b) => b - a); // descending; sort() with no argument compares as strings
  const len = [0, 0, 0, 0];
  const place = (i: number): boolean => {
    nodes++;
    if (i === xs.length) return true;
    for (let s = 0; s < 4; s++) {
      if (len[s] + xs[i] > side) continue;
      if (s > 0 && len[s] === len[s - 1]) continue; // same length as the previous side: an identical branch
      len[s] += xs[i];
      if (place(i + 1)) return true;
      len[s] -= xs[i];
      if (len[s] === 0) break; // if one empty side fails, every other empty side fails too
    }
    return false;
  };
  return place(0);
}

// Method 3, finish one side at a time over a "which sticks are used" mask, remembering dead-end masks.
function byMask(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const n = sticks.length;
  const full = (1 << n) - 1;
  const dead = new Uint8Array(1 << n);
  // cur is the length of the side being built; it always equals sum(mask) % side, so the mask alone is a valid memo key.
  const fill = (mask: number, cur: number): boolean => {
    nodes++;
    if (mask === full) return true;
    if (dead[mask]) return false;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i) || cur + sticks[i] > side) continue;
      const next = cur + sticks[i] === side ? 0 : cur + sticks[i]; // a finished side starts the next one
      if (fill(mask | (1 << i), next)) return true;
    }
    dead[mask] = 1;
    return false;
  };
  return fill(0, 0);
}

// Method 4, subset DP: dp[mask] = length of the half-built side, -1 if impossible.
function subsetDp(sticks: number[]): boolean {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const n = sticks.length;
  const dp = new Int32Array(1 << n).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (dp[mask] < 0) continue;
    nodes++; // count reachable masks
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      const s = dp[mask] + sticks[i];
      if (s <= side) dp[mask | (1 << i)] = s % side;
    }
  }
  return dp[(1 << n) - 1] === 0;
}
```

```python
def side_length(sticks: list[int]) -> int:
    """Three early rejects: fewer than 4 sticks, a perimeter not divisible by 4, a stick longer than a side."""
    if len(sticks) < 4:
        return -1
    perimeter = sum(sticks)
    if perimeter % 4:
        return -1
    side = perimeter // 4
    return -1 if max(sticks) > side else side


# Method 1, naive: put each stick on any of the 4 sides with room. Worst case 4^n branches.
def naive(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    length = [0, 0, 0, 0]

    def place(i: int) -> bool:
        if i == len(sticks):
            return True  # perimeter = 4·side and no side went over: all 4 sides are complete
        for s in range(4):
            if length[s] + sticks[i] > side:
                continue
            length[s] += sticks[i]
            if place(i + 1):
                return True
            length[s] -= sticks[i]  # undo the choice
        return False

    return place(0)


# Method 2, with pruning: longest sticks first, skip a side as long as the previous one, try only one empty side.
def pruned(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    xs = sorted(sticks, reverse=True)
    length = [0, 0, 0, 0]

    def place(i: int) -> bool:
        if i == len(xs):
            return True
        for s in range(4):
            if length[s] + xs[i] > side:
                continue
            if s > 0 and length[s] == length[s - 1]:
                continue  # same length as the previous side: an identical branch
            length[s] += xs[i]
            if place(i + 1):
                return True
            length[s] -= xs[i]
            if length[s] == 0:
                break  # if one empty side fails, every other empty side fails too
        return False

    return place(0)


# Method 3, finish one side at a time over a "which sticks are used" mask, remembering dead-end masks.
def by_mask(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    n = len(sticks)
    full = (1 << n) - 1
    dead = bytearray(1 << n)

    # cur always equals sum(mask) % side, so the mask alone is a valid memo key.
    def fill(mask: int, cur: int) -> bool:
        if mask == full:
            return True
        if dead[mask]:
            return False
        for i in range(n):
            if mask >> i & 1 or cur + sticks[i] > side:
                continue
            nxt = 0 if cur + sticks[i] == side else cur + sticks[i]
            if fill(mask | 1 << i, nxt):
                return True
        dead[mask] = 1
        return False

    return fill(0, 0)


# Method 4, subset DP: dp[mask] = length of the half-built side, -1 if impossible.
def subset_dp(sticks: list[int]) -> bool:
    side = side_length(sticks)
    if side < 0:
        return False
    n = len(sticks)
    dp = [-1] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] < 0:
            continue
        for i in range(n):
            if mask >> i & 1:
                continue
            s = dp[mask] + sticks[i]
            if s <= side:
                dp[mask | 1 << i] = s % side
    return dp[-1] == 0
```

```go
// Three shared early rejects: fewer than 4 sticks, a perimeter not divisible by 4, a stick longer than a side.
func sideLength(sticks []int) int {
	if len(sticks) < 4 {
		return -1
	}
	perimeter := 0
	for _, x := range sticks {
		perimeter += x
	}
	if perimeter%4 != 0 || slices.Max(sticks) > perimeter/4 {
		return -1
	}
	return perimeter / 4
}

// Method 1, naive: put each stick on any of the 4 sides with room. Worst case 4^n branches.
func naive(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	var length [4]int
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(sticks) {
			return true // perimeter = 4·side and no side went over: all 4 sides are complete
		}
		for s := 0; s < 4; s++ {
			if length[s]+sticks[i] > side {
				continue
			}
			length[s] += sticks[i]
			if place(i + 1) {
				return true
			}
			length[s] -= sticks[i] // undo the choice
		}
		return false
	}
	return place(0)
}

// Method 2, with pruning: longest sticks first, skip a side as long as the previous one, try only one empty side.
func pruned(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	xs := slices.Clone(sticks) // sort a copy: the slice shares its backing array with the caller
	slices.SortFunc(xs, func(a, b int) int { return b - a })
	var length [4]int
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(xs) {
			return true
		}
		for s := 0; s < 4; s++ {
			if length[s]+xs[i] > side {
				continue
			}
			if s > 0 && length[s] == length[s-1] {
				continue // same length as the previous side: an identical branch
			}
			length[s] += xs[i]
			if place(i + 1) {
				return true
			}
			length[s] -= xs[i]
			if length[s] == 0 {
				break // if one empty side fails, every other empty side fails too
			}
		}
		return false
	}
	return place(0)
}

// Method 3, finish one side at a time over a "which sticks are used" mask, remembering dead-end masks.
func byMask(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	n := len(sticks)
	dead := make([]bool, 1<<n)
	// cur always equals sum(mask) % side, so the mask alone is a valid memo key.
	var fill func(mask, cur int) bool
	fill = func(mask, cur int) bool {
		if mask == 1<<n-1 {
			return true
		}
		if dead[mask] {
			return false
		}
		for i := 0; i < n; i++ {
			if mask&(1<<i) != 0 || cur+sticks[i] > side {
				continue
			}
			next := cur + sticks[i]
			if next == side {
				next = 0 // a finished side starts the next one
			}
			if fill(mask|1<<i, next) {
				return true
			}
		}
		dead[mask] = true
		return false
	}
	return fill(0, 0)
}

// Method 4, subset DP: dp[mask] = length of the half-built side, -1 if impossible.
func subsetDp(sticks []int) bool {
	side := sideLength(sticks)
	if side < 0 {
		return false
	}
	n := len(sticks)
	dp := make([]int, 1<<n)
	for i := range dp {
		dp[i] = -1
	}
	dp[0] = 0
	for mask := 0; mask < 1<<n; mask++ {
		if dp[mask] < 0 {
			continue
		}
		for i := 0; i < n; i++ {
			if mask&(1<<i) != 0 {
				continue
			}
			if s := dp[mask] + sticks[i]; s <= side {
				dp[mask|1<<i] = s % side
			}
		}
	}
	return dp[1<<n-1] == 0
}
```

```java
// Three shared early rejects: fewer than 4 sticks, a perimeter not divisible by 4, a stick longer than a side.
// The largest perimeter, 15 · 10^8 = 1.5 · 10^9, still fits a signed 32-bit int (up to about 2.1 · 10^9).
static int sideLength(int[] sticks) {
    if (sticks.length < 4) return -1;
    int perimeter = Arrays.stream(sticks).sum();
    if (perimeter % 4 != 0) return -1;
    int side = perimeter / 4;
    return Arrays.stream(sticks).max().getAsInt() > side ? -1 : side;
}

// Method 1, naive: put each stick on any of the 4 sides with room. Worst case 4^n branches.
static boolean naive(int[] sticks) {
    int side = sideLength(sticks);
    return side >= 0 && place(sticks, 0, new int[4], side);
}

static boolean place(int[] sticks, int i, int[] len, int side) {
    if (i == sticks.length) return true; // perimeter = 4·side and no side went over: all 4 sides are complete
    for (int s = 0; s < 4; s++) {
        if (len[s] + sticks[i] > side) continue;
        len[s] += sticks[i];
        if (place(sticks, i + 1, len, side)) return true;
        len[s] -= sticks[i]; // undo the choice
    }
    return false;
}

// Method 2, with pruning: longest sticks first, skip a side as long as the previous one, try only one empty side.
static boolean pruned(int[] sticks) {
    int side = sideLength(sticks);
    if (side < 0) return false;
    int[] xs = sticks.clone();
    Arrays.sort(xs); // int[] only sorts ascending, so reverse it in place
    for (int l = 0, r = xs.length - 1; l < r; l++, r--) { int t = xs[l]; xs[l] = xs[r]; xs[r] = t; }
    return placePruned(xs, 0, new int[4], side);
}

static boolean placePruned(int[] xs, int i, int[] len, int side) {
    if (i == xs.length) return true;
    for (int s = 0; s < 4; s++) {
        if (len[s] + xs[i] > side) continue;
        if (s > 0 && len[s] == len[s - 1]) continue; // same length as the previous side: an identical branch
        len[s] += xs[i];
        if (placePruned(xs, i + 1, len, side)) return true;
        len[s] -= xs[i];
        if (len[s] == 0) break; // if one empty side fails, every other empty side fails too
    }
    return false;
}

// Method 3, finish one side at a time over a "which sticks are used" mask, remembering dead-end masks.
static boolean byMask(int[] sticks) {
    int side = sideLength(sticks);
    return side >= 0 && fill(sticks, 0, 0, side, new boolean[1 << sticks.length]);
}

// cur always equals sum(mask) % side, so the mask alone is a valid memo key.
static boolean fill(int[] sticks, int mask, int cur, int side, boolean[] dead) {
    int n = sticks.length;
    if (mask == (1 << n) - 1) return true;
    if (dead[mask]) return false;
    for (int i = 0; i < n; i++) {
        if ((mask & (1 << i)) != 0 || cur + sticks[i] > side) continue;
        int next = cur + sticks[i] == side ? 0 : cur + sticks[i]; // a finished side starts the next one
        if (fill(sticks, mask | (1 << i), next, side, dead)) return true;
    }
    dead[mask] = true;
    return false;
}

// Method 4, subset DP: dp[mask] = length of the half-built side, -1 if impossible.
static boolean subsetDp(int[] sticks) {
    int side = sideLength(sticks);
    if (side < 0) return false;
    int n = sticks.length;
    int[] dp = new int[1 << n];
    Arrays.fill(dp, -1);
    dp[0] = 0;
    for (int mask = 0; mask < (1 << n); mask++) {
        if (dp[mask] < 0) continue;
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) != 0) continue;
            int s = dp[mask] + sticks[i];
            if (s <= side) dp[mask | (1 << i)] = s % side;
        }
    }
    return dp[(1 << n) - 1] == 0;
}
```

```js
let nodes = 0; // counts nodes (one recursive call, or one reachable DP mask), only to compare the methods

// Three shared early rejects: fewer than 4 sticks, a perimeter not divisible by 4, a stick longer than a side.
function sideLength(sticks) {
  if (sticks.length < 4) return -1;
  const perimeter = sticks.reduce((a, b) => a + b, 0);
  if (perimeter % 4 !== 0) return -1;
  const side = perimeter / 4;
  return Math.max(...sticks) > side ? -1 : side;
}

// Method 1, naive: put each stick on any of the 4 sides with room. Worst case 4^n branches.
function naive(sticks) {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const len = [0, 0, 0, 0];
  const place = (i) => {
    nodes++;
    if (i === sticks.length) return true; // perimeter = 4·side and no side went over: all 4 sides are complete
    for (let s = 0; s < 4; s++) {
      if (len[s] + sticks[i] > side) continue;
      len[s] += sticks[i];
      if (place(i + 1)) return true;
      len[s] -= sticks[i]; // undo the choice
    }
    return false;
  };
  return place(0);
}

// Method 2, with pruning: longest sticks first, skip a side as long as the previous one, try only one empty side.
function pruned(sticks) {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const xs = [...sticks].sort((a, b) => b - a); // descending; sort() with no argument compares as strings
  const len = [0, 0, 0, 0];
  const place = (i) => {
    nodes++;
    if (i === xs.length) return true;
    for (let s = 0; s < 4; s++) {
      if (len[s] + xs[i] > side) continue;
      if (s > 0 && len[s] === len[s - 1]) continue; // same length as the previous side: an identical branch
      len[s] += xs[i];
      if (place(i + 1)) return true;
      len[s] -= xs[i];
      if (len[s] === 0) break; // if one empty side fails, every other empty side fails too
    }
    return false;
  };
  return place(0);
}

// Method 3, finish one side at a time over a "which sticks are used" mask, remembering dead-end masks.
function byMask(sticks) {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const n = sticks.length;
  const full = (1 << n) - 1;
  const dead = new Uint8Array(1 << n);
  // cur is the length of the side being built; it always equals sum(mask) % side, so the mask alone is a valid memo key.
  const fill = (mask, cur) => {
    nodes++;
    if (mask === full) return true;
    if (dead[mask]) return false;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i) || cur + sticks[i] > side) continue;
      const next = cur + sticks[i] === side ? 0 : cur + sticks[i]; // a finished side starts the next one
      if (fill(mask | (1 << i), next)) return true;
    }
    dead[mask] = 1;
    return false;
  };
  return fill(0, 0);
}

// Method 4, subset DP: dp[mask] = length of the half-built side, -1 if impossible.
function subsetDp(sticks) {
  const side = sideLength(sticks);
  if (side < 0) return false;
  const n = sticks.length;
  const dp = new Int32Array(1 << n).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (dp[mask] < 0) continue;
    nodes++; // count reachable masks
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      const s = dp[mask] + sticks[i];
      if (s <= side) dp[mask | (1 << i)] = s % side;
    }
  }
  return dp[(1 << n) - 1] === 0;
}
```

```php
// Three shared early rejects: fewer than 4 sticks, a perimeter not divisible by 4, a stick longer than a side.
function sideLength(array $sticks): int {
    if (count($sticks) < 4) return -1;
    $perimeter = array_sum($sticks);
    if ($perimeter % 4 !== 0) return -1;
    $side = intdiv($perimeter, 4);
    return max($sticks) > $side ? -1 : $side;
}

// Method 1, naive: put each stick on any of the 4 sides with room. Worst case 4^n branches.
function naive(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    $len = [0, 0, 0, 0];
    $place = function (int $i) use (&$place, &$len, $sticks, $side): bool {
        if ($i === count($sticks)) return true; // perimeter = 4·side and no side went over: all 4 sides are complete
        for ($s = 0; $s < 4; $s++) {
            if ($len[$s] + $sticks[$i] > $side) continue;
            $len[$s] += $sticks[$i];
            if ($place($i + 1)) return true;
            $len[$s] -= $sticks[$i]; // undo the choice
        }
        return false;
    };
    return $place(0);
}

// Method 2, with pruning: longest sticks first, skip a side as long as the previous one, try only one empty side.
function pruned(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    rsort($sticks); // PHP arrays are passed by value, sorting here leaves the caller's array alone
    $len = [0, 0, 0, 0];
    $place = function (int $i) use (&$place, &$len, $sticks, $side): bool {
        if ($i === count($sticks)) return true;
        for ($s = 0; $s < 4; $s++) {
            if ($len[$s] + $sticks[$i] > $side) continue;
            if ($s > 0 && $len[$s] === $len[$s - 1]) continue; // same length as the previous side: an identical branch
            $len[$s] += $sticks[$i];
            if ($place($i + 1)) return true;
            $len[$s] -= $sticks[$i];
            if ($len[$s] === 0) break; // if one empty side fails, every other empty side fails too
        }
        return false;
    };
    return $place(0);
}

// Method 3, finish one side at a time over a "which sticks are used" mask, remembering dead-end masks.
function byMask(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    $n = count($sticks);
    $full = (1 << $n) - 1;
    $dead = [];
    // cur always equals sum(mask) % side, so the mask alone is a valid memo key.
    $fill = function (int $mask, int $cur) use (&$fill, &$dead, $sticks, $n, $full, $side): bool {
        if ($mask === $full) return true;
        if (isset($dead[$mask])) return false;
        for ($i = 0; $i < $n; $i++) {
            if (($mask & (1 << $i)) || $cur + $sticks[$i] > $side) continue;
            $next = $cur + $sticks[$i] === $side ? 0 : $cur + $sticks[$i]; // a finished side starts the next one
            if ($fill($mask | (1 << $i), $next)) return true;
        }
        $dead[$mask] = true;
        return false;
    };
    return $fill(0, 0);
}

// Method 4, subset DP: dp[mask] = length of the half-built side, -1 if impossible.
function subsetDp(array $sticks): bool {
    $side = sideLength($sticks);
    if ($side < 0) return false;
    $n = count($sticks);
    $dp = array_fill(0, 1 << $n, -1);
    $dp[0] = 0;
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        if ($dp[$mask] < 0) continue;
        for ($i = 0; $i < $n; $i++) {
            if ($mask & (1 << $i)) continue;
            $s = $dp[$mask] + $sticks[$i];
            if ($s <= $side) $dp[$mask | (1 << $i)] = $s % $side;
        }
    }
    return $dp[(1 << $n) - 1] === 0;
}
```

```rust
// Three shared early rejects: fewer than 4 sticks, a perimeter not divisible by 4, a stick longer than a side.
// The largest perimeter, 15 · 10^8, still fits an i32 (up to about 2.1 · 10^9).
fn side_length(sticks: &[i32]) -> Option<i32> {
    if sticks.len() < 4 {
        return None;
    }
    let perimeter: i32 = sticks.iter().sum();
    if perimeter % 4 != 0 || *sticks.iter().max().unwrap() > perimeter / 4 {
        return None;
    }
    Some(perimeter / 4)
}

// Method 1, naive: put each stick on any of the 4 sides with room. Worst case 4^n branches.
fn naive(sticks: &[i32]) -> bool {
    fn place(sticks: &[i32], i: usize, len: &mut [i32; 4], side: i32) -> bool {
        if i == sticks.len() {
            return true; // perimeter = 4·side and no side went over: all 4 sides are complete
        }
        for s in 0..4 {
            if len[s] + sticks[i] > side {
                continue;
            }
            len[s] += sticks[i];
            if place(sticks, i + 1, len, side) {
                return true;
            }
            len[s] -= sticks[i]; // undo the choice
        }
        false
    }
    match side_length(sticks) {
        Some(side) => place(sticks, 0, &mut [0; 4], side),
        None => false,
    }
}

// Method 2, with pruning: longest sticks first, skip a side as long as the previous one, try only one empty side.
fn pruned(sticks: &[i32]) -> bool {
    fn place(xs: &[i32], i: usize, len: &mut [i32; 4], side: i32) -> bool {
        if i == xs.len() {
            return true;
        }
        for s in 0..4 {
            if len[s] + xs[i] > side {
                continue;
            }
            if s > 0 && len[s] == len[s - 1] {
                continue; // same length as the previous side: an identical branch
            }
            len[s] += xs[i];
            if place(xs, i + 1, len, side) {
                return true;
            }
            len[s] -= xs[i];
            if len[s] == 0 {
                break; // if one empty side fails, every other empty side fails too
            }
        }
        false
    }
    let Some(side) = side_length(sticks) else { return false };
    let mut xs = sticks.to_vec(); // sticks is a borrowed &[i32]; to sort it, copy it into its own Vec
    xs.sort_unstable_by(|a, b| b.cmp(a));
    place(&xs, 0, &mut [0; 4], side)
}

// Method 3, finish one side at a time over a "which sticks are used" mask, remembering dead-end masks.
fn by_mask(sticks: &[i32]) -> bool {
    // cur always equals sum(mask) % side, so the mask alone is a valid memo key.
    fn fill(sticks: &[i32], mask: usize, cur: i32, side: i32, dead: &mut [bool]) -> bool {
        let n = sticks.len();
        if mask == (1 << n) - 1 {
            return true;
        }
        if dead[mask] {
            return false;
        }
        for i in 0..n {
            if mask & (1 << i) != 0 || cur + sticks[i] > side {
                continue;
            }
            let next = if cur + sticks[i] == side { 0 } else { cur + sticks[i] };
            if fill(sticks, mask | (1 << i), next, side, dead) {
                return true;
            }
        }
        dead[mask] = true;
        false
    }
    let Some(side) = side_length(sticks) else { return false };
    fill(sticks, 0, 0, side, &mut vec![false; 1 << sticks.len()])
}

// Method 4, subset DP: dp[mask] = length of the half-built side, -1 if impossible.
fn subset_dp(sticks: &[i32]) -> bool {
    let Some(side) = side_length(sticks) else { return false };
    let n = sticks.len();
    let mut dp = vec![-1i32; 1 << n];
    dp[0] = 0;
    for mask in 0..1usize << n {
        if dp[mask] < 0 {
            continue;
        }
        for i in 0..n {
            if mask & (1 << i) != 0 {
                continue;
            }
            let s = dp[mask] + sticks[i];
            if s <= side {
                dp[mask | (1 << i)] = s % side;
            }
        }
    }
    dp[(1 << n) - 1] == 0
}
```

```text
$ node solution.ts
12 sticks: naive false, 291169 nodes, 6.8 ms; pruned false, 1988 nodes, 0.1 ms; mask + memo false, 2763 nodes, 0.2 ms; subset DP false, 971 nodes, 0.1 ms
15 sticks: pruned false, 60656 nodes, 1.5 ms; mask + memo false, 20841 nodes, 1.0 ms; subset DP false, 6224 nodes, 0.6 ms
18/18 cases passed
```
*(Output labels translated; the files themselves print Vietnamese.)*

The JavaScript version prints the same three lines (the milliseconds change from run to run, the node counts do not). Python, Go, Java, PHP and Rust print only `18/18 cases passed`.

## Misconceptions and common traps

- **Thinking `n < 4` needs its own branch to be correct.** In fact, once you check that the perimeter is divisible by 4 and that no stick is longer than a side, fewer than 4 sticks is rejected automatically (3 sticks add up to at most `3 · side`). The separate check only makes the code easier to read; do not drop the other two and rely on it.
- **Forgetting to check that the perimeter is divisible by 4.** `[5, 5, 5, 5, 1]` has perimeter 21; integer division gives side 5, the four sticks of 5 complete four sides, and the stick of 1 is forgotten if your code only checks "4 sides finished" instead of "all sticks used".
- **Forgetting to check for a stick longer than a side.** The algorithm still answers correctly (that stick fits no side), but it may walk the whole tree before finding out. In approach 4 the check is not even needed for safety, since `s <= side` already blocks it.
- **JavaScript: `sort()` without an argument compares as strings.** A stick of length `10` ends up after a stick of length `9`. The answer is still correct but you lose the benefit of longest-first ordering. Pass `(a, b) => b - a`.
- **Overflow.** A perimeter of up to 1.5 · 10⁹ fits a 32-bit `int`, but with only about 0.6 · 10⁹ to spare. A variant with sticks up to 10⁹ long would overflow; then use `long`/`i64`.
- **Go and Rust: sorting the caller's array.** `slices.Sort` sorts in place on the shared backing array; a Rust `&[i32]` must be copied with `to_vec()` before it can be sorted. PHP passes arrays by value, so `rsort` inside the function does not affect the caller.
- **`1 << n` with n = 15.** Only 32,768 entries, which is small. But the `dp` array doubles with every extra stick; approaches 3 and 4 are usable because the problem limits n ≤ 15.
- **PHP: recursion and Xdebug.** The depth is only 15, but Xdebug makes every call much slower. Run with `php -d xdebug.mode=off`.

## Self-check questions

> [!question]- What does `[1, 1, 1, 1]` return? And `[1, 1, 1]`?
> `[1, 1, 1, 1]` returns `true`: side 1, one stick per side. `[1, 1, 1]` returns `false` because there are fewer than 4 sticks (and the perimeter 3 is not divisible by 4 either).

> [!question]- Why is the matchstick problem problem 698 with k = 4, and where do they not match?
> A square needs four equal sides, each side is the sum of one group of sticks, and every stick is used exactly once: that is splitting into 4 groups with equal sums. The differences: problem 698 promises k ≤ n and this one does not, so you check n ≥ 4 yourself; and sticks go up to 10⁸, so watch for overflow.

> [!question]- In approach 2, if you lay the shortest sticks first instead, how do the result and the node count change?
> The result does not change: the order of placement does not affect correctness. The node count usually rises sharply, because short sticks fit many sides and open many branches, and dead ends only show up when the long sticks at the end are reached.

> [!question]- Could the `dead` array in approach 3 be replaced by a set, and when is that worth it?
> Yes. An array of 2ⁿ entries is fast and compact when n ≤ 15. A set stores only the masks that were visited, which pays off when the number of reachable masks is far smaller than 2ⁿ, as in the 15-stick instance above: DP reaches only 6,224 of 32,768 masks. With n ≤ 15 the array is still simpler.

## References

- [LeetCode 473: Matchsticks to Square](https://leetcode.com/problems/matchsticks-to-square/)
- [LeetCode 698: Partition to K Equal Sum Subsets](https://leetcode.com/problems/partition-to-k-equal-sum-subsets/), the general problem.
- [MDN: `Array.prototype.sort`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
