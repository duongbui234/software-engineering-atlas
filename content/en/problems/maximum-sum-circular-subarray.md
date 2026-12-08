---
title: "Maximum Sum Circular Subarray"
description: "Find the largest sum of a contiguous segment of a circular array: non-wrapping segments use Kadane, a wrapping segment is the array total minus the smallest contiguous segment, and an all-negative array is the only trap."
date: 2026-12-08
tags: [algorithms, neetcode, greedy, dynamic-programming]
type: problem
lc: 918
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/maximum-sum-circular-subarray/
  - https://en.wikipedia.org/wiki/Maximum_subarray_problem
---

> [!tldr] Quick read
> - On a circular array the best segment has two shapes: **non-wrapping** (fully inside the array) or **wrapping** (a piece at the end joined to a piece at the start).
> - The non-wrapping shape is the familiar [[en/problems/maximum-subarray|Maximum Subarray]], solved with [[en/concepts/kadane-algorithm|Kadane]].
> - The wrapping shape is the **complement** of a contiguous middle segment: the array total minus the smallest contiguous segment. Run Kadane once more with `min` in place of `max`. One pass, O(n) time, O(1) memory.
> - The only trap: when every number is negative, the smallest segment is the whole array, and `total − min = 0` stands for the **empty** segment. Return plain Kadane's result then.

> [!info] Context
> This is LeetCode 918, at [[en/posts/2026-11-28-neetcode-greedy-array|station MISC-03: Greedy on Arrays]] on **the NeetCode Line: Mixed Techniques**. It follows the anchor problem [[en/problems/maximum-subarray|Maximum Subarray]]: the same question, but the array's end joins its start in a circle. You only need arrays, loops and the core idea of Kadane (drop a running sum once it goes negative).

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/kadane-algorithm|Kadane's Algorithm]] finds the largest sum of a contiguous segment in one pass: keep the running segment's sum and drop it when it goes negative. Flip the comparison and it finds the **smallest** sum.
> - A [[en/concepts/circular-subarray|Circular Subarray]] is a segment allowed to run past the right edge and continue from the start of the array, using each element at most once.
> - A **circular array** is one where the element after `nums[n − 1]` is `nums[0]`. You wrap around with the index `(i + k) % n`.
> - A **prefix** is a starting piece `nums[0..i]`; a **suffix** is an ending piece `nums[j..n − 1]`.
> - The **complement** of a segment is every element outside it. On a circle, the complement of a contiguous segment is contiguous too.

## Picture it first: a lake trail with scoring posts

A lake has n posts around it, each with a sign showing plus or minus points: a nice view scores plus, a stretch full of litter scores minus. I get to pick **one continuous stretch** of trail, at most one lap, and add up the points of every post on it. The stretch may start anywhere, including through the main gate, where the printed map puts "post 0".

On the flat printed map, a stretch through the main gate is cut into two pieces: one at the end of the map and one at the start. The trick is to look at the part I **don't** walk: it is one continuous piece in the middle of the map. For the walk to score the most, the skipped piece must score the least.

| Everyday life | Concept |
|---|---|
| A lake with n posts, each with a score | Circular array `nums` |
| A stretch that doesn't pass the main gate | Non-wrapping segment: Kadane finds `max` |
| A stretch through the main gate | Wrapping segment: suffix joined to prefix |
| The skipped piece, contiguous in the middle of the map | Smallest contiguous segment: Kadane finds `min` |
| The score of the whole lap | `total` |
| Wrapping stretch = whole lap minus the skipped piece | `total − minSub` |
| A lake of only minus posts: you still must visit at least one | All-negative array: return `maxSub` |

```mermaid
flowchart TB
  A["One pass:<br/>total, maxSub, minSub"]
  B["maxSub < 0?<br/>(all negative)"]
  C["Return maxSub<br/>empty segment not allowed"]
  D["Non-wrapping: maxSub<br/>wrapping:<br/>total − minSub"]
  F["Return the larger"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D
  D --> F
```

## The problem: the largest sum when the array wraps around

Given an integer array `nums` of length n, with 1 ≤ n ≤ 3 · 10⁴ and every element in [−3 · 10⁴, 3 · 10⁴]. Treat the array as a circle: the first element comes after the last. Find the largest sum of a **contiguous, non-empty** segment of that circle, where each element is used at most once (so a segment has length at most n). [Original problem, LeetCode 918](https://leetcode.com/problems/maximum-sum-circular-subarray/)

Take `[8, −1, −9, 4, 5]`: on a straight array the best segment is `[4, 5]` with sum 9. On the circle, `[4, 5, 8]` crosses the edge and scores 17.

I used to think I could just double the array (`nums + nums`) and run Kadane. It turns out Kadane on the doubled array knows nothing about the "at most n elements" limit, so it can use an element twice. The traps section has a counterexample.

## How it works

### Two shapes of segment on a circle

Cut the circle at the edge between `nums[n − 1]` and `nums[0]`. A contiguous segment of the circle either avoids the cut or crosses it:

```mermaid
flowchart TB
  A["Array 8, −1, −9, 4, 5<br/>total = 7"]
  B["Non-wrapping: [4, 5]<br/>sum 9"]
  C["Wrapping: [4, 5] + [8]<br/>sum 17"]
  D["Skipped: [−1, −9]<br/>sum −10, smallest"]
  A --> B
  A --> C
  C -- "17 = 7 − (−10)" --> D
```

The first shape is the original Maximum Subarray problem. The second is a suffix `nums[j..n − 1]` joined to a prefix `nums[0..i]`, with `i < j`. The elements not chosen, `nums[i + 1..j − 1]`, form a contiguous middle segment. So:

```text
wrapping sum = total − sum of the skipped segment
```

The largest wrapping segment matches the smallest skipped segment. That is the idea behind [[en/concepts/circular-subarray|Circular Subarray]].

### Approach 1: brute force

Try every start `start`, extend from 1 to n elements using the index `(start + k) % n`, keep a running sum and track the max. There are n starts and n lengths each, so O(n²) time and O(1) memory. At n = 3 · 10⁴ that is 9 · 10⁸ additions.

### Approach 2: prefix plus suffix

The non-wrapping shape comes from Kadane. For the wrapping shape, fix the start `j` of the suffix and pick the best prefix that ends **before** `j`:

- `leftMax[i]` is the largest prefix sum among the prefixes `nums[0..0]`, …, `nums[0..i]`. One pass from the left computes it.
- Walk `j` from right to left, accumulate `suffix = nums[j] + … + nums[n − 1]`, and try `suffix + leftMax[j − 1]`.

The condition `i ≤ j − 1` keeps the two pieces from overlapping, so no element is used twice. O(n) time, O(n) memory for the `leftMax` array.

### Approach 3: Kadane both ways

Looking at it through the complement removes the extra array. In the same pass, run two copies of Kadane:

```text
curMax = max(curMax + x, x);  bestMax = max(bestMax, curMax)
curMin = min(curMin + x, x);  bestMin = min(bestMin, curMin)
total += x
```

The answer is `max(bestMax, total − bestMin)`, with one exception. For `[8, −1, −9, 4, 5]`:

| x | curMax | bestMax | curMin | bestMin | total |
|---|---|---|---|---|---|
| 8 | 8 | 8 | 8 | 8 | 8 |
| −1 | 7 | 8 | −1 | −1 | 7 |
| −9 | −2 | 8 | −10 | −10 | −2 |
| 4 | 4 | 8 | −6 | −10 | 2 |
| 5 | 9 | 9 | −1 | −10 | 7 |

`bestMax = 9`, `total − bestMin = 7 − (−10) = 17`, so the answer is 17.

**The all-negative case.** For `[−4, −2, −7]`, `bestMin` is the whole array (−13) and `total − bestMin = 0`. That 0 means "walk the loop without visiting any post", the empty segment, which the problem forbids. It is easy to detect: `bestMax < 0` exactly when every number is negative, and then the answer is `bestMax` (here −2). When at least one number is non-negative, `bestMax ≥ 0`, so even if the smallest segment is the whole array, `max` still picks correctly.

One small point: the skipped segment can touch an edge (be a prefix or a suffix). Then what is left is a non-wrapping segment, which `bestMax` already counted. The formula is not wrong; it just counts that segment twice.

The safety argument is the station's own: Kadane drops a negative prefix because it only pulls the sum down. The `min` copy does the reverse: it drops a positive prefix because it only pushes the sum up.

| Approach | Time | Extra memory |
|---|---|---|
| Brute force | O(n²) | O(1) |
| Prefix + suffix | O(n) | O(n) |
| Kadane both ways | O(n) | O(1) |

There is one more approach not written out here: take prefix sums over the doubled array and use a monotonic deque to keep the smallest prefix inside a window of length n. It is O(n) too, but longer and easier to get wrong.

### Measured: brute force against Kadane both ways

The measurement in `solution.ts` on Node 24, random arrays within the problem's limits (the printed numbers vary between runs):

| n | Brute force | Kadane both ways |
|---|---|---|
| 10,000 | about 135 ms | about 0.3 ms |
| 30,000 | about 1.25 s | about 1.4 ms |

At the problem's upper limit, brute force is close to a thousand times slower.

## Runnable example

[TypeScript](../code/neetcode-maximum-sum-circular-subarray/solution.ts) · [Python](../code/neetcode-maximum-sum-circular-subarray/solution.py) · [Go](../code/neetcode-maximum-sum-circular-subarray/solution.go) · [Java](../code/neetcode-maximum-sum-circular-subarray/solution.java) · [JavaScript](../code/neetcode-maximum-sum-circular-subarray/solution.js) · [PHP](../code/neetcode-maximum-sum-circular-subarray/solution.php) · [Rust](../code/neetcode-maximum-sum-circular-subarray/solution.rs)

```ts
// Approach 1: brute force. Try every start, extend up to n elements, wrap with % n.
function bruteForce(nums: number[]): number {
    const n = nums.length
    let best = -Infinity
    for (let start = 0; start < n; start++) {
        let sum = 0
        for (let len = 1; len <= n; len++) {
            sum += nums[(start + len - 1) % n]
            best = Math.max(best, sum)
        }
    }
    return best
}

// Approach 2: prefix + suffix. A wrapping segment = a suffix [j..n-1] joined to a prefix [0..i], i < j.
function prefixSuffix(nums: number[]): number {
    const n = nums.length
    let run = nums[0], best = nums[0] // plain Kadane for non-wrapping segments
    for (let i = 1; i < n; i++) {
        run = run < 0 ? nums[i] : run + nums[i]
        best = Math.max(best, run)
    }
    const leftMax = new Array<number>(n) // leftMax[i] = largest prefix sum within nums[0..i]
    let prefix = nums[0]
    leftMax[0] = prefix
    for (let i = 1; i < n; i++) {
        prefix += nums[i]
        leftMax[i] = Math.max(leftMax[i - 1], prefix)
    }
    let suffix = 0
    for (let j = n - 1; j >= 1; j--) {
        suffix += nums[j] // sum of nums[j..n-1]
        best = Math.max(best, suffix + leftMax[j - 1])
    }
    return best
}

// Approach 3: Kadane both ways. Best wrapping segment = whole-array total minus the worst contiguous segment.
function maxSubarraySumCircular(nums: number[]): number {
    let total = 0
    let curMax = 0, bestMax = nums[0]
    let curMin = 0, bestMin = nums[0]
    for (const x of nums) {
        curMax = Math.max(curMax + x, x)
        bestMax = Math.max(bestMax, curMax)
        curMin = Math.min(curMin + x, x)
        bestMin = Math.min(bestMin, curMin)
        total += x
    }
    // All negative: bestMin is the whole array, and total - bestMin = 0 is the empty segment, which is not allowed.
    if (bestMax < 0) return bestMax
    return Math.max(bestMax, total - bestMin)
}
```

```python
# Approach 1: brute force. Try every start, extend up to n elements, wrap with % n.
def brute_force(nums: list[int]) -> int:
    n = len(nums)
    best = float("-inf")
    for start in range(n):
        s = 0
        for length in range(1, n + 1):
            s += nums[(start + length - 1) % n]
            best = max(best, s)
    return best


# Approach 2: prefix + suffix. A wrapping segment = a suffix [j..n-1] joined to a prefix [0..i], i < j.
def prefix_suffix(nums: list[int]) -> int:
    n = len(nums)
    run = best = nums[0]  # plain Kadane for non-wrapping segments
    for x in nums[1:]:
        run = x if run < 0 else run + x
        best = max(best, run)
    left_max = [0] * n  # left_max[i] = largest prefix sum within nums[0..i]
    prefix = nums[0]
    left_max[0] = prefix
    for i in range(1, n):
        prefix += nums[i]
        left_max[i] = max(left_max[i - 1], prefix)
    suffix = 0
    for j in range(n - 1, 0, -1):
        suffix += nums[j]  # sum of nums[j..n-1]
        best = max(best, suffix + left_max[j - 1])
    return best


# Approach 3: Kadane both ways. Best wrapping segment = whole-array total minus the worst contiguous segment.
def max_subarray_sum_circular(nums: list[int]) -> int:
    total = 0
    cur_max, best_max = 0, nums[0]
    cur_min, best_min = 0, nums[0]
    for x in nums:
        cur_max = max(cur_max + x, x)
        best_max = max(best_max, cur_max)
        cur_min = min(cur_min + x, x)
        best_min = min(best_min, cur_min)
        total += x
    # All negative: best_min is the whole array, and total - best_min = 0 is the empty segment, which is not allowed.
    if best_max < 0:
        return best_max
    return max(best_max, total - best_min)
```

```go
// Approach 1: brute force. Try every start, extend up to n elements, wrap with % n.
func bruteForce(nums []int) int {
	n := len(nums)
	best := math.MinInt
	for start := 0; start < n; start++ {
		sum := 0
		for length := 1; length <= n; length++ {
			sum += nums[(start+length-1)%n]
			best = max(best, sum)
		}
	}
	return best
}

// Approach 2: prefix + suffix. A wrapping segment = a suffix [j..n-1] joined to a prefix [0..i], i < j.
func prefixSuffix(nums []int) int {
	n := len(nums)
	run, best := nums[0], nums[0] // plain Kadane for non-wrapping segments
	for _, x := range nums[1:] {
		if run < 0 {
			run = x
		} else {
			run += x
		}
		best = max(best, run)
	}
	leftMax := make([]int, n) // leftMax[i] = largest prefix sum within nums[0..i]
	prefix := nums[0]
	leftMax[0] = prefix
	for i := 1; i < n; i++ {
		prefix += nums[i]
		leftMax[i] = max(leftMax[i-1], prefix)
	}
	suffix := 0
	for j := n - 1; j >= 1; j-- {
		suffix += nums[j] // sum of nums[j..n-1]
		best = max(best, suffix+leftMax[j-1])
	}
	return best
}

// Approach 3: Kadane both ways. Best wrapping segment = whole-array total minus the worst contiguous segment.
func maxSubarraySumCircular(nums []int) int {
	total := 0
	curMax, bestMax := 0, nums[0]
	curMin, bestMin := 0, nums[0]
	for _, x := range nums {
		curMax = max(curMax+x, x)
		bestMax = max(bestMax, curMax)
		curMin = min(curMin+x, x)
		bestMin = min(bestMin, curMin)
		total += x
	}
	// All negative: bestMin is the whole array, and total - bestMin = 0 is the empty segment, which is not allowed.
	if bestMax < 0 {
		return bestMax
	}
	return max(bestMax, total-bestMin)
}
```

```java
// Approach 1: brute force. Try every start, extend up to n elements, wrap with % n.
static int bruteForce(int[] nums) {
    int n = nums.length;
    int best = Integer.MIN_VALUE;
    for (int start = 0; start < n; start++) {
        int sum = 0;
        for (int len = 1; len <= n; len++) {
            sum += nums[(start + len - 1) % n];
            best = Math.max(best, sum);
        }
    }
    return best;
}

// Approach 2: prefix + suffix. A wrapping segment = a suffix [j..n-1] joined to a prefix [0..i], i < j.
static int prefixSuffix(int[] nums) {
    int n = nums.length;
    int run = nums[0], best = nums[0]; // plain Kadane for non-wrapping segments
    for (int i = 1; i < n; i++) {
        run = run < 0 ? nums[i] : run + nums[i];
        best = Math.max(best, run);
    }
    int[] leftMax = new int[n]; // leftMax[i] = largest prefix sum within nums[0..i]
    int prefix = nums[0];
    leftMax[0] = prefix;
    for (int i = 1; i < n; i++) {
        prefix += nums[i];
        leftMax[i] = Math.max(leftMax[i - 1], prefix);
    }
    int suffix = 0;
    for (int j = n - 1; j >= 1; j--) {
        suffix += nums[j]; // sum of nums[j..n-1]
        best = Math.max(best, suffix + leftMax[j - 1]);
    }
    return best;
}

// Approach 3: Kadane both ways. Best wrapping segment = whole-array total minus the worst contiguous segment.
static int maxSubarraySumCircular(int[] nums) {
    int total = 0;
    int curMax = 0, bestMax = nums[0];
    int curMin = 0, bestMin = nums[0];
    for (int x : nums) {
        curMax = Math.max(curMax + x, x);
        bestMax = Math.max(bestMax, curMax);
        curMin = Math.min(curMin + x, x);
        bestMin = Math.min(bestMin, curMin);
        total += x;
    }
    // All negative: bestMin is the whole array, and total - bestMin = 0 is the empty segment, which is not allowed.
    if (bestMax < 0) return bestMax;
    return Math.max(bestMax, total - bestMin);
}
```

```js
// Approach 1: brute force. Try every start, extend up to n elements, wrap with % n.
function bruteForce(nums) {
    const n = nums.length
    let best = -Infinity
    for (let start = 0; start < n; start++) {
        let sum = 0
        for (let len = 1; len <= n; len++) {
            sum += nums[(start + len - 1) % n]
            best = Math.max(best, sum)
        }
    }
    return best
}

// Approach 2: prefix + suffix. A wrapping segment = a suffix [j..n-1] joined to a prefix [0..i], i < j.
function prefixSuffix(nums) {
    const n = nums.length
    let run = nums[0], best = nums[0] // plain Kadane for non-wrapping segments
    for (let i = 1; i < n; i++) {
        run = run < 0 ? nums[i] : run + nums[i]
        best = Math.max(best, run)
    }
    const leftMax = new Array(n) // leftMax[i] = largest prefix sum within nums[0..i]
    let prefix = nums[0]
    leftMax[0] = prefix
    for (let i = 1; i < n; i++) {
        prefix += nums[i]
        leftMax[i] = Math.max(leftMax[i - 1], prefix)
    }
    let suffix = 0
    for (let j = n - 1; j >= 1; j--) {
        suffix += nums[j] // sum of nums[j..n-1]
        best = Math.max(best, suffix + leftMax[j - 1])
    }
    return best
}

// Approach 3: Kadane both ways. Best wrapping segment = whole-array total minus the worst contiguous segment.
function maxSubarraySumCircular(nums) {
    let total = 0
    let curMax = 0, bestMax = nums[0]
    let curMin = 0, bestMin = nums[0]
    for (const x of nums) {
        curMax = Math.max(curMax + x, x)
        bestMax = Math.max(bestMax, curMax)
        curMin = Math.min(curMin + x, x)
        bestMin = Math.min(bestMin, curMin)
        total += x
    }
    // All negative: bestMin is the whole array, and total - bestMin = 0 is the empty segment, which is not allowed.
    if (bestMax < 0) return bestMax
    return Math.max(bestMax, total - bestMin)
}
```

```php
<?php
// Approach 1: brute force. Try every start, extend up to n elements, wrap with % n.
function bruteForce(array $nums): int {
    $n = count($nums);
    $best = PHP_INT_MIN;
    for ($start = 0; $start < $n; $start++) {
        $sum = 0;
        for ($len = 1; $len <= $n; $len++) {
            $sum += $nums[($start + $len - 1) % $n];
            $best = max($best, $sum);
        }
    }
    return $best;
}

// Approach 2: prefix + suffix. A wrapping segment = a suffix [j..n-1] joined to a prefix [0..i], i < j.
function prefixSuffix(array $nums): int {
    $n = count($nums);
    $run = $best = $nums[0]; // plain Kadane for non-wrapping segments
    for ($i = 1; $i < $n; $i++) {
        $run = $run < 0 ? $nums[$i] : $run + $nums[$i];
        $best = max($best, $run);
    }
    $leftMax = [$nums[0]]; // leftMax[i] = largest prefix sum within nums[0..i]
    $prefix = $nums[0];
    for ($i = 1; $i < $n; $i++) {
        $prefix += $nums[$i];
        $leftMax[$i] = max($leftMax[$i - 1], $prefix);
    }
    $suffix = 0;
    for ($j = $n - 1; $j >= 1; $j--) {
        $suffix += $nums[$j]; // sum of nums[j..n-1]
        $best = max($best, $suffix + $leftMax[$j - 1]);
    }
    return $best;
}

// Approach 3: Kadane both ways. Best wrapping segment = whole-array total minus the worst contiguous segment.
function maxSubarraySumCircular(array $nums): int {
    $total = 0;
    $curMax = 0;
    $bestMax = $nums[0];
    $curMin = 0;
    $bestMin = $nums[0];
    foreach ($nums as $x) {
        $curMax = max($curMax + $x, $x);
        $bestMax = max($bestMax, $curMax);
        $curMin = min($curMin + $x, $x);
        $bestMin = min($bestMin, $curMin);
        $total += $x;
    }
    // All negative: bestMin is the whole array, and total - bestMin = 0 is the empty segment, which is not allowed.
    if ($bestMax < 0) return $bestMax;
    return max($bestMax, $total - $bestMin);
}
```

```rust
// Approach 1: brute force. Try every start, extend up to n elements, wrap with % n.
fn brute_force(nums: &[i32]) -> i32 {
    let n = nums.len();
    let mut best = i32::MIN;
    for start in 0..n {
        let mut sum = 0;
        for len in 1..=n {
            sum += nums[(start + len - 1) % n];
            best = best.max(sum);
        }
    }
    best
}

// Approach 2: prefix + suffix. A wrapping segment = a suffix [j..n-1] joined to a prefix [0..i], i < j.
fn prefix_suffix(nums: &[i32]) -> i32 {
    let n = nums.len();
    let (mut run, mut best) = (nums[0], nums[0]); // plain Kadane for non-wrapping segments
    for &x in &nums[1..] {
        run = if run < 0 { x } else { run + x };
        best = best.max(run);
    }
    let mut left_max = vec![0; n]; // left_max[i] = largest prefix sum within nums[0..i]
    let mut prefix = nums[0];
    left_max[0] = prefix;
    for i in 1..n {
        prefix += nums[i];
        left_max[i] = left_max[i - 1].max(prefix);
    }
    let mut suffix = 0;
    for j in (1..n).rev() {
        suffix += nums[j]; // sum of nums[j..n-1]
        best = best.max(suffix + left_max[j - 1]);
    }
    best
}

// Approach 3: Kadane both ways. Best wrapping segment = whole-array total minus the worst contiguous segment.
fn max_subarray_sum_circular(nums: &[i32]) -> i32 {
    let mut total = 0;
    let (mut cur_max, mut best_max) = (0, nums[0]);
    let (mut cur_min, mut best_min) = (0, nums[0]);
    for &x in nums {
        cur_max = (cur_max + x).max(x);
        best_max = best_max.max(cur_max);
        cur_min = (cur_min + x).min(x);
        best_min = best_min.min(cur_min);
        total += x;
    }
    // All negative: best_min is the whole array, and total - best_min = 0 is the empty segment, which is not allowed.
    if best_max < 0 {
        return best_max;
    }
    best_max.max(total - best_min)
}
```

Each file checks 8 cases. Seven fixed cases cover an all-negative array, a single-element array, a case whose answer wraps and a case whose answer does not. The eighth generates 500 random arrays (a Park-Miller generator with a fixed seed) and requires all three approaches to agree. All seven languages print:

```text
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurement above, for example:

```text
n=3000: brute force 12.7 ms, Kadane 0.09 ms, match: true
n=10000: brute force 141.2 ms, Kadane 0.70 ms, match: true
n=30000: brute force 1267.1 ms, Kadane 1.23 ms, match: true
```

## Misconceptions and common traps

- **Forgetting the all-negative case.** `max(bestMax, total − bestMin)` returns 0 for `[−4, −2, −7]`, while the answer is −2. Check `bestMax < 0` first.
- **Doubling the array and running Kadane.** On `[5, −3, 5, 5, −3, 5]`, Kadane returns 14 by adding all six numbers, using each element twice. The right answer is 10 (`5 + 5`, across the edge). The doubled array only works with an extra length ≤ n constraint, which is why it needs a monotonic deque.
- **Starting `bestMax` at 0.** As in the anchor problem, an all-negative array would return 0. Start at `nums[0]`.
- **Taking `total − bestMin` without the max against `bestMax`.** If the smallest segment is a single positive number (an all-positive array such as `[1, 2, 3]`), `total − bestMin = 5`, but the answer is the whole array, 6, which `bestMax` holds.
- **Overflow.** The largest sum is 3 · 10⁴ · 3 · 10⁴ = 9 · 10⁸, which fits a signed 32-bit integer (up to about 2.1 · 10⁹). Java `int` and Rust `i32` are enough. With larger limits you would need 64 bits, and a Rust debug build panics on overflow instead of wrapping.
- **Python `float("-inf")` in the brute force.** The starting value is a float, but after the first element `max` returns an integer. The function still returns an `int` because the array is never empty.
- **Negative remainders when wrapping backward.** The index `(start + len − 1) % n` is never negative, so it is safe. If you wrap backward (`i − 1`), Go, Java, JS, PHP and Rust all return a negative remainder; only Python returns a non-negative one. Write `(i − 1 + n) % n`.

## Self-check questions

> [!question]- Why does the largest wrapping segment match the smallest contiguous middle segment?
> A wrapping segment holds every element except one contiguous middle piece. Its sum is `total` minus that piece's sum. `total` is fixed, so the smaller the skipped piece, the larger the wrapping segment.

> [!question]- Why is "every number is negative" equivalent to bestMax < 0?
> If some number x ≥ 0 exists, the segment `[x]` gives `bestMax ≥ 0`. Otherwise every number is negative, every non-empty segment has a negative sum, and `bestMax < 0`.

> [!question]- For [2, −1, 2, −1, 2], what is the answer and which shape is it?
> `total = 4` and the smallest segment is a single `−1`, so the wrapping shape scores `4 − (−1) = 5`. For example, skip the first −1: `[2, −1, 2]` at the end joined to `[2]` at the start. Plain Kadane only reaches 4 (the whole array). The answer is 5, wrapping.

> [!question]- The prefix + suffix version uses leftMax[j − 1], not leftMax[j]. Why?
> The suffix starts at `j`. If the prefix were allowed to reach `j`, the element `nums[j]` would be added twice.

## References

- [LeetCode 918, Maximum Sum Circular Subarray](https://leetcode.com/problems/maximum-sum-circular-subarray/)
- [Maximum subarray problem, Wikipedia](https://en.wikipedia.org/wiki/Maximum_subarray_problem)
