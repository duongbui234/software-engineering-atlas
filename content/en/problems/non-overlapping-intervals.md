---
title: "Non-overlapping Intervals"
description: "Remove as few intervals as possible so the rest don't overlap, which means keeping as many as possible: sort by right end and keep every interval that starts no earlier than the last kept one, with an exchange-argument proof and a measurement of O(n²) DP against O(n log n) greedy."
date: 2026-11-28
tags: [algorithms, neetcode, greedy, intervals, dynamic-programming]
level: intermediate
draft: false
type: problem
lc: 435
lang: en
sources:
  - https://leetcode.com/problems/non-overlapping-intervals/
---

> [!tldr] Quick read
> - Removing the fewest intervals is the same as keeping the most: answer = n − (the most intervals you can keep). Two intervals that only touch at an endpoint, like [1, 2] and [2, 3], do **not** count as overlapping.
> - The main approach is [[en/concepts/earliest-end-first|earliest end first]]: sort by right end, make one pass, and keep each interval whose left end is ≥ the right end of the last kept one. O(n log n) because of the sort.
> - Why it works is an exchange argument: in any optimal answer, replacing the first interval with the one that ends earliest stays valid and loses no interval.
> - Sorting by left end and always keeping the one that came first is wrong (wrong on 6,078/54,240 test inputs), and keeping the shortest first is wrong too (162/54,240). Sorting by left end but dropping the one with the larger right end on overlap is correct.
> - LIS-style DP in O(n²) takes 49,995,000 steps at n = 10,000; the greedy scan takes 10,000 steps plus the sort.

> [!info] Context
> This is LeetCode problem 435 at [[en/posts/2026-11-28-neetcode-intervals|station MISC-05: Intervals]] on **the NeetCode Line: Mixed Techniques**. I picture a small football pitch, the only one in the neighborhood, that receives a pile of booking slips with clashing times, and the manager wants to turn down as few slips as possible. You only need arrays, sorting and loops; reading [[en/problems/merge-intervals|Merge Intervals]] first makes the sort-then-scan habit for intervals familiar.

> [!abstract]- Quick glossary for this post (click to open)
> - Interval `[start, end]`: a stretch of time from `start` to `end`, with `start < end`. In this problem, two intervals [a, b] and [c, d] [[en/concepts/interval-overlap|overlap]] when `a < d` and `c < b`. The strict `<` means touching endpoints don't count, so in practice the intervals here behave like a [[en/concepts/half-open-interval|half-open interval]] `[start, end)`.
> - [[en/concepts/sort-then-scan|Sort then scan]]: sort the data by one key, and then a single loop is enough to decide.
> - [[en/concepts/greedy-choice|Greedy choice]]: at each step make a local decision right away, never go back, and then prove that decision does not lose the answer.
> - Exchange argument: take any optimal answer, swap one of its elements for the element greedy picks, and show the new answer is still valid and no worse.
> - DP (dynamic programming): store the answers to subproblems to build the answer to the larger problem. Here the subproblem is "the longest chain of intervals ending at interval i", just like [[en/problems/longest-increasing-subsequence|Longest Increasing Subsequence]].

## Picture it first: one pitch, many booking slips

My neighborhood has a single small football pitch. On Friday evening the owner gets a pile of booking slips, each with a start time and an end time. Two teams can't play at the same time, but if one team leaves at 8 o'clock, the next team can come in at 8. The owner wants to accept as many slips as possible, that is, turn down as few as possible.

The owner's trick: order the slips by **end time**, accept the one that ends earliest, cross out every slip that starts before that time, and repeat. The reason: the slip that ends earliest frees the pitch earliest, so it leaves the most time for the teams after it. A short slip wedged between two others is not necessarily a good pick, and the slip that starts earliest but runs late into the night is even worse.

| Everyday life | Concept |
|---|---|
| One booking slip | one interval `[start, end]` |
| Two teams playing at the same time | two overlapping intervals (`a < d` and `c < b`) |
| One team leaves at 8, the next comes in at 8 | touching endpoints: no overlap |
| Ordering slips by end time | sorting by `end` |
| "The pitch is free from what time" | `lastEnd`, the right end of the last kept interval |
| Accept a slip that starts no earlier than that | `start >= lastEnd`: keep |
| Turn down the fewest slips | answer = n − number kept |

With five slips [2, 6], [1, 3], [4, 5], [5, 9], [7, 8], ordering by end time gives [1, 3], [4, 5], [2, 6], [7, 8], [5, 9]:

```mermaid
flowchart TB
  A["Pitch free at the start"]
  B["[1, 3]: accept<br/>free from 3"]
  C["[4, 5]: 4 ≥ 3, accept<br/>free from 5"]
  D["[2, 6]: 2 < 5, turn down"]
  E["[7, 8]: 7 ≥ 5, accept<br/>free from 8"]
  F["[5, 9]: 5 < 8, turn down"]
  G["Accept 3, turn down 2<br/>answer: 2"]
  A --> B --> C --> D --> E --> F --> G
```

## The problem: remove the fewest intervals

You get an array of n intervals `[start, end]`, 1 ≤ n ≤ 100,000, each endpoint an integer in [−50,000, 50,000] with `start < end`. Return the smallest number of intervals to remove so that the remaining intervals are pairwise non-overlapping. The problem's convention: two intervals that only touch at one point, like [1, 2] and [2, 3], do not count as overlapping. My own examples: `[[1, 10], [2, 3], [4, 5]]` gives 1 (remove [1, 10]), and `[[1, 3], [3, 5]]` gives 0. [Original problem: LeetCode 435](https://leetcode.com/problems/non-overlapping-intervals/)

My first attempt copied Merge Intervals: sort by left end, and when an interval overlaps the one being kept, drop the new one. On `[[1, 10], [2, 3], [4, 5]]` that keeps [1, 10] and drops both later intervals, giving 2. The right answer is 1. The interval that comes first is not necessarily the one to keep: it may hold the pitch until late at night.

## How it works

### Brute force: try every subset

Each interval is either kept or removed, so there are 2ⁿ subsets. For each subset, compare every pair to see whether any pair overlaps (O(n²)), and remember the largest valid subset. The answer is n minus its size. That is O(2ⁿ · n²) in total, usable only when n is tiny. I keep it as the referee for test inputs of 1 to 4 intervals.

### DP: the longest chain of intervals, like LIS

A set of non-overlapping intervals, ordered by left end, is a chain where each interval ends before (or exactly when) the next one starts. So the problem becomes: find the longest such chain. Sort by left end and let `keep[i]` be the length of the longest chain ending at interval i:

`keep[i] = 1 + max(keep[j])` over every `j < i` with `end[j] ≤ start[i]` (if there is no such j, `keep[i] = 1`).

The answer is `n − max(keep)`. This is exactly the frame of [[en/problems/longest-increasing-subsequence|Longest Increasing Subsequence]], with "smaller than" replaced by "ends before it starts". Two nested loops give O(n²) time and O(n) memory. At the problem's n = 100,000, that is about 5 billion comparisons (an estimate, n²/2), too slow for LeetCode.

### Greedy: earliest end first

Sort by right end. Set `lastEnd = −∞`. Go through in order: an interval with `start ≥ lastEnd` is kept and sets `lastEnd = end`; anything else is removed. The answer is n − the number kept. The sort costs O(n log n), the scan O(n), and the extra memory is O(n) for the sorted copy (or O(1) if you sort in place).

Why does picking the interval that ends earliest never lose the answer? Here is the exchange argument:

```mermaid
flowchart TB
  A["Let g be the interval<br/>with the smallest right end"]
  B["Take an optimal answer O<br/>ordered by right end"]
  C["The first interval of O is o<br/>end(g) ≤ end(o)"]
  D["Every other interval of O<br/>starts at end(o) or later"]
  E["So they also start<br/>at end(g) or later"]
  F["Replace o with g: still valid<br/>same number of intervals"]
  G["Repeat with the intervals<br/>starting at end(g) or later"]
  A --> B --> C --> D --> E --> F --> G
```

Step F is the crux: g ends no later than o, so it cannot overlap any interval that o doesn't overlap. After keeping g, what remains is the same problem on the intervals that start at `end(g)` or later, which is exactly what the scan continues with, using `lastEnd = end(g)`. Induction on the number of kept intervals shows greedy keeps exactly as many intervals as an optimal answer. This is also the classic activity selection problem.

### The sort-by-left-end variant

If you are used to sorting by left end as in Merge Intervals, you can still solve it, as long as you change the rule for an overlap. Keep `prevEnd` as the right end of the interval being kept. When a new interval has `start < prevEnd`, the two overlap and one of them must go: drop the one with the **larger right end**, that is, set `prevEnd = min(prevEnd, end)`, and count one removal. With no overlap, set `prevEnd = end`.

The reason is again an exchange: every later interval has a left end at or after the current `start`, so of two overlapping intervals, the one that ends earlier always leaves more room for what follows. The two approaches give the same answer on every test input (the second line of the runnable file).

### Two wrong rules and their counter-examples

```mermaid
flowchart TB
  subgraph S1["Keep the first to arrive"]
    direction LR
    A1["[1, 10]"] ~~~ A2["[2, 3]"] ~~~ A3["[4, 5]"]
  end
  subgraph S2["Keep the shortest"]
    direction LR
    B1["[1, 5]"] ~~~ B2["[4, 7]"] ~~~ B3["[6, 10]"]
  end
  S1 ~~~ S2
```

- **Sort by left end, always keep the one that came first.** On [1, 10], [2, 3], [4, 5]: it keeps [1, 10] and drops the other two, giving 2. The best is to remove only [1, 10], giving 1. The interval that came first runs long and blocks all the later ones.
- **Keep the shortest interval first.** On [1, 5], [4, 7], [6, 10]: the shortest is [4, 7] (length 3), but it overlaps both [1, 5] and [6, 10], so this rule keeps 1 interval and removes 2. The best is to remove only [4, 7], since [1, 5] and [6, 10] don't overlap. Short does not mean it frees the pitch early.

Earliest end first has no counter-example, as the proof above shows. On these two examples, greedy by right end keeps [2, 3], [4, 5] and [1, 5], [6, 10].

| Approach | Time | Extra memory | Notes |
|---|---|---|---|
| Brute force over all subsets | O(2ⁿ · n²) | O(n) | Referee, n ≤ 4 in the file |
| Longest-chain DP | O(n²) | O(n) | Correct, but slow at n = 100,000 |
| Greedy by right end | O(n log n) | O(n) copy | Main approach |
| By left end, drop the larger right end | O(n log n) | O(n) copy | Equivalent to the main approach |

### Measuring: DP vs greedy

I built n = 10,000 intervals from a fixed formula: interval i starts at `(37·i) mod 10007` and has length `1 + (13·i) mod 50`. Both approaches agree on 8,604 intervals to remove. DP counts every comparison of a pair (j, i): n(n − 1)/2 = 49,995,000 steps. Greedy counts every iteration of the scan: 10,000 steps; the sort is not counted and is about n·log₂n ≈ 133,000 comparisons (an estimate). The times below include the sort, one run per language on my machine:

| Language | DP | Greedy |
|---|---|---|
| TypeScript (Node) | 163.3 ms | 1.23 ms |
| Python | 5,165.1 ms | 1.99 ms |
| Go | 90.7 ms | 0.77 ms |
| Java | 96.6 ms | 3.43 ms |
| JavaScript (Node) | 163.6 ms | 0.70 ms |
| PHP | 1,436.6 ms | 10.76 ms |
| Rust | 91.1 ms | 0.55 ms |

DP's step count grows with the square: double n and it quadruples. At the problem's n = 100,000, DP needs about 5 billion steps (an estimate; I did not measure it).

## Runnable example

[TypeScript](../code/neetcode-non-overlapping-intervals/erase.ts) · [Python](../code/neetcode-non-overlapping-intervals/erase.py) · [Go](../code/neetcode-non-overlapping-intervals/erase.go) · [Java](../code/neetcode-non-overlapping-intervals/erase.java) · [JavaScript](../code/neetcode-non-overlapping-intervals/erase.js) · [PHP](../code/neetcode-non-overlapping-intervals/erase.php) · [Rust](../code/neetcode-non-overlapping-intervals/erase.rs)

```ts
// Main approach: sort by right end, keep each interval that starts no earlier than the right end of the last kept one
function eraseOverlapIntervals(iv: Iv[], counter = { steps: 0 }): number {
    const a = [...iv].sort((x, y) => x[1] - y[1] || x[0] - y[0])
    let kept = 0
    let lastEnd = -Infinity // right end of the most recently kept interval
    for (const [s, e] of a) {
        counter.steps++
        if (s >= lastEnd) {
            kept++ // ends earliest among those still possible: keep it
            lastEnd = e
        }
    }
    return a.length - kept
}
```

```python
# Main approach: sort by right end, keep each interval that starts no earlier than the right end of the last kept one
def erase_overlap_intervals(iv, counter=None):
    a = sorted(iv, key=lambda x: (x[1], x[0]))
    kept = 0
    last_end = -math.inf  # right end of the most recently kept interval
    for s, e in a:
        if counter is not None:
            counter["steps"] += 1
        if s >= last_end:
            kept += 1  # ends earliest among those still possible: keep it
            last_end = e
    return len(a) - kept
```

```go
// Main approach: sort by right end, keep each interval that starts no earlier than the right end of the last kept one
func eraseOverlapIntervals(iv [][]int, steps *int64) int {
	a := slices.Clone(iv) // SortFunc sorts in place: copy first
	slices.SortFunc(a, func(x, y []int) int {
		if x[1] != y[1] {
			return x[1] - y[1]
		}
		return x[0] - y[0]
	})
	kept := 0
	lastEnd := math.MinInt // right end of the most recently kept interval
	for _, x := range a {
		*steps++
		if x[0] >= lastEnd {
			kept++ // ends earliest among those still possible: keep it
			lastEnd = x[1]
		}
	}
	return len(a) - kept
}
```

```java
// Main approach: sort by right end, keep each interval that starts no earlier than the right end of the last kept one
static int eraseOverlapIntervals(int[][] iv) {
    int[][] a = iv.clone(); // sort works in place: copy first
    Arrays.sort(a, Comparator.<int[]>comparingInt(x -> x[1]).thenComparingInt(x -> x[0]));
    int kept = 0;
    int lastEnd = Integer.MIN_VALUE; // right end of the most recently kept interval
    for (int[] x : a) {
        steps++;
        if (x[0] >= lastEnd) {
            kept++; // ends earliest among those still possible: keep it
            lastEnd = x[1];
        }
    }
    return a.length - kept;
}
```

```js
// Main approach: sort by right end, keep each interval that starts no earlier than the right end of the last kept one
function eraseOverlapIntervals(iv, counter = { steps: 0 }) {
    const a = [...iv].sort((x, y) => x[1] - y[1] || x[0] - y[0])
    let kept = 0
    let lastEnd = -Infinity // right end of the most recently kept interval
    for (const [s, e] of a) {
        counter.steps++
        if (s >= lastEnd) {
            kept++ // ends earliest among those still possible: keep it
            lastEnd = e
        }
    }
    return a.length - kept
}
```

```php
// Main approach: sort by right end, keep each interval that starts no earlier than the right end of the last kept one
function eraseOverlapIntervals(array $a): int {
    global $steps;
    usort($a, fn($x, $y) => [$x[1], $x[0]] <=> [$y[1], $y[0]]);
    $kept = 0;
    $lastEnd = PHP_INT_MIN; // right end of the most recently kept interval
    foreach ($a as [$s, $e]) {
        $steps++;
        if ($s >= $lastEnd) {
            $kept++; // ends earliest among those still possible: keep it
            $lastEnd = $e;
        }
    }
    return count($a) - $kept;
}
```

```rust
// Main approach: sort by right end, keep each interval that starts no earlier than the right end of the last kept one
fn erase_overlap_intervals(intervals: Vec<Vec<i32>>, steps: &mut u64) -> i32 {
    let mut a = intervals;
    a.sort_unstable_by_key(|x| (x[1], x[0]));
    let mut kept = 0;
    let mut last_end = i32::MIN; // right end of the most recently kept interval
    for x in &a {
        *steps += 1;
        if x[0] >= last_end {
            kept += 1; // ends earliest among those still possible: keep it
            last_end = x[1];
        }
    }
    a.len() as i32 - kept
}
```

The tabs show greedy by right end (`Iv` in the TypeScript version is `[number, number]`); the line that increments `steps` exists only to count for the measurement. The downloadable files also contain brute force, DP, the sort-by-left-end variant and the two wrong rules. The nine hand-made test cases cover a single interval, two intervals that only touch, four identical intervals, one long interval blocking two short ones, the shortest interval wedged in the middle, four intervals each shifted by one, negative endpoints, one long interval covering three disjoint ones, and an unsorted array. In each case brute force, DP, greedy and the left-end variant must all return the expected answer.

The second line cross-checks every sequence of 1 to 4 intervals with both endpoints in 0..5 (15 distinct intervals, counting order and repeats): 54,240 sequences. A sequence counts as correct when DP, greedy and the left-end variant all return the brute-force number. The next two lines run the two wrong rules on the same 54,240 sequences. The last line is the measurement above (these are the TypeScript numbers).

```text
9/9 cases passed
54240/54240 cases passed (cross-checked against brute force)
Sort by left end, keep the one that came first: wrong in 6078/54240 cases
Keep the shortest interval first: wrong in 162/54240 cases
n = 10000, remove 8604 intervals (match): DP 49995000 steps (163.3 ms), greedy 10000 steps (1.23 ms)
```

*(Output labels translated; the files themselves print Vietnamese.)*

All seven languages print the same first four lines and the same step counts on the last line; only the times differ, as in the table in How it works.

## Misconceptions and common traps

- Treating touching endpoints as an overlap: writing `start > lastEnd` instead of `start >= lastEnd`. On `[[1, 3], [3, 5]]` it removes one interval instead of 0. In a run outside the file on the same 54,240 sequences: wrong on 22,730.
- Initializing `lastEnd = 0`. Endpoints can be negative, so `[[-5, -1], [-3, 2], [0, 4]]` gives 2 instead of 1 (I ran it outside the file). Use −∞ or the smallest value of the number type.
- Sorting by left end and keeping the one that came first, as when merging intervals. The third line above: wrong on 6,078/54,240 sequences.
- Believing the shortest interval is the safest. The fourth line: wrong on 162/54,240 sequences, fewer but still wrong; counter-example [1, 5], [4, 7], [6, 10].
- Returning the number kept instead of the number removed. The problem asks for removals: n − kept.
- TypeScript, JavaScript: `sort()` without a compare function converts elements to strings and compares them as text. `[[10, 20], [9, 12]].sort()` leaves the order unchanged, because the string `"10,20"` comes before `"9,12"`. Always pass `(x, y) => x[1] - y[1]`.
- Python: `list.sort()` sorts in place and returns `None`. Writing `a = iv.sort(key=...)` and then `for s, e in a` raises `TypeError: 'NoneType' object is not iterable`. Use `sorted(iv, key=...)` when you need a new list.
- Go: `a := iv` copies only the slice header and shares the underlying array, so `slices.SortFunc(a, ...)` also sorts the caller's slice (I ran it: `iv` went from `[[3 4] [1 2]]` to `[[1 2] [3 4]]` as well). The file calls `slices.Clone` before sorting.
- Java: the comparator `(p, q) -> p[1] - q[1]` overflows when two values are more than `Integer.MAX_VALUE` apart. I ran it with right ends 1 and `Integer.MIN_VALUE`: the subtraction overflowed to a positive number and the order came out reversed. Within the problem's ±50,000 limits it cannot overflow, but `Comparator.comparingInt` or `Integer.compare` carry no such risk.
- PHP: `usort` sorts in place and returns a `bool`. Writing `$a = usort($a, ...)` turns `$a` into `true` (I ran it: `bool(true)`). PHP arrays are passed to functions by value, so sorting inside the function does not touch the caller's array.
- Rust: `for x in a` takes ownership of `a`, so `a.len()` after the loop fails to compile with `error[E0382]: borrow of moved value` (I ran it). Loop over `&a`. LeetCode offers Rust for this problem, with a signature taking `Vec<Vec<i32>>` and returning `i32`.

## Self-check questions

> [!question]- Why is removing the fewest intervals the same problem as keeping the most?
> Each interval is either kept or removed, so removed = n − kept. The largest number kept gives the smallest number removed.

> [!question]- In the exchange argument, why does replacing the first interval o with g create no new overlap?
> g has a right end no larger than o's, and every other interval in the answer starts at `end(o)` or later, so also at `end(g)` or later. So none of them overlaps g.

> [!question]- On `[[1, 4], [2, 3], [3, 6], [5, 7]]`, what does greedy by right end return?
> Sorted by right end: [2, 3], [1, 4], [3, 6], [5, 7]. Keep [2, 3] (lastEnd 3), remove [1, 4] (1 < 3), keep [3, 6] (3 ≥ 3, touching is not an overlap), remove [5, 7] (5 < 6). Kept 2, answer 2.

> [!question]- In the sort-by-left-end variant, which of two overlapping intervals do you drop, and why?
> Drop the one with the larger right end (`prevEnd = min(prevEnd, end)`). Every later interval starts at or after the current left end, so the interval that ends earlier always leaves more room.

> [!question]- How is the DP here like LIS?
> Both look for the longest chain in a fixed order: `keep[i] = 1 + max(keep[j])` over the j that come earlier and "fit" before i. In LIS, fitting means `nums[j] < nums[i]`; here it means `end[j] ≤ start[i]`.

## References

- [LeetCode 435: Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/)
