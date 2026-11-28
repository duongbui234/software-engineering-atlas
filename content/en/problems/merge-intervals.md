---
title: "Merge Intervals"
description: "Merge every overlapping interval into disjoint ones by sorting on the left end and scanning once, comparing each interval only with the last merged one and extending the right end with max."
date: 2026-11-28
tags: [algorithms, neetcode, intervals, sorting]
level: intermediate
draft: false
type: problem
lc: 56
lang: en
sources:
  - https://leetcode.com/problems/merge-intervals/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://pkg.go.dev/sort#Slice
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepEquals(java.lang.Object%5B%5D,java.lang.Object%5B%5D)
  - https://www.php.net/manual/en/function.end.php
  - https://doc.rust-lang.org/error_codes/E0499.html
---

> [!tldr] Quick read
> - Sort the intervals by left end, then make one pass: if the new interval starts before or exactly when the current merged interval ends, merge it in; otherwise close the current one and open a new one. This is [[en/concepts/interval-merging|interval merging]].
> - After sorting, each interval only needs to be compared with the **last merged interval**: every earlier merged interval already ended before the last one started.
> - Write `end = max(end, next.end)`, not `end = next.end`: the next interval can sit entirely inside the previous one, as in `[1, 10]` then `[2, 3]`.
> - The intervals here are **closed**, so `[2, 5]` and `[5, 9]`, which touch at 5, still merge into `[2, 9]`. The condition is `next.start <= end`, with the equals sign.
> - Brute force that merges pair by pair costs O(n³) in the worst case; sort then scan costs O(n log n). On 5,000 disjoint intervals, brute force compares 12,497,500 pairs.

> [!info] Context
> This is LeetCode problem 56, the anchor problem of [[en/posts/2026-11-28-neetcode-intervals|station MISC-05: Intervals]] on **the NeetCode Line: Mixed Techniques**. I picture a fence with numbered posts, several people splitting up the painting stretch by stretch, and the question of which continuous stretches end up painted. You only need arrays, sorting and loops. If you read [[en/problems/partition-labels|Partition Labels]] at the previous station, you have already met this exact merge in the form "each letter is an interval".

> [!abstract]- Quick glossary for this post (click to open)
> - Closed interval `[a, b]`: every number from a to b, **including both ends**. Unlike a [[en/concepts/half-open-interval|half-open interval]] `[a, b)`, which leaves out b.
> - [[en/concepts/interval-overlap|Two intervals overlap]]: they share at least one point. For closed intervals, `[a, b]` and `[c, d]` overlap when `a <= d` and `c <= b`.
> - Left end, right end: the smaller and the larger number of an interval (`start`, `end`).
> - Comparator: the function a sort calls on two elements to decide which goes first. Here it compares left ends.
> - [[en/concepts/sort-then-scan|Sort then scan]]: sort first so related items sit next to each other, then look only at the neighbor.

## Picture it first: painting a fence

A long fence has posts numbered 0, 1, 2… Several volunteers split up the painting, and each hands in a slip saying "I painted from post a to post b", both end posts included. The slips arrive in no order; some stretches overlap, and some people repainted a stretch that sits entirely inside someone else's. The manager wants a tidy list: the stretches of fence that are painted in one continuous run.

He sorts the slips by starting post, then walks along the fence holding one "currently continuous" stretch. If the next slip starts at a post that is already painted (including exactly the last post of the stretch he holds), the stretch extends, but only if the new slip reaches further. If the next slip starts at an unpainted post, there is a gap between the two stretches: the one he holds is finished, so he writes it down and picks up the new one.

| Everyday life | Concept |
|---|---|
| A fence with numbered posts | the integer number line |
| A slip "painted from post a to post b" | a closed interval `[a, b]` |
| Two stretches sharing at least one post | two overlapping intervals |
| The next stretch starts exactly at the last post of the previous one | touching at one end: still merge |
| Sorting slips by starting post | sorting by left end |
| The "currently continuous" stretch he holds | the last merged interval `out[-1]` |
| A slip for a stretch inside an existing one | a contained interval: needs `max` |
| An unpainted post between two stretches | a gap: close the current interval |
| The list of continuous painted stretches | the result |

With five slips `[4, 6]`, `[1, 2]`, `[9, 12]`, `[5, 7]`, `[11, 11]`, after sorting by starting post:

```mermaid
flowchart TB
  A["Sorted: [1,2] [4,6] [5,7]<br/>[9,12] [11,11]"]
  B["Hold [1,2]"]
  C["[4,6]: 4 > 2, a gap<br/>close [1,2], hold [4,6]"]
  D["[5,7]: 5 ≤ 6, merge<br/>end = max(6, 7) = 7"]
  E["[9,12]: 9 > 7, a gap<br/>close [4,7], hold [9,12]"]
  F["[11,11]: 11 ≤ 12, merge<br/>end = max(12, 11) = 12"]
  G["No slips left: close [9,12]<br/>Answer [1,2] [4,7] [9,12]"]
  A --> B --> C --> D --> E --> F --> G
```

Step F is where `max` saves me: assigning `end = 11` directly would cut `[9, 12]` short to `[9, 11]`.

## The problem: merge overlapping intervals

You get an array `intervals` of 1 to 10⁴ intervals, each a pair `[start, end]` with `0 <= start <= end <= 10⁴`. The intervals are not sorted. Merge every overlapping interval and return intervals that no longer overlap and cover exactly the points the original intervals cover. LeetCode treats two intervals that only touch at one end as overlapping, so the intervals here are closed. The order of the result does not matter. My own example: `[[6, 8], [1, 3], [2, 4]]` gives `[[1, 4], [6, 8]]`. [Original LeetCode 56 statement](https://leetcode.com/problems/merge-intervals/)

At first I thought I could just walk the input in order and merge whenever an interval overlaps the one I just merged. On `[[1, 3], [7, 9], [2, 8]]` that keeps `[1, 3]`, sees that `[7, 9]` does not touch it and opens a new interval, then merges `[2, 8]` into `[7, 9]` as `[2, 9]`, and returns `[1, 3]`, `[2, 9]`: two intervals that still overlap. The right answer is `[[1, 9]]`. The interval `[2, 8]` arrives late but joins the two earlier ones. You have to sort first.

## How it works

### Brute force: merge pair by pair until nothing is left

The most direct way: find any pair of overlapping intervals, replace the two with `[min of the left ends, max of the right ends]`, then scan again from the start. Stop when no pair overlaps. Each merge removes one interval, so there are at most n − 1 merges, and each pass compares at most n(n − 1)/2 pairs. The worst case is O(n³) time and O(n) memory for the copy. I keep it as the referee in the runnable file, because it relies on no ordering and no trick.

Another brute-force view treats each interval as a vertex, joins two vertices when the intervals overlap, and merges each [[en/concepts/connected-component|connected component]] into one interval. Building the graph alone takes O(n²) pairs. I did not write this one in the file; I only note its complexity.

What brute force wastes: it compares every pair, including two intervals far apart on the number line. Once the intervals are sorted by left end, the ones that can overlap sit next to each other.

### Sort by left end, then scan once

Sort the intervals by `start` ascending. Put the first one into `out`. For each next interval `[start, end]`, let `last` be the last interval of `out`:

| Case | Condition | What to do |
|---|---|---|
| Overlap or touch | `start <= last.end` | `last.end = max(last.end, end)` |
| A gap | `start > last.end` | append `[start, end]` to `out` |

Sorting costs O(n log n) and the scan costs O(n), so the total is O(n log n), almost all of it from the sort. Memory is O(n) for the result (and for a copy if you don't want to modify the input).

### Why comparing with the last interval is enough

Two facts keep the scan correct.

```mermaid
flowchart TB
  A["Invariant: intervals in out<br/>are disjoint, sorted by left end,<br/>with a gap between neighbors"]
  B["The new interval has start ≥<br/>the start of every interval in out"]
  C["Intervals before last end<br/>before last.start ≤ start"]
  D["So the new interval can only<br/>overlap last"]
  A --> B --> C --> D
```

```mermaid
flowchart TB
  A["A gap: start > last.end"]
  B["Every later interval has<br/>start' ≥ start > last.end"]
  C["No later interval<br/>can reach last"]
  D["Closing last is safe"]
  A --> B --> C --> D
```

The first fact says the new interval cannot touch an interval deeper in `out`, so comparing with `last` is enough. The second says that once there is a gap, `last` never has to be reopened. Both need the input sorted by left end. Without sorting you get the example `[[1, 3], [7, 9], [2, 8]]` above: a later interval can still join two closed ones.

`max` is needed because sorting by left end says nothing about right ends. `[1, 10]` comes before `[2, 3]`, and assigning `end = 3` would lose the stretch from 4 to 10. For closed intervals the overlap condition is `start <= last.end`: `[2, 5]` and `[5, 9]` both contain the point 5, so they merge. But `[0, 0]` and `[1, 1]` do not merge, even though 0 and 1 are consecutive integers: they share no point.

### Counting by left end when values are small

Since every value lies in 0…10⁴, you can skip the sort with an array `far` of length V + 1 (V is the largest right end): `far[v]` holds the farthest right end among intervals that start at v. Walking v from 0 to V visits the left ends in ascending order, exactly as after sorting, and the merge is the same. This is the idea behind [[en/concepts/bucket-sort|bucket sort]]: use the value itself as the index. Time is O(n + V), memory O(V). It only works because the problem bounds the values; with endpoints up to 10⁹ the `far` array would not fit in memory.

| Approach | Time | Extra memory | Notes |
|---|---|---|---|
| Brute force, merge pair by pair | O(n³) worst case | O(n) | Referee in the file |
| Overlap graph + connected components | O(n²) | O(n²) | Not written in the file |
| Sort by left end + scan | O(n log n) | O(n) | Main approach |
| Counting by left end | O(n + V) | O(V) | Only when values are small, V ≤ 10⁴ |

### Measuring: brute force, sort then scan, counting by left end

I built n = 5,000 disjoint intervals `[2k, 2k + 1]` (largest value 9,999, still within the limits), shuffled by `k = i · 2003 mod 5000`. No pair overlaps, so brute force makes exactly one pass over all n(n − 1)/2 = 12,497,500 pairs and stops; this is not yet its O(n³) worst case. Sort then scan does about n log₂ n ≈ 61,000 comparisons (an estimate; I did not count them). Each language was measured once on my machine:

| Language | Brute force | Sort + scan | Counting by left end |
|---|---|---|---|
| TypeScript (Node) | 21.8 ms | 0.50 ms | 0.80 ms |
| Python | 679.4 ms | 1.11 ms | 0.99 ms |
| Go | 13.5 ms | 0.58 ms | 0.13 ms |
| Java | 54.8 ms | 2.04 ms | 0.05 ms |
| JavaScript (Node) | 23.4 ms | 0.98 ms | 0.84 ms |
| PHP | 431.4 ms | 2.36 ms | 0.69 ms |
| Rust | 8.8 ms | 0.23 ms | 0.14 ms |

Here brute force is slower than sort + scan by about 23 times (Go) up to about 610 times (Python). Between sort + scan and counting, both stay under 2.5 ms, and in TypeScript counting is even slower. With one run and n = 5,000, I draw no conclusion about which is faster; I chose sort + scan as the main approach because it does not depend on the value limit.

## Runnable example

[TypeScript](../code/neetcode-merge-intervals/merge.ts) · [Python](../code/neetcode-merge-intervals/merge.py) · [Go](../code/neetcode-merge-intervals/merge.go) · [Java](../code/neetcode-merge-intervals/merge.java) · [JavaScript](../code/neetcode-merge-intervals/merge.js) · [PHP](../code/neetcode-merge-intervals/merge.php) · [Rust](../code/neetcode-merge-intervals/merge.rs)

```ts
// Main approach: sort by left end; each interval only needs comparing with the last merged one
function merge(intervals: Interval[]): Interval[] {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]) // compare numbers, not strings
    const out: Interval[] = [[sorted[0][0], sorted[0][1]]]
    for (const [start, end] of sorted.slice(1)) {
        const last = out[out.length - 1]
        if (start <= last[1]) {
            last[1] = Math.max(last[1], end) // the next interval may sit entirely inside the previous one
        } else {
            out.push([start, end]) // a gap: the current merged interval is done
        }
    }
    return out
}
```

```python
# Main approach: sort by left end; each interval only needs comparing with the last merged one
def merge(intervals):
    ordered = sorted(intervals, key=lambda iv: iv[0])
    out = [[ordered[0][0], ordered[0][1]]]  # copy it, don't modify the input's lists
    for start, end in ordered[1:]:
        last = out[-1]
        if start <= last[1]:
            last[1] = max(last[1], end)  # the next interval may sit entirely inside the previous one
        else:
            out.append([start, end])  # a gap: the current merged interval is done
    return out
```

```go
// Main approach: sort by left end; each interval only needs comparing with the last merged one
func merge(intervals [][]int) [][]int {
	sorted := copyAll(intervals) // sort.Slice sorts in place: copy so the input isn't reordered
	sort.Slice(sorted, func(i, j int) bool { return sorted[i][0] < sorted[j][0] })
	out := [][]int{sorted[0]}
	for _, iv := range sorted[1:] {
		last := out[len(out)-1]
		if iv[0] <= last[1] {
			last[1] = max(last[1], iv[1]) // the next interval may sit entirely inside the previous one
		} else {
			out = append(out, iv) // a gap: the current merged interval is done
		}
	}
	return out
}
```

```java
// Main approach: sort by left end; each interval only needs comparing with the last merged one
static int[][] mergeIntervals(int[][] intervals) {
    int[][] sorted = copyAll(intervals);
    Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0])); // not a[0] - b[0]: it can overflow
    List<int[]> out = new ArrayList<>();
    out.add(sorted[0]);
    for (int i = 1; i < sorted.length; i++) {
        int[] last = out.get(out.size() - 1);
        if (sorted[i][0] <= last[1]) {
            last[1] = Math.max(last[1], sorted[i][1]); // the next interval may sit entirely inside the previous one
        } else {
            out.add(sorted[i]); // a gap: the current merged interval is done
        }
    }
    return out.toArray(new int[0][]);
}
```

```js
// Main approach: sort by left end; each interval only needs comparing with the last merged one
function merge(intervals) {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]) // compare numbers, not strings
    const out = [[sorted[0][0], sorted[0][1]]]
    for (const [start, end] of sorted.slice(1)) {
        const last = out[out.length - 1]
        if (start <= last[1]) {
            last[1] = Math.max(last[1], end) // the next interval may sit entirely inside the previous one
        } else {
            out.push([start, end]) // a gap: the current merged interval is done
        }
    }
    return out
}
```

```php
// Main approach: sort by left end; each interval only needs comparing with the last merged one
function mergeIntervals(array $intervals): array {
    usort($intervals, fn($a, $b) => $a[0] <=> $b[0]); // usort reindexes keys to 0..n-1
    $out = [$intervals[0]];
    $n = count($intervals);
    for ($i = 1; $i < $n; $i++) {
        $last = count($out) - 1;
        if ($intervals[$i][0] <= $out[$last][1]) {
            $out[$last][1] = max($out[$last][1], $intervals[$i][1]); // the next interval may sit entirely inside the previous one
        } else {
            $out[] = $intervals[$i]; // a gap: the current merged interval is done
        }
    }
    return $out;
}
```

```rust
// Main approach: sort by left end; each interval only needs comparing with the last merged one
fn merge(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    intervals.sort_unstable_by_key(|iv| iv[0]);
    let mut out: Vec<Vec<i32>> = Vec::with_capacity(intervals.len());
    for iv in intervals {
        if let Some(last) = out.last_mut() {
            if iv[0] <= last[1] {
                last[1] = last[1].max(iv[1]); // the next interval may sit entirely inside the previous one
                continue;
            }
        }
        out.push(iv); // a gap: the current merged interval is done
    }
    out
}
```

The tabs show the sort-then-scan approach. The downloadable files also contain the pair-by-pair brute force (the referee), counting by left end, and three bugs: no sorting, no `max`, and comparing with `<`. The ten hand-made test cases cover a single one-point interval, two intervals with a gap, two intervals touching at one end, one interval containing two others, unordered input, two identical intervals, two consecutive integer points that do not merge, a late interval joining two earlier ones, an interval reaching the bounds 0 and 10⁴, and the five-interval case from the figure above. In each case, brute force, sort + scan and counting by left end must all return exactly the expected list.

The second line cross-checks every list of 1 to 4 intervals `[s, e]` with `0 <= s <= e <= 3`: there are 10 such intervals, so 10 + 100 + 1,000 + 10,000 = 11,110 lists. A list counts as correct when sort + scan and counting by left end return exactly the brute-force result. The next three lines run the three bugs on the same 11,110 lists. The last line is the measurement above (these are the TypeScript numbers).

```text
10/10 cases passed
11110/11110 cases passed (cross-checked against brute force)
No sorting: wrong in 3278/11110 cases
No max (assign the next interval's end): wrong in 5525/11110 cases
Compare with < (touching intervals not merged): wrong in 6648/11110 cases
n = 5000, 5000 intervals (match): brute force 12497500 pair comparisons (21.8 ms), sort + scan 0.50 ms, counting by left end 0.80 ms
```

*(Output labels translated; the files themselves print Vietnamese.)*

All seven languages print the same first five lines and the same pair count on the last line; only the times differ, as in the table in How it works.

## Misconceptions and common traps

- Not sorting and comparing only with the interval just merged: a late interval can join two intervals that were already closed. Wrong in 3,278/11,110 lists.
- Dropping `max` and assigning `end = next.end`: breaks when the next interval sits entirely inside the previous one, as in `[1, 10]` then `[2, 3]`. Wrong in 5,525/11,110 lists.
- Using `<` instead of `<=`: two closed intervals that touch at one end, like `[2, 5]` and `[5, 9]`, are not merged. Wrong in 6,648/11,110 lists. Conversely, with half-open intervals such as the meeting times in Meeting Rooms, touching does not count as overlapping; read the statement to see whether the intervals are closed or half-open.
- Merging `[0, 0]` and `[1, 1]` because they are "next to each other": these two closed intervals share no point, so the result is still two intervals.
- Forgetting to close the last interval. In the file's version, the current merged interval always already sits in `out`, so there is no separate closing step after the loop; if you keep the current interval in its own variable, remember to append it after the loop.
- Thinking you must also sort by right end. You don't: two intervals with the same left end always overlap, and `max` handles the right end whatever the order.
- TypeScript, JavaScript: `sort()` without a comparator compares elements as strings. I ran `[[10,11],[9,12],[2,3]].sort()` and got `[[10,11],[2,3],[9,12]]`, because the string `"10,11"` comes before `"2,3"`. Always pass `(a, b) => a[0] - b[0]` ([MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)).
- Python: using the input's inner list directly as the merged interval (`out = [ordered[0]]`) and then modifying `out[-1][1]` modifies the input too. I ran it with `[[1, 3], [2, 6]]` and the input became `[[1, 6], [2, 6]]`. The file copies `[ordered[0][0], ordered[0][1]]`.
- Go: `sort.Slice` sorts the slice itself ([docs](https://pkg.go.dev/sort#Slice)), and `out := [][]int{iv[0]}` shares the inner arrays with the input. Without copying, I ran it and the input `[[2 6] [1 3]]` became `[[1 6] [2 6]]`: both reordered and with a number changed. The file calls `copyAll` first.
- Java: the comparator `(a, b) -> a[0] - b[0]` overflows with large negative numbers. I ran it with `Integer.MIN_VALUE` and `1` and got the order `[[1, 2], [-2147483648, 0]]`, which is wrong. In this problem the values only go up to 10⁴, so it does not overflow yet, but `Integer.compare` costs nothing extra. To compare two `int[][]`, use `Arrays.deepEquals`; `Arrays.equals` compares the inner arrays by reference and returns `false` for two arrays with the same contents ([docs](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepEquals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))).
- PHP: `end($out)` returns the **value** of the last element, not a reference to it ([docs](https://www.php.net/manual/en/function.end.php)), so assigning it to a variable gives you a copy. I ran `$last = end($out); $last[1] = 9;` and `$out` was still `[[1,3]]`. The file modifies through the index, `$out[$last][1]`.
- Rust: holding `let last = out.last_mut().unwrap();` and then calling `out.push(...)` while `last` is still in use does not compile: error `E0499: cannot borrow out as mutable more than once at a time` ([docs](https://doc.rust-lang.org/error_codes/E0499.html)). The file borrows `last_mut()` only inside the merge branch and then `continue`s. LeetCode offers Rust for this problem, and the signature takes `Vec<Vec<i32>>` by value, so sorting in place with `mut intervals` is fine.

## Self-check questions

> [!question]- After sorting by left end, why does the new interval only need comparing with the last merged one?
> The intervals in `out` are disjoint and sorted by left end, so every interval before `last` ends before `last.start`. The new interval has `start >= last.start`, so it cannot touch any interval before `last`.

> [!question]- What does `[[1, 10], [2, 3], [11, 12]]` give, and what does the no-`max` version give?
> Correct: `[1, 10]` swallows `[2, 3]`, then `11 > 10` opens a new interval, so the result is `[[1, 10], [11, 12]]`. The no-`max` version assigns `end = 3` at `[2, 3]` and returns `[[1, 3], [11, 12]]`, losing the stretch from 4 to 10.

> [!question]- Do `[[1, 4], [4, 5]]` merge? What if these are two meetings `[1, 4)` and `[4, 5)`?
> With closed intervals, yes, because both contain the point 4: the result is `[[1, 5]]`. With half-open intervals the two meetings share no moment, so the condition has to be `start < last.end` and they do not overlap.

> [!question]- When can counting by left end be used, and what does it cost?
> When every endpoint is a small non-negative integer, as here (≤ 10⁴). It costs O(n + V) time and O(V) memory, where V is the largest value. With endpoints up to 10⁹ the array would not fit in memory, and sort + scan in O(n log n) is the choice.

## References

- [LeetCode 56: Merge Intervals](https://leetcode.com/problems/merge-intervals/)
- [MDN: Array.prototype.sort()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
- [Go: sort.Slice](https://pkg.go.dev/sort#Slice)
- [Java SE 21: Arrays.deepEquals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#deepEquals(java.lang.Object%5B%5D,java.lang.Object%5B%5D))
- [PHP: end()](https://www.php.net/manual/en/function.end.php)
- [Rust error code E0499](https://doc.rust-lang.org/error_codes/E0499.html)
