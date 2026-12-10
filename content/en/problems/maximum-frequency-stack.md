---
title: "Maximum Frequency Stack"
description: "A stack whose pop removes the most frequent value, and the latest one on a tie: from an O(n) scan and an O(log n) heap to one stack per frequency for O(1), with measurements and why maxFreq only ever drops by one."
date: 2026-12-11
tags: [algorithms, neetcode, stack, design, heap]
type: problem
lc: 895
level: advanced
draft: false
lang: en
sources:
  - https://leetcode.com/problems/maximum-frequency-stack/
  - https://docs.python.org/3/library/heapq.html
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html
  - https://www.php.net/manual/en/splpriorityqueue.compare.php
  - https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html
---

> [!tldr] Quick read
> - `pop` must return the most frequent value; on a tie, the value with a copy nearest the top. Scanning the whole stack on each pop is O(n); a heap on the pair (frequency, push order) is O(log n).
> - The O(1) solution is [[en/concepts/frequency-stacks|frequency stacks]]: each frequency f gets its own [[en/concepts/stack|stack]]. When a value reaches frequency f, push it onto stack f. Pop takes the top of the highest-numbered stack.
> - The trick is **keeping copies**: a value with frequency 3 sits in stacks 1, 2 and 3 at once. After a pop nothing has to move, because the copy in the stack below is already in the right place.
> - Thanks to that copy, when the top stack empties, `maxFreq` only drops by 1, with no rescan.

> [!info] Context
> This is LeetCode problem 895, on [[en/posts/2026-12-11-neetcode-stack-queue-design|station 10: Stack and Queue Design]] of **the NeetCode Line: Arrays and Strings**. This station builds structures with unusual removal rules out of familiar parts. This problem combines two things seen before: [[en/concepts/frequency-counting|frequency counting]] with a hash map, and a stack. You only need to know a stack (last in, first out) and a hash map.

> [!abstract]- Quick glossary for this post (click to open)
> - A [[en/concepts/stack|stack]]: add and remove at one end only, called the top. Last in, first out.
> - The **frequency** of a value: how many copies of it are in the stack right now. Counted with a hash map; see [[en/concepts/frequency-counting|Frequency Counting]].
> - A [[en/concepts/heap|heap]]: a binary tree stored in an array, with the largest element always on top; insert and remove-top are O(log n).
> - **Push order** (seq): an increasing counter; each `push` takes the next number. A larger number means pushed later.
> - [[en/concepts/frequency-stacks|Frequency Stacks]]: one stack per frequency level, the O(1) solution to this problem.
> - `maxFreq`: the highest frequency present, which is also the number of the highest non-empty stack.

## Picture it first: a ballot box sorted into piles

A vote for favorite dish. Each time someone votes for a dish, the counter does not drop the ballot into one shared box. They check how many votes that dish already has, then lay the new ballot on the pile with the matching number: the dish's first vote on pile 1, its second vote on pile 2, and so on. To see which dish leads, look at the highest-numbered pile that still has ballots and take the ballot on top. If two dishes are tied, the ballot of the dish voted for more recently is on top.

Taking that ballot off means the dish loses a vote. Its older ballots stay put on the lower piles, exactly where they belong. When the highest pile runs out, the counter simply looks at the pile just below.

| Everyday life | Concept |
|---|---|
| One ballot for one dish | `push(val)` |
| The book of how many votes each dish has | `freq[val]`, [[en/concepts/frequency-counting\|frequency counting]] |
| A dish's f-th ballot laid on pile f | stack `group[f]`, [[en/concepts/frequency-stacks\|frequency stacks]] |
| The highest-numbered pile that still has ballots | `maxFreq` |
| Taking the top ballot off the highest pile | `pop()` |
| On a tie, the dish voted for later is on top | on a tie, the value pushed later wins |
| Older ballots stay on lower piles | copies in stacks 1 to f − 1 |
| Highest pile empty, look at the pile just below | `maxFreq` drops by 1 |

```mermaid
flowchart TB
  A["push(val)"] --> B["freq[val] goes up 1,<br/>call it f"]
  B --> C["put val on<br/>top of stack f"]
  C --> D["if f > maxFreq,<br/>maxFreq = f"]
  D ~~~ E
  E["pop()"] --> F["take the top<br/>of stack maxFreq"]
  F --> G["freq[val] goes down 1"]
  G --> H["if stack maxFreq is empty,<br/>maxFreq drops 1"]
```

## The problem: a stack that pops by frequency

Write a class `FreqStack` with two operations. `push(val)` pushes the integer `val` onto the top. `pop()` removes and returns the value with the most copies in the stack; if several values share the highest count, it takes the value with a copy nearest the top and removes that copy. Values lie in [0, 10⁹], there are at most 2 · 10⁴ calls to `push` and `pop` in total, and `pop` is only called when the stack is not empty. [The original LeetCode 895](https://leetcode.com/problems/maximum-frequency-stack/)

For example: push 5, 1, 5, 2, 1, 5, then pop six times. The first pop gives 5 (three copies). Now 5 and 1 both have two copies, and the copy nearest the top is 1, so the second pop gives 1. Next comes 5, and then every value has one copy left and they come out in plain stack order: 2, 1, 5.

I used to think this problem needed a structure sorted by frequency and then by time, some tree or heap, and that O(log n) was the limit. It turns out a hash map and a few plain stacks are enough. The hard part is accepting that one value can live in several stacks at once.

## How it works

### Approach 1: scan down from the top

Keep the stack as an array, plus a hash map counting the copies of each value. `push` appends to the array and bumps the count, O(1).

`pop` takes three steps:

| Step | What it does | Cost |
|---|---|---|
| 1 | find the highest frequency `maxF` in the count table | O(d), d is the number of distinct values |
| 2 | walk down from the top, stop at the first element with frequency `maxF` | O(n) |
| 3 | remove that element from the array and decrement its count | O(n), the elements above must shift |

Walking down from the top settles the tie rule on its own: the first element met is the copy nearest the top. But step 3 removes from the **middle** of the array, so every element above it shifts down one slot. Each `pop` costs O(n).

### Approach 2: a heap on (frequency, push order)

On each `push(val)`, raise `count[val]` to f and add the triple (f, seq, val) to a max-[[en/concepts/heap|heap]], compared by f first and then seq. Each `pop` takes the top of the heap and sets `count[val] = f − 1`.

Why it is correct: each triple records "the push that brought `val` to frequency f". The top of the heap is the value with the highest frequency; on a tie, the larger seq wins, which is the more recent push and so the copy nearer the top. Removing that triple leaves the heap exactly as if that push had never happened: the (f − 1, …) triple for `val` is still in the heap with its old seq. No triple needs fixing.

Both `push` and `pop` are O(log n), with O(n) memory. Leaving seq out of the comparison key is wrong: in Python, comparing the tuple `(−f, val)` breaks ties by **value**, not by time.

### Approach 3: one stack per frequency

Drop the heap. Instead of comparing (f, seq) against every other element, I split elements by f: stack `group[f]` holds, in push order, every value at the moment it reached frequency f. Within one stack, the element on top has the largest seq. So the top of the heap in approach 2 is exactly the top of stack `group[maxFreq]`.

| Operation | What it does | Cost |
|---|---|---|
| `push(val)` | `f = ++freq[val]`; if f > `maxFreq`, set `maxFreq = f`; push `val` onto `group[f]` | O(1) |
| `pop()` | take the top `val` of `group[maxFreq]`; `freq[val]--`; if that stack is empty, `maxFreq--` | O(1) |

Let me trace the pushes 4, 7, 4, 9, 7, 4 (a hand-written case in the code files). After six pushes, `freq` is {4: 3, 7: 2, 9: 1} and the stacks look like this, top on the right:

```mermaid
flowchart TB
  M["maxFreq = 3"] --> G3["stack 3: 4"]
  G3 --> G2["stack 2: 4, 7"]
  G2 --> G1["stack 1: 4, 7, 9"]
```

The 4 is in all three stacks, the 7 in two, the 9 in one. Six pops:

| Pop | Taken from | Returns | Stacks afterward | `maxFreq` |
|---|---|---|---|---|
| 1 | stack 3 | 4 | stack 3 empty | 3 → 2 |
| 2 | stack 2 | 7 | stack 2: 4 | 2 |
| 3 | stack 2 | 4 | stack 2 empty | 2 → 1 |
| 4 | stack 1 | 9 | stack 1: 4, 7 | 1 |
| 5 | stack 1 | 7 | stack 1: 4 | 1 |
| 6 | stack 1 | 4 | empty | 1 → 0 |

The second pop shows the tie rule: 4 and 7 both have two copies, but 7 reached frequency 2 after 4, so it sits on top of stack 2.

**Why `maxFreq` only drops by 1.** The value just removed had frequency `maxFreq`, so it passed through level `maxFreq − 1` earlier and left a copy in that stack. That copy is still there, so stack `maxFreq − 1` is not empty. No stack sits above `maxFreq`. So the new highest frequency is exactly `maxFreq − 1`, with no scan.

**Why keep copies instead of moving values between stacks.** If each value could live in only one stack, `push` would have to remove it from the middle of stack f − 1, at O(n). `pop` would be worse: it would have to put the value back into stack f − 1 at its old position, and that position is gone. Keeping copies makes both jobs disappear: the copy in stack f − 1 sits exactly where it was recorded when the value reached f − 1. The total size of all stacks does not blow up either: a value with frequency f takes exactly f places, so the total equals the number of elements in the stack.

[[en/problems/lfu-cache|LFU Cache]] also splits elements by frequency ([[en/concepts/frequency-buckets|frequency buckets]]), but there each key lives in **one** bucket and moves between doubly linked lists. LFU must remove an arbitrary key when it is used again. In this problem I only ever take from the top of the highest stack, so copies are enough.

| Approach | push | pop | Memory |
|---|---|---|---|
| Scan from the top | O(1) | O(n) | O(n) |
| Heap (f, seq) | O(log n) | O(log n) | O(n) |
| Frequency stacks | O(1) | O(1) | O(n) |

### Measuring: three approaches

The TypeScript version pushes n numbers (the first half all 0, the second half all different) and then pops n times. The 0 has the highest frequency but sits at the bottom, so the scan has to walk the whole upper half on every pop. One run on my machine:

| Calls | Scan | Heap | Frequency stacks |
|---|---|---|---|
| 2 · 10⁴ (the problem's limit) | about 250 ms | about 4.5 ms | about 1.4 ms |
| 4 · 10⁴ | about 1,270 ms | about 10 ms | about 2 ms |

Doubling the number of calls makes the scan about 5 times slower, the O(n²) pattern for the whole run. Even at the problem's limit it is already about 180 times slower than frequency stacks. The ms figures change between runs, so read only the ratios.

## Runnable example

Each file runs the three approaches on 4 hand-written sequences (including the 4, 7, 4, 9, 7, 4 example above, interleaved pushes and pops, one value pushed three times, and the boundary values 0 and 10⁹). It adds 10 random sequences of 2,000 operations with values in [0, 6) so ties happen constantly; each result is compared with a reference function that recounts frequencies from scratch on every pop.

[TypeScript](../code/neetcode-maximum-frequency-stack/solution.ts) · [Python](../code/neetcode-maximum-frequency-stack/solution.py) · [Go](../code/neetcode-maximum-frequency-stack/solution.go) · [Java](../code/neetcode-maximum-frequency-stack/solution.java) · [JavaScript](../code/neetcode-maximum-frequency-stack/solution.js) · [PHP](../code/neetcode-maximum-frequency-stack/solution.php) · [Rust](../code/neetcode-maximum-frequency-stack/solution.rs)

```ts
// Each class has push(val) and pop() as the problem asks: pop removes the most frequent value,
// and on a tie the one pushed most recently.

// Approach 1: keep the stack as is plus a count table; pop scans down from the top. O(n) per pop.
class ScanFreqStack {
    private items: number[] = []
    private count = new Map<number, number>()
    push(val: number): void {
        this.items.push(val)
        this.count.set(val, (this.count.get(val) ?? 0) + 1)
    }
    pop(): number {
        let maxF = 0
        for (const c of this.count.values()) if (c > maxF) maxF = c
        // the element nearest the top with frequency maxF is the answer
        let i = this.items.length - 1
        while (this.count.get(this.items[i]) !== maxF) i--
        const val = this.items[i]
        this.items.splice(i, 1) // shifts every later element: O(n)
        const c = this.count.get(val)! - 1
        if (c === 0) this.count.delete(val)
        else this.count.set(val, c)
        return val
    }
}

// Approach 2: a max-heap on (frequency at push time, push order). O(log n) per operation.
type Entry = [freq: number, seq: number, val: number]
function above(a: Entry, b: Entry): boolean {
    return a[0] !== b[0] ? a[0] > b[0] : a[1] > b[1]
}
class HeapFreqStack {
    private heap: Entry[] = []
    private count = new Map<number, number>()
    private seq = 0
    push(val: number): void {
        const f = (this.count.get(val) ?? 0) + 1
        this.count.set(val, f)
        const h = this.heap
        h.push([f, this.seq++, val])
        let i = h.length - 1 // sift up
        while (i > 0) {
            const p = (i - 1) >> 1
            if (!above(h[i], h[p])) break
            ;[h[i], h[p]] = [h[p], h[i]]
            i = p
        }
    }
    pop(): number {
        const h = this.heap
        const top = h[0]
        const last = h.pop()!
        if (h.length > 0) {
            h[0] = last
            let i = 0 // sift down
            for (;;) {
                const l = 2 * i + 1, r = l + 1
                let best = i
                if (l < h.length && above(h[l], h[best])) best = l
                if (r < h.length && above(h[r], h[best])) best = r
                if (best === i) break
                ;[h[i], h[best]] = [h[best], h[i]]
                i = best
            }
        }
        this.count.set(top[2], top[0] - 1) // the copy at the lower frequency is still in the heap
        return top[2]
    }
}

// Approach 3: one stack per frequency. O(1) per operation.
// A value with frequency f sits in all f stacks 1, 2, …, f.
class FreqStack {
    private freq = new Map<number, number>()
    private group: number[][] = [[]] // group[f]: values as they reached frequency f, in push order
    private maxFreq = 0
    push(val: number): void {
        const f = (this.freq.get(val) ?? 0) + 1
        this.freq.set(val, f)
        if (f > this.maxFreq) {
            this.maxFreq = f
            this.group.push([])
        }
        this.group[f].push(val)
    }
    pop(): number {
        const val = this.group[this.maxFreq].pop()!
        this.freq.set(val, this.freq.get(val)! - 1)
        // val still has a copy in group[maxFreq - 1], so maxFreq only drops by 1
        if (this.group[this.maxFreq].length === 0) {
            this.group.pop()
            this.maxFreq--
        }
        return val
    }
}
```

```python
# Each class has push(val) and pop() as the problem asks: pop removes the most frequent value,
# and on a tie the one pushed most recently.
import heapq
from collections import defaultdict


class ScanFreqStack:
    """Approach 1: keep the stack as is plus a count table; pop scans down from the top. O(n) per pop."""

    def __init__(self):
        self.items = []
        self.count = defaultdict(int)

    def push(self, val: int) -> None:
        self.items.append(val)
        self.count[val] += 1

    def pop(self) -> int:
        max_f = max(self.count.values())
        # the element nearest the top with frequency max_f is the answer
        i = len(self.items) - 1
        while self.count[self.items[i]] != max_f:
            i -= 1
        val = self.items.pop(i)  # shifts every later element: O(n)
        self.count[val] -= 1
        if self.count[val] == 0:
            del self.count[val]
        return val


class HeapFreqStack:
    """Approach 2: a heap on (frequency at push time, push order). O(log n) per operation.
    heapq is a min-heap, so store negatives to put the largest entry on top."""

    def __init__(self):
        self.heap = []
        self.count = defaultdict(int)
        self.seq = 0

    def push(self, val: int) -> None:
        self.count[val] += 1
        heapq.heappush(self.heap, (-self.count[val], -self.seq, val))
        self.seq += 1

    def pop(self) -> int:
        neg_f, _, val = heapq.heappop(self.heap)
        self.count[val] = -neg_f - 1  # the copy at the lower frequency is still in the heap
        return val


class FreqStack:
    """Approach 3: one stack per frequency. O(1) per operation.
    A value with frequency f sits in all f stacks 1, 2, …, f."""

    def __init__(self):
        self.freq = defaultdict(int)
        self.group = [[]]  # group[f]: values as they reached frequency f, in push order

    def push(self, val: int) -> None:
        self.freq[val] += 1
        f = self.freq[val]
        if f == len(self.group):
            self.group.append([])
        self.group[f].append(val)

    def pop(self) -> int:
        val = self.group[-1].pop()  # the last stack belongs to the highest frequency
        self.freq[val] -= 1
        # val still has a copy in the stack just below, so only drop the last stack once it is empty
        if not self.group[-1]:
            self.group.pop()
        return val
```

```go
// Each type has Push(val) and Pop() as the problem asks: Pop removes the most frequent value,
// and on a tie the one pushed most recently.

// Approach 1: keep the stack as is plus a count table; Pop scans down from the top. O(n) per Pop.
type ScanFreqStack struct {
	items []int
	count map[int]int
}

func NewScanFreqStack() *ScanFreqStack { return &ScanFreqStack{count: map[int]int{}} }

func (s *ScanFreqStack) Push(val int) {
	s.items = append(s.items, val)
	s.count[val]++
}

func (s *ScanFreqStack) Pop() int {
	maxF := 0
	for _, c := range s.count {
		maxF = max(maxF, c)
	}
	// the element nearest the top with frequency maxF is the answer
	i := len(s.items) - 1
	for s.count[s.items[i]] != maxF {
		i--
	}
	val := s.items[i]
	s.items = slices.Delete(s.items, i, i+1) // shifts every later element: O(n)
	if s.count[val]--; s.count[val] == 0 {
		delete(s.count, val)
	}
	return val
}

// Approach 2: a max-heap on (frequency at push time, push order). O(log n) per operation.
type entry struct{ freq, seq, val int }
type maxHeap []entry

func (h maxHeap) Len() int { return len(h) }
func (h maxHeap) Less(i, j int) bool {
	if h[i].freq != h[j].freq {
		return h[i].freq > h[j].freq
	}
	return h[i].seq > h[j].seq
}
func (h maxHeap) Swap(i, j int) { h[i], h[j] = h[j], h[i] }
func (h *maxHeap) Push(x any)   { *h = append(*h, x.(entry)) }
func (h *maxHeap) Pop() any {
	old := *h
	e := old[len(old)-1]
	*h = old[:len(old)-1]
	return e
}

type HeapFreqStack struct {
	h     maxHeap
	count map[int]int
	seq   int
}

func NewHeapFreqStack() *HeapFreqStack { return &HeapFreqStack{count: map[int]int{}} }

func (s *HeapFreqStack) Push(val int) {
	s.count[val]++
	heap.Push(&s.h, entry{s.count[val], s.seq, val})
	s.seq++
}

func (s *HeapFreqStack) Pop() int {
	e := heap.Pop(&s.h).(entry)
	s.count[e.val] = e.freq - 1 // the copy at the lower frequency is still in the heap
	return e.val
}

// Approach 3: one stack per frequency. O(1) per operation.
// A value with frequency f sits in all f stacks 1, 2, …, f.
type FreqStack struct {
	freq    map[int]int
	group   [][]int // group[f]: values as they reached frequency f, in push order
	maxFreq int
}

func NewFreqStack() *FreqStack { return &FreqStack{freq: map[int]int{}, group: [][]int{nil}} }

func (s *FreqStack) Push(val int) {
	s.freq[val]++
	f := s.freq[val]
	if f > s.maxFreq {
		s.maxFreq = f
		s.group = append(s.group, nil)
	}
	s.group[f] = append(s.group[f], val) // reassign: append may return a new array
}

func (s *FreqStack) Pop() int {
	top := s.group[s.maxFreq]
	val := top[len(top)-1]
	s.group[s.maxFreq] = top[:len(top)-1]
	s.freq[val]--
	// val still has a copy in group[maxFreq-1], so maxFreq only drops by 1
	if len(s.group[s.maxFreq]) == 0 {
		s.group = s.group[:s.maxFreq]
		s.maxFreq--
	}
	return val
}
```

```java
// Each class has push(val) and pop() as the problem asks: pop removes the most frequent value,
// and on a tie the one pushed most recently.
interface FS { void push(int val); int pop(); }

// Approach 1: keep the stack as is plus a count table; pop scans down from the top. O(n) per pop.
class ScanFreqStack implements FS {
    private final ArrayList<Integer> items = new ArrayList<>();
    private final HashMap<Integer, Integer> count = new HashMap<>();
    public void push(int val) {
        items.add(val);
        count.merge(val, 1, Integer::sum);
    }
    public int pop() {
        int maxF = 0;
        for (int c : count.values()) maxF = Math.max(maxF, c);
        // the element nearest the top with frequency maxF is the answer
        int i = items.size() - 1;
        while (count.get(items.get(i)) != maxF) i--; // get returns Integer; comparing with an int unboxes it
        int val = items.remove(i); // remove(int index): shifts every later element, O(n)
        if (count.merge(val, -1, Integer::sum) == 0) count.remove(val);
        return val;
    }
}

// Approach 2: a max-heap on (frequency at push time, push order). O(log n) per operation.
class HeapFreqStack implements FS {
    // each entry: {frequency, push order, value}
    private final PriorityQueue<int[]> heap = new PriorityQueue<>(
        (a, b) -> a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(b[1], a[1]));
    private final HashMap<Integer, Integer> count = new HashMap<>();
    private int seq = 0;
    public void push(int val) {
        int f = count.merge(val, 1, Integer::sum);
        heap.add(new int[] {f, seq++, val});
    }
    public int pop() {
        int[] top = heap.poll();
        count.put(top[2], top[0] - 1); // the copy at the lower frequency is still in the heap
        return top[2];
    }
}

// Approach 3: one stack per frequency. O(1) per operation.
// A value with frequency f sits in all f stacks 1, 2, …, f.
class FreqStack implements FS {
    private final HashMap<Integer, Integer> freq = new HashMap<>();
    // group.get(f): values as they reached frequency f, in push order
    private final ArrayList<ArrayDeque<Integer>> group = new ArrayList<>(List.of(new ArrayDeque<>()));
    private int maxFreq = 0;
    public void push(int val) {
        int f = freq.merge(val, 1, Integer::sum);
        if (f > maxFreq) {
            maxFreq = f;
            group.add(new ArrayDeque<>());
        }
        group.get(f).push(val);
    }
    public int pop() {
        ArrayDeque<Integer> top = group.get(maxFreq);
        int val = top.pop();
        freq.merge(val, -1, Integer::sum);
        // val still has a copy in group[maxFreq - 1], so maxFreq only drops by 1
        if (top.isEmpty()) group.remove(maxFreq--);
        return val;
    }
}
```

```js
// Each class has push(val) and pop() as the problem asks: pop removes the most frequent value,
// and on a tie the one pushed most recently.

// Approach 1: keep the stack as is plus a count table; pop scans down from the top. O(n) per pop.
class ScanFreqStack {
    items = []
    count = new Map()
    push(val) {
        this.items.push(val)
        this.count.set(val, (this.count.get(val) ?? 0) + 1)
    }
    pop() {
        let maxF = 0
        for (const c of this.count.values()) if (c > maxF) maxF = c
        // the element nearest the top with frequency maxF is the answer
        let i = this.items.length - 1
        while (this.count.get(this.items[i]) !== maxF) i--
        const val = this.items[i]
        this.items.splice(i, 1) // shifts every later element: O(n)
        const c = this.count.get(val) - 1
        if (c === 0) this.count.delete(val)
        else this.count.set(val, c)
        return val
    }
}

// Approach 2: a max-heap on (frequency at push time, push order). O(log n) per operation.
// Each heap entry is [frequency, push order, value].
function above(a, b) {
    return a[0] !== b[0] ? a[0] > b[0] : a[1] > b[1]
}
class HeapFreqStack {
    heap = []
    count = new Map()
    seq = 0
    push(val) {
        const f = (this.count.get(val) ?? 0) + 1
        this.count.set(val, f)
        const h = this.heap
        h.push([f, this.seq++, val])
        let i = h.length - 1 // sift up
        while (i > 0) {
            const p = (i - 1) >> 1
            if (!above(h[i], h[p])) break
            ;[h[i], h[p]] = [h[p], h[i]]
            i = p
        }
    }
    pop() {
        const h = this.heap
        const top = h[0]
        const last = h.pop()
        if (h.length > 0) {
            h[0] = last
            let i = 0 // sift down
            for (;;) {
                const l = 2 * i + 1, r = l + 1
                let best = i
                if (l < h.length && above(h[l], h[best])) best = l
                if (r < h.length && above(h[r], h[best])) best = r
                if (best === i) break
                ;[h[i], h[best]] = [h[best], h[i]]
                i = best
            }
        }
        this.count.set(top[2], top[0] - 1) // the copy at the lower frequency is still in the heap
        return top[2]
    }
}

// Approach 3: one stack per frequency. O(1) per operation.
// A value with frequency f sits in all f stacks 1, 2, …, f.
class FreqStack {
    freq = new Map()
    group = [[]] // group[f]: values as they reached frequency f, in push order
    maxFreq = 0
    push(val) {
        const f = (this.freq.get(val) ?? 0) + 1
        this.freq.set(val, f)
        if (f > this.maxFreq) {
            this.maxFreq = f
            this.group.push([])
        }
        this.group[f].push(val)
    }
    pop() {
        const val = this.group[this.maxFreq].pop()
        this.freq.set(val, this.freq.get(val) - 1)
        // val still has a copy in group[maxFreq - 1], so maxFreq only drops by 1
        if (this.group[this.maxFreq].length === 0) {
            this.group.pop()
            this.maxFreq--
        }
        return val
    }
}
```

```php
// Each class has push($val) and pop() as the problem asks: pop removes the most frequent value,
// and on a tie the one pushed most recently.

// Approach 1: keep the stack as is plus a count table; pop scans down from the top. O(n) per pop.
class ScanFreqStack {
    private array $items = [];
    private array $count = [];
    function push(int $val): void {
        $this->items[] = $val;
        $this->count[$val] = ($this->count[$val] ?? 0) + 1;
    }
    function pop(): int {
        $maxF = max($this->count);
        // the element nearest the top with frequency maxF is the answer
        $i = count($this->items) - 1;
        while ($this->count[$this->items[$i]] !== $maxF) $i--;
        $val = $this->items[$i];
        array_splice($this->items, $i, 1); // shifts every later element and renumbers the keys: O(n)
        if (--$this->count[$val] === 0) unset($this->count[$val]);
        return $val;
    }
}

// Approach 2: a max-heap on (frequency at push time, push order). O(log n) per operation.
// SplPriorityQueue extracts the highest priority; pack two numbers into one integer:
// frequency * 10^6 + push order (both are ≤ 2·10^4, so they never collide).
class HeapFreqStack {
    private SplPriorityQueue $heap;
    private array $count = [];
    private int $seq = 0;
    function __construct() {
        $this->heap = new SplPriorityQueue();
        $this->heap->setExtractFlags(SplPriorityQueue::EXTR_BOTH);
    }
    function push(int $val): void {
        $f = $this->count[$val] = ($this->count[$val] ?? 0) + 1;
        $this->heap->insert($val, $f * 1_000_000 + $this->seq++);
    }
    function pop(): int {
        ['data' => $val, 'priority' => $p] = $this->heap->extract();
        $this->count[$val] = intdiv($p, 1_000_000) - 1; // the copy at the lower frequency is still in the heap
        return $val;
    }
}

// Approach 3: one stack per frequency. O(1) per operation.
// A value with frequency f sits in all f stacks 1, 2, …, f.
class FreqStack {
    private array $freq = [];
    private array $group = [[]]; // $group[f]: values as they reached frequency f, in push order
    private int $maxFreq = 0;
    function push(int $val): void {
        $f = $this->freq[$val] = ($this->freq[$val] ?? 0) + 1;
        if ($f > $this->maxFreq) {
            $this->maxFreq = $f;
            $this->group[$f] = [];
        }
        $this->group[$f][] = $val; // write straight into $this->group, not through a temporary (a temporary is a copy)
    }
    function pop(): int {
        $val = array_pop($this->group[$this->maxFreq]);
        $this->freq[$val]--;
        // val still has a copy in group[maxFreq - 1], so maxFreq only drops by 1
        if (!$this->group[$this->maxFreq]) {
            unset($this->group[$this->maxFreq]);
            $this->maxFreq--;
        }
        return $val;
    }
}
```

```rust
// Each type has push(val) and pop() as the problem asks: pop removes the most frequent value,
// and on a tie the one pushed most recently.
trait Fs {
    fn push(&mut self, val: i32);
    fn pop(&mut self) -> i32;
}

// Approach 1: keep the stack as is plus a count table; pop scans down from the top. O(n) per pop.
#[derive(Default)]
struct ScanFreqStack {
    items: Vec<i32>,
    count: HashMap<i32, usize>,
}

impl Fs for ScanFreqStack {
    fn push(&mut self, val: i32) {
        self.items.push(val);
        *self.count.entry(val).or_insert(0) += 1;
    }
    fn pop(&mut self) -> i32 {
        let max_f = *self.count.values().max().unwrap();
        // the element nearest the top with frequency max_f is the answer
        let i = self.items.iter().rposition(|v| self.count[v] == max_f).unwrap();
        let val = self.items.remove(i); // shifts every later element: O(n)
        let c = self.count.get_mut(&val).unwrap();
        *c -= 1;
        if *c == 0 {
            self.count.remove(&val);
        }
        val
    }
}

// Approach 2: a max-heap on (frequency at push time, push order). O(log n) per operation.
// BinaryHeap is a max-heap and compares tuples component by component, left to right.
#[derive(Default)]
struct HeapFreqStack {
    heap: BinaryHeap<(usize, usize, i32)>,
    count: HashMap<i32, usize>,
    seq: usize,
}

impl Fs for HeapFreqStack {
    fn push(&mut self, val: i32) {
        let f = self.count.entry(val).or_insert(0);
        *f += 1;
        self.heap.push((*f, self.seq, val));
        self.seq += 1;
    }
    fn pop(&mut self) -> i32 {
        let (f, _, val) = self.heap.pop().unwrap();
        self.count.insert(val, f - 1); // the copy at the lower frequency is still in the heap
        val
    }
}

// Approach 3: one stack per frequency. O(1) per operation.
// A value with frequency f sits in all f stacks 1, 2, …, f.
// group[f - 1] is the stack for frequency f, so the last stack always belongs to the highest frequency.
#[derive(Default)]
struct FreqStack {
    freq: HashMap<i32, usize>,
    group: Vec<Vec<i32>>,
}

impl Fs for FreqStack {
    fn push(&mut self, val: i32) {
        let f = self.freq.entry(val).or_insert(0);
        *f += 1;
        if *f > self.group.len() {
            self.group.push(Vec::new());
        }
        self.group[*f - 1].push(val);
    }
    fn pop(&mut self) -> i32 {
        let top = self.group.last_mut().unwrap();
        let val = top.pop().unwrap();
        // top borrows self.group; check for empty before touching self.group again
        if top.is_empty() {
            self.group.pop(); // val still has a copy in the stack just below
        }
        *self.freq.get_mut(&val).unwrap() -= 1;
        val
    }
}
```

Every file prints `14/14 cases passed`. The TypeScript and JavaScript versions also print the measurement above.

```text
$ node solution.ts
20000 calls: scan 251.5 ms; heap 4.5 ms; frequency stacks 1.4 ms
40000 calls: scan 1269.9 ms; heap 10.4 ms; frequency stacks 2.0 ms
14/14 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **"After a pop, the value must move down to stack f − 1."** It need not: the copy in stack f − 1 has been there since the value reached f − 1, in the right position. Moving another copy there would give the value two copies in one stack and make `pop` wrong.
- **Rescanning for `maxFreq` after every pop.** Correct but wasteful, and it turns pop into O(number of stacks). As shown under How it works, it can only drop by exactly 1.
- **Breaking ties by the larger or smaller value.** The problem's tie rule is nearest the top, that is, the value that reached that frequency most recently. In a heap, the comparison key must include the push order; a `(f, val)` tuple decides by value.
- **Python: a `(−f, val)` tuple in `heapq`, and `list.pop(i)`.** The first breaks the tie rule as above. The second removes from the middle of the list and shifts every later element, O(n); that is exactly the cost of the scan approach.
- **Java: comparing two `Integer`s with `==`.** The counts in a `HashMap<Integer, Integer>` are `Integer` objects. `count.get(a) == count.get(b)` compares two objects and is only right while the values sit in the cache range −128 to 127. The code file compares `count.get(x) != maxF` with `maxF` declared `int`, so Java unboxes and compares numbers.
- **Go: `append` to a slice stored inside another slice.** `g := s.group[f]; g = append(g, val)` only changes the variable `g`. Reassign it: `s.group[f] = append(s.group[f], val)`.
- **PHP: a temporary is a copy.** `$g = $this->group[$f]; $g[] = $val;` leaves `$this->group` unchanged. Write `$this->group[$f][] = $val` directly. Also, the PHP manual says `SplPriorityQueue` dequeues elements with the same priority in no particular order, so the PHP version packs frequency and push order into one number, `f * 10^6 + seq`.
- **Rust: holding `last_mut()` and then changing the whole `Vec`.** `let top = group.last_mut().unwrap();` borrows `group` mutably. Calling `group.pop()` while `top` is still used later makes the compiler report `E0499`, a second mutable borrow. The code file makes `top.is_empty()` the last use of `top` and only then calls `group.pop()`.
- **JavaScript has no built-in heap.** Approach 2 in the TS and JS versions writes sift up and sift down by hand.

## Self-check questions

> [!question]- Push 2, 2, 3, 3, then pop twice. What do the two pops return?
> 3, then 2. Stack 2 is [2, 3] because 3 reached frequency 2 after 2 did. The first pop takes 3; stack 2 still holds [2], so the second pop takes 2.

> [!question]- Once stack `maxFreq` is empty, why can I just lower `maxFreq` by 1 instead of scanning?
> The value just removed had frequency `maxFreq`, so it still has a copy in stack `maxFreq − 1`. That stack is not empty and no stack sits higher, so the new highest frequency is exactly `maxFreq − 1`.

> [!question]- In the heap approach, when I pop a triple (f, seq, val), why does no other triple of `val` need fixing?
> Each triple records one time `val` reached a frequency level. Popping the triple at level f leaves `val` at frequency f − 1, and the triple at level f − 1 with its old seq is still right. The remaining heap is exactly the heap of a stack that never had that push.

> [!question]- The stack holds n elements. How many elements are there across all frequency stacks?
> Exactly n. A value with frequency f sits in f stacks, one copy each, and the frequencies add up to the number of elements. The copies cost no more memory than the stack itself.

> [!question]- If the tie rule became "take the smallest value", what would approach 3 have to change?
> Within a stack, push order would no longer decide who leaves first. Each stack would have to become a min-heap by value instead of a stack, so push and pop become O(log n). Last in, first out is the reason a plain stack is enough for the original problem.

## References

- [LeetCode 895: Maximum Frequency Stack](https://leetcode.com/problems/maximum-frequency-stack/)
- [Python: heapq](https://docs.python.org/3/library/heapq.html). A min-heap that compares tuples component by component.
- [Java SE 21: PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
- [PHP: SplPriorityQueue::compare](https://www.php.net/manual/en/splpriorityqueue.compare.php). The note about elements with the same priority.
- [Rust std: BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html)
