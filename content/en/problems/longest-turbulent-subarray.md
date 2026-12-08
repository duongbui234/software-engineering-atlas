---
title: "Longest Turbulent Subarray"
description: "Find the longest contiguous segment whose comparison direction flips at every step, with two up and down counters or a window that restarts right at the break."
date: 2026-12-08
tags: [algorithms, neetcode, greedy, sliding-window]
type: problem
lc: 978
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/longest-turbulent-subarray/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/04-greedy.pdf
---

> [!tldr] Quick read
> - A **turbulent** segment is one whose up and down steps alternate: `a < b > c < d …` or `a > b < c > d …`. Two equal numbers have no direction, so they break the segment.
> - Walk the array once; at each step, compare the direction of the pair `(i − 1, i)` with that of the pair `(i − 2, i − 1)`.
> - The tidiest solution keeps one number, `start`: when two steps go **the same way**, the new segment starts at `i − 1` (the last pair is still usable); on an **equal** pair it starts at `i`. O(n) time, O(1) memory.
> - Brute force stops early, so it looks fast on random data, but on a zigzag array `0, 1, 0, 1…` of 20,000 elements it takes about 2 seconds against under 1 ms.

> [!info] Context
> This is LeetCode 978, at [[en/posts/2026-11-28-neetcode-greedy-array|station MISC-03: Greedy on Arrays]] on **the NeetCode Line: Mixed Techniques**. This station walks the array once with a couple of numbers in hand. This problem keeps one number, the start `start` of the live segment, and moves it by the [[en/concepts/restart-argument|restart argument]]. You only need arrays, loops and comparisons.

> [!abstract]- Quick glossary for this post (click to open)
> - The [[en/concepts/restart-argument|Restart Argument]] proves that when the current segment breaks at i, no start before the break is usable any more, so you restart right next to the break.
> - [[en/concepts/kadane-algorithm|Kadane's Algorithm]] is the model of "keep the best segment ending at i": a segment ending at i either extends the one ending at i − 1 or starts over.
> - A **three-way comparison** (`cmp`) returns 1 if `a > b`, −1 if `a < b`, 0 if equal. The direction of the step from `arr[i − 1]` to `arr[i]` is `cmp(arr[i], arr[i − 1])`.
> - A **subarray** is a contiguous piece of the array, with no skipping.
> - A **zigzag array** such as `0, 1, 0, 1, …` is one where the whole array is already turbulent.

## Picture it first: a mountain pass road

I walk a mountain pass road and note the altitude at each marker post. I like stretches that **keep winding**: uphill, then downhill, then uphill again, never two climbs in a row and never a flat stretch. I want to know how many markers the longest continuous winding stretch has.

My method: at each marker, compare the slope I just walked with the slope before it. If the direction flipped, the winding stretch grows. If both slopes go the same way, the old stretch breaks, but the slope I just walked is still a good start for a new one. If I hit flat ground, the new stretch starts at this very marker.

| Everyday life | Concept |
|---|---|
| Altitude at each marker | `arr[i]` |
| Uphill, downhill, flat | `cmp(arr[i], arr[i − 1])` is 1, −1, 0 |
| A continuously winding stretch | A turbulent segment |
| The marker where the current winding stretch began | `start` |
| Two slopes the same way: the new stretch starts with the last slope | `start = i − 1` |
| Flat ground: the new stretch starts at this marker | `start = i` |
| The record for the longest winding stretch | `best = max(best, i − start + 1)` |

```mermaid
flowchart TB
  A["Step i: c = direction<br/>from arr[i−1] to arr[i]"]
  B["c = 0?<br/>(flat)"]
  C["start = i"]
  D["c same as<br/>previous step?"]
  E["start = i − 1"]
  F["Flipped:<br/>keep start"]
  G["best = max(best,<br/>i − start + 1)"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D
  D -- "yes" --> E
  D -- "no" --> F
  C --> G
  E --> G
  F --> G
```

## The problem: the longest up-and-down segment

Given an integer array `arr` of length n, with 1 ≤ n ≤ 4 · 10⁴ and 0 ≤ `arr[i]` ≤ 10⁹. A contiguous segment `arr[i..j]` is turbulent if the comparison between neighbors flips sign at every step. A single element is always turbulent. Return the length of the longest turbulent segment. [Original problem, LeetCode 978](https://leetcode.com/problems/longest-turbulent-subarray/)

Take `[3, 7, 2, 2, 5, 1, 6, 6]`: `3 < 7 > 2` has length 3, then `2 = 2` breaks it, then `2 < 5 > 1 < 6` has length 4, then `6 = 6` breaks. The answer is 4.

I used to think that when the segment breaks you restart from the element that caused the break, the way Kadane drops a negative prefix entirely. It turns out that when two steps go the same way, the second step is still a valid pair, so the new segment starts one cell earlier: at `i − 1`. Missing that detail makes the answer one short.

## How it works

### Approach 1: brute force

From each start `i`, push `j` right as long as the step `(j − 1, j)` is non-zero and opposite to the step `(j − 2, j − 1)`. On a break, stop and move to the next `i`. The worst case is a fully turbulent array: every `i` runs to the end, so O(n²) time. O(1) memory.

### Approach 2: two counters, up and down

Let `up` be the length of the longest turbulent segment **ending at i** whose last step goes up, and `down` the one whose last step goes down. An up step can only extend a segment whose last step went down, so:

```text
arr[i] > arr[i−1]:  up = down + 1,  down = 1
arr[i] < arr[i−1]:  down = up + 1,  up = 1
arr[i] = arr[i−1]:  up = down = 1
```

This is one-dimensional dynamic programming with two states, much like [[en/problems/maximum-product-subarray|Maximum Product Subarray]] keeps both the largest and the smallest product. For `[3, 7, 2, 2, 5, 1, 6, 6]`:

| i | arr[i] | direction | up | down |
|---|---|---|---|---|
| 1 | 7 | up | 2 | 1 |
| 2 | 2 | down | 1 | 3 |
| 3 | 2 | equal | 1 | 1 |
| 4 | 5 | up | 2 | 1 |
| 5 | 1 | down | 1 | 3 |
| 6 | 6 | up | 4 | 1 |
| 7 | 6 | equal | 1 | 1 |

The largest number that ever appears is 4. O(n) time, O(1) memory.

### Approach 3: a restarting window

Keep `start`, the start of the longest turbulent segment ending at i. At each step:

- `c = 0`: no segment containing the pair `(i − 1, i)` can be turbulent, so the new segment is just `arr[i]`: `start = i`.
- `c` goes the same way as the previous step: every segment containing all three elements `i − 2, i − 1, i` is broken, so the earliest usable start is `i − 1`: `start = i − 1`.
- `c` flips: the old segment grows by one cell; keep `start`.

This is the [[en/concepts/restart-argument|restart argument]] in its purest form: the break is a wall, every start before the wall fails the same way, so jump straight to the wall. `start` only moves forward, never back, so the total work is O(n).

Approaches 2 and 3 compute the same thing: `i − start + 1` always equals `max(up, down)` at step i.

| Approach | Time | Extra memory |
|---|---|---|
| Brute force | O(n²) worst case | O(1) |
| Two counters | O(n) | O(1) |
| Restarting window | O(n) | O(1) |

### Measured: brute force is only slow when the array really is turbulent

Brute force from each start only walks as far as the turbulent segment starting there. On a random array that segment is short (the answer is only about 20), so brute force is close to O(n). On a zigzag array the segment is the whole array. The measurement in `solution.ts` on Node 24, n = 20,000:

| Array | Answer | Brute force | Window |
|---|---|---|---|
| Random in [0, 1000) | 21 | about 1 ms | about 0.3 ms |
| Zigzag `0, 1, 0, 1…` | 20,000 | about 2,000 ms | about 0.3 ms |

A test suite with only random data would never catch brute force. That is why LeetCode's tests include long zigzag arrays.

## Runnable example

[TypeScript](../code/neetcode-longest-turbulent-subarray/solution.ts) · [Python](../code/neetcode-longest-turbulent-subarray/solution.py) · [Go](../code/neetcode-longest-turbulent-subarray/solution.go) · [Java](../code/neetcode-longest-turbulent-subarray/solution.java) · [JavaScript](../code/neetcode-longest-turbulent-subarray/solution.js) · [PHP](../code/neetcode-longest-turbulent-subarray/solution.php) · [Rust](../code/neetcode-longest-turbulent-subarray/solution.rs)

```ts
// Compare two numbers: 1 if a > b, -1 if a < b, 0 if equal.
function cmp(a: number, b: number): number {
    return a > b ? 1 : a < b ? -1 : 0
}

// Approach 1: brute force. From each start, extend until the comparison stops flipping.
function bruteForce(arr: number[]): number {
    const n = arr.length
    let best = 1
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const c = cmp(arr[j], arr[j - 1])
            if (c === 0) break // two equal numbers have no direction
            if (j >= i + 2 && c === cmp(arr[j - 1], arr[j - 2])) break // same direction as the previous pair
            best = Math.max(best, j - i + 1)
        }
    }
    return best
}

// Approach 2: two counters. up = longest segment ending at i whose last step goes up, down = goes down.
function upDown(arr: number[]): number {
    let up = 1, down = 1, best = 1
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > arr[i - 1]) {
            up = down + 1 // an up step extends a segment that ended with a down step
            down = 1
        } else if (arr[i] < arr[i - 1]) {
            down = up + 1
            up = 1
        } else {
            up = down = 1 // equal: no segment can cross this point
        }
        best = Math.max(best, up, down)
    }
    return best
}

// Approach 3: restarting window. start is where the live segment begins; on a break, move start.
function maxTurbulenceSize(arr: number[]): number {
    let start = 0, best = 1
    for (let i = 1; i < arr.length; i++) {
        const c = cmp(arr[i], arr[i - 1])
        if (c === 0) start = i // break at i itself: the new segment is just arr[i]
        else if (i >= 2 && c === cmp(arr[i - 1], arr[i - 2])) start = i - 1 // same direction: keep the last pair
        best = Math.max(best, i - start + 1)
    }
    return best
}
```

```python
# Compare two numbers: 1 if a > b, -1 if a < b, 0 if equal.
def cmp(a: int, b: int) -> int:
    return (a > b) - (a < b)


# Approach 1: brute force. From each start, extend until the comparison stops flipping.
def brute_force(arr: list[int]) -> int:
    n = len(arr)
    best = 1
    for i in range(n):
        for j in range(i + 1, n):
            c = cmp(arr[j], arr[j - 1])
            if c == 0:
                break  # two equal numbers have no direction
            if j >= i + 2 and c == cmp(arr[j - 1], arr[j - 2]):
                break  # same direction as the previous pair
            best = max(best, j - i + 1)
    return best


# Approach 2: two counters. up = longest segment ending at i whose last step goes up, down = goes down.
def up_down(arr: list[int]) -> int:
    up = down = best = 1
    for i in range(1, len(arr)):
        if arr[i] > arr[i - 1]:
            up, down = down + 1, 1  # an up step extends a segment that ended with a down step
        elif arr[i] < arr[i - 1]:
            up, down = 1, up + 1
        else:
            up = down = 1  # equal: no segment can cross this point
        best = max(best, up, down)
    return best


# Approach 3: restarting window. start is where the live segment begins; on a break, move start.
def max_turbulence_size(arr: list[int]) -> int:
    start = 0
    best = 1
    for i in range(1, len(arr)):
        c = cmp(arr[i], arr[i - 1])
        if c == 0:
            start = i  # break at i itself: the new segment is just arr[i]
        elif i >= 2 and c == cmp(arr[i - 1], arr[i - 2]):
            start = i - 1  # same direction: keep the last pair
        best = max(best, i - start + 1)
    return best
```

```go
// Compare two numbers: 1 if a > b, -1 if a < b, 0 if equal.
// Don't multiply the differences (a-b)*(c-d): a 64-bit int holds it, but int32 would overflow.
func cmp(a, b int) int {
	if a > b {
		return 1
	}
	if a < b {
		return -1
	}
	return 0
}

// Approach 1: brute force. From each start, extend until the comparison stops flipping.
func bruteForce(arr []int) int {
	n := len(arr)
	best := 1
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			c := cmp(arr[j], arr[j-1])
			if c == 0 {
				break // two equal numbers have no direction
			}
			if j >= i+2 && c == cmp(arr[j-1], arr[j-2]) {
				break // same direction as the previous pair
			}
			best = max(best, j-i+1)
		}
	}
	return best
}

// Approach 2: two counters. up = longest segment ending at i whose last step goes up, down = goes down.
func upDown(arr []int) int {
	up, down, best := 1, 1, 1
	for i := 1; i < len(arr); i++ {
		switch {
		case arr[i] > arr[i-1]:
			up, down = down+1, 1 // an up step extends a segment that ended with a down step
		case arr[i] < arr[i-1]:
			up, down = 1, up+1
		default:
			up, down = 1, 1 // equal: no segment can cross this point
		}
		best = max(best, up, down)
	}
	return best
}

// Approach 3: restarting window. start is where the live segment begins; on a break, move start.
func maxTurbulenceSize(arr []int) int {
	start, best := 0, 1
	for i := 1; i < len(arr); i++ {
		c := cmp(arr[i], arr[i-1])
		if c == 0 {
			start = i // break at i itself: the new segment is just arr[i]
		} else if i >= 2 && c == cmp(arr[i-1], arr[i-2]) {
			start = i - 1 // same direction: keep the last pair
		}
		best = max(best, i-start+1)
	}
	return best
}
```

```java
// Compare two numbers: Integer.compare returns the sign without subtracting, so nothing overflows.
// (a-b)*(c-d) < 0 overflows int with values up to 10⁹.
static int cmp(int a, int b) {
    return Integer.compare(a, b);
}

// Approach 1: brute force. From each start, extend until the comparison stops flipping.
static int bruteForce(int[] arr) {
    int n = arr.length;
    int best = 1;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int c = cmp(arr[j], arr[j - 1]);
            if (c == 0) break; // two equal numbers have no direction
            if (j >= i + 2 && c == cmp(arr[j - 1], arr[j - 2])) break; // same direction as the previous pair
            best = Math.max(best, j - i + 1);
        }
    }
    return best;
}

// Approach 2: two counters. up = longest segment ending at i whose last step goes up, down = goes down.
static int upDown(int[] arr) {
    int up = 1, down = 1, best = 1;
    for (int i = 1; i < arr.length; i++) {
        if (arr[i] > arr[i - 1]) {
            up = down + 1; // an up step extends a segment that ended with a down step
            down = 1;
        } else if (arr[i] < arr[i - 1]) {
            down = up + 1;
            up = 1;
        } else {
            up = down = 1; // equal: no segment can cross this point
        }
        best = Math.max(best, Math.max(up, down));
    }
    return best;
}

// Approach 3: restarting window. start is where the live segment begins; on a break, move start.
static int maxTurbulenceSize(int[] arr) {
    int start = 0, best = 1;
    for (int i = 1; i < arr.length; i++) {
        int c = cmp(arr[i], arr[i - 1]);
        if (c == 0) start = i; // break at i itself: the new segment is just arr[i]
        else if (i >= 2 && c == cmp(arr[i - 1], arr[i - 2])) start = i - 1; // same direction: keep the last pair
        best = Math.max(best, i - start + 1);
    }
    return best;
}
```

```js
// Compare two numbers: 1 if a > b, -1 if a < b, 0 if equal.
function cmp(a, b) {
    return a > b ? 1 : a < b ? -1 : 0
}

// Approach 1: brute force. From each start, extend until the comparison stops flipping.
function bruteForce(arr) {
    const n = arr.length
    let best = 1
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const c = cmp(arr[j], arr[j - 1])
            if (c === 0) break // two equal numbers have no direction
            if (j >= i + 2 && c === cmp(arr[j - 1], arr[j - 2])) break // same direction as the previous pair
            best = Math.max(best, j - i + 1)
        }
    }
    return best
}

// Approach 2: two counters. up = longest segment ending at i whose last step goes up, down = goes down.
function upDown(arr) {
    let up = 1, down = 1, best = 1
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] > arr[i - 1]) {
            up = down + 1 // an up step extends a segment that ended with a down step
            down = 1
        } else if (arr[i] < arr[i - 1]) {
            down = up + 1
            up = 1
        } else {
            up = down = 1 // equal: no segment can cross this point
        }
        best = Math.max(best, up, down)
    }
    return best
}

// Approach 3: restarting window. start is where the live segment begins; on a break, move start.
function maxTurbulenceSize(arr) {
    let start = 0, best = 1
    for (let i = 1; i < arr.length; i++) {
        const c = cmp(arr[i], arr[i - 1])
        if (c === 0) start = i // break at i itself: the new segment is just arr[i]
        else if (i >= 2 && c === cmp(arr[i - 1], arr[i - 2])) start = i - 1 // same direction: keep the last pair
        best = Math.max(best, i - start + 1)
    }
    return best
}
```

```php
<?php
// Compare two numbers with the <=> operator: 1 if a > b, -1 if a < b, 0 if equal.
function cmp(int $a, int $b): int {
    return $a <=> $b;
}

// Approach 1: brute force. From each start, extend until the comparison stops flipping.
function bruteForce(array $arr): int {
    $n = count($arr);
    $best = 1;
    for ($i = 0; $i < $n; $i++) {
        for ($j = $i + 1; $j < $n; $j++) {
            $c = cmp($arr[$j], $arr[$j - 1]);
            if ($c === 0) break; // two equal numbers have no direction
            if ($j >= $i + 2 && $c === cmp($arr[$j - 1], $arr[$j - 2])) break; // same direction as the previous pair
            $best = max($best, $j - $i + 1);
        }
    }
    return $best;
}

// Approach 2: two counters. up = longest segment ending at i whose last step goes up, down = goes down.
function upDown(array $arr): int {
    $up = $down = $best = 1;
    for ($i = 1; $i < count($arr); $i++) {
        if ($arr[$i] > $arr[$i - 1]) {
            $up = $down + 1; // an up step extends a segment that ended with a down step
            $down = 1;
        } elseif ($arr[$i] < $arr[$i - 1]) {
            $down = $up + 1;
            $up = 1;
        } else {
            $up = $down = 1; // equal: no segment can cross this point
        }
        $best = max($best, $up, $down);
    }
    return $best;
}

// Approach 3: restarting window. start is where the live segment begins; on a break, move start.
function maxTurbulenceSize(array $arr): int {
    $start = 0;
    $best = 1;
    for ($i = 1; $i < count($arr); $i++) {
        $c = cmp($arr[$i], $arr[$i - 1]);
        if ($c === 0) $start = $i; // break at i itself: the new segment is just arr[i]
        elseif ($i >= 2 && $c === cmp($arr[$i - 1], $arr[$i - 2])) $start = $i - 1; // same direction: keep the last pair
        $best = max($best, $i - $start + 1);
    }
    return $best;
}
```

```rust
use std::cmp::Ordering;

// Approach 1: brute force. From each start, extend until the comparison stops flipping.
// a.cmp(&b) returns an Ordering (Less, Equal, Greater) that can be compared with ==.
fn brute_force(arr: &[i32]) -> usize {
    let n = arr.len();
    let mut best = 1;
    for i in 0..n {
        for j in i + 1..n {
            let c = arr[j].cmp(&arr[j - 1]);
            if c == Ordering::Equal {
                break; // two equal numbers have no direction
            }
            if j >= i + 2 && c == arr[j - 1].cmp(&arr[j - 2]) {
                break; // same direction as the previous pair
            }
            best = best.max(j - i + 1);
        }
    }
    best
}

// Approach 2: two counters. up = longest segment ending at i whose last step goes up, down = goes down.
fn up_down(arr: &[i32]) -> usize {
    let (mut up, mut down, mut best) = (1, 1, 1);
    for i in 1..arr.len() {
        match arr[i].cmp(&arr[i - 1]) {
            Ordering::Greater => (up, down) = (down + 1, 1), // an up step extends a down-ending segment
            Ordering::Less => (up, down) = (1, up + 1),
            Ordering::Equal => (up, down) = (1, 1), // equal: no segment can cross here
        }
        best = best.max(up).max(down);
    }
    best
}

// Approach 3: restarting window. start is where the live segment begins; on a break, move start.
fn max_turbulence_size(arr: &[i32]) -> usize {
    let (mut start, mut best) = (0, 1);
    for i in 1..arr.len() {
        let c = arr[i].cmp(&arr[i - 1]);
        if c == Ordering::Equal {
            start = i; // break at i itself: the new segment is just arr[i]
        } else if i >= 2 && c == arr[i - 1].cmp(&arr[i - 2]) {
            start = i - 1; // same direction: keep the last pair
        }
        best = best.max(i - start + 1);
    }
    best
}
```

Each file checks 8 cases. Seven fixed cases cover a single element, an all-equal array, an increasing array, a zigzag array and an array with values of 10⁹ to catch overflow. The eighth generates 500 random arrays with values in [0, 4) (many equal pairs) and requires all three approaches to agree. All seven languages print:

```text
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurement above, for example:

```text
random, n=20000: brute force 0.8 ms, window 0.29 ms, answer 21, match: true
zigzag, n=20000: brute force 2047.2 ms, window 0.26 ms, answer 20000, match: true
```

## Misconceptions and common traps

- **Restarting at `i` when two steps go the same way.** Wrong: the pair `(i − 1, i)` is still valid, so the new segment has length 2, not 1. On `[1, 2, 3, 2]` the wrong version returns 2 instead of 3 (`2, 3, 2`); on `[1, 2, 3, 2, 3]` it returns 3 instead of 4 (`2, 3, 2, 3`).
- **Resetting the length to 0 on an equal pair.** One element is still a segment of length 1. Set `up = down = 1`, not 0; the answer for a non-empty array is always ≥ 1.
- **Treating an equal step as a "flip".** `cmp = 0` differs from both 1 and −1, so if you only check `c != previous direction`, the pair `(5, 5)` after an up step looks valid. Check `c == 0` first.
- **Multiplying two differences to test for a sign flip.** `(arr[i] − arr[i−1]) * (arr[i−1] − arr[i−2]) < 0` is compact, but with values up to 10⁹ the product reaches 10¹⁸: Java `int` overflows and gives the wrong sign, Rust `i32` panics in a debug build. JS and Python do not overflow (JS loses precision around 10¹⁸ but keeps the sign), and Go's 64-bit `int` holds it. Compare directly or use `Integer.compare`.
- **Updating `up` and `down` out of step.** Writing `up = down + 1; down = up + 1` in one branch reads the new `up`. Each branch may only read the old values; Python and Go assign both at once with `up, down = down + 1, 1`.
- **Rust returns `usize`, but LeetCode wants `i32`.** The code here uses `usize` for lengths; cast with `as i32` at the end when submitting to LeetCode.

## Self-check questions

> [!question]- Why does the new segment start at i − 1, not i, when two steps go the same way?
> The pair `(i − 1, i)` on its own is a valid segment of length 2, because it has a non-zero direction. Only the triple `i − 2, i − 1, i` is broken. Starting at `i` would waste that pair and make the answer one short.

> [!question]- What is the answer for [4, 4, 4, 9]?
> 2. The `4 = 4` pairs break, and `4 < 9` is a segment of length 2.

> [!question]- Why is the window approach O(n) even with the start variable?
> `start` only moves toward `i`, never back, and each step does O(1) work. There is no nested loop.

> [!question]- Why does i − start + 1 in approach 3 equal max(up, down) in approach 2 at every step?
> Both measure the longest turbulent segment ending at i. Its last step goes up or down, so its length is `up` or `down`, and the other one equals 1. The files' random checks confirm that all three approaches always agree.

## References

- [LeetCode 978, Longest Turbulent Subarray](https://leetcode.com/problems/longest-turbulent-subarray/)
- [Jeff Erickson, Algorithms, chapter 4: Greedy Algorithms](https://jeffe.cs.illinois.edu/teaching/algorithms/book/04-greedy.pdf)
