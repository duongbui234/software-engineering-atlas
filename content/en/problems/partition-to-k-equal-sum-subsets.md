---
title: "Partition to K Equal Sum Subsets"
description: "Split an array of positive numbers into k groups with equal sums: from dropping each number into a bucket (k^n branches), to pruning with largest-first ordering and repeated loads, to memoizing over a bitmask and subset DP in O(n·2ⁿ), with real node counts on an instance that cannot be split."
date: 2026-12-11
tags: [algorithms, neetcode, backtracking, bitmask]
type: problem
lc: 698
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/partition-to-k-equal-sum-subsets/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(int%5B%5D)
  - https://pkg.go.dev/slices#Clone
  - https://www.php.net/manual/en/function.rsort.php
---

> [!tldr] Quick read
> - The sum must be divisible by k, and every group must add up to exactly `target = sum / k`. The two cheapest early rejects: the sum is not divisible by k, or some number is larger than `target`.
> - [[en/concepts/bucket-filling|Bucket filling]]: take the numbers in turn, try putting each into one of the k buckets that still has room, and take it back out at a dead end. Correct, but up to k^n branches.
> - Three prunes make it much faster: [[en/concepts/largest-first-ordering|largest-first ordering]] so dead ends show up early, skipping a bucket whose load equals the previous bucket's, and [[en/concepts/empty-bucket-pruning|trying only one empty bucket]]. On a 12-number instance that cannot be split, the node count drops from 291,169 to 1,988.
> - With n ≤ 16 you can memoize over a [[en/concepts/bitmask|bitmask]] of "which numbers are used": fill one bucket at a time, or use [[en/concepts/subset-bitmask-dp|subset bitmask DP]]. Both are O(n·2ⁿ) and never blow up the way backtracking can.

> [!info] Context
> LeetCode problem 698, on [[en/posts/2026-12-11-neetcode-bucket-backtracking|station 9: Backtracking with Buckets]] of **the NeetCode Line: Mixed Techniques**. This is the station's anchor problem: [[en/problems/matchsticks-to-square|Matchsticks to Square]] is exactly this problem with k = 4. You need to know [[en/concepts/backtracking|backtracking]] (try, go deeper, undo the choice) and bitwise AND and OR on integers.

> [!abstract]- Quick glossary for this post (click to open)
> - **Bucket**: one of the k groups being filled. A bucket's **load** is the sum of the numbers put into it so far.
> - **Per-bucket target**: `target = sum / k`. A bucket whose load is exactly target is a **full bucket**.
> - **Branch**, **prune**: each choice of "which bucket gets this number" opens a branch of the search tree; pruning skips a branch you can prove is useless.
> - **Node**: one call of the recursive function, that is, one state visited. I count nodes to compare the methods independently of machine speed.
> - [[en/concepts/bitmask|Bitmask]]: an integer whose bit i is set when the i-th number has been used. With n ≤ 16 there are 2¹⁶ = 65,536 masks.
> - [[en/concepts/symmetry-pruning|Symmetry pruning]]: when two branches differ only in the names of the buckets, exploring one is enough.

## Picture it first: packing gifts into k bags of equal weight

You have a pile of gifts of different weights and k bags, and every bag must end up exactly as heavy as the others. The natural way: pick up one gift at a time and put it into a bag that is not too heavy yet; if you reach the last gift and no bag can take it, take out the gift you just packed and try another bag.

An experienced packer does three things differently. They pick up the **heaviest** gift first, because a heavy gift is the hardest to fit, and if it does not fit you find out right away. When two bags weigh exactly the same, it makes no difference which one gets the gift, so they try only one. And for the bags that are still empty: if a gift in one empty bag leads nowhere, it leads nowhere in any other empty bag.

| Everyday life | Concept |
|---|---|
| A gift and its weight | `nums[i]` |
| k bags | k buckets, the `load` array |
| Every bag must weigh exactly one amount | `target = sum / k` |
| Pick up one gift at a time and put it in a bag | [[en/concepts/bucket-filling\|bucket filling]] |
| A gift fits no bag, so take the previous one out | [[en/concepts/backtracking\|backtracking]] |
| Pick up the heaviest gift first | [[en/concepts/largest-first-ordering\|largest-first ordering]] |
| Two bags weigh the same, so try only one | skip a repeated load ([[en/concepts/symmetry-pruning\|symmetry]]) |
| This empty bag failed, so the other empty bags fail too | [[en/concepts/empty-bucket-pruning\|empty bucket pruning]] |
| A note of "which gifts are already packed" | [[en/concepts/bitmask\|bitmask]] `mask` |

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 14, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  A["take the largest<br/>unplaced number: x"] --> B["look at bucket b"]
  B --> C["bucket b has<br/>room for x?"]
  C -->|"no"| N["move to bucket b + 1"]
  C -->|"yes"| D["load of b equals<br/>load of b − 1?"]
  D -->|"yes"| N
  D -->|"no"| E["put x in bucket b,<br/>place the next number"]
  E -->|"all placed"| Y["true"]
  E -->|"dead end"| F["take x out"]
  F --> G["bucket b now empty?"]
  G -->|"yes"| X["stop: this branch<br/>returns false"]
  G -->|"no"| N
  N --> B
```

## The problem: splitting evenly does not mean greedy works

Given an array `nums` of n positive integers and a number k, can the array be split into k non-empty groups, each number in exactly one group, so that all groups have the same sum? Limits: 1 ≤ k ≤ n ≤ 16, each number from 1 to 10⁴, and each value appears between 1 and 4 times. [Original problem, LeetCode 698](https://leetcode.com/problems/partition-to-k-equal-sum-subsets/)

My examples: `[5, 3, 2, 4, 1, 5]` with k = 4 gives `true`: sum 20, target 5, groups `{5}`, `{5}`, `{3, 2}`, `{4, 1}`. `[6, 6, 6, 2]` with k = 2 gives `false`: target 10, but no group adds up to 10 (6 + 2 = 8, 6 + 6 = 12). `[10, 1, 1]` with k = 2 gives `false` right away, because 10 is larger than the target 6.

I used to think that putting each number into the currently lightest bucket would do. With `[3, 3, 2, 2, 2]`, k = 2, target 6, that gives `{3, 2, 2}` and `{3, 2}`, that is 7 and 5, which is wrong, while the right answer is `{3, 3}` and `{2, 2, 2}`. This problem is a variant of the partition problem, which is NP-hard; with n ≤ 16, I settle for a pruned search or for walking all 2ⁿ subsets.

## How it works

### Two early rejects

Before any search: if `sum % k ≠ 0` there is no integer `target`, so return `false`. If the largest number is larger than `target` it fits no bucket, so return `false`. Both cost O(n).

### Approach 1: naive bucket filling

Keep a `load` array with k entries. `place(i)` tries putting `nums[i]` into each bucket b with `load[b] + nums[i] ≤ target`, calls `place(i + 1)`, and subtracts it again on failure. When `i = n` it returns `true` immediately: no bucket went over `target`, and the loads add up to `k · target`, so every bucket equals `target`.

Worst-case time is O(kⁿ): each number has up to k choices. Memory is O(n + k) for the recursion stack and `load`. With n = 16 and k = 4 that is 4¹⁶ ≈ 4.3 · 10⁹ branches, which does not finish.

### Approach 2: bucket filling with pruning

Same skeleton, plus three things:

1. **Largest first.** Sort `nums` in descending order. Large numbers fit the fewest buckets, so placing them first makes dead ends happen near the root of the tree, where one cut removes a large subtree.
2. **Skip a repeated load.** If `load[b] = load[b − 1]`, putting `x` into bucket b gives exactly the same state as putting it into bucket b − 1, only with the bucket names swapped. Bucket b − 1 was already tried (or skipped for the same reason), so skip bucket b.
3. **Only one empty bucket.** After taking `x` back out, if bucket b is empty again, stop the loop: every other empty bucket is symmetric to this one. Because of this rule the empty buckets always sit at the end of `load`; rule 2 already skips the second empty bucket onward, and rule 3 stops the loop early.

Rules 2 and 3 are [[en/concepts/symmetry-pruning|symmetry pruning]]: the k buckets have no names of their own, so the k! ways to rename the buckets of one partition are k! identical branches. The worst case is still exponential, but in practice the node count drops by a factor of hundreds (see the measurement table below). Sorting costs O(n log n).

### Approach 3: fill one bucket at a time, memoized by mask

Change the question: instead of "which bucket gets number i", ask "which number does the bucket being filled take next". The state is `mask`, with bit i set if `nums[i]` is used, plus `cur`, the load of the bucket being filled. If adding number i makes `cur + nums[i]` equal `target`, the bucket is full, `cur` goes back to 0 and the next bucket opens.

What makes this work: `cur` always equals `sum(mask) % target`, because every closed bucket is exactly `target`. So `mask` alone determines the state, and you can remember "this mask was tried and is a dead end" in a `dead` array of length 2ⁿ. Each mask is expanded at most once, and each expansion tries n numbers: O(n · 2ⁿ) time, O(2ⁿ) memory.

### Approach 4: subset DP

The same idea, written as a loop. `dp[mask]` is the load of the open bucket after validly placing exactly the numbers in `mask`, or −1 if that is impossible. Start with `dp[0] = 0`. Walk `mask` in increasing order; for each reachable mask and each unused number i, if `dp[mask] + nums[i] ≤ target`, set `dp[mask | 1 << i] = (dp[mask] + nums[i]) % target`. The answer is `dp[full] = 0`. Increasing order is the right order because `mask | 1 << i` is always larger than `mask`.

This is [[en/concepts/subset-bitmask-dp|subset bitmask DP]]: O(n · 2ⁿ) time, about 10⁶ steps for n = 16, and O(2ⁿ) memory. It does not depend on whether the data is "hard" or "easy".

### Comparison

| Approach | Time | Extra memory | Notes |
|---|---|---|---|
| naive bucket filling | O(kⁿ) | O(n + k) | correct, but blows up at n = 16 |
| bucket filling with pruning | still exponential in the worst case, small in practice | O(n + k) | often the fastest on "yes" instances; a hard "no" instance can still be costly |
| fill one bucket at a time, memoized by mask | O(n · 2ⁿ) | O(2ⁿ) | visits only the masks it needs |
| [[en/concepts/subset-bitmask-dp\|subset bitmask DP]] | O(n · 2ⁿ) | O(2ⁿ) | walks all 2ⁿ masks, no surprises |

The TypeScript file counts nodes on two "cannot be split" instances that I found by random search, picking the ones where approach 2 needed the most nodes. Both pass the two early rejects (the sum is divisible by 4 and no number is larger than the target), so the search really has to run:

| Instance | naive | pruned | mask + memo | subset DP (reachable masks) |
|---|---|---|---|---|
| 12 numbers, k = 4 | 291,169 nodes | 1,988 nodes | 2,763 nodes | 971 |
| 16 numbers up to 10⁴, k = 4 | not run (up to 4¹⁶ branches) | 199,711 nodes | 6,136 nodes | 1,719 |

On the 12-number instance, pruning cuts the node count by a factor of 146. On the 16-number instance, the pruned search itself needs 32 times as many nodes as the mask memo: backtracking remembers nothing, so the same set of used numbers is reached again through many different orders. DP walks all 65,536 masks, but only the 1,719 reachable ones do real work. Every approach here takes under 12 ms, so I read the node counts, not the milliseconds.

## Runnable example

Each file runs the four approaches on 6 hand-written cases, on 10 rounds × 300 small random instances (n ≤ 8, k ≤ 4) checked against a reference that tries all kⁿ assignments, and on 2 rounds × 20 instances of 16 numbers: half built from k buckets with equal sums (they must return `true`), half random; the three fast approaches must agree. The TypeScript and JavaScript versions also print the `sort()` trap and the node-count table above.

[TypeScript](../code/neetcode-partition-to-k-equal-sum-subsets/solution.ts) · [Python](../code/neetcode-partition-to-k-equal-sum-subsets/solution.py) · [Go](../code/neetcode-partition-to-k-equal-sum-subsets/solution.go) · [Java](../code/neetcode-partition-to-k-equal-sum-subsets/solution.java) · [JavaScript](../code/neetcode-partition-to-k-equal-sum-subsets/solution.js) · [PHP](../code/neetcode-partition-to-k-equal-sum-subsets/solution.php) · [Rust](../code/neetcode-partition-to-k-equal-sum-subsets/solution.rs)

```ts
let nodes = 0; // counts nodes (one recursive call, or one reachable DP mask), only to compare the methods

// Method 1, naive bucket filling: take the numbers in turn and try every bucket with room. Worst case k^n branches.
function naive(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const load: number[] = new Array(k).fill(0);
  const place = (i: number): boolean => {
    nodes++;
    // Out of numbers and no bucket went over target: the total is k·target, so every bucket is exactly target.
    if (i === nums.length) return true;
    for (let b = 0; b < k; b++) {
      if (load[b] + nums[i] > target) continue;
      load[b] += nums[i];
      if (place(i + 1)) return true;
      load[b] -= nums[i]; // undo the choice
    }
    return false;
  };
  return place(0);
}

// Method 2, bucket filling with pruning: largest numbers first, skip buckets with a repeated load, try only one empty bucket.
function pruned(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const sorted = [...nums].sort((a, b) => b - a); // descending; sort() with no argument compares as strings
  if (sorted[0] > target) return false;
  const load: number[] = new Array(k).fill(0);
  const place = (i: number): boolean => {
    nodes++;
    if (i === sorted.length) return true;
    const x = sorted[i];
    for (let b = 0; b < k; b++) {
      if (load[b] + x > target) continue;
      if (b > 0 && load[b] === load[b - 1]) continue; // same load as the previous bucket: an identical branch was already tried
      load[b] += x;
      if (place(i + 1)) return true;
      load[b] -= x;
      if (load[b] === 0) break; // an empty bucket just failed: every other empty bucket fails too
    }
    return false;
  };
  return place(0);
}

// Method 3, fill one bucket at a time over a "which numbers are used" mask, remembering masks known to be dead ends.
function byMask(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  if (Math.max(...nums) > target) return false;
  const n = nums.length;
  const full = (1 << n) - 1;
  const dead = new Uint8Array(1 << n); // dead[mask] = 1: no partition can be finished from this mask
  // cur is the load of the bucket being filled; it always equals sum(mask) % target, so the mask alone is a valid memo key.
  const fill = (mask: number, cur: number): boolean => {
    nodes++;
    if (mask === full) return true;
    if (dead[mask]) return false;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i) || cur + nums[i] > target) continue;
      const next = cur + nums[i] === target ? 0 : cur + nums[i]; // a full bucket closes and a new one opens
      if (fill(mask | (1 << i), next)) return true;
    }
    dead[mask] = 1;
    return false;
  };
  return fill(0, 0);
}

// Method 4, subset DP: dp[mask] = load of the open bucket after placing exactly the numbers in mask, -1 if impossible.
function subsetDp(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const n = nums.length;
  const dp = new Int32Array(1 << n).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (dp[mask] < 0) continue;
    nodes++; // count reachable masks
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      const s = dp[mask] + nums[i];
      if (s > target) continue;
      dp[mask | (1 << i)] = s % target; // exactly target closes the bucket, the new open load is 0
    }
  }
  return dp[(1 << n) - 1] === 0;
}
```

```python
import sys

sys.setrecursionlimit(10000)


# Method 1, naive bucket filling: take the numbers in turn and try every bucket with room. Worst case k^n branches.
def naive(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    load = [0] * k

    def place(i: int) -> bool:
        if i == len(nums):
            return True  # the total is k·target and no bucket went over, so every bucket equals target
        for b in range(k):
            if load[b] + nums[i] > target:
                continue
            load[b] += nums[i]
            if place(i + 1):
                return True
            load[b] -= nums[i]  # undo the choice
        return False

    return place(0)


# Method 2, bucket filling with pruning: largest numbers first, skip buckets with a repeated load, try only one empty bucket.
def pruned(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    xs = sorted(nums, reverse=True)
    if xs[0] > target:
        return False
    load = [0] * k

    def place(i: int) -> bool:
        if i == len(xs):
            return True
        x = xs[i]
        for b in range(k):
            if load[b] + x > target:
                continue
            if b > 0 and load[b] == load[b - 1]:
                continue  # same load as the previous bucket: an identical branch was already tried
            load[b] += x
            if place(i + 1):
                return True
            load[b] -= x
            if load[b] == 0:
                break  # an empty bucket just failed: every other empty bucket fails too
        return False

    return place(0)


# Method 3, fill one bucket at a time over a "which numbers are used" mask, remembering masks known to be dead ends.
def by_mask(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    if max(nums) > target:
        return False
    n = len(nums)
    full = (1 << n) - 1
    dead = bytearray(1 << n)

    # cur always equals sum(mask) % target, so the mask alone is a valid memo key.
    def fill(mask: int, cur: int) -> bool:
        if mask == full:
            return True
        if dead[mask]:
            return False
        for i in range(n):
            if mask >> i & 1 or cur + nums[i] > target:
                continue
            nxt = 0 if cur + nums[i] == target else cur + nums[i]
            if fill(mask | 1 << i, nxt):
                return True
        dead[mask] = 1
        return False

    return fill(0, 0)


# Method 4, subset DP: dp[mask] = load of the open bucket, -1 if impossible.
def subset_dp(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    n = len(nums)
    dp = [-1] * (1 << n)
    dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] < 0:
            continue
        for i in range(n):
            if mask >> i & 1:
                continue
            s = dp[mask] + nums[i]
            if s <= target:
                dp[mask | 1 << i] = s % target
    return dp[-1] == 0
```

```go
func sum(nums []int) int {
	s := 0
	for _, x := range nums {
		s += x
	}
	return s
}

// Method 1, naive bucket filling: take the numbers in turn and try every bucket with room. Worst case k^n branches.
func naive(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	load := make([]int, k)
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(nums) {
			return true // the total is k·target and no bucket went over, so every bucket equals target
		}
		for b := 0; b < k; b++ {
			if load[b]+nums[i] > target {
				continue
			}
			load[b] += nums[i]
			if place(i + 1) {
				return true
			}
			load[b] -= nums[i] // undo the choice
		}
		return false
	}
	return place(0)
}

// Method 2, bucket filling with pruning: largest numbers first, skip buckets with a repeated load, try only one empty bucket.
func pruned(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	xs := slices.Clone(nums) // sort a copy, leave the caller's array alone
	slices.SortFunc(xs, func(a, b int) int { return b - a })
	if xs[0] > target {
		return false
	}
	load := make([]int, k)
	var place func(i int) bool
	place = func(i int) bool {
		if i == len(xs) {
			return true
		}
		x := xs[i]
		for b := 0; b < k; b++ {
			if load[b]+x > target {
				continue
			}
			if b > 0 && load[b] == load[b-1] {
				continue // same load as the previous bucket: an identical branch was already tried
			}
			load[b] += x
			if place(i + 1) {
				return true
			}
			load[b] -= x
			if load[b] == 0 {
				break // an empty bucket just failed: every other empty bucket fails too
			}
		}
		return false
	}
	return place(0)
}

// Method 3, fill one bucket at a time over a "which numbers are used" mask, remembering masks known to be dead ends.
func byMask(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	if slices.Max(nums) > target {
		return false
	}
	n := len(nums)
	full := 1<<n - 1
	dead := make([]bool, 1<<n)
	// cur always equals sum(mask) % target, so the mask alone is a valid memo key.
	var fill func(mask, cur int) bool
	fill = func(mask, cur int) bool {
		if mask == full {
			return true
		}
		if dead[mask] {
			return false
		}
		for i := 0; i < n; i++ {
			if mask&(1<<i) != 0 || cur+nums[i] > target {
				continue
			}
			next := cur + nums[i]
			if next == target {
				next = 0 // a full bucket closes and a new one opens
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

// Method 4, subset DP: dp[mask] = load of the open bucket, -1 if impossible.
func subsetDp(nums []int, k int) bool {
	total := sum(nums)
	if total%k != 0 {
		return false
	}
	target := total / k
	n := len(nums)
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
			if s := dp[mask] + nums[i]; s <= target {
				dp[mask|1<<i] = s % target
			}
		}
	}
	return dp[1<<n-1] == 0
}
```

```java
// Method 1, naive bucket filling: take the numbers in turn and try every bucket with room. Worst case k^n branches.
static boolean naive(int[] nums, int k) {
    int total = Arrays.stream(nums).sum();
    if (total % k != 0) return false;
    return place(nums, 0, new int[k], total / k);
}

static boolean place(int[] nums, int i, int[] load, int target) {
    // Out of numbers and no bucket went over target: the total is k·target, so every bucket equals target.
    if (i == nums.length) return true;
    for (int b = 0; b < load.length; b++) {
        if (load[b] + nums[i] > target) continue;
        load[b] += nums[i];
        if (place(nums, i + 1, load, target)) return true;
        load[b] -= nums[i]; // undo the choice
    }
    return false;
}

// Method 2, bucket filling with pruning: largest numbers first, skip buckets with a repeated load, try only one empty bucket.
static boolean pruned(int[] nums, int k) {
    int total = Arrays.stream(nums).sum();
    if (total % k != 0) return false;
    int target = total / k;
    int[] xs = nums.clone();
    Arrays.sort(xs); // int[] only sorts ascending, so reverse it in place
    for (int l = 0, r = xs.length - 1; l < r; l++, r--) { int t = xs[l]; xs[l] = xs[r]; xs[r] = t; }
    if (xs[0] > target) return false;
    return placePruned(xs, 0, new int[k], target);
}

static boolean placePruned(int[] xs, int i, int[] load, int target) {
    if (i == xs.length) return true;
    int x = xs[i];
    for (int b = 0; b < load.length; b++) {
        if (load[b] + x > target) continue;
        if (b > 0 && load[b] == load[b - 1]) continue; // same load as the previous bucket: an identical branch was already tried
        load[b] += x;
        if (placePruned(xs, i + 1, load, target)) return true;
        load[b] -= x;
        if (load[b] == 0) break; // an empty bucket just failed: every other empty bucket fails too
    }
    return false;
}

// Method 3, fill one bucket at a time over a "which numbers are used" mask, remembering masks known to be dead ends.
static boolean byMask(int[] nums, int k) {
    int total = Arrays.stream(nums).sum();
    if (total % k != 0) return false;
    int target = total / k;
    if (Arrays.stream(nums).max().getAsInt() > target) return false;
    return fill(nums, 0, 0, target, new boolean[1 << nums.length]);
}

// cur always equals sum(mask) % target, so the mask alone is a valid memo key.
static boolean fill(int[] nums, int mask, int cur, int target, boolean[] dead) {
    int n = nums.length;
    if (mask == (1 << n) - 1) return true;
    if (dead[mask]) return false;
    for (int i = 0; i < n; i++) {
        if ((mask & (1 << i)) != 0 || cur + nums[i] > target) continue;
        int next = cur + nums[i] == target ? 0 : cur + nums[i]; // a full bucket closes and a new one opens
        if (fill(nums, mask | (1 << i), next, target, dead)) return true;
    }
    dead[mask] = true;
    return false;
}

// Method 4, subset DP: dp[mask] = load of the open bucket, -1 if impossible.
static boolean subsetDp(int[] nums, int k) {
    int total = Arrays.stream(nums).sum();
    if (total % k != 0) return false;
    int target = total / k, n = nums.length;
    int[] dp = new int[1 << n];
    Arrays.fill(dp, -1);
    dp[0] = 0;
    for (int mask = 0; mask < (1 << n); mask++) {
        if (dp[mask] < 0) continue;
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) != 0) continue;
            int s = dp[mask] + nums[i];
            if (s <= target) dp[mask | (1 << i)] = s % target;
        }
    }
    return dp[(1 << n) - 1] == 0;
}
```

```js
let nodes = 0; // counts nodes (one recursive call, or one reachable DP mask), only to compare the methods

// Method 1, naive bucket filling: take the numbers in turn and try every bucket with room. Worst case k^n branches.
function naive(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const load = new Array(k).fill(0);
  const place = (i) => {
    nodes++;
    // Out of numbers and no bucket went over target: the total is k·target, so every bucket is exactly target.
    if (i === nums.length) return true;
    for (let b = 0; b < k; b++) {
      if (load[b] + nums[i] > target) continue;
      load[b] += nums[i];
      if (place(i + 1)) return true;
      load[b] -= nums[i]; // undo the choice
    }
    return false;
  };
  return place(0);
}

// Method 2, bucket filling with pruning: largest numbers first, skip buckets with a repeated load, try only one empty bucket.
function pruned(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const sorted = [...nums].sort((a, b) => b - a); // descending; sort() with no argument compares as strings
  if (sorted[0] > target) return false;
  const load = new Array(k).fill(0);
  const place = (i) => {
    nodes++;
    if (i === sorted.length) return true;
    const x = sorted[i];
    for (let b = 0; b < k; b++) {
      if (load[b] + x > target) continue;
      if (b > 0 && load[b] === load[b - 1]) continue; // same load as the previous bucket: an identical branch was already tried
      load[b] += x;
      if (place(i + 1)) return true;
      load[b] -= x;
      if (load[b] === 0) break; // an empty bucket just failed: every other empty bucket fails too
    }
    return false;
  };
  return place(0);
}

// Method 3, fill one bucket at a time over a "which numbers are used" mask, remembering masks known to be dead ends.
function byMask(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  if (Math.max(...nums) > target) return false;
  const n = nums.length;
  const full = (1 << n) - 1;
  const dead = new Uint8Array(1 << n); // dead[mask] = 1: no partition can be finished from this mask
  // cur is the load of the bucket being filled; it always equals sum(mask) % target, so the mask alone is a valid memo key.
  const fill = (mask, cur) => {
    nodes++;
    if (mask === full) return true;
    if (dead[mask]) return false;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i) || cur + nums[i] > target) continue;
      const next = cur + nums[i] === target ? 0 : cur + nums[i]; // a full bucket closes and a new one opens
      if (fill(mask | (1 << i), next)) return true;
    }
    dead[mask] = 1;
    return false;
  };
  return fill(0, 0);
}

// Method 4, subset DP: dp[mask] = load of the open bucket after placing exactly the numbers in mask, -1 if impossible.
function subsetDp(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false;
  const target = total / k;
  const n = nums.length;
  const dp = new Int32Array(1 << n).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (dp[mask] < 0) continue;
    nodes++; // count reachable masks
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      const s = dp[mask] + nums[i];
      if (s > target) continue;
      dp[mask | (1 << i)] = s % target; // exactly target closes the bucket, the new open load is 0
    }
  }
  return dp[(1 << n) - 1] === 0;
}
```

```php
// Method 1, naive bucket filling: take the numbers in turn and try every bucket with room. Worst case k^n branches.
function naive(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    $load = array_fill(0, $k, 0);
    $place = function (int $i) use (&$place, &$load, $nums, $k, $target): bool {
        // Out of numbers and no bucket went over target: the total is k·target, so every bucket equals target.
        if ($i === count($nums)) return true;
        for ($b = 0; $b < $k; $b++) {
            if ($load[$b] + $nums[$i] > $target) continue;
            $load[$b] += $nums[$i];
            if ($place($i + 1)) return true;
            $load[$b] -= $nums[$i]; // undo the choice
        }
        return false;
    };
    return $place(0);
}

// Method 2, bucket filling with pruning: largest numbers first, skip buckets with a repeated load, try only one empty bucket.
function pruned(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    rsort($nums); // PHP arrays are passed by value, sorting here leaves the caller's array alone
    if ($nums[0] > $target) return false;
    $load = array_fill(0, $k, 0);
    $place = function (int $i) use (&$place, &$load, $nums, $k, $target): bool {
        if ($i === count($nums)) return true;
        $x = $nums[$i];
        for ($b = 0; $b < $k; $b++) {
            if ($load[$b] + $x > $target) continue;
            if ($b > 0 && $load[$b] === $load[$b - 1]) continue; // same load as the previous bucket: an identical branch was already tried
            $load[$b] += $x;
            if ($place($i + 1)) return true;
            $load[$b] -= $x;
            if ($load[$b] === 0) break; // an empty bucket just failed: every other empty bucket fails too
        }
        return false;
    };
    return $place(0);
}

// Method 3, fill one bucket at a time over a "which numbers are used" mask, remembering masks known to be dead ends.
function byMask(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    if (max($nums) > $target) return false;
    $n = count($nums);
    $full = (1 << $n) - 1;
    $dead = [];
    // cur always equals sum(mask) % target, so the mask alone is a valid memo key.
    $fill = function (int $mask, int $cur) use (&$fill, &$dead, $nums, $n, $full, $target): bool {
        if ($mask === $full) return true;
        if (isset($dead[$mask])) return false;
        for ($i = 0; $i < $n; $i++) {
            if (($mask & (1 << $i)) || $cur + $nums[$i] > $target) continue;
            $next = $cur + $nums[$i] === $target ? 0 : $cur + $nums[$i]; // a full bucket closes and a new one opens
            if ($fill($mask | (1 << $i), $next)) return true;
        }
        $dead[$mask] = true;
        return false;
    };
    return $fill(0, 0);
}

// Method 4, subset DP: dp[mask] = load of the open bucket, -1 if impossible.
function subsetDp(array $nums, int $k): bool {
    $total = array_sum($nums);
    if ($total % $k !== 0) return false;
    $target = intdiv($total, $k);
    $n = count($nums);
    $dp = array_fill(0, 1 << $n, -1);
    $dp[0] = 0;
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        if ($dp[$mask] < 0) continue;
        for ($i = 0; $i < $n; $i++) {
            if ($mask & (1 << $i)) continue;
            $s = $dp[$mask] + $nums[$i];
            if ($s <= $target) $dp[$mask | (1 << $i)] = $s % $target;
        }
    }
    return $dp[(1 << $n) - 1] === 0;
}
```

```rust
// Method 1, naive bucket filling: take the numbers in turn and try every bucket with room. Worst case k^n branches.
fn naive(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    fn place(nums: &[i32], i: usize, load: &mut [i32], target: i32) -> bool {
        // Out of numbers and no bucket went over target: the total is k·target, so every bucket equals target.
        if i == nums.len() {
            return true;
        }
        for b in 0..load.len() {
            if load[b] + nums[i] > target {
                continue;
            }
            load[b] += nums[i];
            if place(nums, i + 1, load, target) {
                return true;
            }
            load[b] -= nums[i]; // undo the choice
        }
        false
    }
    place(nums, 0, &mut vec![0; k], total / k as i32)
}

// Method 2, bucket filling with pruning: largest numbers first, skip buckets with a repeated load, try only one empty bucket.
fn pruned(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    let target = total / k as i32;
    let mut xs = nums.to_vec(); // nums is a borrowed &[i32]; to sort it, copy it into its own Vec
    xs.sort_unstable_by(|a, b| b.cmp(a));
    if xs[0] > target {
        return false;
    }
    fn place(xs: &[i32], i: usize, load: &mut [i32], target: i32) -> bool {
        if i == xs.len() {
            return true;
        }
        let x = xs[i];
        for b in 0..load.len() {
            if load[b] + x > target {
                continue;
            }
            if b > 0 && load[b] == load[b - 1] {
                continue; // same load as the previous bucket: an identical branch was already tried
            }
            load[b] += x;
            if place(xs, i + 1, load, target) {
                return true;
            }
            load[b] -= x;
            if load[b] == 0 {
                break; // an empty bucket just failed: every other empty bucket fails too
            }
        }
        false
    }
    place(&xs, 0, &mut vec![0; k], target)
}

// Method 3, fill one bucket at a time over a "which numbers are used" mask, remembering masks known to be dead ends.
fn by_mask(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    let target = total / k as i32;
    if *nums.iter().max().unwrap() > target {
        return false;
    }
    // cur always equals sum(mask) % target, so the mask alone is a valid memo key.
    fn fill(nums: &[i32], mask: usize, cur: i32, target: i32, dead: &mut [bool]) -> bool {
        let n = nums.len();
        if mask == (1 << n) - 1 {
            return true;
        }
        if dead[mask] {
            return false;
        }
        for i in 0..n {
            if mask & (1 << i) != 0 || cur + nums[i] > target {
                continue;
            }
            let next = if cur + nums[i] == target { 0 } else { cur + nums[i] };
            if fill(nums, mask | (1 << i), next, target, dead) {
                return true;
            }
        }
        dead[mask] = true;
        false
    }
    fill(nums, 0, 0, target, &mut vec![false; 1 << nums.len()])
}

// Method 4, subset DP: dp[mask] = load of the open bucket, -1 if impossible.
fn subset_dp(nums: &[i32], k: usize) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k as i32 != 0 {
        return false;
    }
    let target = total / k as i32;
    let n = nums.len();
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
            let s = dp[mask] + nums[i];
            if s <= target {
                dp[mask | (1 << i)] = s % target;
            }
        }
    }
    dp[(1 << n) - 1] == 0
}
```

```text
$ node solution.ts
[10, 9, 2].sort() gives [10,2,9]; sort((a, b) => b - a) gives [10,9,2]
n = 12, k = 4: naive false, 291169 nodes, 11.6 ms; pruned false, 1988 nodes, 0.1 ms; mask + memo false, 2763 nodes, 0.2 ms; subset DP false, 971 nodes, 0.1 ms
n = 16, k = 4: pruned false, 199711 nodes, 5.9 ms; mask + memo false, 6136 nodes, 0.2 ms; subset DP false, 1719 nodes, 0.2 ms
18/18 cases passed
```
*(Output labels translated; the files themselves print Vietnamese.)*

The JavaScript version prints the same four lines (the milliseconds change from run to run, the node counts do not). Python, Go, Java, PHP and Rust do not count nodes and print only `18/18 cases passed`.

## Misconceptions and common traps

- **Greedy: put it in the lightest bucket.** The `[3, 3, 2, 2, 2]`, k = 2 example above shows it fails. To be sure you have to search or walk the subsets.
- **Forgetting the two early rejects.** Without checking `sum % k`, `target` gets truncated and the algorithm can return a wrong `true`; without checking the largest number, approach 2 is still correct but does useless work.
- **Stopping at an empty bucket before trying it.** The "only one empty bucket" rule means try the **first** empty bucket, and stop if it fails. Write `if (load[b] === 0) break` **before** putting the number in and no empty bucket is ever tried, so every instance returns `false`.
- **JavaScript: `sort()` without an argument compares as strings.** `[10, 9, 2].sort()` gives `[10, 2, 9]`, and the TypeScript file prints exactly that line. Pass `(a, b) => b - a`. Without a proper sort the algorithm still returns the right answer and only loses the benefit of largest-first ordering, so tests do not reveal this bug.
- **Java: `Arrays.sort(int[])` sorts only ascending.** There is no comparator for primitive arrays; either reverse the array after sorting, as the Java version above does, or iterate from the end.
- **Go and Rust: sorting the caller's array.** In Go, `slices.Sort(nums)` sorts in place on the backing array the caller's slice also points to; in Rust a borrowed `&[i32]` cannot be sorted, so you need `to_vec()`. The Go version uses `slices.Clone`. PHP is the other way round: arrays are passed by value, so `rsort` inside the function does not affect the caller.
- **`1 << n` and memory.** With n = 16, `1 << 16 = 65,536` entries is small. But subset DP doubles its memory every time n grows by 1; at n = 30 that is 10⁹ entries. The n ≤ 16 limit is why approaches 3 and 4 are usable.
- **PHP: recursion and Xdebug.** The recursion here goes only 16 levels deep, but under Xdebug every call is much slower, and Xdebug stops the program when recursion goes past 512 levels. Run with `php -d xdebug.mode=off`.

## Self-check questions

> [!question]- `[4, 4, 4, 6, 6]` with k = 3: what is returned, and which early reject catches it?
> Sum 24, target 8. No number is larger than 8 and 24 is divisible by 3, so neither early reject catches it. Each 6 needs exactly 2 more and there is no 2, so the two buckets holding a 6 can never fill up: the answer is `false`, and only a search finds that out.

> [!question]- Why does approach 3 need only `mask` as the memo key, and not `cur` as well?
> Every closed bucket has a load of exactly `target`, so the load of the bucket being filled is the remainder: `cur = sum(mask) % target`. Two paths that reach the same `mask` always have the same `cur`.

> [!question]- Drop the "skip a repeated load" rule but keep "only one empty bucket": is the result still correct?
> Still correct: both rules only skip branches for which an identical branch was already tried. Dropping either one only costs extra nodes, it does not change the answer.

> [!question]- When would I pick subset DP over pruned backtracking?
> When I need a predictable cost: DP always takes n · 2ⁿ steps, regardless of the data. Pruned backtracking is often faster on "yes" instances because it finds a solution early, but a hard "no" instance can make it visit a great many nodes, like the 16-number instance above.

> [!question]- What if the problem allowed n = 40?
> 2⁴⁰ masks is too many for approaches 3 and 4. What remains is pruned backtracking, possibly with stronger bounds; no polynomial algorithm is known for the general partition problem.

## References

- [LeetCode 698: Partition to K Equal Sum Subsets](https://leetcode.com/problems/partition-to-k-equal-sum-subsets/)
- [MDN: `Array.prototype.sort`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort): without a compare function, the elements are converted to strings and then compared.
- [Java SE 21: `Arrays.sort(int[])`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#sort(int%5B%5D)): sorts into ascending order.
- [Go: `slices.Clone`](https://pkg.go.dev/slices#Clone)
- [PHP manual: `rsort`](https://www.php.net/manual/en/function.rsort.php)
