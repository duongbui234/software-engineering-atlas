---
title: "Minimum Interval to Include Each Query"
description: "Answer every query offline by sorting the queries ascending, sorting the intervals by their left endpoint, and keeping the open intervals in a min-heap keyed by size — not by right endpoint."
date: 2026-11-28
tags: [algorithms, neetcode, intervals, heap]
type: problem
level: advanced
lc: 1851
lang: en
draft: false
sources:
  - https://leetcode.com/problems/minimum-interval-to-include-each-query/
---

> [!tldr] Quick read
> - Each query q asks: which `[left, right]` interval that contains q (`left ≤ q ≤ right`) is **smallest**? Return its size (`right − left + 1`), or −1 if none contains q.
> - Answer it **offline**: sort the queries ascending, remember each one's original index so the answer lands in the right slot, then sweep the intervals by left endpoint only once.
> - The core trick: the heap must be keyed by **size**, not by right endpoint. A heap keyed by right endpoint only tells you which interval expires soonest, not which one is smallest; a heap keyed by size gives you the answer at the top the moment the top is still alive, and popping expired intervals off the top (lazy deletion) is enough, because a heap's top is always the smallest value in the whole heap.
> - Brute force (scan every interval per query) is O(q·n); the optimal approach is O((n + q) log n).
> - This is a Hard problem with limits up to 10⁵ intervals and 10⁵ queries. I ran it on a dataset at that exact scale and timed it for real, not an estimate.

> [!info] Context
> This is LeetCode problem 1851 (Hard), at [[en/posts/2026-11-28-neetcode-intervals|station MISC-05: Intervals]] on **the NeetCode Line: Mixed Techniques**. It is not premium, so I could read the full original statement. You only need arrays, sorting and basic heaps; [[en/problems/meeting-rooms-ii|Meeting Rooms II]] on the same station uses a min-heap in a similar way, but reading it first isn't required.

> [!abstract]- Quick glossary for this post (click to open)
> - **Closed interval** `[left, right]`: includes both endpoints. Different from the [[en/concepts/half-open-interval|half-open interval]] the meeting-room problems on this station use.
> - **Interval size**: the number of integers it contains, `right − left + 1`.
> - **Query**: a point for which you need to find a containing interval.
> - **Answering offline**: processing every query in an order you choose (here, ascending), then returning them in the order the caller actually asked — as opposed to answering each query the instant it arrives (online).
> - [[en/concepts/sweep-line|Sweep line]]: walking through landmarks in increasing order, only opening or closing something at each one, never re-scanning from the start.
> - [[en/concepts/heap|Heap]] (min-heap): a structure that always keeps the smallest element on top, with O(log n) insert and remove-top.
> - **Lazy deletion**: not removing an element the instant it becomes invalid, but only when it actually gets in the way — here, when it rises to the top of the heap.

## Picture it first: a clothing store sized by height in centimeters

I picture a store that sells ready-made shirts by "size": each size has a tag showing the range of heights it fits, say `[150, 160]` meaning anyone from 150 to 160 cm fits it. A narrower range hugs the body more closely, so if a customer who is 155 cm tall fits both size `[150, 160]` (11 cm wide) and size `[152, 158]` (7 cm wide), the clerk always hands over the narrower one first — it's the snugger fit.

The store is busy, and customers show up all day in no particular order of height. A smart clerk writes down every customer's request for the day in a notebook, **sorts the customers by height ascending** before going to look (that's answering offline), while still remembering which customer asked which question so the right answer goes back to the right person. Then the clerk makes one pass through the sizes, arranged on the shelf by their starting centimeter: any size whose start fits the height being considered gets pulled onto a **temporary rack**; any size whose end has already fallen behind the height being considered goes back into storage, because none of the remaining customers (who are all taller or equal) can fit it anymore. The temporary rack is arranged by **width** (the narrowest one right in front), not by ending centimeter, so the clerk only has to look at the very first item on the rack to know the snuggest fit.

| Everyday life | Concept |
|---|---|
| A shirt size, tagged `[start cm, end cm]` | An interval `[left, right]` |
| The width of centimeters a size covers (`end cm − start cm + 1`) | Interval size |
| A customer's height | A query |
| Writing down every request, sorting customers by height before looking | Answering offline, sorting queries ascending |
| Arranging the sizes on the shelf by starting centimeter | Sorting intervals by left endpoint |
| Pulling a size onto the temporary rack once its start ≤ the customer's height | Opening an interval into the heap |
| Putting away a size whose end has fallen behind the customer being considered | An expired interval, removed from the heap |
| The temporary rack sorted by width, narrowest right in front | A [[en/concepts/heap\|min-heap]] keyed by size |
| No size fits the customer's height | Return −1 |

```mermaid
flowchart TB
  A["Customer height h<br/>(sorted ascending)"]
  B["Pull in sizes with<br/>start cm ≤ h"]
  C["Put away sizes that<br/>no longer fit (end &lt; h)"]
  D["Any size left<br/>on the rack?"]
  E["Return the width of<br/>the snuggest size"]
  F["Return −1"]
  A --> B --> C --> D
  D -- "yes" --> E
  D -- "no" --> F
```

## The problem: find the smallest interval containing each query

You get a list of intervals, each `[left, right]` (closed at both ends, `left ≤ right`), and a list of queries. For each query q, return the size (`right − left + 1`) of the **smallest** interval among those with `left ≤ q ≤ right`; if no interval contains q, return −1. Limits: 1 ≤ number of intervals, number of queries ≤ 10⁵; 1 ≤ left ≤ right ≤ 10⁷; 1 ≤ query ≤ 10⁷. [Original problem, LeetCode 1851](https://leetcode.com/problems/minimum-interval-to-include-each-query/) (Hard); LeetCode tags it with Array, Binary Search, Sweep Line, Sorting, Heap (Priority Queue) — I only implemented the sweep-line-plus-heap approach, not a binary-search one.

My own example (not from the problem statement): intervals `[[1, 10], [1, 5]]`, query `3`. Both intervals contain 3, but `[1, 5]` is narrower (size 5), so it beats `[1, 10]` (size 10). The answer is 5, not 10.

The first idea: for each query, scan every interval, keeping the smallest size among those that contain it. Correct, but O(q·n); at q = n = 10⁵ that is 10¹⁰ comparisons (computed, not measured) — far too slow. I keep this approach as the referee in the file, run on small input.

## How it works

### Why you need to answer offline

If you keep the queries in their original order while also wanting to sweep the intervals by left endpoint only once, the sweep pointer would have to jump back and forth whenever a later query is smaller than an earlier one. The fix: separate "what order do I process in" from "what order do I answer in" — sort the queries ascending to sweep once, but **remember each query's original index**, then write the answer into that exact slot. This is the same trick this station already used in Meeting Rooms II (sorting events by time, not by meeting order).

### Why the heap is keyed by size, not by right endpoint

At each query q (processed in ascending order), the "alive" intervals are the ones already opened (`left ≤ q`) and not yet expired (`right ≥ q`). Among those, I need the **smallest** one. A heap keyed by right endpoint always gives the interval that expires soonest — useful for knowing when to drop something, but it says nothing about size: the soon-to-expire interval could be larger than some other alive, narrower interval sitting deeper in the heap.

A heap keyed by size answers the actual question, with one thing to work out: how do you know whether the top (smallest by size) is still alive or already expired? The heap's own invariant answers that: the top is the smallest value in the **entire** heap, expired or not. If the top has expired (`right < q`), then no other element in the heap can be smaller and still alive — if one were, it would have been the top instead. So **lazy deletion** at the top is correct: pop the top while it's expired, look at the new top, repeat until the top is alive or the heap is empty. And because queries only increase, an interval that has expired for this query (`right < q`) stays expired for every later query too (its right endpoint never changes, and q only grows), so popping it is safe forever — no need to keep it around.

The runnable file ships a deliberately wrong variant, `minIntervalWrongKey`, keyed by right endpoint instead, to measure this concretely: over 2,000 small random test cases, it's wrong on 1,420 of them (71%).

```mermaid
flowchart TB
  A["Sort queries ascending<br/>remember original index"]
  B["Sort intervals<br/>by left endpoint"]
  C["Open intervals with<br/>left ≤ q into the heap"]
  D["Pop the top if<br/>its right &lt; q"]
  E["Heap has an<br/>element left?"]
  F["Top = smallest size<br/>write the answer"]
  G["Write −1 for<br/>this query"]
  A --> B --> C --> D --> E
  E -- "yes" --> F
  E -- "no" --> G
```

### The algorithm template

1. Give each query its original index, then sort the queries ascending by value.
2. Sort the intervals ascending by left endpoint.
3. Walk the sorted intervals with one pointer: for each query (in ascending order), open every interval whose left endpoint is ≤ q into the heap, keyed by size, carrying its right endpoint as the payload.
4. Lazy deletion: pop from the top every interval whose right endpoint is < q.
5. If the heap still has an element, the top is the answer (smallest size); otherwise write −1 — always into the slot at that query's original index.

Complexity: the two sorts cost O(n log n) and O(q log q); the interval-sweep pointer runs for a total of O(n); each interval enters the heap exactly once and leaves at most once, O(n log n); each query costs O(log n) for lazy deletion and reading the top. Total: O((n + q) log(n + q)) time, O(n) memory for the heap plus O(n + q) for the index and result arrays.

### Measured at the real scale of the limits

The problem's limits go up to n, q ≤ 10⁵. I built n = q = 100,000: interval i has left endpoint `1 + (i·9973) mod 9,000,000` and size `1 + (i·7919) mod 1,000`; query j is `1 + (j·15485) mod 9,500,000`. This formula keeps every value within the problem's limits (left, right and query all ≤ 10⁷) and produces the exact same dataset in all seven languages, so all seven print the same number of queries that match no interval (5,257) and the same sum of valid sizes (31,837,196) — only the running time differs:

| Language | Heap (main approach) |
|---|---|
| TypeScript (Node) | 61.46 ms |
| Python | 84.21 ms |
| Go | 43.05 ms |
| Java | 38.33 ms |
| JavaScript (Node) | 66.27 ms |
| PHP | 301.65 ms |
| Rust | 12.96 ms |

This is a single run on my machine for each language, not averaged over repeats, so it is not meant for an absolute comparison between any two languages — it only shows that the heap approach finishes at the problem's actual limit scale in under a second in all seven. I did not run brute force at this scale: q·n = 10¹⁰ comparisons, estimated (not measured) to take anywhere from several minutes to hours depending on the language.

## Runnable example

[TypeScript](../code/neetcode-minimum-interval-to-include-each-query/interval.ts) · [Python](../code/neetcode-minimum-interval-to-include-each-query/interval.py) · [Go](../code/neetcode-minimum-interval-to-include-each-query/interval.go) · [Java](../code/neetcode-minimum-interval-to-include-each-query/interval.java) · [JavaScript](../code/neetcode-minimum-interval-to-include-each-query/interval.js) · [PHP](../code/neetcode-minimum-interval-to-include-each-query/interval.php) · [Rust](../code/neetcode-minimum-interval-to-include-each-query/interval.rs)

```ts
// Main approach: sort queries ascending (remember the original index to answer in order), sort intervals by left endpoint,
// open an interval into the heap keyed by size once its left endpoint no longer exceeds q, drop expired intervals (right endpoint < q)
function minInterval(intervals: Interval[], queries: number[]): number[] {
    const order = queries.map((_, i) => i).sort((a, b) => queries[a] - queries[b])
    const sorted = [...intervals].sort((a, b) => a[0] - b[0])
    const answer = new Array(queries.length).fill(-1)
    const heap = new MinHeap() // each element is [size, right endpoint] of one open interval
    let i = 0
    for (const idx of order) {
        const q = queries[idx]
        while (i < sorted.length && sorted[i][0] <= q) {
            const [l, r] = sorted[i]
            heap.push([r - l + 1, r]) // open this interval: record its size (the comparison key) and right endpoint
            i++
        }
        while (heap.size > 0 && heap.peek()[1] < q) heap.pop() // expired: its right endpoint has fallen behind the query
        if (heap.size > 0) answer[idx] = heap.peek()[0]
    }
    return answer
}
```

```python
# Main approach: sort queries ascending (remember the original index to answer in order), sort intervals by left endpoint,
# open an interval into the heap keyed by size once its left endpoint no longer exceeds q, drop expired intervals (right endpoint < q)
def min_interval(intervals, queries):
    order = sorted(range(len(queries)), key=lambda i: queries[i])
    sorted_intervals = sorted(intervals, key=lambda iv: iv[0])
    answer = [-1] * len(queries)
    heap = []  # each element is (size, right endpoint) of one open interval; tuples compare by the first element first
    i = 0
    n = len(sorted_intervals)
    for idx in order:
        q = queries[idx]
        while i < n and sorted_intervals[i][0] <= q:
            l, r = sorted_intervals[i]
            heapq.heappush(heap, (r - l + 1, r))  # open this interval: record its size (the comparison key) and right endpoint
            i += 1
        while heap and heap[0][1] < q:  # expired: its right endpoint has fallen behind the query
            heapq.heappop(heap)
        if heap:
            answer[idx] = heap[0][0]
    return answer
```

```go
// Main approach: sort queries ascending (remember the original index to answer in order), sort intervals by left endpoint,
// open an interval into the heap keyed by size once its left endpoint no longer exceeds q, drop expired intervals (right endpoint < q)
func minInterval(intervals [][2]int, queries []int) []int {
	order := make([]int, len(queries))
	for i := range order {
		order[i] = i
	}
	sort.Slice(order, func(a, b int) bool { return queries[order[a]] < queries[order[b]] })
	sorted := slices.Clone(intervals)
	sort.Slice(sorted, func(a, b int) bool { return sorted[a][0] < sorted[b][0] })
	answer := make([]int, len(queries))
	for i := range answer {
		answer[i] = -1
	}
	h := &PairHeap{} // each element is Pair{size, right endpoint} of one open interval
	i := 0
	for _, idx := range order {
		q := queries[idx]
		for i < len(sorted) && sorted[i][0] <= q {
			l, r := sorted[i][0], sorted[i][1]
			heap.Push(h, Pair{r - l + 1, r}) // open this interval: record its size (the comparison key) and right endpoint
			i++
		}
		for h.Len() > 0 && (*h)[0][1] < q { // expired: its right endpoint has fallen behind the query
			heap.Pop(h)
		}
		if h.Len() > 0 {
			answer[idx] = (*h)[0][0]
		}
	}
	return answer
}
```

```java
// Main approach: sort queries ascending (remember the original index to answer in order), sort intervals by left endpoint,
// open an interval into the heap keyed by size once its left endpoint no longer exceeds q, drop expired intervals (right endpoint < q)
static int[] minInterval(int[][] intervals, int[] queries) {
    int n = queries.length;
    Integer[] order = new Integer[n];
    for (int i = 0; i < n; i++) order[i] = i;
    Arrays.sort(order, (a, b) -> Integer.compare(queries[a], queries[b]));
    int[][] sorted = intervals.clone();
    Arrays.sort(sorted, (a, b) -> Integer.compare(a[0], b[0]));
    int[] answer = new int[n];
    Arrays.fill(answer, -1);
    PriorityQueue<int[]> heap = new PriorityQueue<>(PAIR_CMP); // each element is {size, right endpoint} of one open interval
    int i = 0;
    for (int idx : order) {
        int q = queries[idx];
        while (i < sorted.length && sorted[i][0] <= q) {
            int l = sorted[i][0], r = sorted[i][1];
            heap.offer(new int[] {r - l + 1, r}); // open this interval: record its size (the comparison key) and right endpoint
            i++;
        }
        while (!heap.isEmpty() && heap.peek()[1] < q) heap.poll(); // expired: its right endpoint has fallen behind the query
        if (!heap.isEmpty()) answer[idx] = heap.peek()[0];
    }
    return answer;
}
```

```js
// Main approach: sort queries ascending (remember the original index to answer in order), sort intervals by left endpoint,
// open an interval into the heap keyed by size once its left endpoint no longer exceeds q, drop expired intervals (right endpoint < q)
function minInterval(intervals, queries) {
    const order = queries.map((_, i) => i).sort((a, b) => queries[a] - queries[b])
    const sorted = [...intervals].sort((a, b) => a[0] - b[0])
    const answer = new Array(queries.length).fill(-1)
    const heap = new MinHeap() // each element is [size, right endpoint] of one open interval
    let i = 0
    for (const idx of order) {
        const q = queries[idx]
        while (i < sorted.length && sorted[i][0] <= q) {
            const [l, r] = sorted[i]
            heap.push([r - l + 1, r]) // open this interval: record its size (the comparison key) and right endpoint
            i++
        }
        while (heap.size > 0 && heap.peek()[1] < q) heap.pop() // expired: its right endpoint has fallen behind the query
        if (heap.size > 0) answer[idx] = heap.peek()[0]
    }
    return answer
}
```

```php
// Main approach: sort queries ascending (remember the original index to answer in order), sort intervals by left endpoint,
// open an interval into the heap keyed by size once its left endpoint no longer exceeds q, drop expired intervals (right endpoint < q)
function minInterval(array $intervals, array $queries): array {
    $n = count($queries);
    $order = range(0, $n - 1);
    usort($order, fn($a, $b) => $queries[$a] <=> $queries[$b]);
    $sorted = $intervals;
    usort($sorted, fn($a, $b) => $a[0] <=> $b[0]);
    $answer = array_fill(0, $n, -1);
    $heap = new PairMinHeap(); // each element is [size, right endpoint] of one open interval
    $i = 0;
    $m = count($sorted);
    foreach ($order as $idx) {
        $q = $queries[$idx];
        while ($i < $m && $sorted[$i][0] <= $q) {
            [$l, $r] = $sorted[$i];
            $heap->insert([$r - $l + 1, $r]); // open this interval: record its size (the comparison key) and right endpoint
            $i++;
        }
        while (!$heap->isEmpty() && $heap->top()[1] < $q) $heap->extract(); // expired: its right endpoint has fallen behind the query
        if (!$heap->isEmpty()) $answer[$idx] = $heap->top()[0];
    }
    return $answer;
}
```

```rust
// Main approach: sort queries ascending (remember the original index to answer in order), sort intervals by left endpoint,
// open an interval into the heap keyed by size once its left endpoint no longer exceeds q, drop expired intervals (right endpoint < q).
// BinaryHeap is a max-heap, so wrap Reverse((size, right endpoint)): tuples compare lexicographically — like Python —
// so the wrong variant's result does not depend on how each language breaks ties.
fn min_interval(intervals: &[(i64, i64)], queries: &[i64]) -> Vec<i64> {
    let n = queries.len();
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by_key(|&i| queries[i]);
    let mut sorted = intervals.to_vec();
    sorted.sort_by_key(|&(l, _)| l);
    let mut answer = vec![-1i64; n];
    let mut heap: BinaryHeap<Reverse<(i64, i64)>> = BinaryHeap::new(); // each element is (size, right endpoint) of one open interval
    let mut i = 0;
    for idx in order {
        let q = queries[idx];
        while i < sorted.len() && sorted[i].0 <= q {
            let (l, r) = sorted[i];
            heap.push(Reverse((r - l + 1, r))); // open this interval: record its size (the comparison key) and right endpoint
            i += 1;
        }
        while let Some(&Reverse((_, r))) = heap.peek() {
            if r < q {
                heap.pop(); // expired: its right endpoint has fallen behind the query
            } else {
                break;
            }
        }
        if let Some(&Reverse((size, _))) = heap.peek() {
            answer[idx] = size;
        }
    }
    answer
}
```

The tabs show the main approach. The downloadable file also has `bruteMinInterval` (the referee) and `minIntervalWrongKey` (the wrong variant keyed by right endpoint, used for the measurement under How it works). Each file checks 8 hand-made cases on its own — the problem's two own examples, a single-point interval, a query no interval contains, two identical intervals plus one narrower one to check picking the smallest, an unsorted query list to check that answers land at the right original index, a pair of intervals touching exactly at a shared endpoint, and three repeated query values — then cross-checks `minInterval` against `bruteMinInterval` over 2,000 small randomly generated (intervals, queries) pairs, generated by an LCG (Park–Miller) with the same formula in all seven languages, and counts how many of those same 2,000 cases `minIntervalWrongKey` gets wrong. Finally, each file builds its own n = q = 100,000 dataset with the formula under How it works and times `minInterval` once.

```text
8/8 cases passed
2000/2000 cases passed (checked against brute force)
Heap keyed by right endpoint instead of size: wrong on 1420/2000 cases
n = 100000, q = 100000: heap 61.46 ms (on my machine), 5257 queries matched no interval, sum of valid sizes 31837196
```

*(Output labels translated; the files themselves print Vietnamese.)*

Run with `node interval.ts`, `python3 -B interval.py`, `go run interval.go`, `java interval.java`, `node interval.js`, `php -d xdebug.mode=off interval.php` or `rustc --edition 2021 -O interval.rs -o /tmp/interval && /tmp/interval`. All seven print the same first three lines and the same last two numbers (5,257 and 31,837,196); only the millisecond figure differs, as in the table under How it works.

## Misconceptions and common traps

- Keying the heap by right endpoint instead of size. The top gives the interval that expires soonest, not the smallest alive interval. This variant (`minIntervalWrongKey`) is wrong on 1,420/2,000 small random test cases, about 71%.
- Returning results in the order the queries were sorted, forgetting to map back through the original index. The returned array ends up right in value but wrong in position whenever the incoming queries aren't already ascending — the sixth hand-made case (`[[1, 10]]`, queries `[9, 1, 10, 11]`, expecting `[10, 10, 10, -1]`) only comes out right when you write into `answer[idx]`, not when you append in sorted order.
- In TypeScript and JavaScript, calling `.sort()` with no comparator. I ran `[10, 9, 2].sort()` and got `[10, 2, 9]`, compared as strings. Both sorting the queries by original index and sorting the intervals by left endpoint need an explicit numeric comparator.
- In Python, both `heapq.heappop([])` and `h[0]` on an empty heap raise errors. I ran both: `heapq.heappop([])` raises `IndexError: index out of range`, and `h[0]` raises `IndexError: list index out of range`. Because the heap in this problem can genuinely be empty (no interval still alive), you must check `if heap:` before reading the top.
- In Go, calling `h.Push(x)` directly instead of `heap.Push(h, x)` from the `container/heap` package. I pushed 9, 5, 2 both ways: calling it directly leaves 9 on top (it's just an append, with no sift-up); going through `heap.Push` leaves 2 on top.
- In Java, creating `new PriorityQueue<int[]>()` without a `Comparator`. I ran it and got `ClassCastException: class [I cannot be cast to class java.lang.Comparable`, because `int[]` doesn't implement `Comparable`. You have to supply a comparator keyed by size yourself.
- In PHP, calling `->top()` on an empty `SplHeap`. I ran it and got `RuntimeException: Can't peek at an empty heap`. Because the heap in this problem can genuinely be empty, you must call `isEmpty()` before reading the top.
- In Rust, `BinaryHeap` is a max-heap. I pushed 9, 5, 2: `peek()` without wrapping in `Reverse` gives `Some(9)`; wrapping in `Reverse` gives `Some(2)`. Forget `Reverse` and the top is the largest interval, not the smallest.

## Self-check questions

> [!question]- Why is it enough to remove expired intervals only from the top of the heap, without checking other branches?
> The heap's own invariant guarantees the top is always the smallest value in the whole heap, expired or not. If the top has expired, no other element in the heap can be smaller and still alive — if one were, it would have been the top instead. Popping the top and checking the new one is enough.

> [!question]- Why is dropping an expired interval (right endpoint < q) safe forever, with no need to keep it around for later queries?
> Queries are processed in ascending order, so every later query is ≥ q. An interval's right endpoint never changes; if it's already smaller than q, it's smaller than every later query too, so it's permanently expired.

> [!question]- Why do you need to remember each query's original index?
> I process the queries in sorted order to sweep the intervals once, but I still have to answer in the order the queries were originally asked. Writing the answer into `answer[idx]`, with `idx` as the original index, makes the processing order irrelevant to the order of the returned answers.

> [!question]- Intervals `[[1, 4], [4, 8]]`, query 4: what's the answer, and why isn't it `[4, 8]`?
> Both intervals contain 4 (closed at both ends). The size of `[1, 4]` is 4, and the size of `[4, 8]` is 5. The smaller one wins: the answer is 4.

> [!question]- How does a heap keyed by right endpoint differ from one keyed by size, in terms of lazy deletion?
> Both do the same lazy deletion: pop the top while it's expired. What differs is what the top means once you're done popping — a heap keyed by size gives you the smallest alive interval (the actual answer); a heap keyed by right endpoint only gives you the alive interval that expires soonest, which isn't necessarily the smallest one.

## References

- [LeetCode 1851: Minimum Interval to Include Each Query](https://leetcode.com/problems/minimum-interval-to-include-each-query/), original statement, examples, input limits and topic tags (Array, Binary Search, Sweep Line, Sorting, Heap (Priority Queue))
