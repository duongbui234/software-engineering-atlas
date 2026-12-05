---
title: "Last Stone Weight II"
description: "Smashing stones is really splitting them into a plus group and a minus group, so the smallest last stone is a 0/1 subset-sum problem aimed at half the total."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, knapsack]
type: problem
level: intermediate
draft: false
lang: en
lc: 1049
sources:
  - https://leetcode.com/problems/last-stone-weight-ii/
  - https://en.wikipedia.org/wiki/Partition_problem
  - https://en.wikipedia.org/wiki/Subset_sum_problem
---

> [!tldr] Quick read
> - Each smash of two stones x ≤ y leaves y − x. Traced back to the start, the last stone always equals the |signed sum| of the original stones, with each stone carrying + or −. Every way of splitting the stones into two groups is also reachable by some smashing order.
> - So the answer is S − 2·best, where best is the largest subset sum not above ⌊S/2⌋. That is a [[en/concepts/zero-one-knapsack|0/1 knapsack]] that only asks "is it reachable", in the same family as [[en/problems/partition-equal-subset-sum|Partition Equal Subset Sum]].
> - Trying every sign sequence costs O(2ⁿ⁻¹): about 4.9 seconds for 30 stones. The knapsack table needs about 30 · 1,500 steps and runs in under 0.1 ms.
> - Smashing the two heaviest stones, as in problem 1046, is wrong: on `[3, 3, 2, 2, 2]` it leaves 2, while the answer is 0.

> [!info] Context
> This is LeetCode 1049 (Medium) at [[en/posts/2026-11-27-neetcode-knapsack|station DP-03: Knapsack and Coin Change]] on **the NeetCode Line: Dynamic Programming**. [[en/problems/last-stone-weight|Last Stone Weight]] simulates each smash with a heap. Version II lets me choose the smashing order, so simulation no longer works, and the solution comes from a reduction like the one in [[en/problems/target-sum|Target Sum]]. All you need is arrays and loops.

> [!abstract]- Quick glossary for this post (click to open)
> - A **signed sum** adds up the stones after giving each one a + or − sign, for example +10 − 4 − 3 = 3.
> - A **subset sum** is the total of a group of stones picked from the array, each stone used at most once.
> - A **0/1 knapsack** here is a table `can[s]` that answers "does some subset sum to exactly s", updated one stone at a time. See [[en/concepts/knapsack-state|Knapsack State]].
> - A **bitset** is one very long integer whose bit s is 1 when sum s is reachable.

## Picture it first: a tug of war

Each stone is a player in a tug of war, and I get to put every player on one of two teams. Two players from opposite teams face off: the weaker one drops out, and the stronger one stays with the leftover strength. When one team runs out of players, the strength left on the other team is exactly the difference between the two teams at the start. To make that difference as small as possible, I build the weaker team as close to half the total strength as I can.

| Everyday life | Concept |
|---|---|
| Putting each player on one of two teams | giving each stone a + or − sign |
| Two players from opposite teams face off, the stronger keeps the rest | one smash, the stone y − x stays on the heavier stone's side |
| The winning team's leftover strength once the other team is empty | last stone = \|signed sum\| |
| The weaker team as close to ⌊S/2⌋ as possible | best: largest subset sum ≤ ⌊S/2⌋ |
| A notebook saying "the weaker team can weigh exactly s" | `can[s]`, or bit s of the bitset |

```mermaid
flowchart TB
  A["Stones 3, 3, 2, 2, 2<br/>total S = 12"]
  B["Team + : 3, 3 (strength 6)<br/>Team − : 2, 2, 2 (strength 6)"]
  C["3 vs 2: 1 left on team +<br/>3 vs 2: 1 left on team +"]
  D["1 vs 2: 1 left on team −<br/>1 vs 1: both gone"]
  E["No stones left<br/>last stone = 6 − 6 = 0"]
  A --> B --> C --> D --> E
```

## The problem: the smallest last stone possible

The array `stones` holds 1 to 30 stones, each weighing 1 to 100. Each turn picks any two stones x ≤ y and smashes them: if x = y both disappear, otherwise one stone of weight y − x remains. Repeat until at most one stone is left. Return the smallest possible weight of that stone, or 0 if none is left.

Take `[10, 4, 3]`: smash 10 with 4 to get 6, then 6 with 3 to get 3. No order gives less than 3, because the total 17 is odd and the closest two groups are {10} and {4, 3}. The original problem is [LeetCode 1049](https://leetcode.com/problems/last-stone-weight-ii/).

I used to think smashing the two heaviest stones, as in problem 1046, was enough. On `[3, 3, 2, 2, 2]` that smashes 3 with 3 first, leaves three stones of 2, and ends with one stone of 2. Splitting into {3, 3} and {2, 2, 2} gives 0. The order matters, and there are far too many orders to try them all.

## How it works

### Why smashing stones is assigning signs

**Every result is a signed sum.** At the start each stone is itself, a signed sum of a group holding just that stone. Suppose two stones x ≤ y are signed sums of two disjoint groups. The new stone y − x is a sum over both groups, with every sign in x's group flipped. So at the end, the last stone (or 0) always equals |Σ ±sᵢ| for some choice of signs. The answer therefore cannot be smaller than D, the smallest difference between two groups when the stones are split.

**The difference D is always reachable.** Take a split with difference D, where group A is heavier than group B. Smash a stone of A against a stone of B: the leftover stays on the heavier stone's side, so sum(A) − sum(B) does not change. Repeat until B has no stones left, at which point A weighs exactly D. If A still has two or more stones, each stone a is lighter than D. Moving that stone a to B gives a difference |D − 2a| < D. Stone a is a signed sum of some original stones, so moving a means flipping the signs of that group, which gives an original split better than D. That is a contradiction, so A ends with at most one stone, of weight D.

Together: the answer = D = S − 2·best, where best is the largest subset sum not above ⌊S/2⌋. This is exactly the [[en/concepts/signed-subset-sum|Signed Subset-Sum Reduction]] of Target Sum. The difference is that Target Sum counts the ways to hit a fixed target, while this problem looks for the target closest to ⌊S/2⌋.

### Approach 1: try every sign sequence

Recursion gives each stone + or − and keeps the smallest |sum|. Flipping every sign leaves |sum| unchanged, so the first stone always carries +, which leaves 2ⁿ⁻¹ leaves. Time O(2ⁿ⁻¹), memory O(n) for the call stack. For 30 stones that is 2²⁹ ≈ 5.4 · 10⁸ leaves. This approach only serves as a reference on small arrays.

### Approach 2: 0/1 knapsack up to half the total

`can[s]` says whether some subset sums to exactly s, for 0 ≤ s ≤ ⌊S/2⌋. At the start only `can[0]` is true (the empty group). For each stone x, walk s **from ⌊S/2⌋ down to x** and set `can[s]` when `can[s − x]` is true. Walking downward means `can[s − x]` still holds its value from before x was added, so each stone is used at most once. The reason is in [[en/concepts/knapsack-update-order|Knapsack Update Order]]. At the end, best is the largest s with `can[s]`, and the answer is S − 2·best.

For `[10, 4, 3]`, S = 17 and ⌊S/2⌋ = 8:

```mermaid
flowchart TB
  A["Start: reachable sums {0}"]
  B["Add 10: above 8, skipped<br/>still {0}"]
  C["Add 4: {0, 4}"]
  D["Add 3: {0, 3, 4, 7}"]
  E["best = 7<br/>answer 17 − 2·7 = 3"]
  A --> B --> C --> D --> E
```

Half the total is enough, because the lighter group never weighs more than ⌊S/2⌋. Time O(n·S/2), at most 30 · 1,500 = 45,000 steps. Memory O(S).

### Approach 3: a bitset

Pack the whole `can` row into a bitset: bit s is set when sum s is reachable. Adding stone x is `bits |= bits << x`: shifting left by x moves each old sum s to s + x, and the OR keeps the sums that skip x. Python has arbitrary-length integers and TypeScript and JavaScript have `BigInt`, so that line can be written directly. Go, Java, Rust and PHP keep an array of words and shift it word by word from the highest index down. Each target word receives the shifted source word in its column plus the overflow from the word below it. Time O(n·S/w) operations on w-bit words, memory O(S/w) words.

### Measured on this machine

`node solution.ts --do`, median of 5 runs, random arrays (Node 24):

| Stones | Try signs | Knapsack | Bitset |
|---|---|---|---|
| 16 | 0.3 ms | 0.011 ms | 0.002 ms |
| 20 | 6.0 ms | 0.016 ms | 0.002 ms |
| 24 | 94.9 ms | 0.029 ms | 0.003 ms |
| 30 | 4,869 ms (one run) | 0.033 ms | 0.003 ms |

Each extra stone doubles the time for trying signs. The other two barely move, because S is at most 3,000.

## Runnable example

[TypeScript](../code/neetcode-last-stone-weight-ii/solution.ts) · [Python](../code/neetcode-last-stone-weight-ii/solution.py) · [Go](../code/neetcode-last-stone-weight-ii/solution.go) · [Java](../code/neetcode-last-stone-weight-ii/solution.java) · [JavaScript](../code/neetcode-last-stone-weight-ii/solution.js) · [PHP](../code/neetcode-last-stone-weight-ii/solution.php) · [Rust](../code/neetcode-last-stone-weight-ii/solution.rs)

Each file runs 10 cases. The eight fixed cases include a single stone, two equal stones, the greedy counterexample `[3, 3, 2, 2, 2]` and 30 stones of weight 100; trying signs only runs when the array has at most 20 stones. Case nine generates 300 random arrays of up to 16 stones and requires all three approaches to agree. Case ten generates 200 arrays of exactly 30 stones and requires the knapsack to agree with the bitset. The random numbers come from a Park–Miller generator, the same in every language.

```ts
// Approach 1: try every sign sequence. The first stone keeps +, since flipping every sign leaves |sum| unchanged.
function bySigns(stones: number[]): number {
  let best = Infinity
  const go = (i: number, sum: number): void => {
    if (i === stones.length) {
      best = Math.min(best, Math.abs(sum))
      return
    }
    go(i + 1, sum + stones[i])
    go(i + 1, sum - stones[i])
  }
  go(1, stones[0])
  return best
}

// Approach 2: 0/1 knapsack. can[s] = some subset sums to exactly s, for s ≤ ⌊S/2⌋.
function byKnapsack(stones: number[]): number {
  const total = stones.reduce((a, b) => a + b, 0)
  const half = Math.floor(total / 2)
  const can = new Array<boolean>(half + 1).fill(false)
  can[0] = true
  for (const x of stones) {
    for (let s = half; s >= x; s--) {
      if (can[s - x]) can[s] = true // go downward: each stone is used at most once
    }
  }
  let best = half
  while (!can[best]) best--
  return total - 2 * best
}

// Approach 3: bit s is set when sum s is reachable. Shifting left by x, then OR, adds stone x to every old sum.
function byBitset(stones: number[]): number {
  const total = stones.reduce((a, b) => a + b, 0)
  const half = Math.floor(total / 2)
  let bits = 1n
  for (const x of stones) bits |= bits << BigInt(x)
  const low = bits & ((1n << BigInt(half + 1)) - 1n) // keep only sums ≤ half
  const best = low.toString(2).length - 1 // position of the highest bit
  return total - 2 * best
}
```

```python
# Approach 1: try every sign sequence. The first stone keeps +, since flipping every sign leaves |sum| unchanged.
def by_signs(stones: list[int]) -> int:
    best = float("inf")

    def go(i: int, total: int) -> None:
        nonlocal best
        if i == len(stones):
            best = min(best, abs(total))
            return
        go(i + 1, total + stones[i])
        go(i + 1, total - stones[i])

    go(1, stones[0])
    return int(best)


# Approach 2: 0/1 knapsack. can[s] = some subset sums to exactly s, for s ≤ ⌊S/2⌋.
def by_knapsack(stones: list[int]) -> int:
    total = sum(stones)
    half = total // 2
    can = [False] * (half + 1)
    can[0] = True
    for x in stones:
        for s in range(half, x - 1, -1):  # go downward: each stone is used at most once
            if can[s - x]:
                can[s] = True
    best = max(s for s in range(half + 1) if can[s])
    return total - 2 * best


# Approach 3: Python ints have arbitrary length, so one int serves as the bitset.
def by_bitset(stones: list[int]) -> int:
    total = sum(stones)
    half = total // 2
    bits = 1
    for x in stones:
        bits |= bits << x
    low = bits & ((1 << (half + 1)) - 1)  # keep only sums ≤ half
    best = low.bit_length() - 1  # position of the highest bit
    return total - 2 * best
```

```go
// Approach 1: try every sign sequence. The first stone keeps +, since flipping every sign leaves |sum| unchanged.
func bySigns(stones []int) int {
	best := 1 << 30
	var goFrom func(i, sum int)
	goFrom = func(i, sum int) {
		if i == len(stones) {
			if sum < 0 {
				sum = -sum
			}
			best = min(best, sum)
			return
		}
		goFrom(i+1, sum+stones[i])
		goFrom(i+1, sum-stones[i])
	}
	goFrom(1, stones[0])
	return best
}

func sumOf(stones []int) int {
	total := 0
	for _, x := range stones {
		total += x
	}
	return total
}

// Approach 2: 0/1 knapsack. can[s] = some subset sums to exactly s, for s ≤ ⌊S/2⌋.
func byKnapsack(stones []int) int {
	total := sumOf(stones)
	half := total / 2
	can := make([]bool, half+1)
	can[0] = true
	for _, x := range stones {
		for s := half; s >= x; s-- { // go downward: each stone is used at most once
			if can[s-x] {
				can[s] = true
			}
		}
	}
	best := half
	for !can[best] {
		best--
	}
	return total - 2*best
}

// Approach 3: an array of 64-bit words. Bit s is set when sum s is reachable; keep only sums ≤ half.
func byBitset(stones []int) int {
	total := sumOf(stones)
	half := total / 2
	bits := make([]uint64, half/64+1)
	bits[0] = 1
	for _, x := range stones {
		q, r := x/64, uint(x%64)
		// Walk from the highest word down so every source word still holds its value from before x.
		for i := len(bits) - 1; i >= q; i-- {
			v := bits[i-q] << r
			if r > 0 && i-q-1 >= 0 {
				v |= bits[i-q-1] >> (64 - r)
			}
			bits[i] |= v
		}
	}
	best := half
	for bits[best/64]>>(best%64)&1 == 0 {
		best--
	}
	return total - 2*best
}
```

```java
// Approach 1: try every sign sequence. The first stone keeps +, since flipping every sign leaves |sum| unchanged.
static int best;

static int bySigns(int[] stones) {
    best = Integer.MAX_VALUE;
    go(stones, 1, stones[0]);
    return best;
}

static void go(int[] stones, int i, int sum) {
    if (i == stones.length) {
        best = Math.min(best, Math.abs(sum));
        return;
    }
    go(stones, i + 1, sum + stones[i]);
    go(stones, i + 1, sum - stones[i]);
}

// Approach 2: 0/1 knapsack. can[s] = some subset sums to exactly s, for s ≤ ⌊S/2⌋.
static int byKnapsack(int[] stones) {
    int total = Arrays.stream(stones).sum();
    int half = total / 2;
    boolean[] can = new boolean[half + 1];
    can[0] = true;
    for (int x : stones) {
        for (int s = half; s >= x; s--) { // go downward: each stone is used at most once
            if (can[s - x]) can[s] = true;
        }
    }
    int b = half;
    while (!can[b]) b--;
    return total - 2 * b;
}

// Approach 3: an array of 64-bit longs. Bit s is set when sum s is reachable; keep only sums ≤ half.
static int byBitset(int[] stones) {
    int total = Arrays.stream(stones).sum();
    int half = total / 2;
    long[] bits = new long[half / 64 + 1];
    bits[0] = 1L;
    for (int x : stones) {
        int q = x / 64, r = x % 64;
        // Walk from the highest word down so every source word still holds its value from before x.
        for (int i = bits.length - 1; i >= q; i--) {
            long v = bits[i - q] << r;
            // Skip when r = 0: Java takes the shift count mod 64, so >>> 64 equals >>> 0.
            if (r > 0 && i - q - 1 >= 0) v |= bits[i - q - 1] >>> (64 - r);
            bits[i] |= v;
        }
    }
    int b = half;
    while (((bits[b / 64] >>> (b % 64)) & 1L) == 0) b--;
    return total - 2 * b;
}
```

```javascript
// Approach 1: try every sign sequence. The first stone keeps +, since flipping every sign leaves |sum| unchanged.
function bySigns(stones) {
  let best = Infinity
  const go = (i, sum) => {
    if (i === stones.length) {
      best = Math.min(best, Math.abs(sum))
      return
    }
    go(i + 1, sum + stones[i])
    go(i + 1, sum - stones[i])
  }
  go(1, stones[0])
  return best
}

// Approach 2: 0/1 knapsack. can[s] = some subset sums to exactly s, for s ≤ ⌊S/2⌋.
function byKnapsack(stones) {
  const total = stones.reduce((a, b) => a + b, 0)
  const half = Math.floor(total / 2)
  const can = new Uint8Array(half + 1)
  can[0] = 1
  for (const x of stones) {
    for (let s = half; s >= x; s--) {
      if (can[s - x]) can[s] = 1 // go downward: each stone is used at most once
    }
  }
  let best = half
  while (!can[best]) best--
  return total - 2 * best
}

// Approach 3: a BigInt as the bitset. The << operator on a Number keeps only 32 bits.
function byBitset(stones) {
  const total = stones.reduce((a, b) => a + b, 0)
  const half = Math.floor(total / 2)
  let bits = 1n
  for (const x of stones) bits |= bits << BigInt(x)
  const low = bits & ((1n << BigInt(half + 1)) - 1n) // keep only sums ≤ half
  const best = low.toString(2).length - 1 // position of the highest bit
  return total - 2 * best
}
```

```php
// Approach 1: try every sign sequence. The first stone keeps +, since flipping every sign leaves |sum| unchanged.
function bySigns(array $stones): int
{
    $best = PHP_INT_MAX;
    $go = function (int $i, int $sum) use (&$go, &$best, $stones): void {
        if ($i === count($stones)) {
            $best = min($best, abs($sum));
            return;
        }
        $go($i + 1, $sum + $stones[$i]);
        $go($i + 1, $sum - $stones[$i]);
    };
    $go(1, $stones[0]);
    return $best;
}

// Approach 2: 0/1 knapsack. $can[s] = some subset sums to exactly s, for s ≤ ⌊S/2⌋.
function byKnapsack(array $stones): int
{
    $total = array_sum($stones);
    $half = intdiv($total, 2);
    $can = array_fill(0, $half + 1, false);
    $can[0] = true;
    foreach ($stones as $x) {
        for ($s = $half; $s >= $x; $s--) { // go downward: each stone is used at most once
            if ($can[$s - $x]) $can[$s] = true;
        }
    }
    $best = $half;
    while (!$can[$best]) $best--;
    return $total - 2 * $best;
}

// Approach 3: 32-bit words inside PHP's 64-bit ints, so a left shift never reaches the sign bit.
function byBitset(array $stones): int
{
    $total = array_sum($stones);
    $half = intdiv($total, 2);
    $bits = array_fill(0, intdiv($half, 32) + 1, 0);
    $bits[0] = 1;
    $mask = 0xFFFFFFFF;
    foreach ($stones as $x) {
        $q = intdiv($x, 32);
        $r = $x % 32;
        // Walk from the highest word down so every source word still holds its value from before x.
        for ($i = count($bits) - 1; $i >= $q; $i--) {
            $v = ($bits[$i - $q] << $r) & $mask;
            if ($r > 0 && $i - $q - 1 >= 0) $v |= $bits[$i - $q - 1] >> (32 - $r);
            $bits[$i] |= $v;
        }
    }
    $best = $half;
    while ((($bits[intdiv($best, 32)] >> ($best % 32)) & 1) === 0) $best--;
    return $total - 2 * $best;
}
```

```rust
// Approach 1: try every sign sequence. The first stone keeps +, since flipping every sign leaves |sum| unchanged.
fn by_signs(stones: &[i32]) -> i32 {
    fn go(stones: &[i32], i: usize, sum: i32, best: &mut i32) {
        if i == stones.len() {
            *best = (*best).min(sum.abs());
            return;
        }
        go(stones, i + 1, sum + stones[i], best);
        go(stones, i + 1, sum - stones[i], best);
    }
    let mut best = i32::MAX;
    go(stones, 1, stones[0], &mut best);
    best
}

// Approach 2: 0/1 knapsack. can[s] = some subset sums to exactly s, for s ≤ ⌊S/2⌋.
fn by_knapsack(stones: &[i32]) -> i32 {
    let total: i32 = stones.iter().sum();
    let half = (total / 2) as usize;
    let mut can = vec![false; half + 1];
    can[0] = true;
    for &x in stones {
        let x = x as usize;
        // go downward: each stone is used at most once
        for s in (x..=half).rev() {
            if can[s - x] {
                can[s] = true;
            }
        }
    }
    let best = (0..=half).rev().find(|&s| can[s]).unwrap();
    total - 2 * best as i32
}

// Approach 3: a Vec<u64>. Bit s is set when sum s is reachable; keep only sums ≤ half.
fn by_bitset(stones: &[i32]) -> i32 {
    let total: i32 = stones.iter().sum();
    let half = (total / 2) as usize;
    let mut bits = vec![0u64; half / 64 + 1];
    bits[0] = 1;
    for &x in stones {
        let (q, r) = (x as usize / 64, x as u32 % 64);
        // Walk from the highest word down so every source word still holds its value from before x.
        for i in (q..bits.len()).rev() {
            let mut v = bits[i - q] << r;
            // Skip when r = 0: shifting a u64 by exactly 64 panics in a debug build.
            if r > 0 && i > q {
                v |= bits[i - q - 1] >> (64 - r);
            }
            bits[i] |= v;
        }
    }
    let best = (0..=half).rev().find(|&s| bits[s / 64] >> (s % 64) & 1 == 1).unwrap();
    total - 2 * best as i32
}
```

```text
10/10 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

All seven files print the same line. The Rust version also passes when compiled without `-O`, that is, with overflow and shift-overflow checks on.

## Misconceptions and common traps

- **Greedy simulation as in problem 1046.** Smashing the two heaviest stones is one particular order, not the best one. `[3, 3, 2, 2, 2]` gives 2 that way, while the right answer is 0.
- **Returning best instead of S − 2·best.** best is the strength of the lighter team. The last stone is the difference between the teams: (S − best) − best.
- **Walking s upward.** Then `can[s − x]` may have just been set by the same stone x, so one stone gets used many times. That is an [[en/concepts/unbounded-knapsack|unbounded knapsack]], which is wrong here. On `[1, 7]` the stone 1 sets `can[1]`, `can[2]`, `can[3]` and `can[4]` in turn, and the table returns 0 instead of 6.
- **A table up to S, then searching near S/2.** Still correct, but it doubles the memory. The lighter group is always ≤ ⌊S/2⌋, so stopping there is enough.
- **TypeScript, JavaScript: shifting a Number.** `<<` converts to a signed 32-bit integer: `1 << 31` gives −2147483648 and `1 << 32` gives 1. A `BigInt` is needed, and mixing `1n << 3` with a Number throws `TypeError`, so write `BigInt(x)`.
- **Java: shifting by exactly 64.** Java keeps only the low 6 bits of the shift count for a `long`, so `x >>> 64` equals `x`, not 0. When x is a multiple of 64, the overflow from the word below must be skipped with the `r > 0` check. Use `>>>`, not `>>`, because `>>` drags the sign bit down.
- **Rust: shifting by exactly 64.** `u64 >> 64` panics in a debug build ("attempt to shift right with overflow"). A `-O` build skips the check, but the result cannot be trusted. The same `r > 0` check applies.
- **PHP: the sign bit.** PHP ints are signed 64-bit: `1 << 63` is negative, and `>>` drags the sign bit down. The PHP version uses 32-bit words masked with `0xFFFFFFFF`, so every word stays non-negative.

## Self-check questions

> [!question]- Why can the last stone never be lighter than the best difference between two groups?
> Every current stone is a signed sum of a group of original stones, and a smash keeps that true. The last stone is therefore the |signed sum| of all stones, that is, the difference of some split. It cannot be smaller than the smallest difference.

> [!question]- What is the answer for `[6, 6, 5]`, and where does the `can` table end up?
> S = 17, ⌊S/2⌋ = 8. Adding 6 gives {0, 6}; adding the second 6 still gives {0, 6}, since 12 > 8; adding 5 gives {0, 5, 6}. best = 6, answer 17 − 12 = 5: smash 6 with 6 and the stone 5 is left.

> [!question]- How does this problem differ from Target Sum, even though both use the same reduction?
> Target Sum fixes a target and **counts** the sign sequences that hit it, so its table holds counts. This problem has no fixed target and looks for the subset sum **closest to ⌊S/2⌋**, so its table only needs true or false, which fits in a bitset.

> [!question]- When shifting an array of 64-bit words by hand, why walk the words from the highest index down?
> Target word i reads source words i − q and i − q − 1, both with index ≤ i. Walking down means the source words have not been written yet in this pass, so they still hold the sums from before x. Walking up would use stone x twice, the same bug as walking s upward in the knapsack table.

## References

- [Last Stone Weight II (LeetCode 1049)](https://leetcode.com/problems/last-stone-weight-ii/)
- [Partition problem (Wikipedia)](https://en.wikipedia.org/wiki/Partition_problem)
- [Subset sum problem (Wikipedia)](https://en.wikipedia.org/wiki/Subset_sum_problem)
- Related problems: [[en/problems/partition-equal-subset-sum|Partition Equal Subset Sum]], [[en/problems/target-sum|Target Sum]], [[en/problems/last-stone-weight|Last Stone Weight]].
