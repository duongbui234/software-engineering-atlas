---
title: "Combination Sum IV"
description: "Count the ordered sequences that add up to a target with a DP over sums, the sum loop outside, and intermediate cells that can exceed 64 bits."
date: 2026-12-05T10:00:00+07:00
tags: [algorithms, neetcode, dynamic-programming, knapsack]
type: problem
lc: 377
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/combination-sum-iv/
  - https://leetcode.com/problems/coin-change-ii/
  - https://cses.fi/problemset/task/1635
---

> [!tldr] Quick read
> - The title says "combination", but the problem counts **ordered sequences**: `1 + 2` and `2 + 1` are two different answers.
> - Let `ways[t]` be the number of sequences that add up to `t`. If the **last** number is `x`, the part before it is a sequence adding up to `t − x`, so `ways[t] = Σ ways[t − x]`.
> - The sum loop goes outside and the number loop inside. Swap them as in [[en/problems/coin-change-ii|Coin Change II]] and you count combinations, not sequences.
> - The answer fits in 32 bits, but a cell that never leads to the target can be around 2⁹⁸. Capping each addition at 2³¹ − 1 keeps the answer right in every language.

> [!info] Context
> LeetCode 377 belongs to [[en/posts/2026-11-27-neetcode-knapsack|station DP-03: Knapsack and Coin Change]] on **the NeetCode Dynamic Programming line**. That station compared two loop orders on Coin Change II. This problem takes the other order and shows that it counts something else. You only need arrays, loops and recursion.

> [!abstract]- Quick glossary for this post (click to open)
> - **Ordered sequence**: a list of numbers where position matters, so `[1, 2]` differs from `[2, 1]`.
> - **Combination**: only how many times each number appears. See [[en/concepts/coin-combinations|Coin Combinations]].
> - [[en/concepts/unbounded-knapsack|Unbounded knapsack]]: each item can be reused any number of times.
> - [[en/concepts/memoization|Memoization]]: store a subproblem's answer and read it back next time instead of recomputing it.
> - **Overflow**: a result larger than its number type can hold. Some languages wrap around silently, others stop the program.

## Picture it first: climbing a staircase

A staircase has `t` steps. Each move you jump one of a few given heights, say 1, 2 or 3 steps. How many ways are there to reach the top? Climbing `1` then `2` differs from `2` then `1`, because you stand on a different step in between. That is counting ordered sequences.

| Everyday life | Concept |
|---|---|
| Height of the staircase | `target` |
| The heights you can jump | `nums` |
| One way up, written as the order of moves | An ordered sequence |
| The last move onto the top | The last number `x` |
| Number of ways to reach step `t` | `ways[t]` |
| A step nobody needs still gets a huge count | An intermediate cell overflows |

```mermaid
flowchart TB
  A["Standing on step t"]
  B["Last move has length x"]
  C["Before it, on step t − x"]
  D["Add the ways to reach<br/>every step t − x"]
  A --> B --> C --> D
```

## The problem: count sequences, not sets

You get an array `nums` of 1 to 200 **distinct** positive integers, each from 1 to 1000, and a `target` from 1 to 1000. Each number can be reused. Count the ordered sequences of elements of `nums` whose sum is exactly `target`. The answer is guaranteed to fit in a signed 32-bit integer.

My examples: `nums = [2, 5, 7]`, `target = 10`. Only `2 + 2 + 2 + 2 + 2` and `5 + 5` work, so the answer is 2. With `nums = [3, 4]`, `target = 12`, there are `3 + 3 + 3 + 3` and `4 + 4 + 4`, again 2, because `3·a + 4·b = 12` has two non-negative solutions and each uses a single number. With `nums = [1, 2, 3]`, `target = 4`, there are 7 sequences: `1111`, `112`, `121`, `211`, `22`, `13`, `31`.

The original problem is [LeetCode 377](https://leetcode.com/problems/combination-sum-iv/). It also asks a follow-up: what if `nums` has negative numbers? I answer it in the traps section.

## How it works

### Approach 1: brute force on the first term

Try each `x` as the first term, then count the sequences adding up to `target − x`. When the remainder is 0 there is exactly one sequence (the empty one). The call tree branches `len(nums)` ways at each level and goes `target / min(nums)` levels deep. With `[1, 2, 3]` and target 27, the tree has 8,646,064 leaves, exactly the number of sequences, since each leaf is one sequence.

### Approach 2: memoized recursion

Different branches often reach the same remainder. `1 + 2` and `2 + 1` both leave `target − 3`. Store `count(r)` the first time and read it back later. There are at most `target` distinct remainders, each trying `n` numbers, so it costs `O(target · n)` time and `O(target)` memory, plus a stack up to `target / min(nums)` levels deep.

### Approach 3: table from sum 0 up

Set `ways[0] = 1` (the empty sequence). For each sum `t` from 1 to `target`, add `ways[t − x]` for every `x ≤ t`. The sum is right because every sequence adding up to `t` has **exactly one** last number. Grouping sequences by their last number splits them into disjoint groups, and dropping the last number `x` turns a group into all sequences adding up to `t − x`.

| t | 0 | 1 | 2 | 3 | 4 |
|---|---:|---:|---:|---:|---:|
| `ways[t]` for `[1, 2, 3]` | 1 | 1 | 2 | 4 | 7 |
| how | empty sequence | `w0` | `w1 + w0` | `w2 + w1 + w0` | `w3 + w2 + w1` |

Time `O(target · n)`, memory `O(target)`. Within the limits that is at most 200,000 additions.

### The order of the two loops decides what is counted

[[en/problems/coin-change-ii|Coin Change II]] uses the same array but puts the number loop outside. Each number is then finished before the next one starts, so a set is built in only one order: the numbers in array order. With the sum loop outside, the last number is free at every sum, so every permutation is counted.

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  A["Same ways array,<br/>ways[0] = 1"]
  B["Numbers outside,<br/>sums inside"]
  C["Counts sets:<br/>2 + 3 = 3 + 2<br/>(Coin Change II)"]
  D["Sums outside,<br/>numbers inside"]
  E["Counts sequences:<br/>2 + 3 ≠ 3 + 2<br/>(this problem)"]
  A --> B --> C
  A --> D --> E
```

For `[2, 3]` and target 5, the Coin Change II order gives 1 and this problem's order gives 2.

### Intermediate cells larger than 64 bits

Take `nums` as the 99 multiples 10, 20, …, 990 plus 111, with target 999. 999 ends in 9, and multiples of 10 never change the last digit, so every sequence needs 111s whose sum ends in 9. Only nine 111s do that, and nine 111s already make 999. The answer is 1.

The table still fills `ways[990]`, the number of sequences of multiples of 10 adding up to 990. That is about 2⁹⁸, more than a 64-bit `long` holds. The TypeScript version counts 302 cells above 2³¹ − 1 in this case.

That huge cell does not break the answer. Every term added into `ways[target]` is non-negative, so each term is at most the answer. Apply the same argument to each term: every cell the target actually reads is at most the answer. Overflowing cells only feed other cells that do not lead to the target. As a result:

- Languages that wrap silently (Java `int`, Go `int`, Rust release builds) still return the right answer, even though the intermediate cells hold garbage.
- Languages that trap overflow stop the program: a Rust debug build reports `attempt to add with overflow`, and C++ on LeetCode reports a signed integer overflow.
- Memoized recursion only visits the remainders the target needs, so it never meets an overflowing cell. In the case above it stores 504 cells and the largest is 1.

I still cap each addition at `L = 2³¹ − 1` in every language. Since the numbers are non-negative, `min(L, min(L, a) + min(L, b)) = min(L, a + b)`, so any cell whose true value is at most `L` keeps its true value. The argument is the same as in Coin Change II.

## Runnable example

The tabs show the memoized recursion and the table. The downloadable files also have the brute force, and each checks 8 cases: 7 small ones (all three approaches compared when the target is at most 20) and the multiples-of-10 case above.

[TypeScript](../code/neetcode-combination-sum-iv/solution.ts) · [Python](../code/neetcode-combination-sum-iv/solution.py) · [Go](../code/neetcode-combination-sum-iv/solution.go) · [Java](../code/neetcode-combination-sum-iv/solution.java) · [JavaScript](../code/neetcode-combination-sum-iv/solution.js) · [PHP](../code/neetcode-combination-sum-iv/solution.php) · [Rust](../code/neetcode-combination-sum-iv/solution.rs)

```ts
// Approach 2: memoized recursion, visiting only the cells the target actually needs.
function countMemo(nums: number[], target: number, seen = new Map<number, number>()): number {
  if (target === 0) return 1
  const cached = seen.get(target)
  if (cached !== undefined) return cached
  let ways = 0
  for (const x of nums) if (x <= target) ways += countMemo(nums, target - x, seen)
  seen.set(target, ways)
  return ways
}

// Approach 3: fill the table up from sum 0. The sum loop is outside, because the last number of a sequence can be any number.
function combinationSum4(nums: number[], target: number): number {
  const ways = Array<number>(target + 1).fill(0)
  ways[0] = 1
  for (let total = 1; total <= target; total++) {
    for (const x of nums) {
      if (x <= total) ways[total] = Math.min(LIMIT, ways[total] + ways[total - x])
    }
  }
  return ways[target]
}
```

```python
# Approach 2: memoized recursion, visiting only the cells the target actually needs.
def count_memo(nums, target, seen=None):
    if seen is None:
        seen = {}
    if target == 0:
        return 1
    if target in seen:
        return seen[target]
    ways = sum(count_memo(nums, target - x, seen) for x in nums if x <= target)
    seen[target] = ways
    return ways

# Approach 3: fill the table up from sum 0. The sum loop is outside, because the last number of a sequence can be any number.
def combination_sum4(nums, target):
    ways = [1] + [0] * target
    for total in range(1, target + 1):
        for x in nums:
            if x <= total:
                ways[total] = min(LIMIT, ways[total] + ways[total - x])
    return ways[target]
```

```go
// Approach 2: memoized recursion, visiting only the cells the target actually needs.
func countMemo(nums []int, target int, seen map[int]int) int {
	if target == 0 {
		return 1
	}
	if v, ok := seen[target]; ok {
		return v
	}
	ways := 0
	for _, x := range nums {
		if x <= target {
			ways += countMemo(nums, target-x, seen)
		}
	}
	seen[target] = ways
	return ways
}

// Approach 3: fill the table up from sum 0. The sum loop is outside, because the last number of a sequence can be any number.
func combinationSum4(nums []int, target int) int {
	ways := make([]int, target+1)
	ways[0] = 1
	for total := 1; total <= target; total++ {
		for _, x := range nums {
			if x <= total {
				ways[total] = min(limit, ways[total]+ways[total-x])
			}
		}
	}
	return ways[target]
}
```

```java
// Approach 2: memoized recursion, visiting only the cells the target actually needs.
static int countMemo(int[] nums, int target, Map<Integer, Integer> seen) {
    if (target == 0) return 1;
    Integer cached = seen.get(target);
    if (cached != null) return cached;
    int ways = 0;
    for (int x : nums) if (x <= target) ways += countMemo(nums, target - x, seen);
    seen.put(target, ways);
    return ways;
}

// Approach 3: fill the table up from sum 0. The sum loop is outside, because the last number of a sequence can be any number.
static int combinationSum4(int[] nums, int target) {
    int[] ways = new int[target + 1];
    ways[0] = 1;
    for (int total = 1; total <= target; total++) {
        for (int x : nums) {
            if (x <= total) {
                ways[total] = (int) Math.min(LIMIT, (long) ways[total] + ways[total - x]);
            }
        }
    }
    return ways[target];
}
```

```js
// Approach 2: memoized recursion, visiting only the cells the target actually needs.
function countMemo(nums, target, seen = new Map()) {
  if (target === 0) return 1
  if (seen.has(target)) return seen.get(target)
  let ways = 0
  for (const x of nums) if (x <= target) ways += countMemo(nums, target - x, seen)
  seen.set(target, ways)
  return ways
}

// Approach 3: fill the table up from sum 0. The sum loop is outside, because the last number of a sequence can be any number.
function combinationSum4(nums, target) {
  const ways = Array(target + 1).fill(0)
  ways[0] = 1
  for (let total = 1; total <= target; total++) {
    for (const x of nums) {
      if (x <= total) ways[total] = Math.min(LIMIT, ways[total] + ways[total - x])
    }
  }
  return ways[target]
}
```

```php
// Approach 2: memoized recursion, visiting only the cells the target actually needs.
function countMemo(array $nums, int $target, array &$seen): int
{
    if ($target === 0) return 1;
    if (isset($seen[$target])) return $seen[$target];
    $ways = 0;
    foreach ($nums as $x) if ($x <= $target) $ways += countMemo($nums, $target - $x, $seen);
    return $seen[$target] = $ways;
}

// Approach 3: fill the table up from sum 0. The sum loop is outside, because the last number of a sequence can be any number.
function combinationSum4(array $nums, int $target): int
{
    $ways = array_fill(0, $target + 1, 0);
    $ways[0] = 1;
    for ($total = 1; $total <= $target; $total++) {
        foreach ($nums as $x) {
            if ($x <= $total) $ways[$total] = min(LIMIT, $ways[$total] + $ways[$total - $x]);
        }
    }
    return $ways[$target];
}
```

```rust
// Approach 2: memoized recursion, visiting only the cells the target actually needs.
fn count_memo(nums: &[i32], target: i32, seen: &mut HashMap<i32, i32>) -> i32 {
    if target == 0 {
        return 1;
    }
    if let Some(&v) = seen.get(&target) {
        return v;
    }
    let mut ways = 0;
    for &x in nums {
        if x <= target {
            ways += count_memo(nums, target - x, seen);
        }
    }
    seen.insert(target, ways);
    ways
}

// Approach 3: fill the table up from sum 0. The sum loop is outside, because the last number of a sequence can be any number.
fn combination_sum4(nums: Vec<i32>, target: i32) -> i32 {
    let t = target as usize;
    let mut ways = vec![0_i32; t + 1];
    ways[0] = 1;
    for total in 1..=t {
        for &x in &nums {
            let x = x as usize;
            if x <= total {
                ways[total] = ways[total].saturating_add(ways[total - x]);
            }
        }
    }
    ways[t]
}
```

The TypeScript version also prints the overflow counts and timings (Node 24, median of 5 runs). The program output stays in Vietnamese: "ca đúng" means "cases passed", "ô vượt" means "cells above", "đệ quy có nhớ" means "memoized recursion", "vét cạn" means "brute force" and "bảng" means "table".

```text
8/8 ca đúng
Bảng đầy đủ: 302 ô vượt 2^31 - 1, ô lớn nhất khoảng 2^98
Đệ quy có nhớ: 504 ô, giá trị lớn nhất 1
[1, 2, 3], đích 27 (8646064 dãy): vét cạn 107.3 ms, bảng 0.001 ms
```

The Python version adds one line about the recursion limit:

```text
8/8 ca đúng
đệ quy có nhớ, [1], đích 1000: RecursionError
```

Go, Java, JavaScript, PHP and Rust print `8/8 ca đúng`. Run with `node solution.ts`, `python3 solution.py`, `go run solution.go`, `java solution.java`, `node solution.js`, `php solution.php` or `rustc --edition 2021 -O solution.rs -o /tmp/c4 && /tmp/c4`.

## Misconceptions and common traps

- **"Combination" means numbers outside.** I used to read the title as counting combinations, but the problem counts sequences. With `[1, 2, 3]` and target 4, the Coin Change II order gives 4, while the right answer is 7.
- **The answer fits in 32 bits, so every cell does.** Wrong: `ways[990]` in the multiples-of-10 case is about 2⁹⁸. Wrapping languages still get the answer right, but a Rust debug build stops with `attempt to add with overflow`. I tried a plain-addition version: the debug build stopped and the `-O` build printed `8/8`. Capping at `2³¹ − 1` or using `saturating_add` is safe in both.
- **Python cannot overflow, so there is nothing to worry about.** Python integers have arbitrary size, so the uncapped table is still right, only slower because it adds big numbers. Python's trap is recursion: with `nums = [1]` and target 1000, the memoized recursion goes 1000 levels deep, and each level takes two frames (the function and the `sum` expression), so it exceeds the default [[en/concepts/recursion-depth-limit|recursion limit]] of 1000. Use the table, or `sys.setrecursionlimit`.
- **JavaScript loses precision on large cells.** `Number` is exact only up to 2⁵³. The 2⁹⁸ cell is rounded, but by the argument above it never feeds the answer. Capping at `2³¹ − 1` keeps every addition below 2³², so nothing loses precision.
- **PHP turns into a float on overflow.** Adding two `int`s past `PHP_INT_MAX` gives a `float`. The version capped at `2³¹ − 1` never gets near that.
- **Negative numbers (the follow-up).** If `nums` has both `1` and `−1`, the sequence `1, −1, 1, −1, …` can grow without limit and keep returning to the same sum, so there are infinitely many sequences. You must bound the length, and the DP cell then needs a length dimension: `ways[k][t]`.

## Self-check questions

> [!question]- For `[2, 3]` and target 5, what do the two loop orders give, and why?
> Sums outside gives 2 (`2 + 3` and `3 + 2`). Numbers outside gives 1, because the number 2 is finished first, so the set {2, 3} is only built as 2 then 3.

> [!question]- Why does an overflowing cell not break `ways[target]` in Java?
> Every term added into `ways[target]` is non-negative, so it is at most the answer, and the argument repeats for every cell the target reads. Overflowing cells only sit on branches that do not lead to the target.

> [!question]- Why does memoized recursion never meet an overflowing cell while the table does?
> The recursion goes down from the target, so it only computes the remainders the target needs. The table fills every sum from 1 to `target`, including sums that do not lead to the target.

> [!question]- What does the DP cell need if `nums` has negative numbers?
> The sequence length (or a maximum number of moves), because without that bound the number of sequences can be infinite.

## References

- [LeetCode 377, the original problem](https://leetcode.com/problems/combination-sum-iv/)
- [LeetCode 518, Coin Change II](https://leetcode.com/problems/coin-change-ii/), same array but counting combinations
- [CSES Coin Combinations I](https://cses.fi/problemset/task/1635), a similar problem counting ordered sequences
