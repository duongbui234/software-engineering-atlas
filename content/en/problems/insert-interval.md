---
title: "Insert Interval"
description: "Insert a new interval into a sorted list of non-overlapping intervals and merge every interval it touches, with one three-phase O(n) pass: copy what comes before, absorb the overlap with min/max, copy what comes after."
date: 2026-11-28
tags: [algorithms, neetcode, intervals]
level: intermediate
draft: false
type: problem
lc: 57
lang: en
sources:
  - https://leetcode.com/problems/insert-interval/
  - https://docs.python.org/3/howto/sorting.html
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html
  - https://v8.dev/blog/array-sort
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://pkg.go.dev/builtin#append
  - https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by
  - https://www.php.net/manual/en/function.usort.php
---

> [!tldr] Quick read
> - The list is sorted by start and no two intervals overlap, so the ends increase too. That is why the new interval splits the list into exactly three contiguous runs: **before**, **overlap**, **after**.
> - Phase 1 copies every interval with `end < new start`. Phase 2 absorbs every interval with `start ≤ new end`, taking the `min` of the starts and the `max` of the ends. Phase 3 copies the rest. One pass, O(n).
> - The intervals in this problem are **closed**: touching at a single point (`[1, 3]` and `[3, 6]`) counts as overlapping and must be merged. The strict-comparison version (`<` instead of `≤`) is wrong on 4,216 of 20,000 random trials.
> - Appending, re-sorting and merging is also correct, O(n log n) in the worst case. Binary searching for both edges of the overlap window takes only 34 probes at n = 200,000, but it is still O(n) because the result has to be copied into a new array.

> [!info] Context
> This is LeetCode problem 57 at [[en/posts/2026-11-28-neetcode-intervals|station MISC-05: Intervals]] on **the NeetCode Line: Mixed Techniques**. I picture strips of tape already stuck on a ruler, plus one new strip to add. You only need arrays, loops and comparing numbers; reading [[en/problems/merge-intervals|Merge Intervals]] first makes the familiar merge step easy to spot.

> [!abstract]- Quick glossary for this post (click to open)
> - Interval `[start, end]`: every number from start to end, both ends included. Here it is a closed interval, unlike the [[en/concepts/half-open-interval|half-open interval]] `[lo, hi)` many libraries use.
> - [[en/concepts/interval-overlap|Two intervals overlap]] when they share at least one point: `[a, b]` and `[s, e]` overlap when `a ≤ e` and `s ≤ b`.
> - [[en/concepts/interval-merging|Interval merging]]: replace a group of overlapping intervals with a single one whose start is the smallest start and whose end is the largest end.
> - Non-overlapping: no two intervals in the list overlap.
> - [[en/concepts/binary-search|Binary search]]: on a sorted sequence, each probe throws away half, so finding a boundary costs about log₂ n comparisons.
> - Adaptive sort: a sorting algorithm that exploits order already present in the data, so a nearly sorted sequence costs fewer than n log n comparisons.

## Picture it first: adding one more strip of tape to a ruler

A ruler with integer marks already has a few strips of tape stuck on it, left to right, none on top of another. Now one more strip has to go on. Tape sticks to tape: if the new strip touches or covers an old one, even sharing a single mark, the two become one big strip. At the end the ruler must still hold separate strips, ordered left to right.

I run my hand along the ruler from the start. Strips lying entirely to the left of where the new strip begins stay put. At the first strip that touches the new one, I start rolling them together: the big strip runs from the leftmost start to the rightmost end in the group. When I reach a strip that begins after the big strip's right end, I stop rolling, and every strip from there on stays put.

| Everyday life | Concept |
|---|---|
| A ruler with integer marks | the number line, values from 0 to 10⁵ |
| Strips already on it, separate, left to right | `intervals` sorted by start, non-overlapping |
| The new strip to add | `newInterval = [s, e]` |
| A strip entirely left of where the new strip begins | phase 1: `end < s`, copy as is |
| A strip that touches or covers the new one, even at one mark | overlap: `start ≤ e` and `end ≥ s` |
| Rolling them into one big strip | `s = min(s, start)`, `e = max(e, end)` |
| A strip that begins after the big strip's right end | phase 3: `start > e`, copy as is |
| Peeling everything off, reordering and sticking it all back | append, re-sort, merge: O(n log n) |

With strips `[1, 2]`, `[4, 6]`, `[8, 10]`, `[13, 14]` and the new strip `[5, 9]`:

```mermaid
flowchart TB
  A["[1, 2]: right end 2 < 5<br/>phase 1: leave it"]
  B["[4, 6]: 6 ≥ 5 and 4 ≤ 9<br/>phase 2: roll into [4, 9]"]
  C["[8, 10]: 8 ≤ 9<br/>phase 2: roll into [4, 10]"]
  D["[13, 14]: 13 > 10<br/>stick [4, 10], go to phase 3"]
  E["phase 3: leave [13, 14]"]
  F["Result:<br/>[1, 2], [4, 10], [13, 14]"]
  A --> B --> C --> D --> E --> F
```

## The problem: insert an interval and keep the list non-overlapping

You get a list `intervals` of 0 to 10⁴ closed intervals `[start, end]` with 0 ≤ start ≤ end ≤ 10⁵, sorted ascending by start, with no two intervals overlapping. You also get one interval `newInterval` within the same limits. Return the list after adding the new interval, still sorted by start and still non-overlapping: any interval that overlaps the new one gets merged. Two intervals count as overlapping when they share at least one point. You may return a new array instead of modifying the input in place. My own example: inserting `[3, 6]` into `[[1, 3], [6, 8]]` gives `[[1, 8]]`, because the new interval touches both intervals exactly at their endpoints. [Original problem: LeetCode 57](https://leetcode.com/problems/insert-interval/)

The first time, I wrote the phase 1 condition as `end <= s`, out of half-open habit. On the example above, `[1, 3]` has `3 <= 3`, so it gets copied unchanged, and the result comes out as `[[1, 3], [3, 6], [6, 8]]`: three intervals that pairwise share an endpoint, which breaks the rules. The equals sign is the whole problem.

## How it works

### Why the ends increase too

Two neighboring intervals in the list do not overlap, so the later one starts after the earlier one ends: `end[i] < start[i+1] ≤ end[i+1]`. So both the starts and the ends increase. This is what makes the three phases work: the condition `end < s` holds on a prefix and then fails forever after, and the condition `start ≤ e` also holds on a prefix and then fails forever after.

### The overlap test against the new interval

The interval `[a, b]` and the new interval `[s, e]` share a point if and only if `a ≤ e` and `s ≤ b`. Its negation is `b < s` (entirely to the left) or `a > e` (entirely to the right). The three phases are exactly the three regions of this test:

```mermaid
flowchart TB
  A["Look at the next [a, b]"]
  B["b < s ?"]
  C["yes: fully left<br/>phase 1: copy"]
  D["a ≤ e ?"]
  E["yes: shared point<br/>phase 2: min, max"]
  F["no: fully right<br/>push [s, e]<br/>phase 3: copy the rest"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D
  D -- "yes" --> E
  D -- "no" --> F
```

In phase 2 only `a ≤ e` needs testing: phase 1 just stopped, which means `b ≥ s`, and since the ends increase, every later interval also has `b ≥ s`. But `e` can grow during phase 2 (an absorbed interval may stick out to the right), so the comparison must use the latest `e`, not the original one.

### Approach 1: append, re-sort, merge

The lazy way: append the new interval to the end of the list, sort again by start, then run exactly the [[en/problems/merge-intervals|Merge Intervals]] algorithm (keep one interval being merged; if the next one has `start ≤ current end`, extend the end, otherwise close it). It is correct and reuses the code from problem 56, but it costs O(n log n) time in the worst case and O(n) memory. It throws away exactly the information the problem hands you: the list is already sorted and already non-overlapping. It is the [[en/concepts/sort-then-scan|sort then scan]] template applied where no sorting is needed.

### Approach 2: one pass, three phases

Walk once with an index `i`:

| Phase | Loop condition | What it does |
|---|---|---|
| 1 | `intervals[i].end < s` | copy `intervals[i]` to the result |
| 2 | `intervals[i].start ≤ e` | `s = min(s, start)`, `e = max(e, end)` |
| between | (phase 2 just stopped) | push `[s, e]` to the result |
| 3 | elements remain | copy `intervals[i]` to the result |

Each interval is looked at exactly once, so the time is O(n) and the memory is O(n) for the result array (O(1) beyond it). A trace with `[[1, 2], [4, 6], [8, 10], [13, 14]]` and `[5, 9]`:

| i | interval | test | phase | s, e after the step |
|---|---|---|---|---|
| 0 | [1, 2] | 2 < 5 | 1, copy | 5, 9 |
| 1 | [4, 6] | 6 < 5 false; 4 ≤ 9 | 2, absorb | 4, 9 |
| 2 | [8, 10] | 8 ≤ 9 | 2, absorb | 4, 10 |
| 3 | [13, 14] | 13 ≤ 10 false | push [4, 10]; 3, copy | 4, 10 |

The edge cases all fall into the three phases on their own, with no special branch:

| Case | What happens | Example |
|---|---|---|
| Empty list | none of the three loops runs; only the new interval is pushed | `[]` + `[4, 7]` → `[[4, 7]]` |
| New interval before all | phases 1 and 2 do not run; phase 3 copies everything | `[[5, 6]]` + `[1, 2]` → `[[1, 2], [5, 6]]` |
| New interval after all | phase 1 copies everything | `[[1, 2]]` + `[5, 6]` → `[[1, 2], [5, 6]]` |
| New interval covers all | phase 2 absorbs everything | `[[2, 3], [5, 6], [8, 9]]` + `[1, 10]` → `[[1, 10]]` |
| Touching endpoints | `3 < 3` is false, so phase 2 starts; `6 ≤ 6` is true, so it absorbs | `[[1, 3], [6, 8]]` + `[3, 6]` → `[[1, 8]]` |
| Adjacent integers | `[1, 1]` and `[2, 2]` share no point, so no merge | `[[1, 1], [3, 3]]` + `[2, 2]` → keeps three intervals |

### Approach 3: binary search for both edges of the overlap window

Because both starts and ends increase, both edges of the "overlap" run can be found with [[en/concepts/binary-search|binary search]]: `left` is the first index with `end ≥ s`, `right` is the first index with `start > e`. The intervals from `left` to `right − 1` overlap the new one. The merged interval starts at `min(s, intervals[left].start)` and ends at `max(e, intervals[right − 1].end)`, because within that run the first interval has the smallest start and the last has the largest end.

The two searches cost O(log n). But the result is a new array holding the first `left` intervals, one merged interval and the last `n − right` intervals, so O(n) elements still have to be copied. The total time stays O(n), the same as approach 2. Even when modifying the array in place is allowed, removing a run from the middle of an array shifts the tail, which is still O(n). Binary search only pays off when the list lives in a structure that can insert and delete without shifting a whole array.

| Approach | Time | Extra memory | Notes |
|---|---|---|---|
| Append, re-sort, merge | O(n log n) worst case | O(n) | Reuses Merge Intervals; wastes the existing order |
| One pass, three phases | O(n) | O(1) beyond the result | Main approach |
| Binary search for both edges | O(log n) probes + O(n) copies | O(1) beyond the result | Fewer comparisons, not fewer copies |
| Referee: paint points on the number line | O(n + largest value) | O(largest value) | Cross-checking only |

### Measuring: re-sort, one pass, binary search

The problem limit is n ≤ 10⁴. To see a difference, I built n = 200,000 intervals `[3i, 3i + 1]` (20 times the limit) and a new interval `[240002, 360000]` that covers 40,000 intervals in the middle; the result has 160,001 intervals. The file counts the calls to the sort's comparison function, the intervals the one-pass approach walks, and the probes plus the intervals copied by the binary-search approach. Each language measured once on my machine:

| Language | Re-sort: comparisons | Re-sort | One pass (200,000 steps) | Binary search (34 probes + 160,000 copies) |
|---|---|---|---|---|
| TypeScript (Node) | 200,035 | 33.9 ms | 4.3 ms | 1.0 ms |
| Python | 200,035 | 59.0 ms | 16.1 ms | 2.5 ms |
| Go | 320,012 | 20.8 ms | 6.8 ms | 0.4 ms |
| Java | 200,035 | 4.7 ms | 1.4 ms | 0.2 ms |
| JavaScript (Node) | 200,035 | 33.5 ms | 3.9 ms | 1.2 ms |
| PHP | 3,552,567 | 197.5 ms | 5.9 ms | 9.2 ms |
| Rust | 320,000 | 8.4 ms | 2.8 ms | 4.0 ms |

The comparison counts tell a story I did not expect. Python, Java and V8 use Timsort, an adaptive sort: the Python docs say it "can take advantage of any ordering already present in a dataset", and the Java docs say it "requires far fewer than n lg(n) comparisons when the input array is partially sorted". The list is out of place by exactly one element at the end, so Timsort needs only about n + 35 comparisons. Go and Rust need about 1.6n. PHP needs 3,552,567, close to n log₂ n = 3.52 million: on this run `usort` did not exploit the existing order. Even with close to n comparisons, re-sorting is still slower than the one pass in all seven languages, because it copies the whole list, calls the comparison function through a callback, and runs an extra merge pass. Binary search is the fastest in five languages (partly thanks to block copies with `slice`, `arraycopy`, `append`), but slower than the one pass in PHP and Rust on this run; either way it still copies 160,000 intervals, so it cannot get below O(n).

## Runnable example

[TypeScript](../code/neetcode-insert-interval/insert.ts) · [Python](../code/neetcode-insert-interval/insert.py) · [Go](../code/neetcode-insert-interval/insert.go) · [Java](../code/neetcode-insert-interval/insert.java) · [JavaScript](../code/neetcode-insert-interval/insert.js) · [PHP](../code/neetcode-insert-interval/insert.php) · [Rust](../code/neetcode-insert-interval/insert.rs)

```ts
// Main approach: one pass, three phases (before, overlap, after)
function insert(intervals: Iv[], nw: Iv, c: Counter = { cmp: 0, copy: 0 }): Iv[] {
    const out: Iv[] = []
    const n = intervals.length
    let i = 0
    let [s, e] = nw
    // Phase 1: ends before the new interval starts, no contact: copy as is
    while (i < n && intervals[i][1] < s) {
        out.push(intervals[i])
        i++
        c.cmp++
    }
    // Phase 2: starts no later than e, so they share a point: absorb with min/max
    while (i < n && intervals[i][0] <= e) {
        s = Math.min(s, intervals[i][0])
        e = Math.max(e, intervals[i][1])
        i++
        c.cmp++
    }
    out.push([s, e])
    // Phase 3: starts after e, entirely to the right: copy as is
    while (i < n) {
        out.push(intervals[i])
        i++
        c.cmp++
    }
    return out
}
```

```python
# Main approach: one pass, three phases (before, overlap, after)
def insert(intervals, nw, c=None):
    c = c if c is not None else {"cmp": 0, "copy": 0}
    out = []
    n = len(intervals)
    i = 0
    s, e = nw
    # Phase 1: ends before the new interval starts, no contact: copy as is
    while i < n and intervals[i][1] < s:
        out.append(intervals[i])
        i += 1
        c["cmp"] += 1
    # Phase 2: starts no later than e, so they share a point: absorb with min/max
    while i < n and intervals[i][0] <= e:
        s = min(s, intervals[i][0])
        e = max(e, intervals[i][1])
        i += 1
        c["cmp"] += 1
    out.append([s, e])
    # Phase 3: starts after e, entirely to the right: copy as is
    while i < n:
        out.append(intervals[i])
        i += 1
        c["cmp"] += 1
    return out
```

```go
// Main approach: one pass, three phases (before, overlap, after)
func insert(intervals [][]int, nw []int, c *counter) [][]int {
	out := [][]int{}
	n := len(intervals)
	i := 0
	s, e := nw[0], nw[1]
	// Phase 1: ends before the new interval starts, no contact: copy as is
	for i < n && intervals[i][1] < s {
		out = append(out, intervals[i])
		i++
		c.cmp++
	}
	// Phase 2: starts no later than e, so they share a point: absorb with min/max
	for i < n && intervals[i][0] <= e {
		s = min(s, intervals[i][0])
		e = max(e, intervals[i][1])
		i++
		c.cmp++
	}
	out = append(out, []int{s, e})
	// Phase 3: starts after e, entirely to the right: copy as is
	for i < n {
		out = append(out, intervals[i])
		i++
		c.cmp++
	}
	return out
}
```

```java
// Main approach: one pass, three phases (before, overlap, after)
static int[][] insertScan(int[][] intervals, int[] nw) {
    List<int[]> out = new ArrayList<>();
    int n = intervals.length;
    int i = 0;
    int s = nw[0], e = nw[1];
    // Phase 1: ends before the new interval starts, no contact: copy as is
    while (i < n && intervals[i][1] < s) {
        out.add(intervals[i]);
        i++;
        cmp++;
    }
    // Phase 2: starts no later than e, so they share a point: absorb with min/max
    while (i < n && intervals[i][0] <= e) {
        s = Math.min(s, intervals[i][0]);
        e = Math.max(e, intervals[i][1]);
        i++;
        cmp++;
    }
    out.add(new int[] {s, e});
    // Phase 3: starts after e, entirely to the right: copy as is
    while (i < n) {
        out.add(intervals[i]);
        i++;
        cmp++;
    }
    return out.toArray(new int[0][]);
}
```

```js
// Main approach: one pass, three phases (before, overlap, after)
function insert(intervals, nw, c = { cmp: 0, copy: 0 }) {
    const out = []
    const n = intervals.length
    let i = 0
    let [s, e] = nw
    // Phase 1: ends before the new interval starts, no contact: copy as is
    while (i < n && intervals[i][1] < s) {
        out.push(intervals[i])
        i++
        c.cmp++
    }
    // Phase 2: starts no later than e, so they share a point: absorb with min/max
    while (i < n && intervals[i][0] <= e) {
        s = Math.min(s, intervals[i][0])
        e = Math.max(e, intervals[i][1])
        i++
        c.cmp++
    }
    out.push([s, e])
    // Phase 3: starts after e, entirely to the right: copy as is
    while (i < n) {
        out.push(intervals[i])
        i++
        c.cmp++
    }
    return out
}
```

```php
// Main approach: one pass, three phases (before, overlap, after)
function insertScan(array $intervals, array $nw): array {
    global $cmp;
    $out = [];
    $n = count($intervals);
    $i = 0;
    [$s, $e] = $nw;
    // Phase 1: ends before the new interval starts, no contact: copy as is
    while ($i < $n && $intervals[$i][1] < $s) {
        $out[] = $intervals[$i];
        $i++;
        $cmp++;
    }
    // Phase 2: starts no later than e, so they share a point: absorb with min/max
    while ($i < $n && $intervals[$i][0] <= $e) {
        $s = min($s, $intervals[$i][0]);
        $e = max($e, $intervals[$i][1]);
        $i++;
        $cmp++;
    }
    $out[] = [$s, $e];
    // Phase 3: starts after e, entirely to the right: copy as is
    while ($i < $n) {
        $out[] = $intervals[$i];
        $i++;
        $cmp++;
    }
    return $out;
}
```

```rust
// Main approach: one pass, three phases (before, overlap, after)
fn insert(intervals: &[Vec<i32>], nw: &[i32], c: &mut Counter) -> Vec<Vec<i32>> {
    let mut out = Vec::with_capacity(intervals.len() + 1);
    let n = intervals.len();
    let mut i = 0;
    let (mut s, mut e) = (nw[0], nw[1]);
    // Phase 1: ends before the new interval starts, no contact: copy as is
    while i < n && intervals[i][1] < s {
        out.push(intervals[i].clone());
        i += 1;
        c.cmp += 1;
    }
    // Phase 2: starts no later than e, so they share a point: absorb with min/max
    while i < n && intervals[i][0] <= e {
        s = s.min(intervals[i][0]);
        e = e.max(intervals[i][1]);
        i += 1;
        c.cmp += 1;
    }
    out.push(vec![s, e]);
    // Phase 3: starts after e, entirely to the right: copy as is
    while i < n {
        out.push(intervals[i].clone());
        i += 1;
        c.cmp += 1;
    }
    out
}
```

The tabs show the one-pass three-phase approach; the line that increments `cmp` exists only to count steps for the measurement. The downloadable files also contain re-sorting, binary search, the strict-comparison bug and the referee. The nine hand-made test cases cover an empty list, a new interval before all, after all, covering all, touching endpoints on both sides, landing in a gap, absorbing two intervals, sitting inside one interval, and three adjacent integer points that do not overlap. In each case, all three approaches and the referee must return exactly the expected list.

The referee uses no overlap test at all: it paints every point of every interval onto a doubled number line (cell 2x is the point x, cell 2x + 1 is the gap between x and x + 1, painted only when x and x + 1 belong to the same interval), then reads off the runs of consecutive painted cells. Thanks to the odd cell in between, `[1, 1]` and `[2, 2]` stay two separate runs. The second line cross-checks 20,000 random inputs (0 to 5 intervals, values up to about 30, the same MINSTD generator with seed 1 in all seven languages): an input counts as correct when all three approaches return exactly the referee's list. The third line runs the strict-comparison bug on the same 20,000 inputs. The last line is the measurement above (these are the TypeScript numbers).

```text
9/9 cases passed
20000/20000 cases passed (cross-checked against the referee)
Strict comparison (touching at one point not merged): wrong in 4216/20000 cases
n = 200000, 160001 intervals (match): re-sort 200035 comparisons (33.9 ms), one pass 200000 steps (4.3 ms), binary search 34 probes + 160000 copies (1.0 ms)
```

*(Output labels translated; the files themselves print Vietnamese.)*

All seven languages print the same first three lines. On the last line, the step counts of the one-pass and binary-search approaches are the same in every language; the re-sort comparison counts and the times differ, as in the table in How it works.

## Misconceptions and common traps

- Using strict comparisons (`end <= s` in phase 1, `start < e` in phase 2), which treats closed intervals as half-open. Two intervals touching at one point then never merge. The third line above: wrong on 4,216 of 20,000 inputs. [[en/problems/meeting-rooms-ii|Meeting Rooms II]] is the opposite, its meetings are half-open; reread the convention for each problem.
- Thinking `[1, 2]` and `[3, 4]` are "adjacent" and must merge. As closed intervals on integers they share no point, and the problem wants them kept apart.
- Comparing against the original `e` instead of the latest `e` in phase 2. An absorbed interval can stick out to the right and pull in the next one.
- Forgetting to push the merged `[s, e]` when phase 2 absorbs nothing (the new interval lands in a gap), or pushing it inside the loop so it gets repeated.
- Thinking binary search makes the whole problem O(log n). Only the search is O(log n); the result is a new array, so O(n) copying remains.
- TypeScript, JavaScript: `sort()` without a comparison function converts elements to strings and compares those (MDN). I ran `[[10, 11], [9, 9], [2, 3]].sort()` and got `[[10,11],[2,3],[9,9]]`, because the string `"10,11"` comes before `"2,3"`. Approach 1 must write `sort((a, b) => a[0] - b[0])`.
- Python: the one-pass result holds the very inner lists of the input. If the re-sort approach did `out.append(iv)` and then modified `out[-1][1]`, it would modify the input too: I ran it on `[[1, 3], [6, 8]]` inserting `[2, 5]`, and after the call the input variable had become `[[1, 5], [6, 8]]`. The file copies a fresh `[s, e]` before extending it.
- Go: `append(intervals, nw)` writes straight into the caller's backing array when the slice has spare capacity (the `append` docs). I made a slice of length 2 and capacity 3, then called `append` twice with two different intervals: both results ended in `[9 9]`, because the second call overwrote the first one's slot. The file builds a new slice with `make` before appending.
- Java: `Arrays.equals` on `int[][]` compares the inner arrays with the object `equals`, which compares references; I ran `Arrays.equals(x, y)` on two `{{1, 2}}` arrays and got `false`, while `Arrays.deepEquals` gave `true`. The file uses `deepEquals`.
- PHP: `usort` sorts in place and always returns `true` (the PHP docs). Writing `$sorted = usort($all, ...)` gives you `bool(true)`, not the sorted array.
- Rust: indexes are `usize`, so `intervals[right - 1]` with `right == 0` does not give −1 but an error: the debug build I ran stopped with `attempt to subtract with overflow`. The file only reads `right - 1` inside `if left < right`. The standard library has `partition_point` for both binary searches: I ran `v.partition_point(|iv| iv[1] < 5)` on `[[1, 3], [6, 8], [9, 12]]` and got 1. LeetCode offers Rust for this problem, with a signature that takes and returns `Vec<Vec<i32>>`.

## Self-check questions

> [!question]- In a list sorted by start and non-overlapping, why do the ends increase too?
> Two neighboring intervals do not overlap, so the later one starts after the earlier one ends: `end[i] < start[i+1]`, and `start[i+1] ≤ end[i+1]`. So `end[i] < end[i+1]`.

> [!question]- Why does phase 2 only test `start ≤ e` and not `end ≥ s`?
> Phase 1 stops at the first interval with `end ≥ s`, and the ends increase, so every later interval also has `end ≥ s`. The remaining half of the overlap test is `start ≤ e`.

> [!question]- What does inserting `[4, 4]` into `[[1, 3], [5, 7]]` give? And inserting `[3, 5]`?
> `[4, 4]` shares no point with any interval (3 < 4 and 5 > 4), so the result is `[[1, 3], [4, 4], [5, 7]]`. `[3, 5]` touches `[1, 3]` at 3 and `[5, 7]` at 5, so it absorbs both: `[[1, 7]]`.

> [!question]- Does binary searching for both edges of the overlap window make the problem faster than O(n)?
> No. The search is only O(log n), but the result is a new array, so every interval that is not absorbed must be copied, which is O(n). Modifying the array in place also shifts the tail.

> [!question]- In the measurement, why does re-sorting stay slower than the one pass even though Timsort needs only about n comparisons?
> The list is out of place by only one element at the end, so Timsort sees almost the whole array as one sorted run. But re-sorting also copies the whole list, calls the comparison function through a callback at every step and runs an extra merge pass, while the one pass walks the list exactly once.

## References

- [LeetCode 57: Insert Interval](https://leetcode.com/problems/insert-interval/)
- [Python: Sorting Techniques](https://docs.python.org/3/howto/sorting.html) (Timsort exploits existing order)
- [Java SE 21: `java.util.Arrays`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html) (`sort` with a `Comparator`, `equals` and `deepEquals`)
- [V8: Getting things sorted in V8](https://v8.dev/blog/array-sort) (Timsort since V8 v7.0)
- [MDN: `Array.prototype.sort()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) (default order compares strings)
- [Go: `append`](https://pkg.go.dev/builtin#append) (reuses the backing array when capacity allows)
- [Rust: `slice::sort_by`](https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by)
- [PHP: `usort`](https://www.php.net/manual/en/function.usort.php) (always returns `true`)
