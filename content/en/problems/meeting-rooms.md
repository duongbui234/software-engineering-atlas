---
title: "Meeting Rooms"
description: "Can one person attend every meeting, that is, are the intervals all disjoint: sort by start and compare each meeting only with the one right before it, no need to count rooms."
date: 2026-11-28
tags: [algorithms, neetcode, intervals]
level: beginner
draft: false
type: problem
lc: 252
lang: en
sources:
  - https://leetcode.com/problems/meeting-rooms/
  - https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule.md
---

> [!tldr] Quick read
> - The question only has a yes/no answer: can one person attend every meeting, that is, do any two meetings [[en/concepts/interval-overlap|overlap]]?
> - A meeting is a [[en/concepts/half-open-interval|half-open interval]] `[start, end)`: a meeting that ends at 10 and one that starts at 10 do not count as a clash.
> - Sort by start time, then each meeting only has to be compared with the **one right before it**: does it clash with that one, not with every meeting seen so far. O(n log n).
> - This is the special case, where you only need to know if it ever exceeds 1, of the [[en/concepts/sweep-line|sweep line]] that [[en/problems/meeting-rooms-ii|Meeting Rooms II]] uses to count rooms.
> - The biggest trap is `<=` instead of `<` in the comparison: touching meetings get counted as a clash too, wrong on 86 of the 11,110 small schedules I tried.

> [!info] Context
> This is LeetCode problem 252 at [[en/posts/2026-11-28-neetcode-intervals|station MISC-05: Intervals]] on **the NeetCode Line: Mixed Techniques**, right beside [[en/problems/meeting-rooms-ii|Meeting Rooms II]] (which asks how many rooms are needed) on the same station. It is a **premium** problem on LeetCode: I could not read the original statement. You only need arrays, sorting and loops; you don't need to read Meeting Rooms II first, even though the two problems share a family.

> [!abstract]- Quick glossary for this post (click to open)
> - Half-open interval `[s, e)`: includes s, excludes e. The meeting `[9, 10)` has already finished at exactly 10.
> - [[en/concepts/interval-overlap|Interval overlap]]: two meetings `[a, b)` and `[c, d)` overlap when `a < d` and `c < b`.
> - [[en/concepts/sweep-line|Sweep Line]]: turning each interval into two events, +1 at its start and −1 at its end, and sweeping through time. [[en/problems/meeting-rooms-ii|Meeting Rooms II]] uses it to count the open total; this problem only needs to know whether that total ever goes above 1.
> - Brute force: compare every pair; nothing is missed, but it is slow.

## Picture it first: one person's own calendar

I only have one person here, not a parking lot with many spots like Meeting Rooms II. Someone hands over a pile of notes, each one marking the arrival and departure time of one appointment, and asks "can I attend them all, or does something clash?". I sort the notes by arrival time first, then pick each one up in turn: I only compare it with the note right before it, because if that previous note doesn't clash with this one, then every note that arrived even earlier is already guaranteed not to clash with this one either (they "gave way" at an earlier step). The moment I see a clash, I stop and say "can't attend them all"; if I get through the whole pile without one, I say "yes".

| Everyday life | Concept |
|---|---|
| One person, no many-spot parking lot | just yes/no, no room count |
| A note with an arrival and a departure time | a meeting `[start, end)` |
| Two notes whose times overlap | [[en/concepts/interval-overlap\|interval overlap]] |
| Sort the notes by arrival time first | sort by start |
| Only look at the note right before it | compare with the one right before it, not every earlier one |
| A new note arrives exactly when the previous one leaves | half-open: touching is still fine |
| Seeing a clash means stopping right away | return `false` the moment the first clash shows up |

```mermaid
flowchart TB
  A["Sort the notes<br/>by arrival time"]
  B["Does the next one arrive<br/>before the previous leaves?"]
  C["Yes: clash<br/>return false"]
  D["Any notes<br/>left to check?"]
  E["Pile done<br/>return true"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D
  D -- "yes" --> B
  D -- "no" --> E
```

## The problem: can one person attend them all

You get a list of meetings, each a pair `[start, end]` with `start < end`. Return whether one person can attend every meeting, that is, no two of them clash. The list is not sorted. Unlike the sibling problem [[en/problems/meeting-rooms-ii|Meeting Rooms II]] (which asks for the fewest rooms needed, a number), this one only asks yes or no: does the largest overlap at any moment ever exceed 1? [Original problem, LeetCode 252](https://leetcode.com/problems/meeting-rooms/) (premium).

I queried LeetCode's public GraphQL endpoint myself (`leetcode.com/graphql`, no login needed) and confirmed this problem is `isPaidOnly: true`, difficulty **Easy**, with the topic tags Array/Sorting/Quicksort; the `codeSnippets` field returns `null` because the problem is premium, so there is no way to read the statement or a function signature straight from LeetCode. Since I could not read the real limits, I **assume** the same ones as the sibling problem Meeting Rooms II (same problem family): 1 ≤ n ≤ 10⁴ and 0 ≤ start < end ≤ 10⁶. This is an assumption, not numbers I read on LeetCode. My examples: `[[1, 3], [5, 8]]` can be fully attended; `[[1, 5], [2, 6]]` cannot, because at time 2 both meetings are running.

## How it works

### Brute force: compare every pair

The surest approach is to compare every pair of meetings: two meetings `[a, b)` and `[c, d)` overlap when `a < d` and `c < b`. The moment any pair overlaps, return `false`; if no pair overlaps after checking them all, return `true`. O(n²) time, O(1) extra memory. This approach needs no sorting and does not care about input order, so I keep it as the referee to check against.

### Main approach: sort, then compare only with the one right before

Sort the meetings by start time. Walk the sorted list, and at each step compare the current meeting only with the **one right before it**: if the current meeting's `start` is smaller than the previous meeting's `end`, the two overlap, so return `false`. If the whole list is walked with no overlap, return `true`.

Why is comparing only with the one right before enough, rather than every meeting seen so far? Call the previous meeting P and the current one Q. If P does not overlap Q (`P.end ≤ Q.start`), then every meeting R that came before P in sorted order has `R.start ≤ P.start`. If R overlapped Q, that would force `R.end > Q.start ≥ P.end`, meaning `R.end > P.end`; combined with `R.start ≤ P.start < P.end < R.end`, R would also overlap P — but the earlier step already confirmed no overlap up to P. So once one adjacent pair is safe, every meeting before it is also safe against Q. This is exactly NeetCode's own public article for this problem: sort by start, then only compare adjacent pairs.

This is also the special case of the [[en/concepts/sweep-line|sweep line]] that [[en/problems/meeting-rooms-ii|Meeting Rooms II]] uses to count rooms: instead of summing +1/−1 events to find the largest open count, here it only matters whether the open count ever exceeds 1, and that shows up right at the first overlapping adjacent pair, with no need to sweep through to the end first.

| Meeting (sorted) | Compared with the one before | Overlap? |
|---|---|---|
| [1, 4) | (none) | — |
| [2, 10) | `start` 2 < previous `end` 4 | yes → stop, return `false` |

(The schedule `[9, 12), [1, 4), [2, 10), [5, 7)` — the same schedule the station used above for Meeting Rooms II, where it needed 2 rooms. Here it only needs to detect whether there's already an overlap, so it stops right at the first pair, without checking the remaining two meetings.)

| Meeting (sorted) | Compared with the one before | Overlap? |
|---|---|---|
| [1, 2) | (none) | — |
| [2, 3) | 2 < 2? no | no |
| [3, 4) | 3 < 3? no | no |
| [4, 5) | 4 < 4? no | no |

(A chain of meetings touching end to start: none overlap, returns `true`.)

| Approach | Time | Extra memory | Note |
|---|---|---|---|
| Brute force over every pair | O(n²) | O(1) | Referee; no sorting needed |
| Sort, then compare with the one before | O(n log n) | O(n) for the sorted copy | Main approach |

## Runnable example

[TypeScript](../code/neetcode-meeting-rooms/rooms.ts) · [Python](../code/neetcode-meeting-rooms/rooms.py) · [Go](../code/neetcode-meeting-rooms/rooms.go) · [Java](../code/neetcode-meeting-rooms/rooms.java) · [JavaScript](../code/neetcode-meeting-rooms/rooms.js) · [PHP](../code/neetcode-meeting-rooms/rooms.php) · [Rust](../code/neetcode-meeting-rooms/rooms.rs)

```ts
// Main approach: sort by start, each meeting only has to be compared with the one right before it in sorted order
function canAttendMeetings(meetings: Meeting[]): boolean {
    const sorted = [...meetings].sort((a, b) => a[0] - b[0])
    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i][0] < sorted[i - 1][1]) return false // starts before the one right before it ends: overlap
    }
    return true
}
```

```python
# Main approach: sort by start, each meeting only has to be compared with the one right before it in sorted order
def can_attend_meetings(meetings):
    sorted_m = sorted(meetings)
    for i in range(1, len(sorted_m)):
        if sorted_m[i][0] < sorted_m[i - 1][1]:
            return False  # starts before the one right before it ends: overlap
    return True
```

```go
// Main approach: sort by start, each meeting only has to be compared with the one right before it in sorted order
func canAttendMeetings(meetings [][]int) bool {
	sorted := slices.Clone(meetings)
	slices.SortFunc(sorted, func(a, b []int) int { return a[0] - b[0] })
	for i := 1; i < len(sorted); i++ {
		if sorted[i][0] < sorted[i-1][1] {
			return false // starts before the one right before it ends: overlap
		}
	}
	return true
}
```

```java
// Main approach: sort by start, each meeting only has to be compared with the one right before it in sorted order
static boolean canAttendMeetings(int[][] meetings) {
    int[][] sorted = meetings.clone();
    Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
    for (int i = 1; i < sorted.length; i++) {
        if (sorted[i][0] < sorted[i - 1][1]) return false; // starts before the one right before it ends: overlap
    }
    return true;
}
```

```js
// Main approach: sort by start, each meeting only has to be compared with the one right before it in sorted order
function canAttendMeetings(meetings) {
    const sorted = [...meetings].sort((a, b) => a[0] - b[0])
    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i][0] < sorted[i - 1][1]) return false // starts before the one right before it ends: overlap
    }
    return true
}
```

```php
// Main approach: sort by start, each meeting only has to be compared with the one right before it in sorted order
function canAttendMeetings(array $meetings): bool {
    usort($meetings, fn($a, $b) => $a[0] <=> $b[0]);
    for ($i = 1; $i < count($meetings); $i++) {
        if ($meetings[$i][0] < $meetings[$i - 1][1]) return false; // starts before the one right before it ends: overlap
    }
    return true;
}
```

```rust
// Main approach: sort by start, each meeting only has to be compared with the one right before it in sorted order
fn can_attend_meetings(meetings: &[[i32; 2]]) -> bool {
    let mut sorted = meetings.to_vec();
    sorted.sort_by_key(|iv| iv[0]);
    for i in 1..sorted.len() {
        if sorted[i][0] < sorted[i - 1][1] {
            return false; // starts before the one right before it ends: overlap
        }
    }
    true
}
```

The tabs show the main approach. The downloadable files also contain the brute force (the referee) and the wrong version using `<=` instead of `<`. Because the problem is premium, I could not see LeetCode's function signature for each language; NeetCode's own public article for this problem (see References) lists a Rust signature using its own `struct Interval`, but since I could not query a real `codeSnippets` from LeetCode (premium, returns `null`), I cannot confirm that is actually the signature LeetCode uses for problem 252: the Rust tab here uses the array-of-pairs form `&[[i32; 2]]` for consistency with the other problems on this station, not a ready-to-submit one.

The eight hand-made test cases are one meeting, two meetings touching end to start, three meetings all overlapping, three disjoint meetings, an unsorted schedule, one long meeting wrapping two short ones, three identical meetings, and a chain of meetings touching end to end. In each case, both the brute force and the main approach must return the expected result.

The second line checks every list of 1 to 4 meetings drawn from the 10 intervals `[s, e)` with 0 ≤ s < e ≤ 4: 11,110 schedules, full of equal times. A schedule counts as correct when the main approach returns the brute force's result. The last line runs the wrong version using `<=` on the same 11,110 schedules.

```text
8/8 cases passed
11110/11110 cases passed (checked against brute force)
Touching counted as overlap (using <= instead of <): wrong on 86/11110 cases
```

*(Output labels translated; the files themselves print Vietnamese.)*

All seven languages print these same three lines.

## Misconceptions and common traps

- Using `<=` instead of `<` when comparing the current meeting's `start` with the previous meeting's `end`. Two meetings touching at an endpoint get counted as a clash. The last line above: wrong on 86/11,110 schedules.
- Forgetting to sort by start first, and comparing meetings in whatever order the input gave them. I ran this check separately on the same 11,110 schedules: wrong on 73/11,110 cases. An unsorted schedule like `[[9, 12], [1, 4], [2, 10], [5, 7]]` (the fifth of the eight test cases) shows it right away: comparing `[1, 4]` with `[9, 12]`, which happens to sit right before it in the input, finds nothing, while `[2, 10]` actually overlaps both of them.
- TypeScript, JavaScript: calling `.sort()` with no comparator on an array of intervals. I ran `[[10, 12], [9, 9], [2, 6]].sort()` and got `[[10, 12], [2, 6], [9, 9]]`, because each interval is turned into a string before comparing. Always pass `(a, b) => a[0] - b[0]`.
- Go: sorting straight into the caller's slice without `slices.Clone` first. I ran `sorted := input` (no copy) then `slices.SortFunc(sorted, ...)`: the outer `input` got sorted too, because `sorted` and `input` share the same backing array. The file above always `slices.Clone`s before sorting.
- Java: comparing with `(a, b) -> a[0] - b[0]`. I ran it with 2,000,000,000 and −2,000,000,000: subtraction puts 2,000,000,000 first, and only `Integer.compare` puts −2,000,000,000 first. Under the assumed limits (times ≤ 10⁶) the subtraction does not overflow yet, but `Integer.compare` is safe in every case.
- PHP: a `usort` comparator that returns a bool (`$a[0] > $b[0]`) still sorts correctly but prints `Deprecated: usort(): Returning bool from comparison function is deprecated` once full error reporting is turned on (`error_reporting` including `E_DEPRECATED`); I tried it and saw that line. Use the `<=>` operator, as the file above does, to avoid it.

## Self-check questions

> [!question]- After sorting by start, why is comparing each meeting only with the one right before it enough, instead of with every earlier meeting?
> If the previous meeting P does not overlap the current one Q, then `P.end ≤ Q.start`. Every meeting R that came before P in sorted order has `R.start ≤ P.start`; if R overlapped Q, that would force `R.end > Q.start ≥ P.end`, meaning R would also overlap P — but the earlier step already confirmed no overlap up to P. So once one adjacent pair is safe, every meeting before it is also safe against Q.

> [!question]- Can `[9, 12), [1, 4), [2, 10), [5, 7)` — the exact schedule the station used for Meeting Rooms II — be fully attended? Where does the algorithm stop?
> Sorted: `[1, 4), [2, 10), [5, 7), [9, 12)`. Right at the second step, `[2, 10)` starts at 2, before `[1, 4)` ends at 4, so they overlap. Return `false` immediately, without even checking `[5, 7)` and `[9, 12)`. (In Meeting Rooms II, this schedule needs 2 rooms — as soon as that number is above 1, one person cannot attend them all.)

> [!question]- If `<` were changed to `<=` in the comparison, which of the eight hand-made test cases would flip?
> The case `[[1, 4], [4, 6]]`: the two meetings touch exactly at 4. With `<`, `4 < 4` is false, so no overlap and it returns `true` (correct). With `<=`, `4 <= 4` is true, so it gets counted as an overlap and returns `false` (wrong).

> [!question]- Why does Meeting Rooms only need a yes/no answer while Meeting Rooms II has to count?
> Both rest on the same fact: the number of meetings overlapping at one moment, seen through a [[en/concepts/sweep-line|sweep line]] of +1/−1 events. Meeting Rooms only asks whether that number ever exceeds 1, so it can stop the moment the first adjacent pair overlaps. Meeting Rooms II asks how large that number gets at most, so it has to sweep through everything and keep the largest value, with no early stop.

## References

- [LeetCode 252: Meeting Rooms](https://leetcode.com/problems/meeting-rooms/) (premium; the HTML page returned 403 when I fetched it, so I queried LeetCode's public GraphQL endpoint instead and could only confirm `isPaidOnly: true`, the Easy difficulty and the topic tags, not the statement)
- NeetCode, [Meeting Schedule](https://github.com/neetcode-gh/leetcode/blob/main/articles/meeting-schedule.md): the problem's public formulation, the brute force and sort-then-compare-adjacent-pairs approaches, and per-language function signatures (including a Rust one using `struct Interval`)
