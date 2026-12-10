---
title: "Implement Stack using Queues"
description: "Build a last-in, first-out stack from queues only: two queues with the cost put on push or on pop, then a single queue that rotates, with move counts that show when each approach wins."
date: 2026-12-11
tags: [algorithms, neetcode, stack, queue, design]
type: problem
lc: 225
level: beginner
draft: false
lang: en
sources:
  - https://leetcode.com/problems/implement-stack-using-queues/
  - https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-queues
  - https://docs.python.org/3/library/collections.html#collections.deque
  - https://www.php.net/manual/en/function.array-shift.php
  - https://www.php.net/manual/en/class.splqueue.php
  - https://go.dev/blog/slices-intro
  - https://doc.rust-lang.org/std/collections/struct.VecDeque.html
---

> [!tldr] Quick read
> - A queue only lets you take the **oldest** element; a stack needs the **newest**. No pour can flip a queue's order, so you have to **rotate**: take from the front and queue it again at the back.
> - Rotate on push: add x at the back, then send every element ahead of x to the back after it, so x stands at the front. `push` O(n), `pop` and `top` O(1). This is [[en/concepts/queue-rotation|queue rotation]], and it needs only **one** queue (the problem's follow-up).
> - Rotate on pop: `push` O(1); `pop` sends n − 1 elements to the back and takes the one left; `top` is O(1) by remembering the last element pushed.
> - Neither approach is amortized O(1) in both directions. My counts: on a "push a lot, read the top a lot" load, rotate-on-push makes 49 995 000 moves and rotate-on-pop makes 0; on a "push, then pop everything" load, both make exactly 49 995 000.

> [!info] Context
> This is LeetCode 225, on [[en/posts/2026-12-11-neetcode-stack-queue-design|station 10: Stack and Queue Design]] of **The NeetCode Line: Arrays and Strings**. It is the reverse of [[en/problems/implement-queue-using-stacks|Implement Queue using Stacks]], and it shows why the reverse direction is harder. You only need to know what a [[en/concepts/stack|stack]] is (met at [[en/posts/2026-11-23-neetcode-stack|station 6: Stack]]) and how to write a class with a few methods.

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/stack|Stack]]: last in, first out (LIFO). You add, read and remove only at the **top**.
> - **Queue**: first in, first out (FIFO). You add at the **back**, and read and remove at the **front**.
> - **Rotate** a queue k times: repeat "take the front element, add it at the back" k times. The circular order of the elements stays the same; only who stands at the front changes.
> - **Move**: taking an element out of a queue and queuing it again (in the same queue or the other one). I count moves to compare approaches without depending on machine speed.
> - **deque** (double-ended queue): a structure that adds and removes at both ends in O(1). This problem uses it only as a plain queue.
> - [[en/concepts/amortized-o1|Amortized O(1)]]: some calls are expensive, but the total cost of the sequence divided by the number of calls is still a constant.

## Picture it first: a line at a counter that serves the newest arrival first

A counter has a single line: whoever arrives stands at the back, and the counter serves only the person at the front. But the manager wants to serve the **newest arrival** first. Nobody may cut in, so there is only one way: whenever someone new joins the back of the line, everyone ahead of them leaves the front one by one and walks around to queue behind them. After one such round, the newcomer stands right at the counter, and everyone else still keeps the "newest first" order.

The other way: let everyone stand still in order of arrival. Only when the counter calls does the line send its first n − 1 people around to the back, so the person left at the front is the newest arrival. The manager remembers the face of whoever arrived last, so a question like "who is served next?" gets an instant answer without any rotating.

| Everyday life | Concept |
|---|---|
| The line: join at the back, leave from the front | a queue, with only the five standard operations |
| The person right at the counter | the front of the queue = the top of the stack |
| A newcomer joins, everyone ahead walks around to the back | [[en/concepts/queue-rotation\|rotate on push]]: `push` O(n), `pop` O(1) |
| Stand still; when the counter calls, n − 1 people walk around | rotate on pop: `push` O(1), `pop` O(n) |
| The manager remembers the newest face | the `topValue` variable, so `top` is O(1) |
| Two lines: the newcomer starts an empty line, the others queue behind | two queues, the same idea as rotating |

```mermaid
flowchart TB
  A["push(x)"]
  B["add x at the back"]
  C["k = element count − 1"]
  D["k > 0?"]
  E["take the front,<br/>add it at the back; k = k − 1"]
  F["x is at the front:<br/>pop and top are O(1)"]
  A --> B --> C --> D
  D -- "yes" --> E --> D
  D -- "no" --> F
```

## The problem: a stack with only queues

Write a class `MyStack` that behaves like a last-in, first-out stack, with four methods: `push(x)` pushes x on top, `pop()` removes the top element and returns it, `top()` returns the top element without removing it, and `empty()` says whether the stack is empty. You may use two queues, and only through the standard queue operations: add at the back, peek at the front, take the front, size, is-empty. Values x are from 1 to 9, there are at most 100 calls, and `pop` and `top` are never called on an empty stack. Follow-up: can you do it with **one** queue? [Original problem, LeetCode 225](https://leetcode.com/problems/implement-stack-using-queues/)

Example: push 1, push 2, top gives 2, pop gives 2, empty gives `false`.

In the [[en/problems/implement-queue-using-stacks|reverse problem]], pouring one stack into a second flips the order. I used to think this problem had the same "pour into the second queue" trick. It turns out pouring a queue into another queue **keeps** the order: the oldest element still leaves first. The second queue flips nothing; it is only a place to stand for a moment. To make the newest element leave first, you have to pay O(n) somewhere.

## How it works

### Approach 1: two queues, push costs O(n)

Keep q1 in stack order at all times: the front is the top. `push(x)`: add x to q2 (which is empty), then take each element of q1 and queue it behind x. Now q2 holds x followed by the old elements in their old order; swap the names q1 and q2. `pop` and `top` just take and read the front of q1, O(1).

A `push` onto a stack of s elements makes s moves: O(n). Swapping the names (reassigning two variables) is O(1) and copies nothing.

### Approach 2: two queues, pop costs O(n)

The other way round: `push(x)` just adds x at the back of q1, O(1). q1 keeps arrival order, so the top of the stack is the **last** element of q1, where a queue will not let you take. `pop()`: move the first n − 1 elements to q2; the one left in q1 is the top; take it, then swap the names q1 and q2.

If `top()` also moved n − 1 elements it would cost O(n). The trick is to remember `topValue`: every `push` records x, and while `pop` moves elements, the element moved **last** is exactly the new top. That makes `top` O(1).

### Approach 3: one queue, rotate on push

The problem's follow-up. No second queue needed: add x at the back, then rotate the s elements ahead of x (s is the count before adding), that is, repeat "take the front, add it at the back" s times. After the rotation, x is at the front and the old elements follow in their old order. This is [[en/concepts/queue-rotation|queue rotation]].

Tracing push 1, 2, 3 (queue written front to back):

| Step | After adding | Rotate | Queue |
|---|---|---|---|
| push 1 | 1 | 0 times | 1 |
| push 2 | 1, 2 | once: 1 to the back | 2, 1 |
| push 3 | 2, 1, 3 | twice: 2 then 1 to the back | 3, 2, 1 |

The front is always the newest element. `push` O(n), `pop` and `top` O(1), memory O(n) with just one queue.

### Approach 4: one queue, rotate on pop

One queue; `push` adds at the back and records `topValue`. `pop` rotates n − 1 elements to the back (the last one rotated becomes the new `topValue`), then takes the element now at the front. `push` O(1), `pop` O(n), `top` O(1).

| Approach | push | pop | top | Queues |
|---|---|---|---|---|
| 1. Two queues, costly push | O(n) | O(1) | O(1) | 2 |
| 2. Two queues, costly pop | O(1) | O(n) | O(1) | 2 |
| 3. One queue, rotate on push | O(n) | O(1) | O(1) | 1 |
| 4. One queue, rotate on pop | O(1) | O(n) | O(1) | 1 |

### No free lunch like in the reverse problem

In the queue-from-stacks problem, each element is poured only once in its lifetime, so the whole sequence is O(n). There is nothing like that here: in approach 3, an element is rotated to the back **every time** a new element is pushed on top of it. Pushing n elements costs 0 + 1 + … + (n − 1) = n(n − 1)/2 moves, so O(n) per `push` on average, not amortized O(1).

Whether to rotate on push or on pop depends on the load. I can prove that rotate-on-pop **never** makes more moves than rotate-on-push on the same sequence of operations. A `pop` on a stack of s elements makes s − 1 moves. Pair it with the most recent `push` that took the stack from s − 1 to s elements: that `push`, under rotate-on-push, also made s − 1 moves. Two different pops always pair with two different pushes, so the pop side's total never exceeds the push side's. The two are equal when every element gets popped; the pop side is much cheaper when many elements are pushed and never popped.

In exchange, rotate-on-push gives `pop` and `top` **worst-case** O(1), and its queue is always ready in stack order. If reads need to be uniformly fast and you can afford slow writes, that is the sensible choice.

### Measurement: two kinds of load

The TypeScript version counts moves and times each run, with n = 10⁴. One run on my machine:

| Load | Approach | Moves | Time |
|---|---|---|---|
| push 10⁴, then read the top 10⁴ times | 1. Two queues, costly push | 49 995 000 | about 380 ms |
| | 2. Two queues, costly pop | 0 | about 0.6 ms |
| | 3. Rotate on push | 49 995 000 | about 580 ms |
| | 4. Rotate on pop | 0 | about 0.6 ms |
| push 10⁴, then pop all | 1. Two queues, costly push | 49 995 000 | about 520 ms |
| | 2. Two queues, costly pop | 49 995 000 | about 480 ms |
| | 3. Rotate on push | 49 995 000 | about 540 ms |
| | 4. Rotate on pop | 49 995 000 | about 610 ms |

49 995 000 = 10⁴ × (10⁴ − 1) / 2, exactly the formula. On the second load, all four approaches make the same number of moves and take similar time; the few tens of percent between them change from run to run. On the first load, the two costly-pop approaches move nothing because there are no pops.

## Runnable example

Each file implements all four approaches, then runs 8 cases: 3 hand-written sequences and 5 random sequences of 2000 operations. Each case compares every result of all four approaches with a reference stack; a case passes only when all four match. TypeScript and JavaScript write their own `Queue` class (an array plus a head index); Python uses `collections.deque`, Go a hand-written `Queue` on a slice, Java `ArrayDeque` through the `Queue` type, PHP `SplQueue`, Rust `VecDeque`. Each version calls only the five standard queue operations.

[TypeScript](../code/neetcode-implement-stack-using-queues/solution.ts) · [Python](../code/neetcode-implement-stack-using-queues/solution.py) · [Go](../code/neetcode-implement-stack-using-queues/solution.go) · [Java](../code/neetcode-implement-stack-using-queues/solution.java) · [JavaScript](../code/neetcode-implement-stack-using-queues/solution.js) · [PHP](../code/neetcode-implement-stack-using-queues/solution.php) · [Rust](../code/neetcode-implement-stack-using-queues/solution.rs)

```ts
// The problem allows only five queue operations: push to the back, peek at the front, pop the front, size, is-empty.
// JS arrays have shift(), but shift() moves every remaining element, so it can cost O(n).
// So I write my own queue on an array plus a head index, and expose only those five operations.
class Queue {
    private items: number[] = []
    private head = 0
    pushBack(x: number): void { this.items.push(x) }
    peekFront(): number { return this.items[this.head] }
    popFront(): number {
        const x = this.items[this.head++]
        if (this.head * 2 >= this.items.length) { // more than half taken: cut the taken part so the array does not keep growing
            this.items = this.items.slice(this.head)
            this.head = 0
        }
        return x
    }
    size(): number { return this.items.length - this.head }
    isEmpty(): boolean { return this.size() === 0 }
}

interface MyStack {
    moved: number // how many times an element was taken out and queued again, for measuring
    push(x: number): void
    pop(): number
    top(): number
    empty(): boolean
}

// Approach 1: two queues, push costs O(n). q1 is always in stack order: the front is the top.
class PushCostlyTwoQueues implements MyStack {
    private q1 = new Queue()
    private q2 = new Queue()
    moved = 0
    push(x: number): void {
        this.q2.pushBack(x) // the new element is at the front of q2
        while (!this.q1.isEmpty()) { // queue every old element behind it
            this.q2.pushBack(this.q1.popFront())
            this.moved++
        }
        ;[this.q1, this.q2] = [this.q2, this.q1]
    }
    pop(): number { return this.q1.popFront() }
    top(): number { return this.q1.peekFront() }
    empty(): boolean { return this.q1.isEmpty() }
}

// Approach 2: two queues, pop costs O(n). push O(1); pop moves n − 1 elements to q2, and the one left is the top.
class PopCostlyTwoQueues implements MyStack {
    private q1 = new Queue()
    private q2 = new Queue()
    private topValue = 0 // remember the last element pushed so top() is O(1)
    moved = 0
    push(x: number): void {
        this.q1.pushBack(x)
        this.topValue = x
    }
    pop(): number {
        while (this.q1.size() > 1) {
            this.topValue = this.q1.popFront() // the last element moved becomes the new top
            this.q2.pushBack(this.topValue)
            this.moved++
        }
        const x = this.q1.popFront()
        ;[this.q1, this.q2] = [this.q2, this.q1]
        return x
    }
    top(): number { return this.topValue }
    empty(): boolean { return this.q1.isEmpty() }
}

// Approach 3: one queue, rotate on push. Add x at the back, then rotate the size − 1 elements ahead of it to the back.
class RotateOnPush implements MyStack {
    private q = new Queue()
    moved = 0
    push(x: number): void {
        this.q.pushBack(x)
        for (let i = this.q.size() - 1; i > 0; i--) {
            this.q.pushBack(this.q.popFront())
            this.moved++
        }
    }
    pop(): number { return this.q.popFront() }
    top(): number { return this.q.peekFront() }
    empty(): boolean { return this.q.isEmpty() }
}

// Approach 4: one queue, rotate on pop. push O(1); pop rotates size − 1 elements to the back, then takes the front.
class RotateOnPop implements MyStack {
    private q = new Queue()
    private topValue = 0
    moved = 0
    push(x: number): void {
        this.q.pushBack(x)
        this.topValue = x
    }
    pop(): number {
        for (let i = this.q.size() - 1; i > 0; i--) {
            this.topValue = this.q.popFront()
            this.q.pushBack(this.topValue)
            this.moved++
        }
        return this.q.popFront()
    }
    top(): number { return this.topValue }
    empty(): boolean { return this.q.isEmpty() }
}
```

```python
# The problem allows only five queue operations: push to the back, peek at the front, pop the front, size, is-empty.
# deque can do more (take from the back, index); the classes below only use
# append (add at the back), popleft (take the front), q[0] (peek at the front) and len(q).


# Approach 1: two queues, push costs O(n). q1 is always in stack order: the front is the top.
class PushCostlyTwoQueues:
    def __init__(self):
        self.q1, self.q2 = deque(), deque()
        self.moved = 0  # how many times an element was taken out and queued again, for measuring

    def push(self, x: int) -> None:
        self.q2.append(x)  # the new element is at the front of q2
        while self.q1:  # queue every old element behind it
            self.q2.append(self.q1.popleft())
            self.moved += 1
        self.q1, self.q2 = self.q2, self.q1

    def pop(self) -> int:
        return self.q1.popleft()

    def top(self) -> int:
        return self.q1[0]

    def empty(self) -> bool:
        return len(self.q1) == 0


# Approach 2: two queues, pop costs O(n). push O(1); pop moves n − 1 elements to q2, and the one left is the top.
class PopCostlyTwoQueues:
    def __init__(self):
        self.q1, self.q2 = deque(), deque()
        self.top_value = 0  # remember the last element pushed so top() is O(1)
        self.moved = 0

    def push(self, x: int) -> None:
        self.q1.append(x)
        self.top_value = x

    def pop(self) -> int:
        while len(self.q1) > 1:
            self.top_value = self.q1.popleft()  # the last element moved becomes the new top
            self.q2.append(self.top_value)
            self.moved += 1
        x = self.q1.popleft()
        self.q1, self.q2 = self.q2, self.q1
        return x

    def top(self) -> int:
        return self.top_value

    def empty(self) -> bool:
        return len(self.q1) == 0


# Approach 3: one queue, rotate on push. Add x at the back, then rotate the len − 1 elements ahead of it to the back.
class RotateOnPush:
    def __init__(self):
        self.q = deque()
        self.moved = 0

    def push(self, x: int) -> None:
        self.q.append(x)
        for _ in range(len(self.q) - 1):
            self.q.append(self.q.popleft())
            self.moved += 1

    def pop(self) -> int:
        return self.q.popleft()

    def top(self) -> int:
        return self.q[0]

    def empty(self) -> bool:
        return len(self.q) == 0


# Approach 4: one queue, rotate on pop. push O(1); pop rotates len − 1 elements to the back, then takes the front.
class RotateOnPop:
    def __init__(self):
        self.q = deque()
        self.top_value = 0
        self.moved = 0

    def push(self, x: int) -> None:
        self.q.append(x)
        self.top_value = x

    def pop(self) -> int:
        for _ in range(len(self.q) - 1):
            self.top_value = self.q.popleft()
            self.q.append(self.top_value)
            self.moved += 1
        return self.q.popleft()

    def top(self) -> int:
        return self.top_value

    def empty(self) -> bool:
        return len(self.q) == 0
```

```go
// The problem allows only five queue operations: push to the back, peek at the front, pop the front, size, is-empty.
// Go has no built-in queue type. Slicing q = q[1:] leaves the taken part in the backing array,
// so Queue keeps a head index and copies the rest into a new slice once more than half is taken.
type Queue struct {
	items []int
	head  int
}

func (q *Queue) PushBack(x int) { q.items = append(q.items, x) }
func (q *Queue) PeekFront() int { return q.items[q.head] }
func (q *Queue) PopFront() int {
	x := q.items[q.head]
	q.head++
	if q.head*2 >= len(q.items) {
		q.items = append([]int(nil), q.items[q.head:]...)
		q.head = 0
	}
	return x
}
func (q *Queue) Size() int     { return len(q.items) - q.head }
func (q *Queue) IsEmpty() bool { return q.Size() == 0 }

// Approach 1: two queues, push costs O(n). q1 is always in stack order: the front is the top.
type PushCostlyTwoQueues struct {
	q1, q2 *Queue
	moved  int // how many times an element was taken out and queued again, for measuring
}

func NewPushCostlyTwoQueues() *PushCostlyTwoQueues {
	return &PushCostlyTwoQueues{q1: &Queue{}, q2: &Queue{}}
}
func (s *PushCostlyTwoQueues) Push(x int) {
	s.q2.PushBack(x)      // the new element is at the front of q2
	for !s.q1.IsEmpty() { // queue every old element behind it
		s.q2.PushBack(s.q1.PopFront())
		s.moved++
	}
	s.q1, s.q2 = s.q2, s.q1
}
func (s *PushCostlyTwoQueues) Pop() int    { return s.q1.PopFront() }
func (s *PushCostlyTwoQueues) Top() int    { return s.q1.PeekFront() }
func (s *PushCostlyTwoQueues) Empty() bool { return s.q1.IsEmpty() }

// Approach 2: two queues, pop costs O(n). Push O(1); Pop moves n − 1 elements to q2, and the one left is the top.
type PopCostlyTwoQueues struct {
	q1, q2   *Queue
	topValue int // remember the last element pushed so Top() is O(1)
	moved    int
}

func NewPopCostlyTwoQueues() *PopCostlyTwoQueues {
	return &PopCostlyTwoQueues{q1: &Queue{}, q2: &Queue{}}
}
func (s *PopCostlyTwoQueues) Push(x int) {
	s.q1.PushBack(x)
	s.topValue = x
}
func (s *PopCostlyTwoQueues) Pop() int {
	for s.q1.Size() > 1 {
		s.topValue = s.q1.PopFront() // the last element moved becomes the new top
		s.q2.PushBack(s.topValue)
		s.moved++
	}
	x := s.q1.PopFront()
	s.q1, s.q2 = s.q2, s.q1
	return x
}
func (s *PopCostlyTwoQueues) Top() int    { return s.topValue }
func (s *PopCostlyTwoQueues) Empty() bool { return s.q1.IsEmpty() }

// Approach 3: one queue, rotate on push. Add x at the back, then rotate the Size − 1 elements ahead of it to the back.
type RotateOnPush struct {
	q     *Queue
	moved int
}

func NewRotateOnPush() *RotateOnPush { return &RotateOnPush{q: &Queue{}} }
func (s *RotateOnPush) Push(x int) {
	s.q.PushBack(x)
	for i := s.q.Size() - 1; i > 0; i-- {
		s.q.PushBack(s.q.PopFront())
		s.moved++
	}
}
func (s *RotateOnPush) Pop() int    { return s.q.PopFront() }
func (s *RotateOnPush) Top() int    { return s.q.PeekFront() }
func (s *RotateOnPush) Empty() bool { return s.q.IsEmpty() }

// Approach 4: one queue, rotate on pop. Push O(1); Pop rotates Size − 1 elements to the back, then takes the front.
type RotateOnPop struct {
	q        *Queue
	topValue int
	moved    int
}

func NewRotateOnPop() *RotateOnPop { return &RotateOnPop{q: &Queue{}} }
func (s *RotateOnPop) Push(x int) {
	s.q.PushBack(x)
	s.topValue = x
}
func (s *RotateOnPop) Pop() int {
	for i := s.q.Size() - 1; i > 0; i-- {
		s.topValue = s.q.PopFront()
		s.q.PushBack(s.topValue)
		s.moved++
	}
	return s.q.PopFront()
}
func (s *RotateOnPop) Top() int    { return s.topValue }
func (s *RotateOnPop) Empty() bool { return s.q.IsEmpty() }
```

```java
// The problem allows only five queue operations: push to the back, peek at the front, pop the front, size, is-empty.
// Declare the fields as Queue<Integer> (not ArrayDeque) so the compiler only allows
// offer, peek, poll, size, isEmpty; the ArrayDeque underneath does all five in O(1).
interface MyStack {
    void push(int x);
    int pop();
    int top();
    boolean empty();
    long moved(); // how many times an element was taken out and queued again, for measuring
}

// Approach 1: two queues, push costs O(n). q1 is always in stack order: the front is the top.
static class PushCostlyTwoQueues implements MyStack {
    private Queue<Integer> q1 = new ArrayDeque<>(), q2 = new ArrayDeque<>();
    private long moved = 0;
    public void push(int x) {
        q2.offer(x); // the new element is at the front of q2
        while (!q1.isEmpty()) { // queue every old element behind it
            q2.offer(q1.poll());
            moved++;
        }
        Queue<Integer> t = q1; q1 = q2; q2 = t;
    }
    public int pop() { return q1.poll(); }
    public int top() { return q1.peek(); }
    public boolean empty() { return q1.isEmpty(); }
    public long moved() { return moved; }
}

// Approach 2: two queues, pop costs O(n). push O(1); pop moves n − 1 elements to q2, and the one left is the top.
static class PopCostlyTwoQueues implements MyStack {
    private Queue<Integer> q1 = new ArrayDeque<>(), q2 = new ArrayDeque<>();
    private int topValue = 0; // remember the last element pushed so top() is O(1)
    private long moved = 0;
    public void push(int x) {
        q1.offer(x);
        topValue = x;
    }
    public int pop() {
        while (q1.size() > 1) {
            topValue = q1.poll(); // the last element moved becomes the new top
            q2.offer(topValue);
            moved++;
        }
        int x = q1.poll();
        Queue<Integer> t = q1; q1 = q2; q2 = t;
        return x;
    }
    public int top() { return topValue; }
    public boolean empty() { return q1.isEmpty(); }
    public long moved() { return moved; }
}

// Approach 3: one queue, rotate on push. Add x at the back, then rotate the size − 1 elements ahead of it to the back.
static class RotateOnPush implements MyStack {
    private final Queue<Integer> q = new ArrayDeque<>();
    private long moved = 0;
    public void push(int x) {
        q.offer(x);
        for (int i = q.size() - 1; i > 0; i--) {
            q.offer(q.poll());
            moved++;
        }
    }
    public int pop() { return q.poll(); }
    public int top() { return q.peek(); }
    public boolean empty() { return q.isEmpty(); }
    public long moved() { return moved; }
}

// Approach 4: one queue, rotate on pop. push O(1); pop rotates size − 1 elements to the back, then takes the front.
static class RotateOnPop implements MyStack {
    private final Queue<Integer> q = new ArrayDeque<>();
    private int topValue = 0;
    private long moved = 0;
    public void push(int x) {
        q.offer(x);
        topValue = x;
    }
    public int pop() {
        for (int i = q.size() - 1; i > 0; i--) {
            topValue = q.poll();
            q.offer(topValue);
            moved++;
        }
        return q.poll();
    }
    public int top() { return topValue; }
    public boolean empty() { return q.isEmpty(); }
    public long moved() { return moved; }
}
```

```js
// The problem allows only five queue operations: push to the back, peek at the front, pop the front, size, is-empty.
// JS arrays have shift(), but shift() moves every remaining element, so it can cost O(n).
// So I write my own queue on an array plus a head index, and expose only those five operations.
class Queue {
    items = []
    head = 0
    pushBack(x) { this.items.push(x) }
    peekFront() { return this.items[this.head] }
    popFront() {
        const x = this.items[this.head++]
        if (this.head * 2 >= this.items.length) { // more than half taken: cut the taken part so the array does not keep growing
            this.items = this.items.slice(this.head)
            this.head = 0
        }
        return x
    }
    size() { return this.items.length - this.head }
    isEmpty() { return this.size() === 0 }
}

// Every approach has: moved, push(x), pop(), top(), empty().

// Approach 1: two queues, push costs O(n). q1 is always in stack order: the front is the top.
class PushCostlyTwoQueues {
    q1 = new Queue()
    q2 = new Queue()
    moved = 0
    push(x) {
        this.q2.pushBack(x) // the new element is at the front of q2
        while (!this.q1.isEmpty()) { // queue every old element behind it
            this.q2.pushBack(this.q1.popFront())
            this.moved++
        }
        ;[this.q1, this.q2] = [this.q2, this.q1]
    }
    pop() { return this.q1.popFront() }
    top() { return this.q1.peekFront() }
    empty() { return this.q1.isEmpty() }
}

// Approach 2: two queues, pop costs O(n). push O(1); pop moves n − 1 elements to q2, and the one left is the top.
class PopCostlyTwoQueues {
    q1 = new Queue()
    q2 = new Queue()
    topValue = 0 // remember the last element pushed so top() is O(1)
    moved = 0
    push(x) {
        this.q1.pushBack(x)
        this.topValue = x
    }
    pop() {
        while (this.q1.size() > 1) {
            this.topValue = this.q1.popFront() // the last element moved becomes the new top
            this.q2.pushBack(this.topValue)
            this.moved++
        }
        const x = this.q1.popFront()
        ;[this.q1, this.q2] = [this.q2, this.q1]
        return x
    }
    top() { return this.topValue }
    empty() { return this.q1.isEmpty() }
}

// Approach 3: one queue, rotate on push. Add x at the back, then rotate the size − 1 elements ahead of it to the back.
class RotateOnPush {
    q = new Queue()
    moved = 0
    push(x) {
        this.q.pushBack(x)
        for (let i = this.q.size() - 1; i > 0; i--) {
            this.q.pushBack(this.q.popFront())
            this.moved++
        }
    }
    pop() { return this.q.popFront() }
    top() { return this.q.peekFront() }
    empty() { return this.q.isEmpty() }
}

// Approach 4: one queue, rotate on pop. push O(1); pop rotates size − 1 elements to the back, then takes the front.
class RotateOnPop {
    q = new Queue()
    topValue = 0
    moved = 0
    push(x) {
        this.q.pushBack(x)
        this.topValue = x
    }
    pop() {
        for (let i = this.q.size() - 1; i > 0; i--) {
            this.topValue = this.q.popFront()
            this.q.pushBack(this.topValue)
            this.moved++
        }
        return this.q.popFront()
    }
    top() { return this.topValue }
    empty() { return this.q.isEmpty() }
}
```

```php
// The problem allows only five queue operations: push to the back, peek at the front, pop the front, size, is-empty.
// SplQueue is a doubly linked list: enqueue (add at the back), dequeue (take the front),
// bottom() (peek at the front), count(), isEmpty() are all O(1). Not array_shift: it renumbers
// every remaining element, so it costs O(n).

// Approach 1: two queues, push costs O(n). q1 is always in stack order: the front is the top.
class PushCostlyTwoQueues {
    private SplQueue $q1;
    private SplQueue $q2;
    public int $moved = 0; // how many times an element was taken out and queued again, for measuring
    public function __construct() { $this->q1 = new SplQueue(); $this->q2 = new SplQueue(); }
    public function push(int $x): void {
        $this->q2->enqueue($x); // the new element is at the front of q2
        while (!$this->q1->isEmpty()) { // queue every old element behind it
            $this->q2->enqueue($this->q1->dequeue());
            $this->moved++;
        }
        [$this->q1, $this->q2] = [$this->q2, $this->q1];
    }
    public function pop(): int { return $this->q1->dequeue(); }
    public function top(): int { return $this->q1->bottom(); }
    public function empty(): bool { return $this->q1->isEmpty(); }
}

// Approach 2: two queues, pop costs O(n). push O(1); pop moves n − 1 elements to q2, and the one left is the top.
class PopCostlyTwoQueues {
    private SplQueue $q1;
    private SplQueue $q2;
    private int $topValue = 0; // remember the last element pushed so top() is O(1)
    public int $moved = 0;
    public function __construct() { $this->q1 = new SplQueue(); $this->q2 = new SplQueue(); }
    public function push(int $x): void {
        $this->q1->enqueue($x);
        $this->topValue = $x;
    }
    public function pop(): int {
        while ($this->q1->count() > 1) {
            $this->topValue = $this->q1->dequeue(); // the last element moved becomes the new top
            $this->q2->enqueue($this->topValue);
            $this->moved++;
        }
        $x = $this->q1->dequeue();
        [$this->q1, $this->q2] = [$this->q2, $this->q1];
        return $x;
    }
    public function top(): int { return $this->topValue; }
    public function empty(): bool { return $this->q1->isEmpty(); }
}

// Approach 3: one queue, rotate on push. Add x at the back, then rotate the count − 1 elements ahead of it to the back.
class RotateOnPush {
    private SplQueue $q;
    public int $moved = 0;
    public function __construct() { $this->q = new SplQueue(); }
    public function push(int $x): void {
        $this->q->enqueue($x);
        for ($i = $this->q->count() - 1; $i > 0; $i--) {
            $this->q->enqueue($this->q->dequeue());
            $this->moved++;
        }
    }
    public function pop(): int { return $this->q->dequeue(); }
    public function top(): int { return $this->q->bottom(); }
    public function empty(): bool { return $this->q->isEmpty(); }
}

// Approach 4: one queue, rotate on pop. push O(1); pop rotates count − 1 elements to the back, then takes the front.
class RotateOnPop {
    private SplQueue $q;
    private int $topValue = 0;
    public int $moved = 0;
    public function __construct() { $this->q = new SplQueue(); }
    public function push(int $x): void {
        $this->q->enqueue($x);
        $this->topValue = $x;
    }
    public function pop(): int {
        for ($i = $this->q->count() - 1; $i > 0; $i--) {
            $this->topValue = $this->q->dequeue();
            $this->q->enqueue($this->topValue);
            $this->moved++;
        }
        return $this->q->dequeue();
    }
    public function top(): int { return $this->topValue; }
    public function empty(): bool { return $this->q->isEmpty(); }
}
```

```rust
// The problem allows only five queue operations: push to the back, peek at the front, pop the front, size, is-empty.
// VecDeque is a ring buffer, so push_back, pop_front, front, len, is_empty are all O(1).
// It can also push_front and pop_back; the types below never call those two.

// Approach 1: two queues, push costs O(n). q1 is always in stack order: the front is the top.
#[derive(Default)]
struct PushCostlyTwoQueues {
    q1: VecDeque<i32>,
    q2: VecDeque<i32>,
    moved: u64, // how many times an element was taken out and queued again, for measuring
}

impl PushCostlyTwoQueues {
    fn push(&mut self, x: i32) {
        self.q2.push_back(x); // the new element is at the front of q2
        while let Some(y) = self.q1.pop_front() {
            // queue every old element behind it
            self.q2.push_back(y);
            self.moved += 1;
        }
        std::mem::swap(&mut self.q1, &mut self.q2);
    }
    fn pop(&mut self) -> i32 { self.q1.pop_front().unwrap() }
    fn top(&self) -> i32 { *self.q1.front().unwrap() }
    fn empty(&self) -> bool { self.q1.is_empty() }
}

// Approach 2: two queues, pop costs O(n). push O(1); pop moves n − 1 elements to q2, and the one left is the top.
#[derive(Default)]
struct PopCostlyTwoQueues {
    q1: VecDeque<i32>,
    q2: VecDeque<i32>,
    top_value: i32, // remember the last element pushed so top() is O(1)
    moved: u64,
}

impl PopCostlyTwoQueues {
    fn push(&mut self, x: i32) {
        self.q1.push_back(x);
        self.top_value = x;
    }
    fn pop(&mut self) -> i32 {
        while self.q1.len() > 1 {
            self.top_value = self.q1.pop_front().unwrap(); // the last element moved becomes the new top
            self.q2.push_back(self.top_value);
            self.moved += 1;
        }
        let x = self.q1.pop_front().unwrap();
        std::mem::swap(&mut self.q1, &mut self.q2);
        x
    }
    fn top(&self) -> i32 { self.top_value }
    fn empty(&self) -> bool { self.q1.is_empty() }
}

// Approach 3: one queue, rotate on push. Add x at the back, then rotate the len − 1 elements ahead of it to the back.
#[derive(Default)]
struct RotateOnPush {
    q: VecDeque<i32>,
    moved: u64,
}

impl RotateOnPush {
    fn push(&mut self, x: i32) {
        self.q.push_back(x);
        for _ in 1..self.q.len() {
            let y = self.q.pop_front().unwrap();
            self.q.push_back(y);
            self.moved += 1;
        }
    }
    fn pop(&mut self) -> i32 { self.q.pop_front().unwrap() }
    fn top(&self) -> i32 { *self.q.front().unwrap() }
    fn empty(&self) -> bool { self.q.is_empty() }
}

// Approach 4: one queue, rotate on pop. push O(1); pop rotates len − 1 elements to the back, then takes the front.
#[derive(Default)]
struct RotateOnPop {
    q: VecDeque<i32>,
    top_value: i32,
    moved: u64,
}

impl RotateOnPop {
    fn push(&mut self, x: i32) {
        self.q.push_back(x);
        self.top_value = x;
    }
    fn pop(&mut self) -> i32 {
        for _ in 1..self.q.len() {
            self.top_value = self.q.pop_front().unwrap();
            self.q.push_back(self.top_value);
            self.moved += 1;
        }
        self.q.pop_front().unwrap()
    }
    fn top(&self) -> i32 { self.top_value }
    fn empty(&self) -> bool { self.q.is_empty() }
}
```

Every file prints `8/8 cases passed`. The TypeScript and JavaScript versions also print the measurement above and the `shift()` test; the Python and PHP versions print a test of taking from the front of that language's array (see the traps).

```text
$ node solution.ts
push 10000, then read the top 10000 times
  two queues, push O(n): 49995000 moves, 383.4 ms
  two queues, pop O(n): 0 moves, 0.6 ms
  one queue, rotate on push: 49995000 moves, 581.3 ms
  one queue, rotate on pop: 0 moves, 0.6 ms
push 10000, then pop all
  two queues, push O(n): 49995000 moves, 519.2 ms
  two queues, pop O(n): 49995000 moves, 484.2 ms
  one queue, rotate on push: 49995000 moves, 541.0 ms
  one queue, rotate on pop: 49995000 moves, 612.8 ms
take all 10000 elements: shift() 0.7 ms, queue with a head index 0.3 ms
take all 100000 elements: shift() 794.4 ms, queue with a head index 0.5 ms
8/8 cases passed

$ python3 solution.py
take all 10000 elements: list.pop(0) 6.8 ms, deque.popleft() 0.4 ms
take all 100000 elements: list.pop(0) 873.3 ms, deque.popleft() 4.7 ms
8/8 cases passed

$ php solution.php
take all 10000 elements: array_shift 59.7 ms, SplQueue 0.3 ms
take all 50000 elements: array_shift 1469.6 ms, SplQueue 1.0 ms
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **"Pouring into the second queue flips the order."** True for stacks, false for queues: pouring one queue into another keeps the order. The second queue is only a place to stand, and approach 3 shows you do not need it.
- **Rotating the wrong number of times.** After adding x, rotate exactly (element count − 1) times. Rotate one time too few and x never reaches the front; I removed one rotation in a copy of the TypeScript file and all 8 cases failed.
- **Costly-pop `top` without remembering `topValue`.** Either `top` has to rotate the whole queue (O(n)), or it returns the wrong value. And after a `pop`, `topValue` must be the element moved last, not the element just popped.
- **JavaScript and TypeScript: using `shift()` as "take the front".** The ECMAScript spec has `shift()` move every remaining element down one place. From the measurement above: taking all 10⁴ elements with `shift()` is still fast, but 10⁵ elements take almost 800 ms, against 0.5 ms for the queue with a head index. Do not count on the engine optimizing small sizes.
- **Python: using `list.pop(0)`.** The Python docs say plainly that a list is not efficient as a queue, because taking from the front shifts every remaining element. Measured: 873 ms for 10⁵ elements, against 4.7 ms for `deque.popleft()`.
- **PHP: using `array_shift`.** It renumbers every integer key of the array, so each call is O(n): 1.5 seconds to take all of 5 × 10⁴ elements. `SplQueue` does the same job in about 1 ms. With `SplQueue`, peeking at the front is `bottom()`, not `top()`: `top()` returns the element at the **back**.
- **Go: a queue as `q = q[1:]`.** Slicing does not free the front of the backing array; a long-lived queue that keeps appending at the back and slicing at the front holds on to the memory of every element it has taken until `append` allocates a new array. The Go version here keeps a head index and copies the rest into a new slice once more than half has been taken.
- **Java: declaring the fields as `ArrayDeque` or `LinkedList`.** Those classes also have `pollLast`, `peekLast` and `push` at the front, so they are a stack already, and using them breaks the problem's rules. Declare the type as `Queue<Integer>` so the compiler only allows `offer`, `peek`, `poll`, `size` and `isEmpty`.
- **Rust: `VecDeque` already has `pop_back`.** Calling it solves the problem but breaks the rules. The Rust version uses only `push_back`, `pop_front`, `front`, `len` and `is_empty`; `std::mem::swap` swaps the two queues without copying elements.

## Self-check questions

> [!question]- The queue (front to back) is 3, 1. Under rotate-on-push, which states does `push(4)` go through?
> Add 4: 3, 1, 4. Rotate twice: 1, 4, 3, then 4, 3, 1. Now `top()` returns 4, and after popping 4, 3 is at the front, the correct stack order.

> [!question]- Why does pouring one queue into another not help, when pouring a stack does?
> Pouring a stack takes from the top (newest) and pushes onto the top of the other, so the newest element ends up at the bottom: the order flips. Pouring a queue takes from the front (oldest) and adds at the back of the other, so the oldest element is still at the front: the order is kept.

> [!question]- Under rotate-on-pop, how is `topValue` updated after a `pop`, and why is that right?
> While rotating n − 1 elements to the back, each rotated element is written into `topValue`. The last one rotated is the element just before the old top in arrival order, that is, the newest of the elements that remain: the new top.

> [!question]- The load is 10⁴ calls to `push` followed by 10⁴ calls to `top`, with no `pop`. Which approach should you pick, and how many moves does each make?
> Rotate on pop (or two queues with a costly pop): 0 moves, since there is no `pop` and `top` reads `topValue`. Rotate on push makes 10⁴ × (10⁴ − 1) / 2 = 49 995 000 moves.

> [!question]- How many moves does pushing n elements with rotate-on-push cost? Is it amortized O(1) like the two lazy stacks of the reverse problem?
> 0 + 1 + … + (n − 1) = n(n − 1)/2, about n/2 moves per `push` on average, so O(n) amortized. Unlike the reverse problem, an element here is rotated again every time a new element is pushed on top of it, so there is no "each element only once" bound.

## References

- [LeetCode 225: Implement Stack using Queues](https://leetcode.com/problems/implement-stack-using-queues/)
- [Python tutorial: Using lists as queues](https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-queues). The passage saying lists are slow when taking from the front.
- [Python: collections.deque](https://docs.python.org/3/library/collections.html#collections.deque)
- [PHP manual: array_shift](https://www.php.net/manual/en/function.array-shift.php) and [SplQueue](https://www.php.net/manual/en/class.splqueue.php)
- [The Go Blog: Go Slices: usage and internals](https://go.dev/blog/slices-intro). The "A possible gotcha" section on the array kept alive after slicing.
- [MDN: Array.prototype.shift()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/shift)
- [Rust std: VecDeque](https://doc.rust-lang.org/std/collections/struct.VecDeque.html)
