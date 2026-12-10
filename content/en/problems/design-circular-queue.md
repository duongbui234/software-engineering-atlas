---
title: "Design Circular Queue"
description: "A queue with a fixed capacity of k elements: from an array that shifts in O(k) and a linked list to a ring buffer holding the head index and the element count, with why head and tail alone cannot tell empty from full."
date: 2026-12-11
tags: [algorithms, neetcode, queue, design]
type: problem
lc: 622
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/design-circular-queue/
  - https://docs.python.org/3/library/collections.html#collections.deque
  - https://doc.rust-lang.org/std/collections/struct.VecDeque.html
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int)
  - https://doc.rust-lang.org/book/ch03-02-data-types.html#integer-overflow
---

> [!tldr] Quick read
> - A first-in, first-out queue holding at most k elements. With a plain array, `deQueue` must shift every element up one slot, O(k). A linked list is O(1) but allocates a node on every insert.
> - A [[en/concepts/ring-buffer|ring buffer]]: one k-slot array allocated once, and elements never move. Only the head index `head` travels around the array; the next write goes to `(head + count) % k`.
> - Keep only a head and a tail index over exactly k slots, and the empty queue and the full queue give **the same pair of numbers**. You need one more piece of information: a count of elements, or k + 1 slots with one always left empty.
> - The most common trap is `Rear` with the tail at slot 0: `(0 − 1) % n` gives −1 in most languages, and a wrong slot in a Rust release build.

> [!info] Context
> This is LeetCode problem 622, on [[en/posts/2026-12-11-neetcode-stack-queue-design|station 10: Stack and Queue Design]] of **the NeetCode Line: Arrays and Strings**. This station builds stacks and queues out of simpler parts. This problem builds a queue on top of a fixed-size array. You only need arrays, the remainder operation and how to write a class with a few methods.

> [!abstract]- Quick glossary for this post (click to open)
> - A **queue**: first in, first out (FIFO). Add at the back, remove from the front.
> - **Capacity** k: the most elements the queue can hold. A full queue refuses new ones.
> - A [[en/concepts/ring-buffer|ring buffer]]: an array treated as if its end joined its start; going past the last slot brings you back to slot 0.
> - The **remainder** `%`: `i % k` always lies in [0, k) when i is not negative. It is what makes an index "wrap around".
> - A [[en/concepts/linked-list|linked list]]: a chain of nodes, each holding a value and a pointer to the next node.
> - `head`: the slot of the front element. `count`: the number of elements held. `tail`: the slot that takes the next element.

## Picture it first: a ring of waiting-room chairs

A small clinic has k waiting chairs arranged in a circle, numbered 0 to k − 1. Each newcomer sits in the chair right after the previous one; past the last chair, they go back to chair 0. The nurse calls the person in the "front chair" in for their appointment, then turns to the next chair. Nobody changes chairs when someone is called. A board on the wall shows two numbers: the front chair and how many people are waiting.

If the board showed only "front chair" and "next empty chair", the nurse would be confused. An empty room and a full room show the same two numbers, because the last person to fill the ring closes the circle back at the front chair.

| Everyday life | Concept |
|---|---|
| k chairs in a ring, numbered 0 to k − 1 | a k-slot array, [[en/concepts/ring-buffer\|ring buffer]] |
| The chair of the next person to be called | `head` |
| The board showing how many are waiting | `count` |
| A newcomer sits in chair (front + waiting) mod k | `enQueue`, slot `(head + count) % k` |
| Call the person in the front chair, move to the next | `deQueue`, `head = (head + 1) % k` |
| Past the last chair, back to chair 0 | the remainder `% k` |
| Nobody moves when the front person goes in | no element shifts, unlike a plain array |
| All chairs taken, newcomers must leave | `enQueue` returns `false` when full |
| A board with only the front chair and the next empty chair | `head` and `tail`: empty and full give the same numbers |

```mermaid
flowchart TB
  A["enQueue(x)"] --> B["count == k?"]
  B -->|"yes"| C["return false"]
  B -->|"no"| D["write x to slot<br/>(head + count) % k"]
  D --> E["count up 1,<br/>return true"]
```

## The problem: a queue on k fixed slots

Write a class `MyCircularQueue`, created with capacity k, with six operations. `enQueue(value)` adds to the back and returns `true` if it fit, `false` if the queue is full. `deQueue()` drops the front element and returns `false` if the queue is empty. `Front()` and `Rear()` return the front and back elements, or −1 when empty. `isEmpty()` and `isFull()` do what their names say. Limits: 1 ≤ k ≤ 1000, values in [0, 1000], and at most 3000 calls in total. Built-in queues are not allowed. [The original LeetCode 622](https://leetcode.com/problems/design-circular-queue/)

For example, with k = 2: `Front()` gives −1 because the queue is empty. Add 7 and then 8, both fit; adding 9 gives `false` because the queue is full. `deQueue()` drops 7, now 9 fits, and `Front()` is 8 and `Rear()` is 9.

I used to think "circular" meant some special structure. It turns out it is a plain array plus one `%` so an index that runs past the end comes back to the start. The hard part is the counting: two indexes are not enough to know whether the queue is empty or full.

## How it works

### Approach 1: a plain array that shifts

Keep the elements in an array with the front element at slot 0. `enQueue` appends, O(1). `deQueue` drops slot 0, so every remaining element must shift up one slot to bring the next one to slot 0. That is O(n) for n elements held, O(k) in the worst case.

Many languages hide this shift behind a short call: Python's `list.pop(0)`, Java's `ArrayList.remove(0)`, PHP's `array_shift`, Rust's `Vec::remove(0)`. The Python docs say plainly that lists cost O(n) for `pop(0)` and suggest `collections.deque`. The JS and TS versions shift with a hand-written loop, so the cost is visible and does not depend on how the engine implements `shift`.

### Approach 2: a linked list

Keep pointers to the head node and the tail node, plus a counter to know when the queue is full. `enQueue` links a new node after the tail; `deQueue` moves the head pointer to the next node. Both are O(1) and no element has to move.

The price is memory: every `enQueue` allocates a new node, each node carries an extra pointer, and old nodes wait for the garbage collector. The problem already gives the capacity k, so allocating one k-slot array up front is enough. Watch the case of a one-element queue: after `deQueue`, the tail pointer must also become empty, or `Rear()` returns an element that was already dropped.

### Approach 3: a ring buffer with head and count

Allocate an array `buf` of exactly k slots. Elements never move; only two numbers change:

| Operation | What it does |
|---|---|
| `enQueue(x)` | if full, return `false`; otherwise write x to slot `(head + count) % k` and increment `count` |
| `deQueue()` | if empty, return `false`; otherwise `head = (head + 1) % k` and decrement `count` |
| `Front()` | `buf[head]`, or −1 when empty |
| `Rear()` | `buf[(head + count − 1) % k]`, or −1 when empty |
| `isEmpty()`, `isFull()` | `count == 0`, `count == k` |

The `% k` sends an index that passes slot k − 1 back to slot 0, so the array behaves like a circle:

```mermaid
flowchart TB
  S0["slot 0"] --> S1["slot 1"]
  S1 --> S2["slot 2"]
  S2 -->|"(2 + 1) % 3 = 0"| S0
```

A trace with k = 3:

| Operation | `buf` | `head` | `count` | Note |
|---|---|---|---|---|
| create | [_, _, _] | 0 | 0 | empty |
| `enQueue(10)` | [10, _, _] | 0 | 1 | writes slot (0 + 0) % 3 = 0 |
| `enQueue(20)` | [10, 20, _] | 0 | 2 | writes slot 1 |
| `enQueue(30)` | [10, 20, 30] | 0 | 3 | full |
| `deQueue()` | [10, 20, 30] | 1 | 2 | 10 is still in the array but no longer in the queue |
| `enQueue(40)` | [40, 20, 30] | 1 | 3 | writes slot (1 + 2) % 3 = 0, over 10 |
| `Front()`, `Rear()` | | | | 20 and `buf[(1 + 3 − 1) % 3] = buf[0]` = 40 |

`deQueue` erases nothing from the array. The old slot keeps its value, but it lies outside the range [head, head + count), so nothing reads it, and the next write overwrites it. Every operation is O(1), with exactly k slots of memory.

### Approach 3b: only head and tail, one slot left empty

A common variant keeps `tail`, the slot that takes the next element, instead of `count`. On exactly k slots it does not work. The TypeScript version prints the pair (head, tail), with tail = (head + count) % k, for a k = 3 queue when empty and when full:

```text
k=3, empty: head=0 tail=0; full: head=0 tail=0
```

*(Output labels translated; the files themselves print Vietnamese.)*

The reason is counting: for a fixed `head`, `tail` has only k possible values, but the number of elements has k + 1 possibilities (0, 1, …, k). Two of them must share one value of `tail`, and those two are empty and full. To tell them apart you need one more piece of information. Approach 3 adds `count`. Approach 3b allocates k + 1 slots and always leaves one empty:

- empty when `head == tail`;
- full when `(tail + 1) % (k + 1) == head`, that is, the tail sits right before the head;
- `Rear()` is `buf[(tail − 1 + n) % n]` with n = k + 1. The `+ n` keeps `tail = 0` from producing a negative index.

Approach 3b costs one extra slot; in exchange, each variable is changed by only one operation: `enQueue` only changes `tail`, `deQueue` only changes `head`. In approach 3, both operations change `count`. For this problem, both approaches are correct and equally fast.

| Approach | enQueue | deQueue | Front / Rear | Memory |
|---|---|---|---|---|
| Array that shifts | O(1) | O(k) | O(1) | k slots |
| Linked list | O(1), allocates a node | O(1) | O(1) | n nodes, each with an extra pointer |
| Ring buffer, head + count | O(1) | O(1) | O(1) | k slots |
| Ring buffer, head + tail | O(1) | O(1) | O(1) | k + 1 slots |

Rust's `VecDeque` is a ring buffer that grows when full, and its documentation says exactly that. This problem differs only in having a fixed capacity, so it never has to grow.

### Measuring: shifting versus the ring buffer

The TypeScript version fills the queue with k elements, then does k rounds of (`deQueue`, `enQueue`). Each `deQueue` on the plain array shifts k − 1 elements. One run on my machine:

| k | Array that shifts | Linked list | Head + count | Head + tail |
|---|---|---|---|---|
| 10,000 | about 29 ms | about 0.9 ms | about 0.5 ms | about 0.5 ms |
| 20,000 | about 116 ms | about 2.6 ms | about 0.5 ms | about 0.4 ms |

Doubling k makes the shifting array about 4 times slower: k rounds, each shifting k elements, is O(k²). At the problem's limits (k ≤ 1000, 3000 calls) all four approaches pass; the difference only shows on long queues. The ms figures change between runs, so read only the ratios.

## Runnable example

Each file runs the four approaches (the Rust version has the linked list too, using `Rc<RefCell<…>>`) on 2 hand-written sequences: k = 2 with all six operations while empty, while full and after wrapping around, and k = 1 with the boundary value 0. It adds 12 random sequences of 300 operations with k from 1 to 8; each result is compared with a reference function that uses an append-only array and a head index that only grows and never wraps.

[TypeScript](../code/neetcode-design-circular-queue/solution.ts) · [Python](../code/neetcode-design-circular-queue/solution.py) · [Go](../code/neetcode-design-circular-queue/solution.go) · [Java](../code/neetcode-design-circular-queue/solution.java) · [JavaScript](../code/neetcode-design-circular-queue/solution.js) · [PHP](../code/neetcode-design-circular-queue/solution.php) · [Rust](../code/neetcode-design-circular-queue/solution.rs)

```ts
// Each class has enQueue, deQueue, Front, Rear, isEmpty, isFull as the problem asks; capacity k is fixed.
// Front and Rear return -1 when the queue is empty.

// Approach 1: a plain array; deQueue shifts every element up one slot. O(k) per deQueue.
class ShiftQueue {
    private items: number[] = []
    private k: number
    constructor(k: number) { this.k = k }
    enQueue(value: number): boolean {
        if (this.items.length === this.k) return false
        this.items.push(value)
        return true
    }
    deQueue(): boolean {
        const n = this.items.length
        if (n === 0) return false
        for (let i = 1; i < n; i++) this.items[i - 1] = this.items[i] // shift by hand, honestly O(n)
        this.items.length = n - 1
        return true
    }
    Front(): number { return this.items.length === 0 ? -1 : this.items[0] }
    Rear(): number { return this.items.length === 0 ? -1 : this.items[this.items.length - 1] }
    isEmpty(): boolean { return this.items.length === 0 }
    isFull(): boolean { return this.items.length === this.k }
}

// Approach 2: a singly linked list with head and tail pointers. O(1), but every enQueue allocates a node.
type QNode = { value: number; next: QNode | null }
class LinkedQueue {
    private head: QNode | null = null
    private tail: QNode | null = null
    private size = 0
    private k: number
    constructor(k: number) { this.k = k }
    enQueue(value: number): boolean {
        if (this.size === this.k) return false
        const node: QNode = { value, next: null }
        if (this.tail === null) this.head = node
        else this.tail.next = node
        this.tail = node
        this.size++
        return true
    }
    deQueue(): boolean {
        if (this.head === null) return false
        this.head = this.head.next
        if (this.head === null) this.tail = null // just removed the last element
        this.size--
        return true
    }
    Front(): number { return this.head === null ? -1 : this.head.value }
    Rear(): number { return this.tail === null ? -1 : this.tail.value }
    isEmpty(): boolean { return this.size === 0 }
    isFull(): boolean { return this.size === this.k }
}

// Approach 3: a ring buffer holding the head index and the element count. O(1), one k-slot array allocated once.
class MyCircularQueue {
    private buf: number[]
    private head = 0  // slot of the front element
    private count = 0 // number of elements held
    private k: number
    constructor(k: number) {
        this.k = k
        this.buf = new Array(k).fill(0)
    }
    enQueue(value: number): boolean {
        if (this.count === this.k) return false
        this.buf[(this.head + this.count) % this.k] = value // the slot right after the last element, wrapping to 0
        this.count++
        return true
    }
    deQueue(): boolean {
        if (this.count === 0) return false
        this.head = (this.head + 1) % this.k
        this.count--
        return true
    }
    Front(): number { return this.count === 0 ? -1 : this.buf[this.head] }
    Rear(): number { return this.count === 0 ? -1 : this.buf[(this.head + this.count - 1) % this.k] }
    isEmpty(): boolean { return this.count === 0 }
    isFull(): boolean { return this.count === this.k }
}

// Approach 3b: keep only the two indexes head and tail, k + 1 slots, always one slot left empty.
// head === tail means empty; tail right before head means full.
class SlackQueue {
    private buf: number[]
    private head = 0 // slot of the front element
    private tail = 0 // the slot that takes the next element
    constructor(k: number) { this.buf = new Array(k + 1).fill(0) }
    enQueue(value: number): boolean {
        if (this.isFull()) return false
        this.buf[this.tail] = value
        this.tail = (this.tail + 1) % this.buf.length
        return true
    }
    deQueue(): boolean {
        if (this.isEmpty()) return false
        this.head = (this.head + 1) % this.buf.length
        return true
    }
    Front(): number { return this.isEmpty() ? -1 : this.buf[this.head] }
    Rear(): number {
        const n = this.buf.length
        return this.isEmpty() ? -1 : this.buf[(this.tail - 1 + n) % n] // + n so the index is never negative
    }
    isEmpty(): boolean { return this.head === this.tail }
    isFull(): boolean { return (this.tail + 1) % this.buf.length === this.head }
}
```

```python
# Each class has enQueue, deQueue, Front, Rear, isEmpty, isFull as the problem asks; capacity k is fixed.
# Front and Rear return -1 when the queue is empty.


class ShiftQueue:
    """Approach 1: a plain list; deQueue shifts every element up one slot. O(k) per deQueue."""

    def __init__(self, k: int):
        self.k = k
        self.items = []

    def enQueue(self, value: int) -> bool:
        if len(self.items) == self.k:
            return False
        self.items.append(value)
        return True

    def deQueue(self) -> bool:
        if not self.items:
            return False
        self.items.pop(0)  # shifts every remaining element up one slot: O(n)
        return True

    def Front(self) -> int:
        return self.items[0] if self.items else -1

    def Rear(self) -> int:
        return self.items[-1] if self.items else -1

    def isEmpty(self) -> bool:
        return not self.items

    def isFull(self) -> bool:
        return len(self.items) == self.k


class Node:
    __slots__ = ("value", "next")

    def __init__(self, value: int):
        self.value = value
        self.next = None


class LinkedQueue:
    """Approach 2: a singly linked list with head and tail pointers. O(1), every enQueue allocates a node."""

    def __init__(self, k: int):
        self.k = k
        self.head = self.tail = None
        self.size = 0

    def enQueue(self, value: int) -> bool:
        if self.size == self.k:
            return False
        node = Node(value)
        if self.tail is None:
            self.head = node
        else:
            self.tail.next = node
        self.tail = node
        self.size += 1
        return True

    def deQueue(self) -> bool:
        if self.head is None:
            return False
        self.head = self.head.next
        if self.head is None:  # just removed the last element
            self.tail = None
        self.size -= 1
        return True

    def Front(self) -> int:
        return -1 if self.head is None else self.head.value

    def Rear(self) -> int:
        return -1 if self.tail is None else self.tail.value

    def isEmpty(self) -> bool:
        return self.size == 0

    def isFull(self) -> bool:
        return self.size == self.k


class MyCircularQueue:
    """Approach 3: a ring buffer holding the head index and the element count. O(1), one k-slot list allocated once."""

    def __init__(self, k: int):
        self.k = k
        self.buf = [0] * k
        self.head = 0  # slot of the front element
        self.count = 0  # number of elements held

    def enQueue(self, value: int) -> bool:
        if self.count == self.k:
            return False
        self.buf[(self.head + self.count) % self.k] = value  # the slot right after the last element, wrapping to 0
        self.count += 1
        return True

    def deQueue(self) -> bool:
        if self.count == 0:
            return False
        self.head = (self.head + 1) % self.k
        self.count -= 1
        return True

    def Front(self) -> int:
        return -1 if self.count == 0 else self.buf[self.head]

    def Rear(self) -> int:
        return -1 if self.count == 0 else self.buf[(self.head + self.count - 1) % self.k]

    def isEmpty(self) -> bool:
        return self.count == 0

    def isFull(self) -> bool:
        return self.count == self.k


class SlackQueue:
    """Approach 3b: keep only head and tail, a k + 1-slot list, always one slot left empty.
    head == tail means empty; tail right before head means full."""

    def __init__(self, k: int):
        self.buf = [0] * (k + 1)
        self.head = 0  # slot of the front element
        self.tail = 0  # the slot that takes the next element

    def enQueue(self, value: int) -> bool:
        if self.isFull():
            return False
        self.buf[self.tail] = value
        self.tail = (self.tail + 1) % len(self.buf)
        return True

    def deQueue(self) -> bool:
        if self.isEmpty():
            return False
        self.head = (self.head + 1) % len(self.buf)
        return True

    def Front(self) -> int:
        return -1 if self.isEmpty() else self.buf[self.head]

    def Rear(self) -> int:
        # Python: (-1) % n is n - 1, so no + n is needed as in other languages
        return -1 if self.isEmpty() else self.buf[(self.tail - 1) % len(self.buf)]

    def isEmpty(self) -> bool:
        return self.head == self.tail

    def isFull(self) -> bool:
        return (self.tail + 1) % len(self.buf) == self.head
```

```go
// Each type has EnQueue, DeQueue, Front, Rear, IsEmpty, IsFull as the problem asks; capacity k is fixed.
// Front and Rear return -1 when the queue is empty.

// Approach 1: a plain slice; DeQueue shifts every element up one slot. O(k) per DeQueue.
type ShiftQueue struct {
	items []int
	k     int
}

func NewShiftQueue(k int) *ShiftQueue { return &ShiftQueue{k: k} }

func (q *ShiftQueue) EnQueue(value int) bool {
	if len(q.items) == q.k {
		return false
	}
	q.items = append(q.items, value)
	return true
}

func (q *ShiftQueue) DeQueue() bool {
	if len(q.items) == 0 {
		return false
	}
	// copy shifts every element up one slot: O(n). Writing q.items = q.items[1:] shifts nothing,
	// but the slots at the front of the array go to waste until append runs out of room and allocates a new one.
	copy(q.items, q.items[1:])
	q.items = q.items[:len(q.items)-1]
	return true
}

func (q *ShiftQueue) Front() int {
	if len(q.items) == 0 {
		return -1
	}
	return q.items[0]
}

func (q *ShiftQueue) Rear() int {
	if len(q.items) == 0 {
		return -1
	}
	return q.items[len(q.items)-1]
}

func (q *ShiftQueue) IsEmpty() bool { return len(q.items) == 0 }
func (q *ShiftQueue) IsFull() bool  { return len(q.items) == q.k }

// Approach 2: a singly linked list with head and tail pointers. O(1), but every EnQueue allocates a node.
type node struct {
	value int
	next  *node
}

type LinkedQueue struct {
	head, tail *node
	size, k    int
}

func NewLinkedQueue(k int) *LinkedQueue { return &LinkedQueue{k: k} }

func (q *LinkedQueue) EnQueue(value int) bool {
	if q.size == q.k {
		return false
	}
	n := &node{value: value}
	if q.tail == nil {
		q.head = n
	} else {
		q.tail.next = n
	}
	q.tail = n
	q.size++
	return true
}

func (q *LinkedQueue) DeQueue() bool {
	if q.head == nil {
		return false
	}
	q.head = q.head.next
	if q.head == nil { // just removed the last element
		q.tail = nil
	}
	q.size--
	return true
}

func (q *LinkedQueue) Front() int {
	if q.head == nil {
		return -1
	}
	return q.head.value
}

func (q *LinkedQueue) Rear() int {
	if q.tail == nil {
		return -1
	}
	return q.tail.value
}

func (q *LinkedQueue) IsEmpty() bool { return q.size == 0 }
func (q *LinkedQueue) IsFull() bool  { return q.size == q.k }

// Approach 3: a ring buffer holding the head index and the element count. O(1), one k-slot array allocated once.
type MyCircularQueue struct {
	buf   []int
	head  int // slot of the front element
	count int // number of elements held
}

func Constructor(k int) MyCircularQueue { return MyCircularQueue{buf: make([]int, k)} }

func (q *MyCircularQueue) EnQueue(value int) bool {
	if q.count == len(q.buf) {
		return false
	}
	q.buf[(q.head+q.count)%len(q.buf)] = value // the slot right after the last element, wrapping to 0
	q.count++
	return true
}

func (q *MyCircularQueue) DeQueue() bool {
	if q.count == 0 {
		return false
	}
	q.head = (q.head + 1) % len(q.buf)
	q.count--
	return true
}

func (q *MyCircularQueue) Front() int {
	if q.count == 0 {
		return -1
	}
	return q.buf[q.head]
}

func (q *MyCircularQueue) Rear() int {
	if q.count == 0 {
		return -1
	}
	return q.buf[(q.head+q.count-1)%len(q.buf)]
}

func (q *MyCircularQueue) IsEmpty() bool { return q.count == 0 }
func (q *MyCircularQueue) IsFull() bool  { return q.count == len(q.buf) }

// Approach 3b: keep only head and tail, k + 1 slots, always one slot left empty.
// head == tail means empty; tail right before head means full.
type SlackQueue struct {
	buf        []int
	head, tail int // tail: the slot that takes the next element
}

func NewSlackQueue(k int) *SlackQueue { return &SlackQueue{buf: make([]int, k+1)} }

func (q *SlackQueue) EnQueue(value int) bool {
	if q.IsFull() {
		return false
	}
	q.buf[q.tail] = value
	q.tail = (q.tail + 1) % len(q.buf)
	return true
}

func (q *SlackQueue) DeQueue() bool {
	if q.IsEmpty() {
		return false
	}
	q.head = (q.head + 1) % len(q.buf)
	return true
}

func (q *SlackQueue) Front() int {
	if q.IsEmpty() {
		return -1
	}
	return q.buf[q.head]
}

func (q *SlackQueue) Rear() int {
	if q.IsEmpty() {
		return -1
	}
	n := len(q.buf)
	return q.buf[(q.tail-1+n)%n] // Go: -1 % n is -1, so add n
}

func (q *SlackQueue) IsEmpty() bool { return q.head == q.tail }
func (q *SlackQueue) IsFull() bool  { return (q.tail+1)%len(q.buf) == q.head }
```

```java
// Each class has enQueue, deQueue, Front, Rear, isEmpty, isFull as the problem asks; capacity k is fixed.
// Front and Rear return -1 when the queue is empty.
interface CQ {
    boolean enQueue(int value);
    boolean deQueue();
    int Front();
    int Rear();
    boolean isEmpty();
    boolean isFull();
}

// Approach 1: an ArrayList; deQueue drops the first element and shifts the rest up one slot. O(k) per deQueue.
class ShiftQueue implements CQ {
    private final ArrayList<Integer> items = new ArrayList<>();
    private final int k;
    ShiftQueue(int k) { this.k = k; }
    public boolean enQueue(int value) {
        if (items.size() == k) return false;
        items.add(value);
        return true;
    }
    public boolean deQueue() {
        if (items.isEmpty()) return false;
        items.remove(0); // remove(int index): shifts every later element, O(n)
        return true;
    }
    public int Front() { return items.isEmpty() ? -1 : items.get(0); }
    public int Rear() { return items.isEmpty() ? -1 : items.get(items.size() - 1); }
    public boolean isEmpty() { return items.isEmpty(); }
    public boolean isFull() { return items.size() == k; }
}

// Approach 2: a singly linked list with head and tail pointers. O(1), but every enQueue allocates a node.
class LinkedQueue implements CQ {
    private static final class Node {
        final int value;
        Node next;
        Node(int value) { this.value = value; }
    }
    private Node head, tail;
    private int size;
    private final int k;
    LinkedQueue(int k) { this.k = k; }
    public boolean enQueue(int value) {
        if (size == k) return false;
        Node node = new Node(value);
        if (tail == null) head = node;
        else tail.next = node;
        tail = node;
        size++;
        return true;
    }
    public boolean deQueue() {
        if (head == null) return false;
        head = head.next;
        if (head == null) tail = null; // just removed the last element
        size--;
        return true;
    }
    public int Front() { return head == null ? -1 : head.value; }
    public int Rear() { return tail == null ? -1 : tail.value; }
    public boolean isEmpty() { return size == 0; }
    public boolean isFull() { return size == k; }
}

// Approach 3: a ring buffer holding the head index and the element count. O(1), one k-slot int array allocated once.
class MyCircularQueue implements CQ {
    private final int[] buf;
    private int head = 0;  // slot of the front element
    private int count = 0; // number of elements held
    MyCircularQueue(int k) { buf = new int[k]; }
    public boolean enQueue(int value) {
        if (count == buf.length) return false;
        buf[(head + count) % buf.length] = value; // the slot right after the last element, wrapping to 0
        count++;
        return true;
    }
    public boolean deQueue() {
        if (count == 0) return false;
        head = (head + 1) % buf.length;
        count--;
        return true;
    }
    public int Front() { return count == 0 ? -1 : buf[head]; }
    public int Rear() { return count == 0 ? -1 : buf[(head + count - 1) % buf.length]; }
    public boolean isEmpty() { return count == 0; }
    public boolean isFull() { return count == buf.length; }
}

// Approach 3b: keep only head and tail, k + 1 slots, always one slot left empty.
// head == tail means empty; tail right before head means full.
class SlackQueue implements CQ {
    private final int[] buf;
    private int head = 0; // slot of the front element
    private int tail = 0; // the slot that takes the next element
    SlackQueue(int k) { buf = new int[k + 1]; }
    public boolean enQueue(int value) {
        if (isFull()) return false;
        buf[tail] = value;
        tail = (tail + 1) % buf.length;
        return true;
    }
    public boolean deQueue() {
        if (isEmpty()) return false;
        head = (head + 1) % buf.length;
        return true;
    }
    public int Front() { return isEmpty() ? -1 : buf[head]; }
    public int Rear() { return isEmpty() ? -1 : buf[Math.floorMod(tail - 1, buf.length)]; } // (-1) % n is -1 in Java
    public boolean isEmpty() { return head == tail; }
    public boolean isFull() { return (tail + 1) % buf.length == head; }
}
```

```js
// Each class has enQueue, deQueue, Front, Rear, isEmpty, isFull as the problem asks; capacity k is fixed.
// Front and Rear return -1 when the queue is empty.

// Approach 1: a plain array; deQueue shifts every element up one slot. O(k) per deQueue.
class ShiftQueue {
    items = []
    constructor(k) { this.k = k }
    enQueue(value) {
        if (this.items.length === this.k) return false
        this.items.push(value)
        return true
    }
    deQueue() {
        const n = this.items.length
        if (n === 0) return false
        for (let i = 1; i < n; i++) this.items[i - 1] = this.items[i] // shift by hand, honestly O(n)
        this.items.length = n - 1
        return true
    }
    Front() { return this.items.length === 0 ? -1 : this.items[0] }
    Rear() { return this.items.length === 0 ? -1 : this.items[this.items.length - 1] }
    isEmpty() { return this.items.length === 0 }
    isFull() { return this.items.length === this.k }
}

// Approach 2: a singly linked list with head and tail pointers. O(1), but every enQueue allocates a node.
class LinkedQueue {
    head = null
    tail = null
    size = 0
    constructor(k) { this.k = k }
    enQueue(value) {
        if (this.size === this.k) return false
        const node = { value, next: null }
        if (this.tail === null) this.head = node
        else this.tail.next = node
        this.tail = node
        this.size++
        return true
    }
    deQueue() {
        if (this.head === null) return false
        this.head = this.head.next
        if (this.head === null) this.tail = null // just removed the last element
        this.size--
        return true
    }
    Front() { return this.head === null ? -1 : this.head.value }
    Rear() { return this.tail === null ? -1 : this.tail.value }
    isEmpty() { return this.size === 0 }
    isFull() { return this.size === this.k }
}

// Approach 3: a ring buffer holding the head index and the element count. O(1), one k-slot array allocated once.
class MyCircularQueue {
    head = 0  // slot of the front element
    count = 0 // number of elements held
    constructor(k) {
        this.k = k
        this.buf = new Array(k).fill(0)
    }
    enQueue(value) {
        if (this.count === this.k) return false
        this.buf[(this.head + this.count) % this.k] = value // the slot right after the last element, wrapping to 0
        this.count++
        return true
    }
    deQueue() {
        if (this.count === 0) return false
        this.head = (this.head + 1) % this.k
        this.count--
        return true
    }
    Front() { return this.count === 0 ? -1 : this.buf[this.head] }
    Rear() { return this.count === 0 ? -1 : this.buf[(this.head + this.count - 1) % this.k] }
    isEmpty() { return this.count === 0 }
    isFull() { return this.count === this.k }
}

// Approach 3b: keep only the two indexes head and tail, k + 1 slots, always one slot left empty.
// head === tail means empty; tail right before head means full.
class SlackQueue {
    head = 0 // slot of the front element
    tail = 0 // the slot that takes the next element
    constructor(k) { this.buf = new Array(k + 1).fill(0) }
    enQueue(value) {
        if (this.isFull()) return false
        this.buf[this.tail] = value
        this.tail = (this.tail + 1) % this.buf.length
        return true
    }
    deQueue() {
        if (this.isEmpty()) return false
        this.head = (this.head + 1) % this.buf.length
        return true
    }
    Front() { return this.isEmpty() ? -1 : this.buf[this.head] }
    Rear() {
        const n = this.buf.length
        return this.isEmpty() ? -1 : this.buf[(this.tail - 1 + n) % n] // + n so the index is never negative
    }
    isEmpty() { return this.head === this.tail }
    isFull() { return (this.tail + 1) % this.buf.length === this.head }
}
```

```php
// Each class has enQueue, deQueue, Front, Rear, isEmpty, isFull as the problem asks; capacity k is fixed.
// Front and Rear return -1 when the queue is empty.

// Approach 1: a plain array; deQueue drops the first element and renumbers the keys. O(k) per deQueue.
class ShiftQueue {
    private array $items = [];
    function __construct(private int $k) {}
    function enQueue(int $value): bool {
        if (count($this->items) === $this->k) return false;
        $this->items[] = $value;
        return true;
    }
    function deQueue(): bool {
        if (!$this->items) return false;
        array_shift($this->items); // renumbers keys 0, 1, 2… for every remaining element: O(n)
        return true;
    }
    function Front(): int { return $this->items ? $this->items[0] : -1; }
    function Rear(): int { return $this->items ? $this->items[count($this->items) - 1] : -1; }
    function isEmpty(): bool { return !$this->items; }
    function isFull(): bool { return count($this->items) === $this->k; }
}

// Approach 2: a singly linked list with head and tail pointers. O(1), but every enQueue allocates a node.
class QNode {
    public ?QNode $next = null;
    function __construct(public int $value) {}
}
class LinkedQueue {
    private ?QNode $head = null;
    private ?QNode $tail = null;
    private int $size = 0;
    function __construct(private int $k) {}
    function enQueue(int $value): bool {
        if ($this->size === $this->k) return false;
        $node = new QNode($value);
        if ($this->tail === null) $this->head = $node;
        else $this->tail->next = $node;
        $this->tail = $node;
        $this->size++;
        return true;
    }
    function deQueue(): bool {
        if ($this->head === null) return false;
        $this->head = $this->head->next;
        if ($this->head === null) $this->tail = null; // just removed the last element
        $this->size--;
        return true;
    }
    function Front(): int { return $this->head?->value ?? -1; }
    function Rear(): int { return $this->tail?->value ?? -1; }
    function isEmpty(): bool { return $this->size === 0; }
    function isFull(): bool { return $this->size === $this->k; }
}

// Approach 3: a ring buffer holding the head index and the element count. O(1), one k-slot array allocated once.
class MyCircularQueue {
    private array $buf;
    private int $head = 0;  // slot of the front element
    private int $count = 0; // number of elements held
    function __construct(private int $k) { $this->buf = array_fill(0, $k, 0); }
    function enQueue(int $value): bool {
        if ($this->count === $this->k) return false;
        $this->buf[($this->head + $this->count) % $this->k] = $value; // the slot right after the last element, wrapping to 0
        $this->count++;
        return true;
    }
    function deQueue(): bool {
        if ($this->count === 0) return false;
        $this->head = ($this->head + 1) % $this->k;
        $this->count--;
        return true;
    }
    function Front(): int { return $this->count === 0 ? -1 : $this->buf[$this->head]; }
    function Rear(): int {
        return $this->count === 0 ? -1 : $this->buf[($this->head + $this->count - 1) % $this->k];
    }
    function isEmpty(): bool { return $this->count === 0; }
    function isFull(): bool { return $this->count === $this->k; }
}

// Approach 3b: keep only head and tail, k + 1 slots, always one slot left empty.
// head === tail means empty; tail right before head means full.
class SlackQueue {
    private array $buf;
    private int $n;        // k + 1 slots
    private int $head = 0; // slot of the front element
    private int $tail = 0; // the slot that takes the next element
    function __construct(int $k) {
        $this->n = $k + 1;
        $this->buf = array_fill(0, $this->n, 0);
    }
    function enQueue(int $value): bool {
        if ($this->isFull()) return false;
        $this->buf[$this->tail] = $value;
        $this->tail = ($this->tail + 1) % $this->n;
        return true;
    }
    function deQueue(): bool {
        if ($this->isEmpty()) return false;
        $this->head = ($this->head + 1) % $this->n;
        return true;
    }
    function Front(): int { return $this->isEmpty() ? -1 : $this->buf[$this->head]; }
    function Rear(): int {
        return $this->isEmpty() ? -1 : $this->buf[($this->tail - 1 + $this->n) % $this->n]; // + n: -1 % n is -1
    }
    function isEmpty(): bool { return $this->head === $this->tail; }
    function isFull(): bool { return ($this->tail + 1) % $this->n === $this->head; }
}
```

```rust
// Each type has en_queue, de_queue, front, rear, is_empty, is_full as the problem asks; capacity k is fixed.
// front and rear return -1 when the queue is empty.
trait Cq {
    fn en_queue(&mut self, value: i32) -> bool;
    fn de_queue(&mut self) -> bool;
    fn front(&self) -> i32;
    fn rear(&self) -> i32;
    fn is_empty(&self) -> bool;
    fn is_full(&self) -> bool;
}

// Approach 1: a plain Vec; de_queue drops the first element and shifts the rest up one slot. O(k) per de_queue.
struct ShiftQueue {
    items: Vec<i32>,
    k: usize,
}

impl Cq for ShiftQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.items.len() == self.k {
            return false;
        }
        self.items.push(value);
        true
    }
    fn de_queue(&mut self) -> bool {
        if self.items.is_empty() {
            return false;
        }
        self.items.remove(0); // shifts every later element: O(n)
        true
    }
    fn front(&self) -> i32 {
        self.items.first().copied().unwrap_or(-1)
    }
    fn rear(&self) -> i32 {
        self.items.last().copied().unwrap_or(-1)
    }
    fn is_empty(&self) -> bool {
        self.items.is_empty()
    }
    fn is_full(&self) -> bool {
        self.items.len() == self.k
    }
}

// Approach 2: a singly linked list with head and tail pointers. O(1), but every en_queue allocates a node.
// The last node is pointed to from two places (the node before it and tail), and a Box has one owner,
// so use Rc (shared owners, reference counted) and RefCell (mutate next through a shared reference).
struct LNode {
    value: i32,
    next: Option<Rc<RefCell<LNode>>>,
}

struct LinkedQueue {
    head: Option<Rc<RefCell<LNode>>>,
    tail: Option<Rc<RefCell<LNode>>>,
    size: usize,
    k: usize,
}

impl Cq for LinkedQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.size == self.k {
            return false;
        }
        let node = Rc::new(RefCell::new(LNode { value, next: None }));
        match self.tail.take() {
            Some(t) => t.borrow_mut().next = Some(Rc::clone(&node)),
            None => self.head = Some(Rc::clone(&node)),
        }
        self.tail = Some(node);
        self.size += 1;
        true
    }
    fn de_queue(&mut self) -> bool {
        match self.head.take() {
            None => false,
            Some(h) => {
                self.head = h.borrow_mut().next.take();
                if self.head.is_none() {
                    self.tail = None; // just removed the last element
                }
                self.size -= 1;
                true
            }
        }
    }
    fn front(&self) -> i32 {
        self.head.as_ref().map_or(-1, |h| h.borrow().value)
    }
    fn rear(&self) -> i32 {
        self.tail.as_ref().map_or(-1, |t| t.borrow().value)
    }
    fn is_empty(&self) -> bool {
        self.size == 0
    }
    fn is_full(&self) -> bool {
        self.size == self.k
    }
}

// Approach 3: a ring buffer holding the head index and the element count. O(1), one k-slot Vec allocated once.
struct MyCircularQueue {
    buf: Vec<i32>,
    head: usize,  // slot of the front element
    count: usize, // number of elements held
}

impl MyCircularQueue {
    fn new(k: i32) -> Self {
        MyCircularQueue { buf: vec![0; k as usize], head: 0, count: 0 }
    }
}

impl Cq for MyCircularQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.count == self.buf.len() {
            return false;
        }
        let k = self.buf.len();
        self.buf[(self.head + self.count) % k] = value; // the slot right after the last element, wrapping to 0
        self.count += 1;
        true
    }
    fn de_queue(&mut self) -> bool {
        if self.count == 0 {
            return false;
        }
        self.head = (self.head + 1) % self.buf.len();
        self.count -= 1;
        true
    }
    fn front(&self) -> i32 {
        if self.count == 0 { -1 } else { self.buf[self.head] }
    }
    fn rear(&self) -> i32 {
        if self.count == 0 { -1 } else { self.buf[(self.head + self.count - 1) % self.buf.len()] }
    }
    fn is_empty(&self) -> bool {
        self.count == 0
    }
    fn is_full(&self) -> bool {
        self.count == self.buf.len()
    }
}

// Approach 3b: keep only head and tail, a k + 1-slot Vec, always one slot left empty.
// head == tail means empty; tail right before head means full.
struct SlackQueue {
    buf: Vec<i32>,
    head: usize, // slot of the front element
    tail: usize, // the slot that takes the next element
}

impl Cq for SlackQueue {
    fn en_queue(&mut self, value: i32) -> bool {
        if self.is_full() {
            return false;
        }
        self.buf[self.tail] = value;
        self.tail = (self.tail + 1) % self.buf.len();
        true
    }
    fn de_queue(&mut self) -> bool {
        if self.is_empty() {
            return false;
        }
        self.head = (self.head + 1) % self.buf.len();
        true
    }
    fn front(&self) -> i32 {
        if self.is_empty() { -1 } else { self.buf[self.head] }
    }
    fn rear(&self) -> i32 {
        // usize cannot go negative: tail - 1 with tail = 0 panics, so add n before subtracting
        let n = self.buf.len();
        if self.is_empty() { -1 } else { self.buf[(self.tail + n - 1) % n] }
    }
    fn is_empty(&self) -> bool {
        self.head == self.tail
    }
    fn is_full(&self) -> bool {
        (self.tail + 1) % self.buf.len() == self.head
    }
}
```

Every file prints `14/14 cases passed`. The TypeScript and JavaScript versions also print the (head, tail) pair and the measurement above.

```text
$ node solution.ts
k=3, empty: head=0 tail=0; full: head=0 tail=0
k=10000: shifting array 29.4 ms; linked list 0.9 ms; ring buffer 0.5 ms; one empty slot 0.5 ms
k=20000: shifting array 115.9 ms; linked list 2.6 ms; ring buffer 0.5 ms; one empty slot 0.4 ms
14/14 cases passed
```

## Misconceptions and common traps

- **Keeping only `head` and `tail` over exactly k slots.** Empty and full both give `head == tail`. Keep a `count` as well, a "full" flag, or allocate k + 1 slots.
- **`Rear()` reading `buf[tail]`.** `tail` is the slot that **will** be written, not the slot of the last element. The last element is at `tail − 1`, wrapped around.
- **The remainder of a negative number.** `(tail − 1) % n` with `tail = 0` gives −1 in JavaScript, Java, Go and PHP, and index −1 either throws or yields `undefined`. Python gives n − 1, so it happens to work. Write `(tail − 1 + n) % n`, or `Math.floorMod` in Java.
- **Rust: `tail − 1` on a `usize`.** I ran it: the debug build panics with "attempt to subtract with overflow". A release build (`-O`) does not check overflow, so `0 − 1` wraps to `usize::MAX`, and `usize::MAX % n` quietly lands on some slot: with n = 4 it happens to be slot 3, the right one; with n = 3 it is slot 0 instead of slot 2. Add n before subtracting.
- **Forgetting to clear the tail pointer.** In the linked list, dequeuing the last element without setting `tail = null` leaves `Rear()` returning the dropped element, and the next `enQueue` links the new node to a node that is no longer in the queue.
- **Python `list.pop(0)`, Java `ArrayList.remove(0)`, PHP `array_shift`.** They look O(1) but all shift or renumber every remaining element, O(n). When you need a real queue in Python, use `collections.deque`.
- **Go: `q.items = q.items[1:]`.** It shifts nothing, so it is fast, but the slots at the front of the underlying array go to waste until `append` runs out of room and allocates a new one. That is a different structure from "an array that shifts"; the Go version uses `copy` to really shift.
- **Running TypeScript directly with Node.** Node only strips the types and does not compile, so the syntax `constructor(private k: number)` fails with `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`. The TS version declares the field and assigns it in the constructor.

## Self-check questions

> [!question]- A ring buffer with k = 4, `head = 3`, `count = 2`. Which slots hold elements, and which slot does the next `enQueue` write?
> Slots 3 and 0 (3 + 1 = 4 wraps to 0). The next `enQueue` writes slot (3 + 2) % 4 = 1.

> [!question]- Why are two indexes, `head` and `tail`, over exactly k slots not enough to tell empty from full?
> For a fixed `head`, `tail` has only k values, while the element count has k + 1 possibilities from 0 to k. Empty (0 elements) and full (k elements) must share `tail = head`. You need a `count` as well, or one slot left empty.

> [!question]- The k + 1-slot variant with k = 3: `head = 2`, `tail = 1`. Is the queue full, and where are the elements?
> Full: (1 + 1) % 4 = 2 equals `head`. The three elements sit in slots 2, 3 and 0; slot 1 is the one always left empty.

> [!question]- Does the shifting array pass the problem's limits? When does it become a problem?
> It passes: k ≤ 1000 and at most 3000 calls means at most about 3 · 10⁶ shifts. It becomes a problem when the queue is long and busy: the measurement above shows time growing with k², about 4 times when k doubles.

> [!question]- In approach 3, `deQueue` does not erase the value from the array. Why does that cause no bug?
> Only the slots in the range starting at `head` and `count` slots long (wrapping around) belong to the queue. The slot just dropped lies outside that range, so no operation reads it, and the next `enQueue` overwrites it.

## References

- [LeetCode 622: Design Circular Queue](https://leetcode.com/problems/design-circular-queue/)
- [Python: collections.deque](https://docs.python.org/3/library/collections.html#collections.deque). The passage saying lists cost O(n) for `pop(0)` and `insert(0, v)`.
- [Rust std: VecDeque](https://doc.rust-lang.org/std/collections/struct.VecDeque.html), a double-ended queue built on a growable ring buffer.
- [Java SE 21: Math.floorMod](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html#floorMod(int,int))
- [The Rust Programming Language: Integer Overflow](https://doc.rust-lang.org/book/ch03-02-data-types.html#integer-overflow). Debug builds panic, release builds wrap.
