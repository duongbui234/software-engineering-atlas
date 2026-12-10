---
title: "Implement Queue using Stacks"
description: "Build a first-in, first-out queue from two stacks only: from pouring over and back on every read, which costs O(n), to two lazy stacks where each element is poured only once, so n operations cost O(n) even though one read may move the whole queue."
date: 2026-12-11
tags: [algorithms, neetcode, stack, queue, design]
type: problem
lc: 232
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/implement-queue-using-stacks/
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Stack.html
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html
  - https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-stacks
  - https://doc.rust-lang.org/std/vec/struct.Vec.html#method.pop
---

> [!tldr] Quick read
> - A stack hands back the **newest** element; a queue must hand back the **oldest**. Pour one stack into a second and the order flips, leaving the oldest element on top.
> - The naive approach pours over and back on every read: each `pop` costs O(n). Pushing 10⁴ elements and popping them all takes 10⁸ moves.
> - The right approach is the [[en/concepts/two-stack-queue|two-stack queue]]: `push` always goes to the **inbox** stack, `pop` and `peek` always read from the **outbox** stack, and the inbox is poured over only when the outbox is empty. The same test takes 10⁴ moves.
> - Each element enters and leaves each stack exactly once, so n operations cost O(n): every operation is [[en/concepts/amortized-o1|amortized O(1)]]. But a single `pop` can still move the whole queue: I measured one pour of 10⁶ elements.

> [!info] Context
> This is LeetCode 232, on [[en/posts/2026-12-11-neetcode-stack-queue-design|station 10: Stack and Queue Design]] of **The NeetCode Line: Arrays and Strings**. It is the station's anchor problem: it shows most plainly the idea of "reverse the order by pouring from one stack into the other". You only need to know what a [[en/concepts/stack|stack]] is (met at [[en/posts/2026-11-23-neetcode-stack|station 6: Stack]]) and how to write a class with a few methods.

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/stack|Stack]]: last in, first out (LIFO). You add, read and remove only at the **top**.
> - **Queue**: first in, first out (FIFO). You add at the **back**, and read and remove at the **front**.
> - **Pour**: pop elements off the top of one stack and push them onto the other, until the first is empty. The order flips.
> - **inbox / outbox**: my names for the two stacks. The inbox takes new elements; the outbox holds the ones about to leave.
> - [[en/concepts/amortized-o1|Amortized O(1)]]: some calls are expensive, but the total cost of a sequence of n calls divided by n is still a constant.
> - [[en/concepts/aggregate-analysis|Aggregate analysis]]: proving an amortized bound by counting the total cost of the whole sequence of operations instead of each operation on its own.

## Picture it first: two document trays on the boss's desk

The assistant puts each new document on the **"incoming" tray**; whatever arrives later sits on top. The boss wants to sign in order of arrival, oldest first, but can only take the top sheet of a tray. So the assistant turns the whole incoming tray upside down onto the **"to sign" tray**: now the oldest document is on top. The boss signs from the to-sign tray one sheet at a time. New documents still go on the incoming tray, and the assistant flips it over again only when the to-sign tray is completely empty.

A clumsy assistant would flip the pile over, hand the boss the top sheet, then flip everything back after **every** signature. The order is right, but each signature costs two flips of the whole pile.

| Everyday life | Concept |
|---|---|
| The "incoming" tray, new sheets on top | inbox: the stack that takes `push` |
| The "to sign" tray, the boss takes the top sheet | outbox: `pop` and `peek` read here |
| Flip the whole incoming tray onto the to-sign tray | pour: the order flips |
| Flip only once the to-sign tray is empty | [[en/concepts/two-stack-queue\|two-stack queue]], lazy pouring |
| Some afternoons a hundred sheets get flipped at once, but each sheet is flipped only once | [[en/concepts/amortized-o1\|amortized O(1)]] |
| Flip over and back after each signature | approach 1, O(n) per read |

```mermaid
flowchart TB
  A["pop() or peek()"]
  B["outbox empty?"]
  C["pour all of inbox<br/>into outbox"]
  D["take or read<br/>the outbox top"]
  P["push(x)"]
  Q["push x onto inbox"]
  P --> Q
  A --> B
  B -- "yes" --> C --> D
  B -- "no" --> D
```

## The problem: a queue with only stacks

Write a class `MyQueue` that behaves like a first-in, first-out queue, with four methods: `push(x)` adds x at the back, `pop()` removes the element at the front and returns it, `peek()` returns the front element without removing it, and `empty()` says whether the queue is empty. Inside, you may use only stacks, and only through the standard stack operations: push on top, peek at the top, pop the top, size, is-empty. Values x are from 1 to 9, there are at most 100 calls, and `pop` and `peek` are never called on an empty queue. Follow-up: make each operation amortized O(1), meaning n operations take O(n) in total even if a single one takes longer. [Original problem, LeetCode 232](https://leetcode.com/problems/implement-queue-using-stacks/)

Example: push 1, push 2, peek gives 1, pop gives 1, empty gives `false`.

I used to think "pour into the second stack" was a step every read had to do, followed by pouring back to restore things. It turns out there is no need to pour back: once an element is in the outbox it is already in leaving order, so just leave it there. What remains is understanding why one pour of the whole queue does not slow the sequence down.

## How it works

### Pouring one stack into the other flips the order

Push 1, 2, 3 onto stack s1: 1 at the bottom, 3 on top. Pop each element off s1 and push it onto s2: 3 goes first, then 2, then 1. Now the top of s2 is 1, the element that entered first. That is the whole trick of the problem: two "last in, first out" steps in a row make "first in, first out".

### Approach 1: pour over and back on every read

Keep every element in s1. `push` just pushes onto s1, O(1). `pop` pours all of s1 into s2, takes the top of s2, then pours all of s2 back into s1 so the next `push` still lands in the right place. `peek` does the same as `pop` but only reads the top.

A `pop` on a queue of s elements moves s elements over and s − 1 back, 2s − 1 moves: O(n). Pushing n elements and popping them all costs 1 + 3 + 5 + … + (2n − 1) = n² moves. Memory O(n).

### Approach 2: keep s1 in queue order at all times

Swap the roles: pay on writes instead of reads. Each `push(x)` pours all of s1 into s2, pushes x onto s1 (now empty, so x sits at the bottom), then pours s2 back. The top of s1 is always the oldest element, so `pop` and `peek` are O(1). A `push` onto a queue of s elements makes 2s moves: O(n). Pushing n and popping all costs n(n − 1) moves, also on the order of n².

### Approach 3: two lazy stacks

The insight from above: an element that has reached s2 is already in leaving order and need not be poured back. Call s1 the **inbox** and s2 the **outbox**:

| Operation | What it does | Cost of one call |
|---|---|---|
| `push(x)` | push x onto the inbox | O(1) |
| `pop()` | if the outbox is empty, pour all of the inbox over; then pop the outbox top | amortized O(1), worst case O(n) |
| `peek()` | like `pop`, but only reads the outbox top | amortized O(1), worst case O(n) |
| `empty()` | the inbox **and** the outbox are both empty | O(1) |

Tracing push 1, push 2, pop, push 3, pop, pop (stacks written bottom to top):

| Step | inbox | outbox | Returns |
|---|---|---|---|
| push 1, push 2 | 1, 2 | empty | |
| pop: outbox empty, so pour | empty | 2, 1 → take 1 → 2 left | 1 |
| push 3 | 3 | 2 | |
| pop: outbox still has 2, no pour | 3 | empty | 2 |
| pop: outbox empty, so pour | empty | 3 → take 3 | 3 |

Why you may pour only when the outbox is **empty**: at the "push 3" step, if I poured the inbox over right away, the outbox would become 2, 3 with 3 on top, and the next pop would return 3 instead of 2. I tried removing that condition in a copy of the TypeScript file: only 1/8 cases still passed.

### Why n operations cost only O(n)

Use [[en/concepts/aggregate-analysis|aggregate analysis]]: instead of asking what one `pop` costs, count how many times **each element** is touched in its whole lifetime. An element is pushed onto the inbox once, leaves the inbox once (during a pour), enters the outbox once, and leaves the outbox once (when it is popped). It never goes back to the inbox. So each element costs at most four stack operations, and a sequence of n calls has at most n `push` calls, so it costs at most 4n stack operations, plus O(1) per call. The total is O(n); spread out, that is O(1) per call.

"Amortized" means something real here: a single call can still cost O(n). Push 10⁶ elements and call `pop` once: that call pours exactly 10⁶ elements. The 10⁶ − 1 pops after it move nothing.

```mermaid
flowchart TB
  A["element x"]
  B["enters inbox<br/>(push)"]
  C["leaves inbox, enters outbox<br/>(during a pour, once)"]
  D["leaves outbox<br/>(pop)"]
  E["at most 4 stack<br/>operations for x"]
  A --> B --> C --> D --> E
```

| Approach | push | pop / peek | Memory |
|---|---|---|---|
| Pour over and back | O(1) | O(n) | O(n) |
| Keep order on push | O(n) | O(1) | O(n) |
| Two lazy stacks | O(1) | amortized O(1), worst case O(n) | O(n) |

### Measurement: push, then pop everything

The TypeScript version counts how many times an element moves between the two stacks, and times each run. One run on my machine:

| Test | Approach | Moves | Time |
|---|---|---|---|
| push 10⁴, then pop all | Pour over and back | 100 000 000 | about 280 ms |
| push 10⁴, then pop all | Keep order on push | 99 990 000 | about 215 ms |
| push 10⁴, then pop all | Two lazy stacks | 10 000 | about 0.8 ms |
| push 10⁶, then pop all | Two lazy stacks | 1 000 000, largest single pour 1 000 000 | about 60 ms |

The move counts match the formulas exactly: n² = 10⁸ for approach 1, n(n − 1) for approach 2, and n for approach 3. The lazy approach is about 300 times faster at n = 10⁴. Milliseconds vary by machine and by run; the move counts do not.

## Runnable example

Each file implements all three approaches, then runs 8 cases: 3 hand-written sequences (including one that pushes while the outbox still holds elements) and 5 random sequences of 2000 operations. Each case compares every result of all three approaches with a reference queue; a case passes only when all three match. The TypeScript and JavaScript versions also print the measurement above.

[TypeScript](../code/neetcode-implement-queue-using-stacks/solution.ts) · [Python](../code/neetcode-implement-queue-using-stacks/solution.py) · [Go](../code/neetcode-implement-queue-using-stacks/solution.go) · [Java](../code/neetcode-implement-queue-using-stacks/solution.java) · [JavaScript](../code/neetcode-implement-queue-using-stacks/solution.js) · [PHP](../code/neetcode-implement-queue-using-stacks/solution.php) · [Rust](../code/neetcode-implement-queue-using-stacks/solution.rs)

```ts
// The problem allows only five stack operations: push on top, peek at the top, pop the top, size, is-empty.
// A JS array is a good stack (push and pop at the end are O(1)); the Stack class exposes only those five operations.
class Stack {
    private items: number[] = []
    push(x: number): void { this.items.push(x) }
    peek(): number { return this.items[this.items.length - 1] }
    pop(): number { return this.items.pop()! }
    size(): number { return this.items.length }
    isEmpty(): boolean { return this.items.length === 0 }
}

interface MyQueue {
    moved: number // how many times an element left one stack for the other, for measuring
    push(x: number): void
    pop(): number
    peek(): number
    empty(): boolean
}

// Pour all of `from` into `to`: the order flips. Returns how many elements moved.
function pour(from: Stack, to: Stack): number {
    let k = 0
    while (!from.isEmpty()) { to.push(from.pop()); k++ }
    return k
}

// Approach 1: pour over and pour back on every read. push O(1), pop and peek O(n).
class PourBackEveryTime implements MyQueue {
    private s1 = new Stack() // newest element on top
    private s2 = new Stack()
    moved = 0
    push(x: number): void { this.s1.push(x) }
    pop(): number {
        this.moved += pour(this.s1, this.s2) // now the oldest element is on top of s2
        const x = this.s2.pop()
        this.moved += pour(this.s2, this.s1) // pour back as before
        return x
    }
    peek(): number {
        this.moved += pour(this.s1, this.s2)
        const x = this.s2.peek()
        this.moved += pour(this.s2, this.s1)
        return x
    }
    empty(): boolean { return this.s1.isEmpty() }
}

// Approach 2: always keep s1 in queue order (the top is the oldest element). push O(n), pop and peek O(1).
class PushCostly implements MyQueue {
    private s1 = new Stack()
    private s2 = new Stack()
    moved = 0
    push(x: number): void {
        this.moved += pour(this.s1, this.s2)
        this.s1.push(x) // the new element sits at the bottom
        this.moved += pour(this.s2, this.s1)
    }
    pop(): number { return this.s1.pop() }
    peek(): number { return this.s1.peek() }
    empty(): boolean { return this.s1.isEmpty() }
}

// Approach 3: two lazy stacks. Every push goes to inbox; only when outbox is empty is all of inbox poured over.
// Each element enters and leaves each stack exactly once, so n operations cost O(n): amortized O(1).
class LazyTwoStacks implements MyQueue {
    private inbox = new Stack()
    private outbox = new Stack()
    moved = 0
    maxPour = 0 // largest single pour: the worst cost of one call
    push(x: number): void { this.inbox.push(x) }
    private refill(): void {
        if (this.outbox.isEmpty()) { // while outbox still holds elements, pouring more in would break the order
            const k = pour(this.inbox, this.outbox)
            this.moved += k
            this.maxPour = Math.max(this.maxPour, k)
        }
    }
    pop(): number { this.refill(); return this.outbox.pop() }
    peek(): number { this.refill(); return this.outbox.peek() }
    empty(): boolean { return this.inbox.isEmpty() && this.outbox.isEmpty() }
}
```

```python
# The problem allows only five stack operations: push on top, peek at the top, pop the top, size, is-empty.
# A list is a good stack: append and pop() at the end are O(1). The classes below only use
# append, pop() with no argument, s[-1] (peek at the top) and len(s); never pop(0) or s[0].


def pour(src, dst):
    """Pour all of src into dst: the order flips. Returns how many elements moved."""
    k = 0
    while src:
        dst.append(src.pop())
        k += 1
    return k


# Approach 1: pour over and pour back on every read. push O(1), pop and peek O(n).
class PourBackEveryTime:
    def __init__(self):
        self.s1, self.s2 = [], []  # s1: newest element on top
        self.moved = 0  # how many times an element left one stack for the other, for measuring

    def push(self, x: int) -> None:
        self.s1.append(x)

    def pop(self) -> int:
        self.moved += pour(self.s1, self.s2)  # now the oldest element is on top of s2
        x = self.s2.pop()
        self.moved += pour(self.s2, self.s1)  # pour back as before
        return x

    def peek(self) -> int:
        self.moved += pour(self.s1, self.s2)
        x = self.s2[-1]
        self.moved += pour(self.s2, self.s1)
        return x

    def empty(self) -> bool:
        return len(self.s1) == 0


# Approach 2: always keep s1 in queue order (the top is the oldest element). push O(n), pop and peek O(1).
class PushCostly:
    def __init__(self):
        self.s1, self.s2 = [], []
        self.moved = 0

    def push(self, x: int) -> None:
        self.moved += pour(self.s1, self.s2)
        self.s1.append(x)  # the new element sits at the bottom
        self.moved += pour(self.s2, self.s1)

    def pop(self) -> int:
        return self.s1.pop()

    def peek(self) -> int:
        return self.s1[-1]

    def empty(self) -> bool:
        return len(self.s1) == 0


# Approach 3: two lazy stacks. Every push goes to inbox; only when outbox is empty is all of inbox poured over.
# Each element enters and leaves each stack exactly once, so n operations cost O(n): amortized O(1).
class LazyTwoStacks:
    def __init__(self):
        self.inbox, self.outbox = [], []
        self.moved = 0

    def push(self, x: int) -> None:
        self.inbox.append(x)

    def _refill(self) -> None:
        if not self.outbox:  # while outbox still holds elements, pouring more in would break the order
            self.moved += pour(self.inbox, self.outbox)

    def pop(self) -> int:
        self._refill()
        return self.outbox.pop()

    def peek(self) -> int:
        self._refill()
        return self.outbox[-1]

    def empty(self) -> bool:
        return not self.inbox and not self.outbox
```

```go
// The problem allows only five stack operations: push on top, peek at the top, pop the top, size, is-empty.
// Go has no built-in stack type; a slice that only grows and shrinks at the end is enough, and Stack wraps it.
type Stack struct{ items []int }

func (s *Stack) Push(x int) { s.items = append(s.items, x) }
func (s *Stack) Peek() int  { return s.items[len(s.items)-1] }
func (s *Stack) Pop() int {
	x := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return x
}
func (s *Stack) Size() int     { return len(s.items) }
func (s *Stack) IsEmpty() bool { return len(s.items) == 0 }

// Pour all of from into to: the order flips. Returns how many elements moved.
func pour(from, to *Stack) int {
	k := 0
	for !from.IsEmpty() {
		to.Push(from.Pop())
		k++
	}
	return k
}

// Approach 1: pour over and pour back on every read. Push O(1), Pop and Peek O(n).
type PourBackEveryTime struct {
	s1, s2 Stack // s1: newest element on top
	moved  int   // how many times an element left one stack for the other, for measuring
}

func (q *PourBackEveryTime) Push(x int) { q.s1.Push(x) }
func (q *PourBackEveryTime) Pop() int {
	q.moved += pour(&q.s1, &q.s2) // now the oldest element is on top of s2
	x := q.s2.Pop()
	q.moved += pour(&q.s2, &q.s1) // pour back as before
	return x
}
func (q *PourBackEveryTime) Peek() int {
	q.moved += pour(&q.s1, &q.s2)
	x := q.s2.Peek()
	q.moved += pour(&q.s2, &q.s1)
	return x
}
func (q *PourBackEveryTime) Empty() bool { return q.s1.IsEmpty() }

// Approach 2: always keep s1 in queue order (the top is the oldest element). Push O(n), Pop and Peek O(1).
type PushCostly struct {
	s1, s2 Stack
	moved  int
}

func (q *PushCostly) Push(x int) {
	q.moved += pour(&q.s1, &q.s2)
	q.s1.Push(x) // the new element sits at the bottom
	q.moved += pour(&q.s2, &q.s1)
}
func (q *PushCostly) Pop() int    { return q.s1.Pop() }
func (q *PushCostly) Peek() int   { return q.s1.Peek() }
func (q *PushCostly) Empty() bool { return q.s1.IsEmpty() }

// Approach 3: two lazy stacks. Every Push goes to inbox; only when outbox is empty is all of inbox poured over.
// Each element enters and leaves each stack exactly once, so n operations cost O(n): amortized O(1).
type LazyTwoStacks struct {
	inbox, outbox Stack
	moved         int
}

func (q *LazyTwoStacks) Push(x int) { q.inbox.Push(x) }
func (q *LazyTwoStacks) refill() {
	if q.outbox.IsEmpty() { // while outbox still holds elements, pouring more in would break the order
		q.moved += pour(&q.inbox, &q.outbox)
	}
}
func (q *LazyTwoStacks) Pop() int    { q.refill(); return q.outbox.Pop() }
func (q *LazyTwoStacks) Peek() int   { q.refill(); return q.outbox.Peek() }
func (q *LazyTwoStacks) Empty() bool { return q.inbox.IsEmpty() && q.outbox.IsEmpty() }
```

```java
// The problem allows only five stack operations: push on top, peek at the top, pop the top, size, is-empty.
// Use ArrayDeque through push, peek, pop, size, isEmpty (all at the head of the deque, i.e. the top of the stack).
// Not the Stack class: it extends Vector, synchronizes every call and also allows get(i), add(i, x).
interface MyQueue {
    void push(int x);
    int pop();
    int peek();
    boolean empty();
    long moved(); // how many times an element left one stack for the other, for measuring
}

// Pour all of from into to: the order flips. Returns how many elements moved.
static int pour(Deque<Integer> from, Deque<Integer> to) {
    int k = 0;
    while (!from.isEmpty()) { to.push(from.pop()); k++; }
    return k;
}

// Approach 1: pour over and pour back on every read. push O(1), pop and peek O(n).
static class PourBackEveryTime implements MyQueue {
    private final Deque<Integer> s1 = new ArrayDeque<>(), s2 = new ArrayDeque<>(); // s1: newest on top
    private long moved = 0;
    public void push(int x) { s1.push(x); }
    public int pop() {
        moved += pour(s1, s2); // now the oldest element is on top of s2
        int x = s2.pop();
        moved += pour(s2, s1); // pour back as before
        return x;
    }
    public int peek() {
        moved += pour(s1, s2);
        int x = s2.peek();
        moved += pour(s2, s1);
        return x;
    }
    public boolean empty() { return s1.isEmpty(); }
    public long moved() { return moved; }
}

// Approach 2: always keep s1 in queue order (the top is the oldest element). push O(n), pop and peek O(1).
static class PushCostly implements MyQueue {
    private final Deque<Integer> s1 = new ArrayDeque<>(), s2 = new ArrayDeque<>();
    private long moved = 0;
    public void push(int x) {
        moved += pour(s1, s2);
        s1.push(x); // the new element sits at the bottom
        moved += pour(s2, s1);
    }
    public int pop() { return s1.pop(); }
    public int peek() { return s1.peek(); }
    public boolean empty() { return s1.isEmpty(); }
    public long moved() { return moved; }
}

// Approach 3: two lazy stacks. Every push goes to inbox; only when outbox is empty is all of inbox poured over.
// Each element enters and leaves each stack exactly once, so n operations cost O(n): amortized O(1).
static class LazyTwoStacks implements MyQueue {
    private final Deque<Integer> inbox = new ArrayDeque<>(), outbox = new ArrayDeque<>();
    private long moved = 0;
    public void push(int x) { inbox.push(x); }
    private void refill() {
        if (outbox.isEmpty()) moved += pour(inbox, outbox); // while outbox still holds elements, pour nothing more
    }
    public int pop() { refill(); return outbox.pop(); }
    public int peek() { refill(); return outbox.peek(); }
    public boolean empty() { return inbox.isEmpty() && outbox.isEmpty(); }
    public long moved() { return moved; }
}
```

```js
// The problem allows only five stack operations: push on top, peek at the top, pop the top, size, is-empty.
// A JS array is a good stack (push and pop at the end are O(1)); the Stack class exposes only those five operations.
class Stack {
    items = []
    push(x) { this.items.push(x) }
    peek() { return this.items[this.items.length - 1] }
    pop() { return this.items.pop() }
    size() { return this.items.length }
    isEmpty() { return this.items.length === 0 }
}

// Every approach has: moved, push(x), pop(), peek(), empty().

// Pour all of `from` into `to`: the order flips. Returns how many elements moved.
function pour(from, to) {
    let k = 0
    while (!from.isEmpty()) { to.push(from.pop()); k++ }
    return k
}

// Approach 1: pour over and pour back on every read. push O(1), pop and peek O(n).
class PourBackEveryTime {
    s1 = new Stack() // newest element on top
    s2 = new Stack()
    moved = 0
    push(x) { this.s1.push(x) }
    pop() {
        this.moved += pour(this.s1, this.s2) // now the oldest element is on top of s2
        const x = this.s2.pop()
        this.moved += pour(this.s2, this.s1) // pour back as before
        return x
    }
    peek() {
        this.moved += pour(this.s1, this.s2)
        const x = this.s2.peek()
        this.moved += pour(this.s2, this.s1)
        return x
    }
    empty() { return this.s1.isEmpty() }
}

// Approach 2: always keep s1 in queue order (the top is the oldest element). push O(n), pop and peek O(1).
class PushCostly {
    s1 = new Stack()
    s2 = new Stack()
    moved = 0
    push(x) {
        this.moved += pour(this.s1, this.s2)
        this.s1.push(x) // the new element sits at the bottom
        this.moved += pour(this.s2, this.s1)
    }
    pop() { return this.s1.pop() }
    peek() { return this.s1.peek() }
    empty() { return this.s1.isEmpty() }
}

// Approach 3: two lazy stacks. Every push goes to inbox; only when outbox is empty is all of inbox poured over.
// Each element enters and leaves each stack exactly once, so n operations cost O(n): amortized O(1).
class LazyTwoStacks {
    inbox = new Stack()
    outbox = new Stack()
    moved = 0
    maxPour = 0 // largest single pour: the worst cost of one call
    push(x) { this.inbox.push(x) }
    refill() {
        if (this.outbox.isEmpty()) { // while outbox still holds elements, pouring more in would break the order
            const k = pour(this.inbox, this.outbox)
            this.moved += k
            this.maxPour = Math.max(this.maxPour, k)
        }
    }
    pop() { this.refill(); return this.outbox.pop() }
    peek() { this.refill(); return this.outbox.peek() }
    empty() { return this.inbox.isEmpty() && this.outbox.isEmpty() }
}
```

```php
// The problem allows only five stack operations: push on top, peek at the top, pop the top, size, is-empty.
// The Stack class wraps a PHP array and only adds, reads and removes at the end ($a[] = x, array_pop), all O(1).
class Stack {
    private array $items = [];
    public function push(int $x): void { $this->items[] = $x; }
    public function peek(): int { return $this->items[count($this->items) - 1]; }
    public function pop(): int { return array_pop($this->items); }
    public function size(): int { return count($this->items); }
    public function isEmpty(): bool { return count($this->items) === 0; }
}

// Pour all of $from into $to: the order flips. Returns how many elements moved.
function pour(Stack $from, Stack $to): int {
    $k = 0;
    while (!$from->isEmpty()) { $to->push($from->pop()); $k++; }
    return $k;
}

// Approach 1: pour over and pour back on every read. push O(1), pop and peek O(n).
class PourBackEveryTime {
    private Stack $s1; // newest element on top
    private Stack $s2;
    public int $moved = 0; // how many times an element left one stack for the other, for measuring
    public function __construct() { $this->s1 = new Stack(); $this->s2 = new Stack(); }
    public function push(int $x): void { $this->s1->push($x); }
    public function pop(): int {
        $this->moved += pour($this->s1, $this->s2); // now the oldest element is on top of s2
        $x = $this->s2->pop();
        $this->moved += pour($this->s2, $this->s1); // pour back as before
        return $x;
    }
    public function peek(): int {
        $this->moved += pour($this->s1, $this->s2);
        $x = $this->s2->peek();
        $this->moved += pour($this->s2, $this->s1);
        return $x;
    }
    public function empty(): bool { return $this->s1->isEmpty(); }
}

// Approach 2: always keep s1 in queue order (the top is the oldest element). push O(n), pop and peek O(1).
class PushCostly {
    private Stack $s1;
    private Stack $s2;
    public int $moved = 0;
    public function __construct() { $this->s1 = new Stack(); $this->s2 = new Stack(); }
    public function push(int $x): void {
        $this->moved += pour($this->s1, $this->s2);
        $this->s1->push($x); // the new element sits at the bottom
        $this->moved += pour($this->s2, $this->s1);
    }
    public function pop(): int { return $this->s1->pop(); }
    public function peek(): int { return $this->s1->peek(); }
    public function empty(): bool { return $this->s1->isEmpty(); }
}

// Approach 3: two lazy stacks. Every push goes to inbox; only when outbox is empty is all of inbox poured over.
// Each element enters and leaves each stack exactly once, so n operations cost O(n): amortized O(1).
class LazyTwoStacks {
    private Stack $inbox;
    private Stack $outbox;
    public int $moved = 0;
    public function __construct() { $this->inbox = new Stack(); $this->outbox = new Stack(); }
    public function push(int $x): void { $this->inbox->push($x); }
    private function refill(): void {
        if ($this->outbox->isEmpty()) { // while outbox still holds elements, pouring more in would break the order
            $this->moved += pour($this->inbox, $this->outbox);
        }
    }
    public function pop(): int { $this->refill(); return $this->outbox->pop(); }
    public function peek(): int { $this->refill(); return $this->outbox->peek(); }
    public function empty(): bool { return $this->inbox->isEmpty() && $this->outbox->isEmpty(); }
}
```

```rust
// The problem allows only five stack operations: push on top, peek at the top, pop the top, size, is-empty.
// Vec as a stack: push, pop, last, len, is_empty are all O(1) at the end of the vector.

// Pour all of from into to: the order flips. Returns how many elements moved.
fn pour(from: &mut Vec<i32>, to: &mut Vec<i32>) -> u64 {
    let mut k = 0;
    while let Some(x) = from.pop() {
        to.push(x);
        k += 1;
    }
    k
}

// Approach 1: pour over and pour back on every read. push O(1), pop and peek O(n).
#[derive(Default)]
struct PourBackEveryTime {
    s1: Vec<i32>, // newest element on top
    s2: Vec<i32>,
    moved: u64, // how many times an element left one stack for the other, for measuring
}

impl PourBackEveryTime {
    fn push(&mut self, x: i32) { self.s1.push(x); }
    fn pop(&mut self) -> i32 {
        self.moved += pour(&mut self.s1, &mut self.s2); // now the oldest element is on top of s2
        let x = self.s2.pop().unwrap();
        self.moved += pour(&mut self.s2, &mut self.s1); // pour back as before
        x
    }
    fn peek(&mut self) -> i32 {
        self.moved += pour(&mut self.s1, &mut self.s2);
        let x = *self.s2.last().unwrap();
        self.moved += pour(&mut self.s2, &mut self.s1);
        x
    }
    fn empty(&self) -> bool { self.s1.is_empty() }
}

// Approach 2: always keep s1 in queue order (the top is the oldest element). push O(n), pop and peek O(1).
#[derive(Default)]
struct PushCostly {
    s1: Vec<i32>,
    s2: Vec<i32>,
    moved: u64,
}

impl PushCostly {
    fn push(&mut self, x: i32) {
        self.moved += pour(&mut self.s1, &mut self.s2);
        self.s1.push(x); // the new element sits at the bottom
        self.moved += pour(&mut self.s2, &mut self.s1);
    }
    fn pop(&mut self) -> i32 { self.s1.pop().unwrap() }
    fn peek(&mut self) -> i32 { *self.s1.last().unwrap() }
    fn empty(&self) -> bool { self.s1.is_empty() }
}

// Approach 3: two lazy stacks. Every push goes to inbox; only when outbox is empty is all of inbox poured over.
// Each element enters and leaves each stack exactly once, so n operations cost O(n): amortized O(1).
#[derive(Default)]
struct LazyTwoStacks {
    inbox: Vec<i32>,
    outbox: Vec<i32>,
    moved: u64,
}

impl LazyTwoStacks {
    fn push(&mut self, x: i32) { self.inbox.push(x); }
    fn refill(&mut self) {
        if self.outbox.is_empty() {
            // while outbox still holds elements, pouring more in would break the order
            self.moved += pour(&mut self.inbox, &mut self.outbox);
        }
    }
    // peek needs &mut self because it may have to pour inbox into outbox
    fn pop(&mut self) -> i32 {
        self.refill();
        self.outbox.pop().unwrap()
    }
    fn peek(&mut self) -> i32 {
        self.refill();
        *self.outbox.last().unwrap()
    }
    fn empty(&self) -> bool { self.inbox.is_empty() && self.outbox.is_empty() }
}
```

Every file prints `8/8 cases passed`. The TypeScript version also prints the measurement:

```text
$ node solution.ts
push 10000, then pop all
  pour over and back on every read: 100000000 moves, 277.1 ms
  keep queue order on push: 99990000 moves, 215.3 ms
  two lazy stacks: 10000 moves, 0.8 ms
two lazy stacks, push 1000000 then pop all: 1000000 moves, largest single pour 1000000, 59.2 ms
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **"Every pop has to pour."** Pour only when the outbox is empty. Pouring on every read (and back) is approach 1, O(n) each time.
- **Pouring more while the outbox still has elements.** The new elements land on top of the older ones in the outbox and leave before them. On push 1, push 2, pop, push 3, pop, the broken version returns 3 instead of 2.
- **"Amortized O(1) means every call is fast."** No: one `pop` can still move the whole queue (the measurement above: 10⁶ elements in one go). If each call needs a hard time bound, you need a different structure: there are ways to build a queue from stacks with worst-case O(1) for every operation (the "real-time" queues of Hood and Melville, 1981), but they are much more complex.
- **`empty()` that looks at one stack only.** The queue is empty when **both** the inbox and the outbox are empty. Look only at the outbox and the queue reports empty right after a push.
- **`peek` has to pour too.** If the outbox is empty, the front element is at the bottom of the inbox. So `peek` may change the internal state, even though it does not change what the queue holds.
- **Java: using the `Stack` class.** The Java docs recommend `Deque` (such as `ArrayDeque`) over `Stack`. `Stack` extends `Vector`, every method is synchronized, and it also offers `get(i)` and `add(i, x)`, operations the problem does not allow.
- **Python: taking from the front of a list.** `s.pop(0)` and `s[0]` work at the bottom, not the top; using them breaks the problem's rules, and `pop(0)` also costs O(n). A stack uses only `append`, `pop()` and `s[-1]`.
- **JavaScript and TypeScript: `pop()` on an empty array returns `undefined`, with no error.** A logic bug (forgetting to pour) becomes a silent `undefined` that keeps going. TypeScript only catches it if you do not force the type with `!`.
- **Go: popping from an empty slice.** `s[len(s)-1]` on an empty slice causes `panic: runtime error: index out of range [-1]`.
- **PHP: `array_pop` on an empty array returns `null`.** With an `int` return type, the call throws `TypeError: … Return value must be of type int, null returned`.
- **Rust: `peek` needs `&mut self`.** It may have to pour the inbox into the outbox. `Vec::pop` returns an `Option`, so `unwrap()` on an empty stack panics.

## Self-check questions

> [!question]- Sequence: push 1, push 2, push 3, pop, push 4, pop, pop, pop. With two lazy stacks, how many pours happen, and how many elements does each move?
> Two. The first pop pours 3 elements (1, 2, 3) and returns 1. The next two pops return 2 and 3 without pouring. The last pop finds the outbox empty, pours 1 element (4) and returns 4. In total, 4 moves for 4 elements.

> [!question]- Why may you not pour the inbox into the outbox while the outbox still has elements?
> Every element in the outbox entered the queue before every element in the inbox. Pour the inbox on top and a newer element sits on top and leaves first, breaking first in, first out.

> [!question]- Push 10⁶ elements, then call `pop` once. What does that call cost? Why is it still called O(1)?
> That call moves 10⁶ elements, O(n). But each element is poured only once in its whole lifetime, so the total number of moves over the sequence is at most the number of pushes. The total cost of n operations is O(n), which spread out is amortized O(1). It is not worst-case O(1).

> [!question]- How many moves does approach 1 (pour over and back) make when you push n elements and pop them all? Check it against the measured number.
> A pop on a queue of s elements makes 2s − 1 moves; summing from s = n down to 1 gives n². For n = 10⁴ that is 10⁸, matching the 100 000 000 moves in the measurement.

> [!question]- Someone writes `empty()` as `return outbox.isEmpty()`. Which case fails?
> Right after `push(5)` on an empty queue: 5 is in the inbox, the outbox is empty, so `empty()` returns `true` even though the queue holds one element.

## References

- [LeetCode 232: Implement Queue using Stacks](https://leetcode.com/problems/implement-queue-using-stacks/)
- [Java SE 21: Stack](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Stack.html). The passage recommending `Deque` over `Stack`.
- [Java SE 21: ArrayDeque](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
- [Python tutorial: Using lists as stacks](https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-stacks)
- [Rust std: Vec::pop](https://doc.rust-lang.org/std/vec/struct.Vec.html#method.pop)
- Cormen, Leiserson, Rivest, Stein, *Introduction to Algorithms*, chapter 16 (amortized analysis; chapter 17 in the third edition)
- Robert Hood, Robert Melville, "Real-time queue operations in pure LISP", *Information Processing Letters* 13(2), 1981
