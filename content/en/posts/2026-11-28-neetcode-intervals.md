---
title: "Intervals"
description: "Four problems on [start, end] intervals differ only in the sort key and in the one value to remember while scanning, so choosing the right sort key is half the solution."
date: 2026-11-28T19:00:00+07:00
tags: [algorithms, neetcode, intervals]
type: learn
level: intermediate
series: neetcode-misc
part: 5
draft: false
lang: en
sources:
  - https://leetcode.com/problems/merge-intervals/
  - https://leetcode.com/problems/insert-interval/
  - https://leetcode.com/problems/non-overlapping-intervals/
  - https://leetcode.com/problems/meeting-rooms-ii/
  - https://leetcode.com/problems/minimum-interval-to-include-each-query/
  - https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule-ii.md
  - https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule.md
---

> [!tldr] Quick read
> - Every problem on `[start, end]` intervals starts with one question: **sort by start or by end?** With the right key, one left-to-right scan only has to compare against **one remembered value**, not against every pair.
> - Merging and inserting (Merge Intervals, Insert Interval) sort by start and remember the end of the interval being merged. Keeping the most disjoint intervals (Non-overlapping Intervals) sorts by end and remembers the end of the last kept interval. Counting meeting rooms (Meeting Rooms II) turns intervals into +1/−1 events and remembers how many are open.
> - After sorting, the overlap test has only one half: does the new interval start before the one I am holding ends? Whether it is `≤` or `<` is set by the convention: with closed intervals `[1, 4]` and `[4, 5]` overlap, with half-open meeting times they do not.
> - When merging, the new end is `max(end, next.end)`, not `next.end`: an interval that sits inside, like `[4, 5]` inside `[1, 6]`, would pull the end back if assigned directly.

> [!info] Context
> This is the fifth station of [[en/series/neetcode-misc|the NeetCode Line: Mixed Techniques]], right after [[en/posts/2026-11-28-neetcode-greedy-grouping|station MISC-04: Greedy Grouping]]. You only need arrays and sorting with a custom comparator. You do not need to read the previous station, although Non-overlapping Intervals reuses the exchange argument from [[en/posts/2026-11-28-neetcode-greedy-array|station MISC-03]].

> [!abstract]- Quick glossary for this post (click to open)
> - An **interval** is a pair `[start, end]` with `start ≤ end`. A **closed interval** includes both endpoints; a [[en/concepts/half-open-interval|half-open interval]] `[start, end)` includes `start` but not `end`.
> - [[en/concepts/interval-overlap|Interval Overlap]] is the test of whether two intervals share at least one point. For closed `[a, b]` and `[c, d]`: they overlap when `a ≤ d` and `c ≤ b`.
> - [[en/concepts/sort-then-scan|Sort Then Scan]] means sorting first so related items sit next to each other, then comparing only neighbors.
> - [[en/concepts/interval-merging|Interval Merging]] means keeping one interval being merged and extending its end with `max` when the next interval overlaps.
> - [[en/concepts/earliest-end-first|Earliest End First]] is a greedy rule: sort by end, and keep each interval that starts at or after the last kept end.
> - [[en/concepts/sweep-line|Sweep Line]] means turning each interval into two events, +1 at its start and −1 at its end, then walking the events in time order with a counter.
> - An **exchange argument** proves a greedy choice is safe by swapping it into any optimal solution without making that solution worse; see [[en/concepts/greedy-choice|Greedy Choice]].

## Picture it first: the front desk calendar

I staff the front desk of a coworking office, and all day I work with time slots. In the morning, the boss hands me a pile of notes with the slots he is busy, in no order, some overlapping, and asks "so which blocks am I actually busy?". I sort the notes by start time, then shade the calendar: any note that starts before the block I am shading ends gets shaded into that block. At noon a new appointment comes in; the calendar is already tidy, so I copy the blocks that end before it, absorb the blocks that touch it, then copy the rest. In the afternoon, a visitor wants to attend as many talks as possible among talks that overlap; I pick the talk that **ends earliest** first, because it leaves the most time for the talks after it. At the end of the day, I count how many meeting rooms we need: walking along the clock, someone entering a room adds one, someone leaving subtracts one. A 9–10 meeting that ends at 10 can hand its room straight to a 10–11 meeting.

| Everyday life | Concept |
|---|---|
| A note with one busy slot | An interval `[start, end]` |
| Two notes whose times overlap | [[en/concepts/interval-overlap\|Interval Overlap]] |
| Sort notes by start time, then shade the busy blocks | [[en/concepts/interval-merging\|Interval Merging]], Merge Intervals |
| A short note inside the block being shaded does not shrink the block | `end = max(end, next.end)` |
| Fit an appointment into a tidy calendar | Insert Interval: before, overlapping, after |
| The visitor picks the talk that ends earliest first | [[en/concepts/earliest-end-first\|Earliest End First]], Non-overlapping Intervals |
| Walk along the clock, entering adds one, leaving subtracts one | [[en/concepts/sweep-line\|Sweep Line]], Meeting Rooms II |
| The 9–10 meeting hands its room to the 10–11 one | [[en/concepts/half-open-interval\|Half-open interval]]: −1 before +1 at equal times |

```mermaid
flowchart TB
  A["Intervals:<br/>what is asked?"]
  B["Merge the<br/>overlaps?"]
  C["Sort by start<br/>keep block end"]
  D["Insert into a<br/>tidy list?"]
  E["Before, overlap,<br/>after"]
  F["Keep the most<br/>disjoint ones?"]
  G["Sort by end<br/>keep last end"]
  H["How many<br/>rooms?"]
  I["±1 events<br/>keep open count"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D
  D -- "yes" --> E
  D -- "no" --> F
  F -- "yes" --> G
  F -- "no" --> H
  H --> I
```

The four result boxes are the four problems of the station. Every box follows the same beat: one sort key, one scan, one remembered value.

## The problem: comparing every pair of intervals is too slow

I used to think that to know which interval overlaps which, I had to compare every pair: n intervals give n(n − 1)/2 pairs. Non-overlapping Intervals allows up to 10⁵ intervals, which is about 5 billion pairs, and after comparing them I still would not know which to remove. Merging is the same: `[1, 3]` and `[5, 7]` do not overlap, but add `[2, 6]` and all three become one block. Overlap is not transitive pair by pair, so comparing pairs and merging pairs easily misses something.

What makes it all simple is **order**. Once the intervals are in increasing start order, every interval that overlaps the block being merged sits right after it, so I only need to remember the end of the block. The question of this station is: which sort key reduces what I must remember to **a single number**?

## How it works

<figure class="figure-map" style="--ar: 3 / 5">
<div class="frame"><iframe data-archify="../../diagrams/neetcode-intervals/merge.en.html" title="Merge Intervals on [8,10] [1,3] [15,18] [4,5] [10,12] [2,6]" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Merge Intervals with <code>[8,10] [1,3] [15,18] [4,5] [10,12] [2,6]</code>: after sorting by start, each step only compares the next interval's start with the remembered end. <code>[4,5]</code> sits inside, so the end stays at 6; <code>[10,12]</code> touches exactly at 10, so it still merges. The result is <code>[1,6] [8,12] [15,18]</code>.</span><a href="../diagrams/neetcode-intervals/merge.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### The shared template: one sort key, one remembered value

All four solutions follow the same shape:

1. Settle the convention: closed (touching means overlapping) or half-open (touching means disjoint).
2. Choose the sort key. Start, when what overlaps has to be gathered into blocks; end, when room has to be left for later intervals.
3. Scan from left to right and remember one value: the end of the block being merged, the end of the last kept interval, or the number of open intervals.
4. Each step is a one-sided [[en/concepts/interval-overlap|Interval Overlap]] test between the new interval and the remembered value.

Why only one side? Two closed intervals `[a, b]` and `[c, d]` overlap when `a ≤ d` and `c ≤ b`. After sorting by start, `a ≤ c ≤ d`, so the first half always holds, leaving `c ≤ b`: does the new interval start before the one I am holding ends? This is [[en/concepts/sort-then-scan|Sort Then Scan]] applied to intervals. The cost of the whole station sits in the sort, O(n log n); the scan is O(n).

The convention of each problem, from the statements I read: Merge Intervals and Insert Interval use closed intervals, so `[1, 4]` and `[4, 5]` merge. Non-overlapping Intervals says explicitly that two intervals touching at a single point do **not** overlap. Meeting Rooms II is about meeting times, so it is treated as a [[en/concepts/half-open-interval|half-open interval]]: a meeting ending at t hands its room to one starting at t. Problem 253 is a premium problem, so I could not read it on LeetCode; I took this convention from NeetCode's article on the same problem.

### Merge Intervals: sort by start, extend the end with max

The statement allows up to 10⁴ intervals, each endpoint from 0 to 10⁴, not presorted, and asks for the disjoint blocks that cover exactly what the intervals cover. That is [[en/concepts/interval-merging|Interval Merging]]: sort by start and keep the block being merged, `cur`. If the next interval `[s, e]` has `s ≤ cur.end`, it overlaps, and I extend `cur.end = max(cur.end, e)`. Otherwise there is a gap: the current block is done, it goes into the result, and a new block opens.

Figure 1 runs exactly that rule. Two spots deserve a closer look. `[4, 5]` sits inside `[1, 6]`, and if I assigned `cur.end = 5` directly the block would shrink to `[1, 5]`, which is wrong; `max` keeps it at 6. `[10, 12]` starts exactly at the end 10 of `[8, 10]`; with closed intervals `10 ≤ 10` is an overlap, so the two become `[8, 12]`.

Why is closing the block at a gap safe? Every later interval has a start ≥ `s > cur.end`, so none of them can reach the old block. O(n log n) time, O(n) for the result.

### Insert Interval: a tidy list does not need sorting again

Here the list of up to 10⁴ intervals is already **sorted by start and disjoint**, with endpoints up to 10⁵, and there is one new interval `[s, e]`. Sorting the whole list again and merging still works, but costs O(n log n) for a job that needs only O(n). The tidy list splits into three consecutive runs:

| Run | Condition | What to do |
|---|---|---|
| before | `iv.end < s` | copy as is |
| overlapping | `iv.start ≤ e` | absorb: `s = min(s, iv.start)`, `e = max(e, iv.end)` |
| after | the rest | copy as is |

These runs are consecutive because the list is sorted and disjoint: once the first interval with `iv.end ≥ s` shows up, every interval after it also has an end ≥ s; and once the first interval with `iv.start > e` shows up, every interval after it also starts after e. The intervals are closed, so touching also gets absorbed: inserting `[3, 6]` into `[1, 3], [6, 8]` gives one block `[1, 8]`. It is still [[en/concepts/interval-merging|Interval Merging]], with the sort already done.

### Non-overlapping Intervals: sort by end to leave room

The statement allows up to 10⁵ intervals with `start < end`, endpoints from −5·10⁴ to 5·10⁴, and asks for the fewest intervals to remove so the rest do not overlap; touching at one point does not count as overlapping. Removing the fewest is keeping the most, so I count how many I can keep and subtract from n.

In this problem the sort key is the **end**. That is [[en/concepts/earliest-end-first|Earliest End First]]: walk in increasing end order, keep an interval if `start ≥ lastEnd` (`≥` because touching is allowed), then update `lastEnd`. The exchange argument: take any best selection and replace its first interval with the interval that ends earliest. The new one ends no later, so it runs into no further interval, and the count stays the same. Repeating this on the rest gives exactly the greedy solution.

Sorting by start and keeping the first interval is wrong: with `[1, 10], [2, 3], [4, 5]`, `[1, 10]` starts earliest but blocks both others, so the function removes 2 intervals instead of 1. Sorting by end keeps `[2, 3]` and `[4, 5]` and removes only `[1, 10]`. O(n log n) time, O(1) extra memory beyond the sort.

### Meeting Rooms II: +1 and −1 events and the open count

The problem asks for the fewest rooms that let every meeting happen. That number equals **the most meetings overlapping at one moment**: k meetings running at the same moment need k rooms, and going in start order, putting each meeting into whichever room has just freed up never needs more. To count overlapping meetings, I use a [[en/concepts/sweep-line|Sweep Line]]: each meeting becomes two events `(start, +1)` and `(end, −1)`, sorted by time, then summed up; the largest value of the running sum is the answer.

The easy mistake is the order at equal times. Meeting times are [[en/concepts/half-open-interval|half-open intervals]], so at time t the end event (−1) must come before the start event (+1). Sorting by the pair `(time, sign)` does exactly that, since −1 < +1. The diagram below runs it for `[9, 12], [10, 11], [11, 13], [12, 14]`:

```mermaid
flowchart TB
  S["Start<br/>open 0"]
  A["9: +1<br/>open 1"]
  B["10: +1<br/>open 2"]
  C["11: −1 first<br/>open 1"]
  D["11: +1<br/>open 2"]
  E["12: −1 first<br/>open 1"]
  F["12: +1<br/>open 2"]
  G["13: −1, 14: −1<br/>open 0"]
  H["Max is 2<br/>2 rooms needed"]
  S --> A --> B --> C --> D --> E --> F --> G --> H
```

If +1 came before −1 at time 11, the sum would touch 3 for a moment that does not exist, and the function would return 3 rooms. With two meetings `[1, 5], [5, 10]`, the wrong order gives 2 rooms instead of 1; I ran it to make sure. An equivalent approach keeps a min-[[en/concepts/heap|heap]] of end times: go through meetings by start time, and if the smallest end time is ≤ the start time, reuse that room. Both are O(n log n).

### Seven problems at one station

| Problem | What is different |
|---|---|
| [[en/problems/merge-intervals\|Merge Intervals]] | The anchor. Sort by start, remember the end of the block being merged, extend with `max`; touching merges. |
| [[en/problems/insert-interval\|Insert Interval]] | The list is sorted and disjoint, so no re-sort: three runs before, overlapping, after, O(n) in total. |
| [[en/problems/non-overlapping-intervals\|Non-overlapping Intervals]] | Sort by end, keep intervals with `start ≥ lastEnd`; the answer is n minus the number kept. Touching does not count as overlap. |
| [[en/problems/meeting-rooms\|Meeting Rooms]] | Only asks whether one person can attend all: sort by start and check each neighboring pair for a meeting that starts before the previous one ends. |
| [[en/problems/meeting-rooms-ii\|Meeting Rooms II]] | +1/−1 events sorted by `(time, sign)`, −1 before +1 at equal times; the max open count is the number of rooms. |
| [[en/problems/minimum-interval-to-include-each-query\|Minimum Interval to Include Each Query]] | Sort the queries offline by value and the intervals by start; push opened intervals into a min-heap keyed by size, and drop intervals that ended before the query. |
| [[en/problems/car-pooling\|Car Pooling]] | Meeting Rooms II with weights: events `(from, +p)`, `(to, −p)`, passengers get off before others get on. Positions only reach 1000, so skip the sort: use a difference array and a running sum. |

Car Pooling is the sweep line of Meeting Rooms II with "+1 room" replaced by "+p passengers". Because positions are small and dense, the problem page also drops the sort with a [[en/concepts/difference-array|Difference Array]]: write `+p` and `−p` into each kilometer's cell, then take one running sum.

## Runnable example

[TypeScript](../code/neetcode-intervals/intervals.ts) · [Python](../code/neetcode-intervals/intervals.py) · [Go](../code/neetcode-intervals/intervals.go) · [Java](../code/neetcode-intervals/intervals.java) · [JavaScript](../code/neetcode-intervals/intervals.js) · [PHP](../code/neetcode-intervals/intervals.php) · [Rust](../code/neetcode-intervals/intervals.rs)

```ts
// Merge Intervals: sort by start, keep the current interval, extend its end with max on overlap.
function merge(intervals: number[][]): number[][] {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]) // compare numbers, not strings
    const out: number[][] = []
    for (const [s, e] of sorted) {
        const cur = out[out.length - 1]
        if (cur && s <= cur[1]) cur[1] = Math.max(cur[1], e) // overlap (touching counts): extend, max because it may sit inside
        else out.push([s, e]) // gap: a new interval, copied so the input is not modified
    }
    return out
}

// Insert Interval: the list is sorted and disjoint, so walk three runs: before, overlapping, after.
function insert(intervals: number[][], newInterval: number[]): number[][] {
    const out: number[][] = []
    let [s, e] = newInterval
    let i = 0
    while (i < intervals.length && intervals[i][1] < s) out.push([...intervals[i++]]) // ends before the new interval starts
    while (i < intervals.length && intervals[i][0] <= e) { // overlaps the new interval: absorb it
        s = Math.min(s, intervals[i][0])
        e = Math.max(e, intervals[i][1])
        i++
    }
    out.push([s, e])
    while (i < intervals.length) out.push([...intervals[i++]]) // the rest lies entirely to the right
    return out
}

// Non-overlapping Intervals: sort by end, keep every interval that starts at or after the last kept end.
function eraseOverlapIntervals(intervals: number[][]): number {
    const sorted = [...intervals].sort((a, b) => a[1] - b[1])
    let kept = 0
    let lastEnd = -Infinity // end of the last kept interval
    for (const [s, e] of sorted) {
        if (s >= lastEnd) { // merely touching does not count as overlap
            kept++
            lastEnd = e
        }
    }
    return intervals.length - kept
}

// Meeting Rooms II: a +1 event at each start, −1 at each end; at equal times subtract before adding.
function minMeetingRooms(intervals: number[][]): number {
    const events: [number, number][] = []
    for (const [s, e] of intervals) events.push([s, 1], [e, -1])
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1]) // equal times: −1 before +1 (half-open meetings)
    let open = 0
    let best = 0
    for (const [, d] of events) {
        open += d
        best = Math.max(best, open)
    }
    return best
}
```

```python
def merge(intervals):
    """Sort by start, keep the current interval, extend its end with max on overlap."""
    out = []
    for s, e in sorted(intervals, key=lambda iv: iv[0]):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)  # overlap (touching counts): extend, max because it may sit inside
        else:
            out.append([s, e])  # gap: a new interval, copied so the input is not modified
    return out


def insert(intervals, new_interval):
    """The list is sorted and disjoint, so walk three runs: before, overlapping, after."""
    out = []
    s, e = new_interval
    i, n = 0, len(intervals)
    while i < n and intervals[i][1] < s:  # ends before the new interval starts
        out.append(list(intervals[i]))
        i += 1
    while i < n and intervals[i][0] <= e:  # overlaps the new interval: absorb it
        s = min(s, intervals[i][0])
        e = max(e, intervals[i][1])
        i += 1
    out.append([s, e])
    out.extend(list(iv) for iv in intervals[i:])  # the rest lies entirely to the right
    return out


def erase_overlap_intervals(intervals):
    """Sort by end, keep every interval that starts at or after the last kept end."""
    kept = 0
    last_end = float("-inf")  # end of the last kept interval
    for s, e in sorted(intervals, key=lambda iv: iv[1]):
        if s >= last_end:  # merely touching does not count as overlap
            kept += 1
            last_end = e
    return len(intervals) - kept


def min_meeting_rooms(intervals):
    """A +1 event at each start, -1 at each end; at equal times subtract before adding."""
    events = []
    for s, e in intervals:
        events += [(s, 1), (e, -1)]
    events.sort()  # tuples compare by time, then by sign: -1 before +1 (half-open meetings)
    open_ = best = 0
    for _, d in events:
        open_ += d
        best = max(best, open_)
    return best
```

```go
// Merge Intervals: sort by start, keep the current interval, extend its end with max on overlap.
func merge(intervals [][]int) [][]int {
	sorted := slices.Clone(intervals)
	slices.SortFunc(sorted, func(a, b []int) int { return cmp.Compare(a[0], b[0]) })
	out := [][]int{}
	for _, iv := range sorted {
		if n := len(out); n > 0 && iv[0] <= out[n-1][1] {
			out[n-1][1] = max(out[n-1][1], iv[1]) // overlap (touching counts): extend, max because it may sit inside
		} else {
			out = append(out, []int{iv[0], iv[1]}) // gap: a new interval, copied so the input is not modified
		}
	}
	return out
}

// Insert Interval: the list is sorted and disjoint, so walk three runs: before, overlapping, after.
func insert(intervals [][]int, newInterval []int) [][]int {
	out := [][]int{}
	s, e := newInterval[0], newInterval[1]
	i, n := 0, len(intervals)
	for ; i < n && intervals[i][1] < s; i++ { // ends before the new interval starts
		out = append(out, []int{intervals[i][0], intervals[i][1]})
	}
	for ; i < n && intervals[i][0] <= e; i++ { // overlaps the new interval: absorb it
		s = min(s, intervals[i][0])
		e = max(e, intervals[i][1])
	}
	out = append(out, []int{s, e})
	for ; i < n; i++ { // the rest lies entirely to the right
		out = append(out, []int{intervals[i][0], intervals[i][1]})
	}
	return out
}

// Non-overlapping Intervals: sort by end, keep every interval that starts at or after the last kept end.
func eraseOverlapIntervals(intervals [][]int) int {
	sorted := slices.Clone(intervals)
	slices.SortFunc(sorted, func(a, b []int) int { return cmp.Compare(a[1], b[1]) })
	kept := 0
	lastEnd := math.MinInt // end of the last kept interval
	for _, iv := range sorted {
		if iv[0] >= lastEnd { // merely touching does not count as overlap
			kept++
			lastEnd = iv[1]
		}
	}
	return len(intervals) - kept
}

// Meeting Rooms II: a +1 event at each start, −1 at each end; at equal times subtract before adding.
func minMeetingRooms(intervals [][]int) int {
	events := make([][2]int, 0, 2*len(intervals))
	for _, iv := range intervals {
		events = append(events, [2]int{iv[0], 1}, [2]int{iv[1], -1})
	}
	slices.SortFunc(events, func(a, b [2]int) int {
		return cmp.Or(cmp.Compare(a[0], b[0]), cmp.Compare(a[1], b[1])) // equal times: −1 before +1 (half-open meetings)
	})
	open, best := 0, 0
	for _, ev := range events {
		open += ev[1]
		best = max(best, open)
	}
	return best
}
```

```java
// Merge Intervals: sort by start, keep the current interval, extend its end with max on overlap.
static int[][] merge(int[][] intervals) {
    int[][] sorted = intervals.clone();
    Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> out = new ArrayList<>();
    for (int[] iv : sorted) {
        int[] cur = out.isEmpty() ? null : out.get(out.size() - 1);
        if (cur != null && iv[0] <= cur[1]) cur[1] = Math.max(cur[1], iv[1]); // overlap (touching counts): extend, max because it may sit inside
        else out.add(new int[]{iv[0], iv[1]}); // gap: a new interval, copied so the input is not modified
    }
    return out.toArray(new int[0][]);
}

// Insert Interval: the list is sorted and disjoint, so walk three runs: before, overlapping, after.
static int[][] insert(int[][] intervals, int[] newInterval) {
    List<int[]> out = new ArrayList<>();
    int s = newInterval[0], e = newInterval[1];
    int i = 0, n = intervals.length;
    while (i < n && intervals[i][1] < s) out.add(intervals[i++].clone()); // ends before the new interval starts
    while (i < n && intervals[i][0] <= e) { // overlaps the new interval: absorb it
        s = Math.min(s, intervals[i][0]);
        e = Math.max(e, intervals[i][1]);
        i++;
    }
    out.add(new int[]{s, e});
    while (i < n) out.add(intervals[i++].clone()); // the rest lies entirely to the right
    return out.toArray(new int[0][]);
}

// Non-overlapping Intervals: sort by end, keep every interval that starts at or after the last kept end.
static int eraseOverlapIntervals(int[][] intervals) {
    int[][] sorted = intervals.clone();
    Arrays.sort(sorted, (a, b) -> Integer.compare(a[1], b[1]));
    int kept = 0;
    int lastEnd = Integer.MIN_VALUE; // end of the last kept interval
    for (int[] iv : sorted) {
        if (iv[0] >= lastEnd) { // merely touching does not count as overlap
            kept++;
            lastEnd = iv[1];
        }
    }
    return intervals.length - kept;
}

// Meeting Rooms II: a +1 event at each start, −1 at each end; at equal times subtract before adding.
static int minMeetingRooms(int[][] intervals) {
    int[][] events = new int[2 * intervals.length][];
    for (int i = 0; i < intervals.length; i++) {
        events[2 * i] = new int[]{intervals[i][0], 1};
        events[2 * i + 1] = new int[]{intervals[i][1], -1};
    }
    Arrays.sort(events, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1])); // equal times: −1 before +1 (half-open meetings)
    int open = 0, best = 0;
    for (int[] ev : events) {
        open += ev[1];
        best = Math.max(best, open);
    }
    return best;
}
```

```js
// Merge Intervals: sort by start, keep the current interval, extend its end with max on overlap.
function merge(intervals) {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]) // compare numbers, not strings
    const out = []
    for (const [s, e] of sorted) {
        const cur = out[out.length - 1]
        if (cur && s <= cur[1]) cur[1] = Math.max(cur[1], e) // overlap (touching counts): extend, max because it may sit inside
        else out.push([s, e]) // gap: a new interval, copied so the input is not modified
    }
    return out
}

// Insert Interval: the list is sorted and disjoint, so walk three runs: before, overlapping, after.
function insert(intervals, newInterval) {
    const out = []
    let [s, e] = newInterval
    let i = 0
    while (i < intervals.length && intervals[i][1] < s) out.push([...intervals[i++]]) // ends before the new interval starts
    while (i < intervals.length && intervals[i][0] <= e) { // overlaps the new interval: absorb it
        s = Math.min(s, intervals[i][0])
        e = Math.max(e, intervals[i][1])
        i++
    }
    out.push([s, e])
    while (i < intervals.length) out.push([...intervals[i++]]) // the rest lies entirely to the right
    return out
}

// Non-overlapping Intervals: sort by end, keep every interval that starts at or after the last kept end.
function eraseOverlapIntervals(intervals) {
    const sorted = [...intervals].sort((a, b) => a[1] - b[1])
    let kept = 0
    let lastEnd = -Infinity // end of the last kept interval
    for (const [s, e] of sorted) {
        if (s >= lastEnd) { // merely touching does not count as overlap
            kept++
            lastEnd = e
        }
    }
    return intervals.length - kept
}

// Meeting Rooms II: a +1 event at each start, −1 at each end; at equal times subtract before adding.
function minMeetingRooms(intervals) {
    const events = []
    for (const [s, e] of intervals) events.push([s, 1], [e, -1])
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1]) // equal times: −1 before +1 (half-open meetings)
    let open = 0
    let best = 0
    for (const [, d] of events) {
        open += d
        best = Math.max(best, open)
    }
    return best
}
```

```php
// Merge Intervals: sort by start, keep the current interval, extend its end with max on overlap.
function merge(array $intervals): array {
    usort($intervals, fn($a, $b) => $a[0] <=> $b[0]); // arrays are passed by value: the caller's input is unchanged
    $out = [];
    foreach ($intervals as [$s, $e]) {
        $last = count($out) - 1;
        if ($last >= 0 && $s <= $out[$last][1]) $out[$last][1] = max($out[$last][1], $e); // overlap (touching counts): extend, max because it may sit inside
        else $out[] = [$s, $e]; // gap: a new interval
    }
    return $out;
}

// Insert Interval: the list is sorted and disjoint, so walk three runs: before, overlapping, after.
function insert(array $intervals, array $newInterval): array {
    $out = [];
    [$s, $e] = $newInterval;
    $i = 0;
    $n = count($intervals);
    while ($i < $n && $intervals[$i][1] < $s) $out[] = $intervals[$i++]; // ends before the new interval starts
    while ($i < $n && $intervals[$i][0] <= $e) { // overlaps the new interval: absorb it
        $s = min($s, $intervals[$i][0]);
        $e = max($e, $intervals[$i][1]);
        $i++;
    }
    $out[] = [$s, $e];
    while ($i < $n) $out[] = $intervals[$i++]; // the rest lies entirely to the right
    return $out;
}

// Non-overlapping Intervals: sort by end, keep every interval that starts at or after the last kept end.
function eraseOverlapIntervals(array $intervals): int {
    usort($intervals, fn($a, $b) => $a[1] <=> $b[1]);
    $kept = 0;
    $lastEnd = PHP_INT_MIN; // end of the last kept interval
    foreach ($intervals as [$s, $e]) {
        if ($s >= $lastEnd) { // merely touching does not count as overlap
            $kept++;
            $lastEnd = $e;
        }
    }
    return count($intervals) - $kept;
}

// Meeting Rooms II: a +1 event at each start, −1 at each end; at equal times subtract before adding.
function minMeetingRooms(array $intervals): int {
    $events = [];
    foreach ($intervals as [$s, $e]) {
        $events[] = [$s, 1];
        $events[] = [$e, -1];
    }
    usort($events, fn($a, $b) => [$a[0], $a[1]] <=> [$b[0], $b[1]]); // equal times: −1 before +1 (half-open meetings)
    $open = 0;
    $best = 0;
    foreach ($events as [, $d]) {
        $open += $d;
        $best = max($best, $open);
    }
    return $best;
}
```

```rust
// Merge Intervals: sort by start, keep the current interval, extend its end with max on overlap.
fn merge(intervals: &[[i32; 2]]) -> Vec<[i32; 2]> {
    let mut sorted = intervals.to_vec();
    sorted.sort_by_key(|iv| iv[0]);
    let mut out: Vec<[i32; 2]> = Vec::new();
    for [s, e] in sorted {
        match out.last_mut() {
            Some(cur) if s <= cur[1] => cur[1] = cur[1].max(e), // overlap (touching counts): extend, max because it may sit inside
            _ => out.push([s, e]), // gap: a new interval
        }
    }
    out
}

// Insert Interval: the list is sorted and disjoint, so walk three runs: before, overlapping, after.
fn insert(intervals: &[[i32; 2]], new_interval: [i32; 2]) -> Vec<[i32; 2]> {
    let mut out = Vec::new();
    let [mut s, mut e] = new_interval;
    let mut i = 0;
    while i < intervals.len() && intervals[i][1] < s {
        out.push(intervals[i]); // ends before the new interval starts
        i += 1;
    }
    while i < intervals.len() && intervals[i][0] <= e {
        // overlaps the new interval: absorb it
        s = s.min(intervals[i][0]);
        e = e.max(intervals[i][1]);
        i += 1;
    }
    out.push([s, e]);
    out.extend_from_slice(&intervals[i..]); // the rest lies entirely to the right
    out
}

// Non-overlapping Intervals: sort by end, keep every interval that starts at or after the last kept end.
fn erase_overlap_intervals(intervals: &[[i32; 2]]) -> i32 {
    let mut sorted = intervals.to_vec();
    sorted.sort_by_key(|iv| iv[1]);
    let mut kept = 0;
    let mut last_end = i32::MIN; // end of the last kept interval
    for [s, e] in sorted {
        if s >= last_end {
            // merely touching does not count as overlap
            kept += 1;
            last_end = e;
        }
    }
    intervals.len() as i32 - kept
}

// Meeting Rooms II: a +1 event at each start, −1 at each end; at equal times subtract before adding.
fn min_meeting_rooms(intervals: &[[i32; 2]]) -> i32 {
    let mut events: Vec<(i32, i32)> = Vec::new();
    for &[s, e] in intervals {
        events.push((s, 1));
        events.push((e, -1));
    }
    events.sort(); // tuples compare by time, then by sign: −1 before +1 (half-open meetings)
    let (mut open, mut best) = (0, 0);
    for (_, d) in events {
        open += d;
        best = best.max(open);
    }
    best
}
```

The tabs show all four functions of the file. Each file also runs 25 cases: six for Merge Intervals (including a contained interval, a chain of touching intervals and single-point intervals), seven for Insert Interval (including an empty list, touching on both sides and swallowing everything), six for Non-overlapping Intervals (including touching only, all duplicates and negative numbers) and six for Meeting Rooms II (including 5 handing its room to 5 and no meetings at all). The expected answers were computed beforehand by an independent brute force: shading every point on a grid with doubled coordinates and reading off the contiguous runs (so `[1, 2]` and `[3, 4]` do not join), trying every subset of intervals to keep, and coloring the conflict graph by backtracking with an increasing number of rooms. On top of that, I ran a scratch script that cross-checked the Python and JavaScript versions against those brute forces on 12,000 small random inputs (3,000 per problem), with no mismatch.

```text
25/25 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

Run it with `node intervals.ts`, `python3 intervals.py`, `go run intervals.go`, `java intervals.java`, `node intervals.js`, `php intervals.php` or `rustc --edition 2021 -O intervals.rs -o /tmp/intervals && /tmp/intervals`. All seven print the same line above.

## Misconceptions and common traps

- Merging with `cur.end = next.end` instead of `max`. With `[1, 10], [2, 3]`, the function returns `[1, 3]`, losing the part `(3, 10]`.
- Mixing up the touching convention. Merge Intervals merges `[1, 4]` and `[4, 5]`, but Non-overlapping Intervals treats `[1, 2]` and `[2, 3]` as disjoint. Writing `s > lastEnd` in problem 435 makes `[1, 2], [2, 3], [3, 4]` remove 1 interval instead of 0.
- Sorting by start in Non-overlapping Intervals and keeping the first interval. `[1, 10], [2, 3], [4, 5]` gives 2 instead of 1. Sorting by start only works if, when two intervals overlap, you keep the one with the smaller end.
- In Meeting Rooms II, letting +1 come before −1 at equal times. `[1, 5], [5, 10]` gives 2 rooms instead of 1.
- In JavaScript and TypeScript, calling `.sort()` with no comparator on an array of intervals. Each interval is turned into a string like `"10,12"`, so `[[10, 12], [9, 9], [2, 6]].sort()` gives `[[10, 12], [2, 6], [9, 9]]`. Always pass `(a, b) => a[0] - b[0]`.
- In Python and Go, putting the input's own interval into the result and then changing its end. `out.append(iv)` (Python) or `append(out, iv)` (Go) only copies the reference, or the slice header, so `out[-1][1] = 6` changes the input too: after merging `[[1, 3], [2, 6]]`, the caller's input becomes `[[1, 6], [2, 6]]`. The code above copies into a new `[s, e]`. PHP does not have this problem: arrays are copied by value on assignment, so the input stays `[[1, 3], [2, 6]]`.
- In Java, comparing with `(a, b) -> a[0] - b[0]`. Within the limits of the three statements above (endpoints at most 10⁵ in absolute value) the subtraction cannot overflow, but with endpoints like 2·10⁹ and −2·10⁹ it overflows `int`, and `Arrays.sort` puts 2·10⁹ before −2·10⁹. `Integer.compare` has no such trap.

## Self-check questions

> [!question]- After sorting by start, why is checking `next.start ≤ cur.end` enough to know two intervals overlap?
> The full condition is `cur.start ≤ next.end` and `next.start ≤ cur.end`. Since they are sorted, `cur.start ≤ next.start ≤ next.end`, so the first half always holds, leaving only the second.

> [!question]- What does merging `[5, 8], [1, 2], [2, 4], [6, 7]` give?
> Sorted: `[1, 2], [2, 4], [5, 8], [6, 7]`. `[2, 4]` touches at 2, so it merges into `[1, 4]`; `5 > 4`, so that block is closed and `[5, 8]` opens; `[6, 7]` sits inside, and `max` keeps the end at 8. The result is `[1, 4], [5, 8]`.

> [!question]- Insert Interval: why is there no need to sort again when adding the new interval?
> The list is sorted and disjoint, so the intervals that overlap the new one form one consecutive run in the middle. One pass: copy the run before, absorb the overlapping run, copy the run after. O(n) in total.

> [!question]- Why does Non-overlapping Intervals sort by end and not by length?
> The shortest interval can still block two others. With `[1, 4], [3, 6], [5, 9]`, `[3, 6]` is the shortest but overlaps both others, and keeping it keeps only 1; sorting by end keeps `[1, 4]` and `[5, 9]`. The interval that ends earliest always leaves the most room for the rest.

> [!question]- In Meeting Rooms II, how many rooms do meetings `[1, 3], [3, 5], [2, 4]` need?
> Events by `(time, sign)`: 1 +1, 2 +1, 3 −1, 3 +1, 4 −1, 5 −1. The open count goes 1, 2, 1, 2, 1, 0. The max is 2, so 2 rooms are needed.

## References

- [Merge Intervals](https://leetcode.com/problems/merge-intervals/) · [Insert Interval](https://leetcode.com/problems/insert-interval/) · [Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/) · [Minimum Interval to Include Each Query](https://leetcode.com/problems/minimum-interval-to-include-each-query/), the original problems and their input limits
- [Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/), the original problem (premium; I could not read its content)
- NeetCode, [Meeting Schedule II](https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule-ii.md) and [Meeting Schedule](https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule.md): the convention that a meeting ending at t hands its room to one starting at t, and the −1-before-+1 order when sweeping
