---
title: "Candy"
description: "Give a row of children the fewest candies so that a child rated higher than a neighbor always gets more than that neighbor, using two scans: one for the left neighbor, one for the right."
date: 2026-12-08
tags: [algorithms, neetcode, greedy, array]
type: problem
lc: 135
level: advanced
draft: false
lang: en
sources:
  - https://leetcode.com/problems/candy/
  - https://doc.rust-lang.org/std/primitive.usize.html#method.saturating_sub
  - https://go.dev/ref/spec#The_zero_value
---

> [!tldr] Quick read
> - Every child needs at least 1 candy, and a child rated higher than an **adjacent neighbor** must get more candy than that neighbor. Each rule ties only two adjacent children, but the rules chain along the whole row.
> - Split the rule in two halves. The left-to-right pass handles only the left neighbor: `left[i] = left[i − 1] + 1` when the rating rises, otherwise 1. The right-to-left pass handles the right neighbor symmetrically. The answer at each child is `max(left[i], right[i])`.
> - Those two numbers are **lower bounds** every valid distribution must reach, and their max satisfies both rules. So this greedy is both correct and minimal. O(n) time, O(n) memory.
> - There is a one-pass O(1)-memory version: count the lengths of rising and falling runs, and raise the summit only when the falling run is longer than the rising one.
> - "Fix violations until none are left" is correct but slow: for 20,000 children with falling ratings it makes 20,000 scans and takes 1.6 seconds. Two passes take about 1 ms.

> [!info] Context
> This is LeetCode problem 135, at [[en/posts/2026-11-28-neetcode-greedy-grouping|station MISC-04: Greedy Grouping]] on **the NeetCode Line: Mixed Techniques**. The other problems on this station look for an element forced into exactly one group. Here each child is forced to a minimum candy count from two sides, and the trick is to handle each side separately. You only need arrays and forward and backward loops.

> [!abstract]- Quick glossary for this post (click to open)
> - A [[en/concepts/greedy-choice|greedy choice]] takes the smallest allowed value at each step, with an argument that it never loses the answer.
> - [[en/concepts/two-pass-neighbor-constraints|Two-Pass Neighbor Constraints]] is this problem's technique: rules that look left are handled by a forward pass, rules that look right by a backward pass, and the two are merged with max.
> - [[en/concepts/prefix-and-suffix-products|Prefix and Suffix Products]] is a problem with the same two-pass shape: the forward pass gathers information from the left, the backward pass from the right.
> - A **lower bound** is a number no valid answer can go below.
> - **Rising run, falling run**: a stretch of adjacent children whose ratings strictly increase (or strictly decrease).

## Picture it first: handing out bonuses along a street of shops

A chain of shops sits side by side on one street. At the end of the month the boss hands out bonuses under an odd rule: every shop gets at least one bonus share, and a shop with higher revenue than the **shop right next to it** must get more shares than that shop. Shops two doors apart don't count. The boss wants to hand out as few shares as possible.

The boss walks the street twice. On the way out, at each shop the boss looks only at the shop on the left and writes down "the fewest shares needed to beat the left shop". On the way back, the boss looks only at the shop on the right and writes down the same kind of number. In the end every shop gets the larger of its two notes.

| Everyday life | Concept |
|---|---|
| A row of adjacent shops | The `ratings` array |
| One shop's revenue | `ratings[i]` |
| One shop's bonus shares | `candies[i]` |
| At least one share per shop | `candies[i] ≥ 1` |
| Higher than the shop next door means more shares | The neighbor rule |
| The walk out, looking left only | Forward pass, `left[i]` |
| The walk back, looking right only | Backward pass, `right[i]` |
| Take the larger of the two notes | `max(left[i], right[i])` |

```mermaid
flowchart TB
  A["Every shop starts<br/>with 1 share"]
  B["Walk out, left → right:<br/>beats the left shop,<br/>so left shop + 1"]
  C["Walk back, right → left:<br/>beats the right shop,<br/>so at least right + 1"]
  D["Each shop keeps<br/>the larger note"]
  E["Add up:<br/>fewest total shares"]
  A --> B --> C --> D --> E
```

## The problem: the fewest candies with no one shortchanged

There are n children in a row, 1 ≤ n ≤ 2 · 10⁴. Child i has rating `ratings[i]` from 0 to 2 · 10⁴. Hand out candy so that:
- every child gets at least 1 candy;
- a child whose rating is higher than the child directly to the left or right gets more candy than that child.

Return the smallest total. [Original problem, LeetCode 135](https://leetcode.com/problems/candy/)

Two children with **equal ratings** have no constraint between them. For the row `[1, 2, 3, 3, 1]`, the minimum is `1, 2, 3, 2, 1`, total 9: the two children rated 3 get 3 and 2 candies.

I used to think one left-to-right pass was enough: add one when the rating rises, drop back to 1 when it falls. On `[2, 4, 6, 9, 7, 5, 3, 1]`, that gives `1, 2, 3, 4, 1, 1, 1, 1`. The child rated 7 has 1 candy, the same as the child rated 5 to its right. Wrong. A long falling run forces the children on it, **and the summit too**, to have more candy, and the forward pass can't see that before it walks past.

## How it works

### Approach 1: fix violations until there are none

Give every child 1 candy. Scan left to right: any child rated higher than a neighbor without more candy gets raised to exactly `neighbor's candy + 1`. Repeat until a scan changes nothing.

The result is minimal, because every raise goes only to a level every valid distribution must also reach. But one forward scan carries a falling run's rule only **one step**. A row of n falling ratings needs n scans, each O(n), for O(n²) in total. Memory is O(n).

### Approach 2: two passes, one side each

Split the neighbor rule into two independent halves:
- **Left rule:** if child i is rated higher than child i − 1, it gets more candy.
- **Right rule:** if child i is rated higher than child i + 1, it gets more candy.

The forward pass computes `left[i]`: if `ratings[i] > ratings[i − 1]` then `left[i] = left[i − 1] + 1`, otherwise 1. The backward pass computes `right[i]` symmetrically. The answer is the sum of `max(left[i], right[i])`.

Why it is correct and minimal:
- **Lower bound.** `left[i]` is the length of the rising run that ends at i. A rising run of k children forces candy to grow by at least 1 per step, so the last child on it has at least k candies. Every valid distribution has `candy[i] ≥ left[i]`, and likewise `candy[i] ≥ right[i]`.
- **Satisfies the rules.** If `ratings[i] > ratings[i − 1]`, child i − 1 is not higher than its right neighbor, so `right[i − 1] = 1` and child i − 1 gets `left[i − 1]`. Child i gets at least `left[i] = left[i − 1] + 1`. The left rule holds. The right rule is symmetric.

Each child gets exactly its own lower bound, and those lower bounds satisfy every rule. So the total is the smallest. This is [[en/concepts/two-pass-neighbor-constraints|Two-Pass Neighbor Constraints]]. The code merges the two arrays into one: the backward pass writes `c[i] = max(c[i], c[i + 1] + 1)` over the forward pass's array.

The table below runs on `[2, 4, 6, 9, 7, 5, 3, 1]`:

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| rating | 2 | 4 | 6 | 9 | 7 | 5 | 3 | 1 |
| `left` | 1 | 2 | 3 | 4 | 1 | 1 | 1 | 1 |
| `right` | 1 | 1 | 1 | 5 | 4 | 3 | 2 | 1 |
| candy = max | 1 | 2 | 3 | **5** | 4 | 3 | 2 | 1 |

Total 21. The summit rated 9 gets 5 candies, taken from the longer falling run, not from the rising one.

### Approach 3: one pass, O(1) memory

A run's total candy depends only on its length, so it can be counted on the way. Keep three variables:
- `up`: the number of consecutive rising steps up to the current child;
- `down`: the number of consecutive falling steps up to the current child;
- `peak`: the value of `up` at the summit just passed. The summit currently has `peak + 1` candies.

At each new child:
- **Rating rises:** `up += 1`, and the new child gets `up + 1` candies. Set `peak = up`, `down = 0`.
- **Rating equal:** the new child gets 1 candy. Reset all three variables to 0, because equal neighbors have no constraint.
- **Rating falls:** `down += 1`. The new child at the bottom gets 1 candy, and each of the `down − 1` children before it on the run gets 1 more. That adds `down`. The summit needs 1 more only when `down > peak`, meaning the falling run now demands a higher summit than the rising run gave it.

The code writes that last line as `total += 1 + down − (peak ≥ down ? 1 : 0)`. That expression equals `down + (down > peak ? 1 : 0)`. This pass gives the right total but not each child's candy count.

```mermaid
flowchart TB
  S["2 → 4 → 6 → 9: rising<br/>up = 3, peak = 3, total 10"]
  A["9 → 7: down = 1<br/>+1, total 11"]
  B["7 → 5: down = 2<br/>+2, total 13"]
  C["5 → 3: down = 3<br/>+3, not past peak, total 16"]
  D["3 → 1: down = 4 > peak<br/>+4, summit +1, total 21"]
  S --> A --> B --> C --> D
```

| Approach | Time | Extra memory |
|---|---|---|
| Fix until none are left | O(n²) | O(n) |
| Two passes | O(n) | O(n) |
| One pass counting runs | O(n) | O(1) |

### Measurement: repeated fixing vs two passes

The timing code in `solution.ts` on Node 24, with falling ratings (approach 1's worst case):

| n | Scans by approach 1 | Approach 1 | Two passes |
|---|---|---|---|
| 2,000 | 2,000 | 19.0 ms | 0.06 ms |
| 5,000 | 5,000 | 101.8 ms | 0.11 ms |
| 20,000 | 20,000 | 1,612.7 ms | 1.18 ms |

The number of scans is exactly n, and the time grows with n². At the problem's limit, approach 1 is about 1,400 times slower.

## Runnable example

[TypeScript](../code/neetcode-candy/solution.ts) · [Python](../code/neetcode-candy/solution.py) · [Go](../code/neetcode-candy/solution.go) · [Java](../code/neetcode-candy/solution.java) · [JavaScript](../code/neetcode-candy/solution.js) · [PHP](../code/neetcode-candy/solution.php) · [Rust](../code/neetcode-candy/solution.rs)

```ts
// Approach 1: brute force. Give each child 1 candy, scan left to right and fix every violation
// until a scan changes nothing. Each fix raises a value only to the minimum needed.
function candyBrute(ratings: number[]): number {
    const n = ratings.length
    const c = new Array<number>(n).fill(1)
    let changed = true
    while (changed) {
        changed = false
        for (let i = 0; i < n; i++) {
            if (i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1]) {
                c[i] = c[i - 1] + 1
                changed = true
            }
            if (i < n - 1 && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1]) {
                c[i] = c[i + 1] + 1
                changed = true
            }
        }
    }
    return c.reduce((a, b) => a + b, 0)
}

// Approach 2: two passes. The left → right pass handles the left-neighbor rule,
// the right → left pass handles the right-neighbor rule; keep the max of the two demands.
function candy(ratings: number[]): number {
    const n = ratings.length
    const c = new Array<number>(n).fill(1)
    for (let i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1
    }
    for (let i = n - 2; i >= 0; i--) {
        if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1)
    }
    return c.reduce((a, b) => a + b, 0)
}

// Approach 3: one pass, O(1) memory. Count the rising run (up) and the falling run (down);
// peak remembers the summit height, to know when the falling run is long enough to raise the summit.
function candyOnePass(ratings: number[]): number {
    const n = ratings.length
    if (n === 0) return 0
    let total = 1, up = 0, down = 0, peak = 0
    for (let i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) {
            up++; peak = up; down = 0
            total += 1 + up
        } else if (ratings[i] === ratings[i - 1]) {
            up = 0; down = 0; peak = 0
            total += 1
        } else {
            up = 0; down++
            // the whole falling run goes up by 1; the summit rises only when down exceeds peak
            total += 1 + down - (peak >= down ? 1 : 0)
        }
    }
    return total
}
```

```python
# Approach 1: brute force. Give each child 1 candy, scan left to right and fix every violation
# until a scan changes nothing. Each fix raises a value only to the minimum needed.
def candy_brute(ratings: list[int]) -> int:
    n = len(ratings)
    c = [1] * n
    changed = True
    while changed:
        changed = False
        for i in range(n):
            if i > 0 and ratings[i] > ratings[i - 1] and c[i] <= c[i - 1]:
                c[i] = c[i - 1] + 1
                changed = True
            if i < n - 1 and ratings[i] > ratings[i + 1] and c[i] <= c[i + 1]:
                c[i] = c[i + 1] + 1
                changed = True
    return sum(c)


# Approach 2: two passes. The left → right pass handles the left-neighbor rule,
# the right → left pass handles the right-neighbor rule; keep the max of the two demands.
def candy(ratings: list[int]) -> int:
    n = len(ratings)
    c = [1] * n
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if ratings[i] > ratings[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)


# Approach 3: one pass, O(1) memory. Count the rising run (up) and the falling run (down);
# peak remembers the summit height, to know when the falling run is long enough to raise the summit.
def candy_one_pass(ratings: list[int]) -> int:
    n = len(ratings)
    if n == 0:
        return 0
    total, up, down, peak = 1, 0, 0, 0
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            up += 1
            peak, down = up, 0
            total += 1 + up
        elif ratings[i] == ratings[i - 1]:
            up = down = peak = 0
            total += 1
        else:
            up = 0
            down += 1
            # the whole falling run goes up by 1; the summit rises only when down exceeds peak
            total += 1 + down - (1 if peak >= down else 0)
    return total
```

```go
// Approach 1: brute force. Give each child 1 candy, scan left to right and fix every violation
// until a scan changes nothing. Each fix raises a value only to the minimum needed.
func candyBrute(ratings []int) int {
	n := len(ratings)
	c := make([]int, n)
	for i := range c {
		c[i] = 1
	}
	changed := true
	for changed {
		changed = false
		for i := 0; i < n; i++ {
			if i > 0 && ratings[i] > ratings[i-1] && c[i] <= c[i-1] {
				c[i] = c[i-1] + 1
				changed = true
			}
			if i < n-1 && ratings[i] > ratings[i+1] && c[i] <= c[i+1] {
				c[i] = c[i+1] + 1
				changed = true
			}
		}
	}
	total := 0
	for _, v := range c {
		total += v
	}
	return total
}

// Approach 2: two passes. The left → right pass handles the left-neighbor rule,
// the right → left pass handles the right-neighbor rule; keep the max of the two demands.
func candy(ratings []int) int {
	n := len(ratings)
	c := make([]int, n)
	for i := range c {
		c[i] = 1 // make() gives all zeros, so set 1 by hand
	}
	for i := 1; i < n; i++ {
		if ratings[i] > ratings[i-1] {
			c[i] = c[i-1] + 1
		}
	}
	for i := n - 2; i >= 0; i-- {
		if ratings[i] > ratings[i+1] {
			c[i] = max(c[i], c[i+1]+1)
		}
	}
	total := 0
	for _, v := range c {
		total += v
	}
	return total
}

// Approach 3: one pass, O(1) memory. Count the rising run (up) and the falling run (down);
// peak remembers the summit height, to know when the falling run is long enough to raise the summit.
func candyOnePass(ratings []int) int {
	n := len(ratings)
	if n == 0 {
		return 0
	}
	total, up, down, peak := 1, 0, 0, 0
	for i := 1; i < n; i++ {
		switch {
		case ratings[i] > ratings[i-1]:
			up++
			peak, down = up, 0
			total += 1 + up
		case ratings[i] == ratings[i-1]:
			up, down, peak = 0, 0, 0
			total++
		default:
			up = 0
			down++
			// the whole falling run goes up by 1; the summit rises only when down exceeds peak
			total += 1 + down
			if peak >= down {
				total--
			}
		}
	}
	return total
}
```

```java
import java.util.Arrays;

// Approach 1: brute force. Give each child 1 candy, scan left to right and fix every violation
// until a scan changes nothing. Each fix raises a value only to the minimum needed.
static int candyBrute(int[] ratings) {
    int n = ratings.length;
    int[] c = new int[n];
    Arrays.fill(c, 1);
    boolean changed = true;
    while (changed) {
        changed = false;
        for (int i = 0; i < n; i++) {
            if (i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1]) {
                c[i] = c[i - 1] + 1;
                changed = true;
            }
            if (i < n - 1 && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1]) {
                c[i] = c[i + 1] + 1;
                changed = true;
            }
        }
    }
    return Arrays.stream(c).sum();
}

// Approach 2: two passes. The left → right pass handles the left-neighbor rule,
// the right → left pass handles the right-neighbor rule; keep the max of the two demands.
static int candy(int[] ratings) {
    int n = ratings.length;
    int[] c = new int[n];
    Arrays.fill(c, 1); // new int[n] is all zeros
    for (int i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
    }
    for (int i = n - 2; i >= 0; i--) {
        if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
    }
    int total = 0;
    for (int v : c) total += v;
    return total;
}

// Approach 3: one pass, O(1) memory. Count the rising run (up) and the falling run (down);
// peak remembers the summit height, to know when the falling run is long enough to raise the summit.
static int candyOnePass(int[] ratings) {
    int n = ratings.length;
    if (n == 0) return 0;
    int total = 1, up = 0, down = 0, peak = 0;
    for (int i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) {
            up++; peak = up; down = 0;
            total += 1 + up;
        } else if (ratings[i] == ratings[i - 1]) {
            up = 0; down = 0; peak = 0;
            total += 1;
        } else {
            up = 0; down++;
            // the whole falling run goes up by 1; the summit rises only when down exceeds peak
            total += 1 + down - (peak >= down ? 1 : 0);
        }
    }
    return total;
}
```

```js
// Approach 1: brute force. Give each child 1 candy, scan left to right and fix every violation
// until a scan changes nothing. Each fix raises a value only to the minimum needed.
function candyBrute(ratings) {
    const n = ratings.length
    const c = new Array(n).fill(1)
    let changed = true
    while (changed) {
        changed = false
        for (let i = 0; i < n; i++) {
            if (i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1]) {
                c[i] = c[i - 1] + 1
                changed = true
            }
            if (i < n - 1 && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1]) {
                c[i] = c[i + 1] + 1
                changed = true
            }
        }
    }
    return c.reduce((a, b) => a + b, 0)
}

// Approach 2: two passes. The left → right pass handles the left-neighbor rule,
// the right → left pass handles the right-neighbor rule; keep the max of the two demands.
function candy(ratings) {
    const n = ratings.length
    const c = new Array(n).fill(1)
    for (let i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1
    }
    for (let i = n - 2; i >= 0; i--) {
        if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1)
    }
    return c.reduce((a, b) => a + b, 0)
}

// Approach 3: one pass, O(1) memory. Count the rising run (up) and the falling run (down);
// peak remembers the summit height, to know when the falling run is long enough to raise the summit.
function candyOnePass(ratings) {
    const n = ratings.length
    if (n === 0) return 0
    let total = 1, up = 0, down = 0, peak = 0
    for (let i = 1; i < n; i++) {
        if (ratings[i] > ratings[i - 1]) {
            up++; peak = up; down = 0
            total += 1 + up
        } else if (ratings[i] === ratings[i - 1]) {
            up = 0; down = 0; peak = 0
            total += 1
        } else {
            up = 0; down++
            // the whole falling run goes up by 1; the summit rises only when down exceeds peak
            total += 1 + down - (peak >= down ? 1 : 0)
        }
    }
    return total
}
```

```php
<?php
// Approach 1: brute force. Give each child 1 candy, scan left to right and fix every violation
// until a scan changes nothing. Each fix raises a value only to the minimum needed.
function candyBrute(array $ratings): int {
    $n = count($ratings);
    $c = array_fill(0, $n, 1);
    $changed = true;
    while ($changed) {
        $changed = false;
        for ($i = 0; $i < $n; $i++) {
            if ($i > 0 && $ratings[$i] > $ratings[$i - 1] && $c[$i] <= $c[$i - 1]) {
                $c[$i] = $c[$i - 1] + 1;
                $changed = true;
            }
            if ($i < $n - 1 && $ratings[$i] > $ratings[$i + 1] && $c[$i] <= $c[$i + 1]) {
                $c[$i] = $c[$i + 1] + 1;
                $changed = true;
            }
        }
    }
    return array_sum($c);
}

// Approach 2: two passes. The left → right pass handles the left-neighbor rule,
// the right → left pass handles the right-neighbor rule; keep the max of the two demands.
function candy(array $ratings): int {
    $n = count($ratings);
    $c = array_fill(0, $n, 1);
    for ($i = 1; $i < $n; $i++) {
        if ($ratings[$i] > $ratings[$i - 1]) $c[$i] = $c[$i - 1] + 1;
    }
    for ($i = $n - 2; $i >= 0; $i--) {
        if ($ratings[$i] > $ratings[$i + 1]) $c[$i] = max($c[$i], $c[$i + 1] + 1);
    }
    return array_sum($c);
}

// Approach 3: one pass, O(1) memory. Count the rising run (up) and the falling run (down);
// peak remembers the summit height, to know when the falling run is long enough to raise the summit.
function candyOnePass(array $ratings): int {
    $n = count($ratings);
    if ($n === 0) return 0;
    $total = 1; $up = 0; $down = 0; $peak = 0;
    for ($i = 1; $i < $n; $i++) {
        if ($ratings[$i] > $ratings[$i - 1]) {
            $up++; $peak = $up; $down = 0;
            $total += 1 + $up;
        } elseif ($ratings[$i] === $ratings[$i - 1]) {
            $up = 0; $down = 0; $peak = 0;
            $total += 1;
        } else {
            $up = 0; $down++;
            // the whole falling run goes up by 1; the summit rises only when down exceeds peak
            $total += 1 + $down - ($peak >= $down ? 1 : 0);
        }
    }
    return $total;
}
```

```rust
// Approach 1: brute force. Give each child 1 candy, scan left to right and fix every violation
// until a scan changes nothing. Each fix raises a value only to the minimum needed.
fn candy_brute(ratings: &[i32]) -> i32 {
    let n = ratings.len();
    let mut c = vec![1i32; n];
    let mut changed = true;
    while changed {
        changed = false;
        for i in 0..n {
            if i > 0 && ratings[i] > ratings[i - 1] && c[i] <= c[i - 1] {
                c[i] = c[i - 1] + 1;
                changed = true;
            }
            if i + 1 < n && ratings[i] > ratings[i + 1] && c[i] <= c[i + 1] {
                c[i] = c[i + 1] + 1;
                changed = true;
            }
        }
    }
    c.iter().sum()
}

// Approach 2: two passes. The left → right pass handles the left-neighbor rule,
// the right → left pass handles the right-neighbor rule; keep the max of the two demands.
fn candy(ratings: &[i32]) -> i32 {
    let n = ratings.len();
    let mut c = vec![1i32; n];
    for i in 1..n {
        if ratings[i] > ratings[i - 1] {
            c[i] = c[i - 1] + 1;
        }
    }
    // saturating_sub: `n - 1` on usize would overflow (panic) on an empty array
    for i in (0..n.saturating_sub(1)).rev() {
        if ratings[i] > ratings[i + 1] {
            c[i] = c[i].max(c[i + 1] + 1);
        }
    }
    c.iter().sum()
}

// Approach 3: one pass, O(1) memory. Count the rising run (up) and the falling run (down);
// peak remembers the summit height, to know when the falling run is long enough to raise the summit.
fn candy_one_pass(ratings: &[i32]) -> i32 {
    if ratings.is_empty() {
        return 0;
    }
    let (mut total, mut up, mut down, mut peak) = (1, 0, 0, 0);
    for i in 1..ratings.len() {
        if ratings[i] > ratings[i - 1] {
            up += 1;
            peak = up;
            down = 0;
            total += 1 + up;
        } else if ratings[i] == ratings[i - 1] {
            up = 0;
            down = 0;
            peak = 0;
            total += 1;
        } else {
            up = 0;
            down += 1;
            // the whole falling run goes up by 1; the summit rises only when down exceeds peak
            total += 1 + down - if peak >= down { 1 } else { 0 };
        }
    }
    total
}
```

Each file checks 9 cases. Eight fixed cases cover one child, two equal children, a rising row, a falling row, a mountain with an off-center summit, and a row with two equal children in the middle. The ninth case generates 300 random rows of up to 12 children with ratings 0 to 4, using the same Park-Miller generator in every language, and requires all three approaches to give the same total. The result in all seven languages:

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurement above:

```text
n=2000: brute force 2000 scans, 19.0 ms; two passes 0.06 ms
n=5000: brute force 5000 scans, 101.8 ms; two passes 0.11 ms
n=20000: brute force 20000 scans, 1612.7 ms; two passes 1.18 ms
```

## Misconceptions and common traps

- **Making only a forward pass.** The forward pass can't see a falling run ahead. On `[2, 4, 6, 9, 7, 5, 3, 1]` it gives the children rated 7 and 5 one candy each.
- **The backward pass overwrites instead of taking the max.** Writing `c[i] = c[i + 1] + 1` throws away the forward pass. On `[1, 3, 4, 5, 2]`, the child rated 5 drops from 4 candies to 2, fewer than the child rated 4 on its left (3 candies).
- **Thinking equal ratings need equal candy.** The problem doesn't ask for that. On `[1, 2, 3, 3, 1]`, forcing them equal gives 10 instead of 9.
- **Comparing with children two places away.** The rule covers adjacent neighbors only. Comparing further hands out too much.
- **Approach 3 forgets to reset on equal ratings.** Without `peak = 0`, a later falling run thinks it still has the old summit to lean on, and the total comes out short.
- **Rust: `n − 2` on `usize` when n = 1.** A debug build panics on the overflow. With `-O`, the subtraction wraps to a huge number, and the first array read panics with an out-of-bounds index. The Rust version uses `(0..n.saturating_sub(1)).rev()`.
- **Go `make([]int, n)` and Java `new int[n]` are all zeros.** Set every cell to 1 before the forward pass, or the first child ends up with 0 candies.
- **Does the total fit in a 32-bit integer?** The largest case is a rising row of 2 · 10⁴ children, total n(n + 1)/2 ≈ 2 · 10⁸, which still fits in `int`.

## Self-check questions

> [!question]- Why does every valid distribution have candy[i] ≥ left[i]?
> `left[i]` is the length of the rising run ending at i. On that run each child needs at least 1 more candy than the one before, and the first child of the run has at least 1. So the k-th child of the run has at least k candies.

> [!question]- For [1, 5, 4, 3, 2], how much candy does each child get, and what is the total?
> `left = 1, 2, 1, 1, 1`, `right = 1, 4, 3, 2, 1`. The max gives `1, 4, 3, 2, 1`, total 11. The summit rated 5 gets 4 candies because three falling steps follow it.

> [!question]- In approach 3, why is the summit raised only when down > peak?
> The summit already has `peak + 1` candies from the rising run. A falling run of `down` steps after the summit requires it to have at least `down + 1`. That demand exceeds what the summit has only when `down > peak`.

> [!question]- If the rule became "higher rating means less candy", how would the solution change?
> Flip the comparison in both passes: child i gets `left[i − 1] + 1` when its rating is **lower** than the child on its left. The two-pass frame and the max stay the same.

## References

- [LeetCode 135: Candy](https://leetcode.com/problems/candy/)
- [Rust std: usize::saturating_sub](https://doc.rust-lang.org/std/primitive.usize.html#method.saturating_sub)
- [The Go Programming Language Specification: The zero value](https://go.dev/ref/spec#The_zero_value)
