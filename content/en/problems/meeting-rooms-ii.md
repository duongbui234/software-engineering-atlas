---
title: "Meeting Rooms II"
description: "Count the fewest meeting rooms a schedule needs by sweeping through time: add one when a meeting starts, subtract one when a meeting ends, let the end go first at equal times, and take the highest count ever reached."
date: 2026-11-28
tags: [algorithms, neetcode, intervals, heap, sorting]
level: intermediate
draft: false
type: problem
lc: 253
lang: en
sources:
  - https://leetcode.com/problems/meeting-rooms-ii/
---

> [!tldr] Quick read
> - The fewest rooms equals the largest number of meetings that overlap at one moment. If k meetings run at the busiest moment, you need at least k rooms, and k rooms are always enough.
> - A meeting is a [[en/concepts/half-open-interval|half-open interval]] `[start, end)`: a meeting that ends at 10 and one that starts at 10 can share a room.
> - The main approach is a [[en/concepts/sweep-line|sweep line]]: sort the start times and the end times as two separate arrays, walk the start times, take back a room when some meeting has ended, and open a new room otherwise. O(n log n).
> - The equivalent approach: sort by start time and keep a [[en/concepts/heap|min-heap]] of the end times of the rooms in use, so the room that frees up earliest sits at the top.
> - The biggest trap is the order at equal times: putting "start" before "end" gets 5,626 of the 11,110 small schedules I tried wrong.

> [!info] Context
> This is LeetCode problem 253 at [[en/posts/2026-11-28-neetcode-intervals|station MISC-05: Intervals]] on **the NeetCode Line: Mixed Techniques**. It is a **premium** problem on LeetCode: I could not read the original statement, so this page uses its well-known public formulation (NeetCode calls its public version "Meeting Schedule II"). I picture a parking lot with a counter board at the gate. You only need arrays, sorting and loops; [[en/problems/merge-intervals|Merge Intervals]] on the same station gets you used to sorting intervals by their left end.

> [!abstract]- Quick glossary for this post (click to open)
> - Half-open interval `[s, e)`: includes s, excludes e. The meeting `[9, 10)` has already given its room back at exactly 10.
> - [[en/concepts/interval-overlap|Interval overlap]]: two meetings `[a, b)` and `[c, d)` overlap when `a < d` and `c < b`. The `<` (not `<=`) comes from the intervals being half-open.
> - [[en/concepts/heap|Heap]] (min-heap): a structure that always keeps the smallest element on top, with O(log n) insert and remove. Here it holds end times, so the top is the room that frees up earliest.
> - Event: a point in time with +1 (a meeting starts) or −1 (a meeting ends). Adding them up over time gives the number of meetings in progress.
> - [[en/concepts/greedy-choice|Greedy choice]]: put each new meeting into the room that frees up earliest, and never change it.

## Picture it first: a parking lot with a counter at the gate

A parking lot knows its schedule in advance: each car comes in at s and leaves at e. The owner wants to paint as few parking spots as possible without any car having to wait. At the gate there is a counter board: plus one when a car comes in, minus one when a car leaves. If one car leaves at 10 and another comes in at 10, the guard lets the leaving car out first, so the new car takes the spot that just opened. At the end of the day, the highest number the board ever showed is the number of spots to paint.

| Everyday life | Concept |
|---|---|
| A car parked from its arrival time to its departure time | a meeting `[start, end)` |
| A parking spot | a meeting room |
| A car leaves at 10, another comes in at 10 and reuses the spot | half-open interval: touching ends do not count as overlap |
| The counter board at the gate | the variable `live`, the number of meetings in progress |
| A car in is plus one, a car out is minus one | the +1 and −1 events |
| At the same time, let the car out first | at equal times, an end goes before a start |
| The highest number the board ever showed | the fewest rooms |
| A book of the departure times of the occupied spots, the earliest one on top | a min-heap of end times |

For the schedule `[9, 12)`, `[1, 4)`, `[2, 10)`, `[5, 7)`, the counter board goes like this:

```mermaid
flowchart TB
  A["Time 1: car in<br/>board 1"]
  B["Time 2: car in<br/>board 2"]
  C["Time 4: car out<br/>board 1"]
  D["Time 5: car in<br/>board 2"]
  E["Time 7: car out<br/>board 1"]
  F["Time 9: car in<br/>board 2"]
  G["Times 10 and 12: two out<br/>board 0"]
  H["Highest is 2<br/>need 2 spots"]
  A --> B --> C --> D --> E --> F --> G --> H
```

## The problem: how few meeting rooms

You get a list of meetings, each a pair `[start, end]` with `start < end`, read as the meeting holding a room from `start` until just before `end`. Return the fewest rooms that let every meeting take place on time, without moving any of them. A meeting that ends at t and one that starts at t may share a room. The list is not sorted. [Original problem, LeetCode 253](https://leetcode.com/problems/meeting-rooms-ii/) (premium)

Since I could not read the original statement, I **assume** the usual limits for this problem: 1 ≤ n ≤ 10⁴ and 0 ≤ start < end ≤ 10⁶. This is an assumption, not numbers I read on LeetCode. My examples: `[[1, 5], [2, 6], [3, 7]]` needs 3 rooms, because at time 3 all three meetings are running; `[[1, 4], [4, 6]]` needs 1 room.

The sibling problem Meeting Rooms (LeetCode 252) only asks whether one room is enough, that is, whether any two meetings overlap. This one asks for the number.

At first I thought I could merge the overlapping meetings like Merge Intervals and count. It turns out that does not work: `[0, 10)` with four short meetings `[1, 2)`, `[3, 4)`, `[5, 6)`, `[7, 8)` merges into one block but needs only 2 rooms, while `[1, 5)`, `[2, 6)`, `[3, 7)` is also one block and needs 3. The size of a block says nothing about the number of rooms. What you need to count is the largest **depth**: how many meetings run at the same moment.

## How it works

### Why the number of rooms equals the largest overlap

Let k be the largest number of meetings running at the same time. Two directions need proving.

```mermaid
flowchart TB
  A["At the busiest moment t<br/>k meetings run at once"]
  B["Each needs its own room<br/>so at least k rooms"]
  C["Go by start time, put each<br/>in the earliest-free room"]
  D["Open a new room only when<br/>every room is busy"]
  E["Then the meetings in progress<br/>number rooms plus 1"]
  F["That is at most k<br/>so greedy uses exactly k"]
  A --> B --> C --> D --> E --> F
```

The first direction is the lower bound: at the busiest moment, k meetings hold k different rooms, and no arrangement can avoid that. The second direction is an arrangement that reaches the lower bound: when a new meeting starts at s and every room is still occupied, each room holds a meeting that contains time s; together with the new meeting, that is (number of rooms + 1) meetings running at s, so number of rooms + 1 ≤ k. So the greedy never opens a (k + 1)-th room.

One more fact helps the brute force: the busiest moment always falls on the **start time** of some meeting. The number of meetings in progress only goes up at start times, so its peak is reached right at a start time.

### Brute force: count at each start time

For each meeting i, count the meetings j with `start_j ≤ start_i < end_j`, then take the largest count. Two nested loops: O(n²) time, O(1) extra memory. At n = 10⁴ (the assumed limit) that is 10⁸ comparisons: computed, not measured. I keep it as the referee in the runnable file.

### A min-heap of end times

This is the greedy above, written as code. Sort the meetings by start time. The heap holds the end time of each room in use. For a new meeting `[s, e)`: if the top of the heap (the room that frees up earliest) is ≤ s, that room is free, so remove it; then push e. The answer is the final heap size: each meeting removes at most one element and always pushes one, so the heap never shrinks, and its final size is also its largest size. Sorting is O(n log n) and each heap operation O(log n), so O(n log n) time and O(n) memory overall.

From the Python file:

```python
# Heap: sort by start time; the heap holds the end times of the rooms in use; the earliest-free room sits on top
def rooms_heap(meetings):
    ends = []
    for s, e in sorted(meetings):
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)  # that room is free now: reuse it (pop then push in one step)
        else:
            heapq.heappush(ends, e)
    return len(ends)  # each meeting pops at most once, so the heap never shrinks: the final size is the largest size
```

A trace with the schedule from Picture it first, sorted by start time:

| Meeting | Heap top | Top ≤ start? | Heap after | Rooms |
|---|---|---|---|---|
| [1, 4) | (empty) | no | {4} | 1 |
| [2, 10) | 4 | no | {4, 10} | 2 |
| [5, 7) | 4 | yes, take the room back | {7, 10} | 2 |
| [9, 12) | 7 | yes, take the room back | {10, 12} | 2 |

### Sweep with two sorted arrays (the main approach)

Notice that the heap only has to answer one question: "has some meeting ended at or before s yet?". That question does not care which meeting belongs to which room. So I split the start times and the end times into two arrays and sort each one on its own. Walk `starts` in order; the pointer `j` points at the smallest end time not used yet. If `s >= ends[j]`, a room has just freed up: `j++`, no new room. Otherwise, `rooms++`.

Why does `rooms` come out as the largest overlap? After the i-th start time, `rooms = (i + 1) − j`. Every `ends[0..j)` is ≤ s (each was used at a start time ≤ s), so j never exceeds the number of meetings that ended by s, which means `rooms` ≥ the number of meetings in progress at s. And `rooms` only grows when `ends[j] > s`, at which point j equals exactly the number of meetings that ended, so `rooms` equals exactly the number in progress. Together: `rooms` is the largest of those numbers.

| s | ends[j] | s ≥ ends[j]? | j | rooms |
|---|---|---|---|---|
| 1 | 4 | no | 0 | 1 |
| 2 | 4 | no | 0 | 2 |
| 5 | 4 | yes | 1 | 2 |
| 9 | 7 | yes | 2 | 2 |

(`starts = [1, 2, 5, 9]`, `ends = [4, 7, 10, 12]`.) Two sorts at O(n log n), one O(n) sweep, O(n) memory for the two arrays.

### A list of +1/−1 events

The fourth approach is exactly the counter board picture: each meeting produces two events `(start, +1)` and `(end, −1)`; sort them by time, add them up and remember the largest value. The part that needs care is **equal times**: the −1 event must come before the +1. With the schedule `[1, 4)`, `[4, 6)`, putting `(4, +1)` before `(4, −1)` makes the board jump to 2 even though one room is enough.

```mermaid
flowchart TB
  A["Two events at the same time t?"]
  B["Different times: the<br/>smaller time goes first"]
  C["Same time: −1 before +1<br/>because half-open"]
  D["Add up, remember the largest"]
  A -->|"no"| B --> D
  A -->|"yes"| C --> D
```

If the problem used closed intervals `[start, end]`, two meetings touching at t would really overlap, and the order would flip: +1 before −1. The interval convention decides how the touching point is handled.

| Approach | Time | Extra memory | Note |
|---|---|---|---|
| Brute force at each start time | O(n²) | O(1) | Referee; 10⁸ comparisons at n = 10⁴ (computed) |
| Min-heap of end times | O(n log n) | O(n) | Exactly the "earliest-free room" greedy |
| Two sorted arrays, two pointers | O(n log n) | O(n) | Main approach, the shortest |
| +1/−1 events | O(n log n) | O(n) | At equal times, −1 first |

### Measured: brute force, heap and sweep

I built a schedule with n = 5,000 meetings: meeting i starts at `(i · 7919) mod 100000` and lasts `1 + (i · 104729) mod 2000`. This schedule needs 55 rooms, and all three approaches return 55. Brute force compares exactly n² = 25,000,000 pairs. Heap and sweep are both O(n log n); n log₂ n here is about 61,000, an estimate rather than a count. Each language was measured once on my machine:

| Language | Brute force | Heap | Sweep |
|---|---|---|---|
| TypeScript (Node) | 53.0 ms | 3.70 ms | 1.03 ms |
| Python | 420.0 ms | 1.25 ms | 0.71 ms |
| Go | 35.5 ms | 0.90 ms | 0.40 ms |
| Java | 24.3 ms | 5.79 ms | 1.99 ms |
| JavaScript (Node) | 52.4 ms | 3.65 ms | 0.98 ms |
| PHP | 517.6 ms | 3.16 ms | 1.14 ms |
| Rust | 9.8 ms | 0.16 ms | 0.10 ms |

The gap between brute force and the other two is the gap between n² and n log n. Heap and sweep are the same order; in this run the sweep was faster in all seven languages, but that is the constant factor of a single run, and I don't generalize from it.

## Runnable example

[TypeScript](../code/neetcode-meeting-rooms-ii/rooms.ts) · [Python](../code/neetcode-meeting-rooms-ii/rooms.py) · [Go](../code/neetcode-meeting-rooms-ii/rooms.go) · [Java](../code/neetcode-meeting-rooms-ii/rooms.java) · [JavaScript](../code/neetcode-meeting-rooms-ii/rooms.js) · [PHP](../code/neetcode-meeting-rooms-ii/rooms.php) · [Rust](../code/neetcode-meeting-rooms-ii/rooms.rs)

```ts
// Main approach: sorted arrays of start times and end times, swept with two pointers
function minMeetingRooms(meetings: Meeting[]): number {
    const starts = meetings.map((m) => m[0]).sort((x, y) => x - y)
    const ends = meetings.map((m) => m[1]).sort((x, y) => x - y)
    let rooms = 0
    let j = 0 // ends[j] is the earliest-ending meeting that has not given its room back
    for (const s of starts) {
        if (s >= ends[j]) j++ // some meeting ended at or before s: take its room back
        else rooms++ // every room is busy: open one more room
    }
    return rooms
}
```

```python
# Main approach: sorted arrays of start times and end times, swept with two pointers
def min_meeting_rooms(meetings):
    starts = sorted(s for s, _ in meetings)
    ends = sorted(e for _, e in meetings)
    rooms = 0
    j = 0  # ends[j] is the earliest-ending meeting that has not given its room back
    for s in starts:
        if s >= ends[j]:
            j += 1  # some meeting ended at or before s: take its room back
        else:
            rooms += 1  # every room is busy: open one more room
    return rooms
```

```go
// Main approach: sorted arrays of start times and end times, swept with two pointers
func minMeetingRooms(meetings [][]int) int {
	starts := make([]int, len(meetings))
	ends := make([]int, len(meetings))
	for i, m := range meetings {
		starts[i], ends[i] = m[0], m[1]
	}
	slices.Sort(starts)
	slices.Sort(ends)
	rooms, j := 0, 0 // ends[j] is the earliest-ending meeting that has not given its room back
	for _, s := range starts {
		if s >= ends[j] {
			j++ // some meeting ended at or before s: take its room back
		} else {
			rooms++ // every room is busy: open one more room
		}
	}
	return rooms
}
```

```java
// Main approach: sorted arrays of start times and end times, swept with two pointers
static int minMeetingRooms(int[][] meetings) {
    int n = meetings.length;
    int[] starts = new int[n];
    int[] ends = new int[n];
    for (int i = 0; i < n; i++) {
        starts[i] = meetings[i][0];
        ends[i] = meetings[i][1];
    }
    Arrays.sort(starts);
    Arrays.sort(ends);
    int rooms = 0;
    int j = 0; // ends[j] is the earliest-ending meeting that has not given its room back
    for (int s : starts) {
        if (s >= ends[j]) j++; // some meeting ended at or before s: take its room back
        else rooms++; // every room is busy: open one more room
    }
    return rooms;
}
```

```js
// Main approach: sorted arrays of start times and end times, swept with two pointers
function minMeetingRooms(meetings) {
    const starts = meetings.map((m) => m[0]).sort((x, y) => x - y)
    const ends = meetings.map((m) => m[1]).sort((x, y) => x - y)
    let rooms = 0
    let j = 0 // ends[j] is the earliest-ending meeting that has not given its room back
    for (const s of starts) {
        if (s >= ends[j]) j++ // some meeting ended at or before s: take its room back
        else rooms++ // every room is busy: open one more room
    }
    return rooms
}
```

```php
// Main approach: sorted arrays of start times and end times, swept with two pointers
function minMeetingRooms(array $meetings): int {
    $starts = array_column($meetings, 0);
    $ends = array_column($meetings, 1);
    sort($starts);
    sort($ends);
    $rooms = 0;
    $j = 0; // $ends[$j] is the earliest-ending meeting that has not given its room back
    foreach ($starts as $s) {
        if ($s >= $ends[$j]) $j++; // some meeting ended at or before s: take its room back
        else $rooms++; // every room is busy: open one more room
    }
    return $rooms;
}
```

```rust
// Main approach: sorted arrays of start times and end times, swept with two pointers
fn min_meeting_rooms(meetings: &[[i32; 2]]) -> i32 {
    let mut starts: Vec<i32> = meetings.iter().map(|m| m[0]).collect();
    let mut ends: Vec<i32> = meetings.iter().map(|m| m[1]).collect();
    starts.sort_unstable();
    ends.sort_unstable();
    let mut rooms = 0;
    let mut j = 0; // ends[j] is the earliest-ending meeting that has not given its room back
    for &s in &starts {
        if s >= ends[j] {
            j += 1; // some meeting ended at or before s: take its room back
        } else {
            rooms += 1; // every room is busy: open one more room
        }
    }
    rooms
}
```

The tabs show the two-array sweep. The downloadable files also contain the brute force, the min-heap (TS and JS write their own heap; Go uses `container/heap`, Java `PriorityQueue`, PHP `SplMinHeap`, Rust `BinaryHeap` wrapped in `Reverse`), the event list, and the wrong version that puts +1 before −1 at equal times. Because the problem is premium, I could not see LeetCode's function signature for each language, nor check whether LeetCode offers Rust for this problem: the Rust tab is a standalone solution with a signature I chose, not a ready-to-submit one.

The eight hand-made test cases are one meeting, two meetings touching end to start, three meetings all overlapping, three disjoint meetings, an unsorted schedule, one long meeting wrapping four short ones, three identical meetings, and a chain of meetings touching end to end. In each case, all four approaches must return the expected number.

The second line checks every list of 1 to 4 meetings drawn from the 10 intervals `[s, e)` with 0 ≤ s < e ≤ 4: 11,110 schedules, full of equal times. A schedule counts as correct when heap, sweep and events all return the brute force's number. The third line runs the wrong version on the same 11,110 schedules. The last line is the measurement above (these are the TypeScript numbers).

```text
8/8 cases passed
11110/11110 cases passed (checked against brute force)
Equal times with start before end: wrong on 5626/11110 cases
n = 5000, 55 rooms (match): brute force 25000000 comparisons (53.0 ms), heap 3.70 ms, sweep 1.03 ms
```

*(Output labels translated; the files themselves print Vietnamese.)*

All seven languages print the same first three lines, and the same 55 rooms and 25,000,000 comparisons on the last line; only the times differ, as in the table under How it works.

## Misconceptions and common traps

- Putting +1 before −1 at equal times. Two meetings that touch get counted as overlapping. The third line above: wrong on 5,626/11,110 schedules, about half. In the heap approach this bug takes the form `ends[0] < s` instead of `<=`; I ran that version separately on the same 11,110 schedules, and it is also wrong on exactly 5,626.
- Merging the intervals and then counting blocks, or taking the largest block size. The example of `[0, 10)` wrapping four short meetings shows that block size is not the number of rooms; you need the largest overlap.
- Worrying that splitting `starts` and `ends` loses the pairs. It doesn't matter: the question is only "how many meetings have ended by s", not which ones.
- In the heap approach, removing **every** free room with a `while` and then returning the final heap size. Removing them all makes the heap shrink, so its final size is no longer its largest size; you would have to track the max separately. I ran that version outside the file: `[[1, 5], [2, 6], [3, 7], [10, 11]]` returns 1 instead of 3, and over the 11,110 schedules it is wrong on 2,505. Removing at most one room per meeting, as the file does, makes the final size the answer.
- Forgetting to sort by start time before using the heap. The "earliest-free room" greedy is only correct when meetings arrive in time order.
- TypeScript, JavaScript: `sort()` with no argument compares as strings. I ran `[10, 9, 2].sort()` and got `[10, 2, 9]`; only with `(x, y) => x - y` does it give `[2, 9, 10]`. Time arrays in the wrong order send the pointer `j` the wrong way.
- Python: sorting tuples compares element by element, so `(t, -1)` lands before `(t, 1)` on its own: ends first, as intended. But if you encode a start as `(t, 0)` and an end as `(t, 1)`, the start goes first again. I ran it with `[[1, 4], [4, 6]]`: that encoding gives 2 instead of 1.
- Go: you must call `heap.Push(h, x)` and `heap.Pop(h)` from the `container/heap` package. Calling `h.Push(x)` directly is just an append, with no sift up. I pushed 9, 5, 2: calling it directly leaves 9 on top, going through `heap.Push` leaves 2 on top.
- Java: the comparator `(a, b) -> a[0] - b[0]` overflows when the two values are far apart. I ran it with 2,000,000,000 and −2,000,000,000: subtraction puts 2,000,000,000 first, and only `Integer.compare` puts −2,000,000,000 first. Under the assumed limits (times ≤ 10⁶) the subtraction does not overflow yet, but `Integer.compare` is safe in every case.
- PHP: a `usort` comparator that returns a bool (`$a[0] > $b[0]`) still sorts correctly on my PHP 8.2 but prints `Deprecated: usort(): Returning bool from comparison function is deprecated`. Use the `<=>` operator.
- Rust: `BinaryHeap` is a max-heap. I pushed 9, 5, 2: `peek()` gives `Some(9)`; only wrapping as `Reverse(x)` gives 2. Forget `Reverse` and the top is the room that frees up **latest**.

## Self-check questions

> [!question]- Why does the busiest moment always fall on the start time of some meeting?
> The number of meetings in progress only goes up when a meeting starts and only goes down when a meeting ends. So if the peak happens at time t, stepping back to the latest start time before t gives a count that is no smaller: no meeting started in between.

> [!question]- How many rooms does `[[1, 3], [3, 5], [2, 4]]` need? What if the problem used closed intervals?
> Half-open: at time 2 there are `[1, 3)` and `[2, 4)`, at time 3 there are `[3, 5)` and `[2, 4)`, so 2. Closed: at time 3 all three meetings run at once (`[1, 3]` still lasts until 3), so 3.

> [!question]- In the heap approach, why return the final heap size without tracking a max?
> Each meeting always pushes one element and removes at most one, so the heap size never decreases. The final size is therefore the largest size, which equals the number of rooms opened.

> [!question]- Why put the new meeting in the room that frees up **earliest**, rather than any free room?
> For the room count, any free room would do. Taking the top of the min-heap is just the cheapest way to know whether a free room exists: if the earliest-free room is still busy, every room is busy.

## References

- [LeetCode 253: Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/) (premium; I could only read the problem's public information, the Medium difficulty and the topic tags, not the statement)
