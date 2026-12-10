---
title: "Stack and Queue Design: a Queue from Two Stacks, Ring Buffers and Frequency Stacks"
description: "Station 10 of the NeetCode Arrays and Strings line: build a queue from stacks and the other way around, a queue on a fixed array, and a stack that pops its most frequent element, each operation O(1) or amortized O(1)."
date: 2026-12-11T12:00:00+07:00
tags: [algorithms, neetcode, stack, queue, design]
type: learn
level: intermediate
series: neetcode-arr
part: 10
draft: false
lang: en
sources:
  - https://leetcode.com/problems/implement-queue-using-stacks/
  - https://leetcode.com/problems/implement-stack-using-queues/
  - https://leetcode.com/problems/maximum-frequency-stack/
  - https://leetcode.com/problems/design-circular-queue/
  - https://docs.python.org/3/library/collections.html#collections.deque
  - https://doc.rust-lang.org/std/collections/struct.VecDeque.html
---

> [!tldr] Quick read
> - Pattern: build a structure with a given exit order (first in first out, last in first out, most frequent first) on top of storage with a different order, by keeping an **invariant** that says where the next element to leave sits.
> - The anchor, Implement Queue using Stacks: a [[en/concepts/two-stack-queue|two-stack queue]]. New elements go into `inbox`; only when `outbox` is empty is all of `inbox` poured over, which reverses the order. Each element moves exactly once, so every operation is [[en/concepts/amortized-o1|amortized O(1)]]. Pouring back and forth on every push costs 3,998,000 moves for 2000 elements instead of 2000.
> - The other direction has no such trick: [[en/concepts/queue-rotation|queue rotation]] after each push brings the new element to the front, so push is O(n) and pop is O(1).
> - Design Circular Queue: a [[en/concepts/ring-buffer|ring buffer]] of k slots that remembers `head` and `count`; the tail is `(head + count) % k`. Remembering only `head` and `tail` makes an empty queue and a full one look identical.
> - Maximum Frequency Stack: [[en/concepts/frequency-stacks|frequency stacks]], one stack per frequency f. Pop from the stack of the highest frequency, and leave the copies in the lower stacks alone.

> [!info] Context
> Station 10 of [[en/series/neetcode-arr|the NeetCode line: Arrays and Strings]]. At [[en/posts/2026-11-23-neetcode-stack|station 6: Stack]], I used a built-in [[en/concepts/stack|stack]]; at [[en/posts/2026-12-09-neetcode-hash-table-design|station 9]], I built a hash table myself. This station builds stacks and queues myself, when a problem only allows the other structure or a fixed array. You only need arrays and loops; the other terms are in the glossary right below.

> [!abstract]- Quick glossary for this post (click to open)
> - **Stack**: you add and remove at one end only, called the top; last in, first out (LIFO). See [[en/concepts/stack|Stack]].
> - **Queue**: you add at the back and remove from the front; first in, first out (FIFO), like a checkout line.
> - **push, pop, peek/top**: add an element, remove one, look at the next one to leave without removing it.
> - **Invariant**: something I promise is always true between two operations, such as "the top of `outbox` is the front of the queue". Each operation only has to keep it true.
> - **Amortized**: the average cost per operation when a few expensive operations are spread over the whole sequence. See [[en/concepts/amortized-o1|Amortized O(1)]] and [[en/concepts/aggregate-analysis|Aggregate Analysis]].
> - **Remainder (`%`)**: `7 % 3` is 1. On a ring buffer, `(i + 1) % k` takes the last index of the array back to 0.
> - **Deque (double-ended queue)**: you can add and remove at both ends. Python's `deque`, Java's `ArrayDeque` and Rust's `VecDeque` are built-in deques.

## Picture it first: a restaurant kitchen

The kitchen takes order tickets on a **spike**: each new ticket is pushed down on top, so pulling one off gives you the newest. But the kitchen wants to cook in the order customers ordered. The head chef's trick: when the "cooking" tray runs out of tickets, pull the whole pile off the spike and flip it over into the tray; the oldest ticket is now on top. New tickets still go on the spike and wait for the next flip. At the pass there is a round table with k spots; the server walks around it in one direction, remembering whose turn it is and how many plates are waiting. On busy nights the kitchen puts the dish ordered most often first, and keeps a row of spikes numbered 1, 2, 3…: the f-th time a dish is ordered, its ticket goes on spike number f.

| Everyday life | Concept |
|---|---|
| The ticket spike: new tickets go on top | [[en/concepts/stack\|stack]] |
| Customers served in the order they ordered | queue |
| The spike takes tickets, the "cooking" tray gives them out | `inbox` and `outbox` of a [[en/concepts/two-stack-queue\|two-stack queue]] |
| Flip the pile only when the tray is empty | lazy transfer, each ticket flipped exactly once: [[en/concepts/amortized-o1\|amortized O(1)]] |
| A line where, when someone new arrives, everyone ahead walks around to the back one by one | [[en/concepts/queue-rotation\|queue rotation]]: a stack from one queue |
| A round table of k spots, remembering whose turn it is and how many plates wait | [[en/concepts/ring-buffer\|ring buffer]] with `head` and `count` |
| A row of spikes numbered by how many times the dish has been ordered | [[en/concepts/frequency-stacks\|frequency stacks]] |

```mermaid
flowchart TB
  A["push(x)"] --> B["put x on top of inbox"]
  B ~~~ C
  C["pop() or peek()"] --> D["outbox has<br/>elements?"]
  D -->|"yes"| E["take the top of outbox"]
  D -->|"empty"| F["pour all of inbox<br/>into outbox"]
  F --> E
```

## The problem: only the "wrong" structure is allowed

Implement Queue using Stacks asks for a queue with `push`, `pop`, `peek` and `empty`, using only stack operations: push on top, pop from the top, look at the top, ask the size. There are at most 100 calls, and the follow-up asks: how do you make every operation amortized O(1)? The other three problems at this station are of the same kind: Implement Stack using Queues goes the other way, Design Circular Queue only gives you a fixed array of k slots, and Maximum Frequency Stack wants a stack that pops the element that appears most often.

I used to think a queue from two stacks had to cost O(n) per operation: to take the bottom element, you have to unload everything above it somewhere else, then stack it back. That works, but it does extra work: next time you unload exactly the same elements again. It turns out you just **don't stack them back**. After unloading, the second stack holds the queue's exit order exactly, and it stays usable until it runs dry.

## How it works

### The anchor, Implement Queue using Stacks: lazy transfer

Two stacks, each with one job:

- `inbox` takes every new element.
- `outbox` holds elements in exit order. Invariant: **the top of `outbox` is the front of the queue**, and every element in `outbox` joined the queue before every element in `inbox`.

| Operation | What it does | Cost |
|---|---|---|
| `push(x)` | put x on top of `inbox` | O(1) |
| `pop()` | if `outbox` is empty, pour all of `inbox` over; then take the top of `outbox` | O(n) worst case, amortized O(1) |
| `peek()` | like `pop`, but only looks | O(n) worst case, amortized O(1) |
| `empty()` | both stacks are empty | O(1) |

Pouring `inbox` into `outbox` takes elements one by one off one top and onto the other, so the order flips: the earliest element, at the bottom of `inbox`, ends up on top of `outbox`. The easy mistake is **when** to pour. If you pour while `outbox` still has elements, newer elements from `inbox` land *above* older ones, and the invariant breaks. Figure 1 walks through exactly that situation: `push(4)` happens while `outbox` still holds 2 and 3, so 4 has to wait in `inbox`.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/neetcode-stack-queue-design/two-stack-transfer.en.html" title="A two-stack queue through seven steps of push, pop and lazy transfer" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Four elements go through a two-stack queue: only the pops that find outbox empty move anything, and in total four elements move four times.</span><a href="../diagrams/neetcode-stack-queue-design/two-stack-transfer.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Why it is amortized O(1)

A single `pop` can cost O(n): the first pop after n pushes moves n elements. But count per element instead of per operation ([[en/concepts/aggregate-analysis|aggregate analysis]]). Over its whole life, each element goes through at most four stack operations: into `inbox`, out of `inbox`, into `outbox`, out of `outbox`. An element that reached `outbox` never goes back to `inbox`. So n queue operations cost at most 4n stack operations, O(1) each on average.

Put as prepaying: each `push` pays 3 coins, 1 for itself and 2 saved for that element's later move (off `inbox`, onto `outbox`). When the move comes, the money is already there, so `pop` only pays 1 coin for taking the top of `outbox`.

The savings come from being lazy. The naive version keeps one stack in queue order at all times: each `push` pours everything onto a spare stack, puts the new element down, then pours everything back. The code file counts the moves for 2000 pushes followed by 2000 pops:

| Approach | Element moves | Cost per push |
|---|---|---|
| pour over and back on every `push` | 3,998,000 | O(n) |
| lazy transfer, only when `outbox` is empty | 2000 | amortized O(1) |

3,998,000 = 2000 × 1999: the i-th push moves 2(i − 1) elements. The number is the same in all seven languages because it counts operations instead of timing them.

### The other way, Implement Stack using Queues: queue rotation

Now there is only a queue: add at the back, remove from the front, look at the front, ask the size. The invariant I pick: **the front of the queue is the top of the stack**. After adding x at the back, take the n − 1 elements ahead of it off the front one by one and add them back at the back. The whole queue turns once, x reaches the front, and the other elements keep their relative order. `push` costs O(n), while `pop` and `top` just remove or look at the front, O(1).

The original problem allows two queues; the follow-up asks for one. One queue is enough because rotating needs no temporary storage. You can also go the other way: `push` in O(1), and `pop` rotates n − 1 elements to the back to reach the last one.

This direction has no amortized trick like the anchor's. Here is how I understand it: pouring one stack into another **reverses** the order, and that reversed order serves every later pop; passing elements through a queue **keeps** the order, so one rotation leaves nothing useful behind for the next.

### Design Circular Queue: a ring buffer

A queue with fixed capacity k, on an array of k slots. The easiest approach is to add at the end of the array and remove from the front, but removing from the front shifts every remaining element up one slot. A [[en/concepts/ring-buffer|ring buffer]] keeps the elements still and lets the **indexes** go around:

- `head`: the slot of the front of the queue. `count`: how many elements there are.
- Add (`enQueue`): if full (`count == k`), return `false`; otherwise write to slot `(head + count) % k` and increment `count`.
- Remove (`deQueue`): if empty, return `false`; otherwise `head = (head + 1) % k` and decrement `count`. The old slot needs no clearing; the next write overwrites it.
- `Front` is `a[head]`, `Rear` is `a[(head + count − 1) % k]`; on an empty queue both return −1.

Every operation is truly O(1), no amortizing needed. What is worth explaining is why I keep `count` instead of a tail index `tail`. With k = 3, an empty queue has `head == tail`; add three elements and `tail` goes all the way around and equals `head` again. Two opposite states look identical. There are three ways out: keep `count` (my choice), leave one slot empty (an array of k + 1 slots, where "full" is `(tail + 1) % (k + 1) == head`), or add a `full` flag.

Rust's `VecDeque` is a growable ring buffer, as its own documentation says; Java's `ArrayDeque` is also a deque on a growable array. This problem just drops the growing.

### Maximum Frequency Stack: one stack per frequency

`pop` must remove the element that appears most often in the stack; on a tie, the one closest to the top. I used to think I had to keep the elements sorted by frequency and pull an element out of its old place whenever its frequency changed. It turns out nothing needs pulling out. [[en/concepts/frequency-stacks|Frequency stacks]] use two things:

- `freq[x]`: how many times x currently appears.
- `groups[f]`: a stack of elements **in the order they reached frequency f**.

`push(x)`: raise `freq[x]` to f, then put x on top of `groups[f]`. An element pushed three times sits in `groups[1]`, `groups[2]` and `groups[3]`. `pop()`: take the top of `groups[maxFreq]` and decrement its `freq`; if that stack is now empty, `maxFreq` drops by 1.

Why is this correct? The copies in lower stacks are not stale: when x loses one occurrence and is down to frequency 2, the moment it reached frequency 2 is exactly what `groups[2]` recorded. Within one stack, the element that reached frequency f last is on top, and it is also the element whose latest occurrence is closest to the top of the stack, which is the tie rule. And `maxFreq` only needs to drop by 1: every element in stack f has a copy in stack f − 1, so stack f − 1 cannot be empty. Every operation is O(1). Another approach puts (frequency, push order) pairs into a max-heap, at O(log n) per operation.

### The shared template

```text
1. Write down the contract: which operations
   exist, which element must leave first.
2. Pick the storage underneath and an invariant
   that says where the next element to leave
   sits: top of outbox, front of the queue
   after rotating, a[head], top of groups[maxFreq].
3. Each operation does just enough to keep the
   invariant true; postpone expensive work
   until it is unavoidable.
4. Say whether a cost is worst case or amortized.
```

### Four problems, four invariants

| Problem | What is different |
|---|---|
| [[en/problems/implement-queue-using-stacks\|Implement Queue using Stacks]] | The anchor. Two stacks, `inbox` and `outbox`; pour only when `outbox` is empty. `pop` is O(n) worst case but amortized O(1). |
| [[en/problems/implement-stack-using-queues\|Implement Stack using Queues]] | The other direction. One queue, rotate n − 1 elements after each `push` so the new element reaches the front. `push` is O(n), with no amortized trick. |
| [[en/problems/design-circular-queue\|Design Circular Queue]] | A fixed array of k slots, `head` and `count`, indexes wrap with `% k`. Every operation O(1) worst case; `count` tells empty from full. |
| [[en/problems/maximum-frequency-stack\|Maximum Frequency Stack]] | Exit order by frequency, then by closeness to the top. One stack per frequency, keeping the copies in lower stacks; O(1) per operation. |

## Runnable example

Each file builds all four structures, then runs 22 cases on itself. Ten hand-written cases include `push` between `pop`s, checking that 1000 elements move exactly 1000 times, a frequency stack with ties, and a circular queue that is full, empty and of size k = 1. The other twelve run random operations (20,000 for the queue, 5000 for the stack from a queue, 3000 for the frequency stack) and compare every result with a simple model that serves as the answer key: a built-in array or deque, and for problem 895 a slow version that recounts frequencies on every `pop`. The end of the file counts the moves shown above.

Download [TypeScript](../code/neetcode-stack-queue-design/station.ts), [Python](../code/neetcode-stack-queue-design/station.py), [Go](../code/neetcode-stack-queue-design/station.go), [Java](../code/neetcode-stack-queue-design/station.java), [JavaScript](../code/neetcode-stack-queue-design/station.js), [PHP](../code/neetcode-stack-queue-design/station.php) or [Rust](../code/neetcode-stack-queue-design/station.rs). The tabs show only the anchor.

```ts
// 232. Implement Queue using Stacks (the anchor): two stacks, lazy transfer.
// inbox takes new elements; outbox holds them in exit order. Move only when outbox is empty.
class MyQueue {
  private inbox: number[] = [];
  private outbox: number[] = [];
  moves = 0; // how many times an element moved from inbox to outbox

  push(x: number): void {
    this.inbox.push(x);
  }

  pop(): number {
    this.refill();
    return this.outbox.pop()!;
  }

  peek(): number {
    this.refill();
    return this.outbox[this.outbox.length - 1];
  }

  empty(): boolean {
    return this.inbox.length === 0 && this.outbox.length === 0;
  }

  // Pouring inbox into outbox reverses the order: the earliest element ends up on top of outbox.
  private refill(): void {
    if (this.outbox.length > 0) return; // outbox not empty: don't move yet, or the order gets mixed
    while (this.inbox.length > 0) {
      this.outbox.push(this.inbox.pop()!);
      this.moves++;
    }
  }
}
```

```py
# 232. Implement Queue using Stacks (the anchor): two stacks, lazy transfer.
# inbox takes new elements; outbox holds them in exit order. Move only when outbox is empty.
class MyQueue:
    def __init__(self) -> None:
        self.inbox: list[int] = []
        self.outbox: list[int] = []
        self.moves = 0  # how many times an element moved from inbox to outbox

    def push(self, x: int) -> None:
        self.inbox.append(x)

    def pop(self) -> int:
        self._refill()
        return self.outbox.pop()

    def peek(self) -> int:
        self._refill()
        return self.outbox[-1]

    def empty(self) -> bool:
        return not self.inbox and not self.outbox

    # Pouring inbox into outbox reverses the order: the earliest element ends up on top of outbox.
    def _refill(self) -> None:
        if self.outbox:  # outbox not empty: don't move yet, or the order gets mixed
            return
        while self.inbox:
            self.outbox.append(self.inbox.pop())
            self.moves += 1
```

```go
// 232. Implement Queue using Stacks (the anchor): two stacks, lazy transfer.
// inbox takes new elements; outbox holds them in exit order. Move only when outbox is empty.
type MyQueue struct {
	inbox, outbox []int
	moves         int // how many times an element moved from inbox to outbox
}

func (q *MyQueue) Push(x int) {
	q.inbox = append(q.inbox, x)
}

func (q *MyQueue) Pop() int {
	q.refill()
	x := q.outbox[len(q.outbox)-1]
	q.outbox = q.outbox[:len(q.outbox)-1]
	return x
}

func (q *MyQueue) Peek() int {
	q.refill()
	return q.outbox[len(q.outbox)-1]
}

func (q *MyQueue) Empty() bool {
	return len(q.inbox) == 0 && len(q.outbox) == 0
}

// Pouring inbox into outbox reverses the order: the earliest element ends up on top of outbox.
func (q *MyQueue) refill() {
	if len(q.outbox) > 0 { // outbox not empty: don't move yet, or the order gets mixed
		return
	}
	for len(q.inbox) > 0 {
		last := len(q.inbox) - 1
		q.outbox = append(q.outbox, q.inbox[last])
		q.inbox = q.inbox[:last]
		q.moves++
	}
}
```

```java
// An int stack on a growable array, so ints are not boxed into Integer.
static final class IntStack {
    private int[] a = new int[8];
    private int size = 0;

    void push(int x) {
        if (size == a.length) a = java.util.Arrays.copyOf(a, size * 2);
        a[size++] = x;
    }
    int pop() { return a[--size]; }
    int peek() { return a[size - 1]; }
    boolean isEmpty() { return size == 0; }
}

// 232. Implement Queue using Stacks (the anchor): two stacks, lazy transfer.
// inbox takes new elements; outbox holds them in exit order. Move only when outbox is empty.
static class MyQueue {
    private final IntStack inbox = new IntStack();
    private final IntStack outbox = new IntStack();
    int moves = 0; // how many times an element moved from inbox to outbox

    public void push(int x) {
        inbox.push(x);
    }

    public int pop() {
        refill();
        return outbox.pop();
    }

    public int peek() {
        refill();
        return outbox.peek();
    }

    public boolean empty() {
        return inbox.isEmpty() && outbox.isEmpty();
    }

    // Pouring inbox into outbox reverses the order: the earliest element ends up on top of outbox.
    private void refill() {
        if (!outbox.isEmpty()) return; // outbox not empty: don't move yet, or the order gets mixed
        while (!inbox.isEmpty()) {
            outbox.push(inbox.pop());
            moves++;
        }
    }
}
```

```js
// 232. Implement Queue using Stacks (the anchor): two stacks, lazy transfer.
// inbox takes new elements; outbox holds them in exit order. Move only when outbox is empty.
class MyQueue {
  inbox = [];
  outbox = [];
  moves = 0; // how many times an element moved from inbox to outbox

  push(x) {
    this.inbox.push(x);
  }

  pop() {
    this.refill();
    return this.outbox.pop();
  }

  peek() {
    this.refill();
    return this.outbox[this.outbox.length - 1];
  }

  empty() {
    return this.inbox.length === 0 && this.outbox.length === 0;
  }

  // Pouring inbox into outbox reverses the order: the earliest element ends up on top of outbox.
  refill() {
    if (this.outbox.length > 0) return; // outbox not empty: don't move yet, or the order gets mixed
    while (this.inbox.length > 0) {
      this.outbox.push(this.inbox.pop());
      this.moves++;
    }
  }
}
```

```php
// 232. Implement Queue using Stacks (the anchor): two stacks, lazy transfer.
// inbox takes new elements; outbox holds them in exit order. Move only when outbox is empty.
class MyQueue
{
    private array $inbox = [];
    private array $outbox = [];
    public int $moves = 0; // how many times an element moved from inbox to outbox

    function push(int $x): void
    {
        $this->inbox[] = $x;
    }

    function pop(): int
    {
        $this->refill();
        return array_pop($this->outbox);
    }

    function peek(): int
    {
        $this->refill();
        return $this->outbox[count($this->outbox) - 1];
    }

    function empty(): bool
    {
        return !$this->inbox && !$this->outbox;
    }

    // Pouring inbox into outbox reverses the order: the earliest element ends up on top of outbox.
    private function refill(): void
    {
        if ($this->outbox) {
            return; // outbox not empty: don't move yet, or the order gets mixed
        }
        while ($this->inbox) {
            $this->outbox[] = array_pop($this->inbox);
            $this->moves++;
        }
    }
}
```

```rs
// 232. Implement Queue using Stacks (the anchor): two stacks, lazy transfer.
// inbox takes new elements; outbox holds them in exit order. Move only when outbox is empty.
#[derive(Default)]
struct MyQueue {
    inbox: Vec<i32>,
    outbox: Vec<i32>,
    moves: usize, // how many times an element moved from inbox to outbox
}

impl MyQueue {
    fn new() -> Self {
        Self::default()
    }

    fn push(&mut self, x: i32) {
        self.inbox.push(x);
    }

    fn pop(&mut self) -> i32 {
        self.refill();
        self.outbox.pop().unwrap()
    }

    fn peek(&mut self) -> i32 {
        self.refill();
        *self.outbox.last().unwrap()
    }

    fn empty(&self) -> bool {
        self.inbox.is_empty() && self.outbox.is_empty()
    }

    // Pouring inbox into outbox reverses the order: the earliest element ends up on top of outbox.
    fn refill(&mut self) {
        if !self.outbox.is_empty() {
            return; // outbox not empty: don't move yet, or the order gets mixed
        }
        while let Some(x) = self.inbox.pop() {
            self.outbox.push(x);
            self.moves += 1;
        }
    }
}
```

```text
$ node station.ts
2000 push then 2000 pop, moving on every push: 3998000 moves
2000 push then 2000 pop, lazy transfer when outbox is empty: 2000 moves
22/22 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

Python, Go, Java, JavaScript, PHP and Rust print exactly these three lines.

## Misconceptions and common traps

- **"A two-stack queue pours back and forth on every operation."** Pour only when `outbox` is empty, and never pour back. Each element moves once, so n operations cost O(n) in total.
- **Pouring while `outbox` still has elements.** Newer elements land on top of older ones, and `pop` returns them out of order. I removed the empty-`outbox` check in a copy of the TypeScript file: 3 of the 22 cases failed, including the case with `push` between `pop`s.
- **Mixing up amortized O(1) with O(1) every time.** A single `pop` can still cost O(n). For a system that needs even latency on every operation, that is a real difference.
- **A queue built on Python's `list.pop(0)` or JavaScript's `array.shift()`.** The Python docs state plainly that `pop(0)` on a list costs O(n) because the data has to move; use `collections.deque`. Taking the front of a JavaScript array also shifts the remaining elements, by its semantics; a ring buffer or a `head` index avoids that.
- **A ring buffer that only remembers `head` and `tail`.** Empty and full both have `head == tail`. Keep `count`, leave one slot empty, or add a flag.
- **Stepping an index back with `(tail − 1) % k`.** When `tail` is 0, the result is −1 in JavaScript, Java, Go and PHP; with Rust's `usize` the subtraction overflows and panics in a debug build. Write `(tail − 1 + k) % k`, or compute from `head + count − 1` as above, which is never negative when the queue has elements.
- **Frequency stacks: removing the element from the lower stacks on pop.** Not needed, and doing it is wrong: the copies in lower stacks are exactly the information later pops rely on.
- **PHP: `SplQueue::top()` is not the front of the queue.** `SplQueue` extends a doubly linked list; `top()` looks at the **back**, and `bottom()` is the front.
- **Java: `Queue<Integer>.poll()` on an empty queue returns `null`.** Assigning it to an `int` throws a `NullPointerException` when unboxing. The problem promises no `pop` on an empty queue, but real code has to check.

## Self-check questions

> [!question]- Two-stack queue: push 1, push 2, pop, push 3, pop, pop. What does each pop return, and how many moves happen in total?
> The first pop finds `outbox` empty, so it moves 1 and 2 and returns 1. Push 3 goes into `inbox`. The second pop takes 2 from `outbox` with no moves. The third pop finds `outbox` empty, moves 3 and returns 3. The results are 1, 2, 3, with 3 moves in total.

> [!question]- Why must you not pour `inbox` into `outbox` while `outbox` still has elements?
> Every element in `outbox` joined the queue before every element in `inbox`. Pouring more puts newer elements on top of `outbox`, and they come out before older ones.

> [!question]- A ring buffer with k = 4 has `head = 3` and `count = 2`. Which slots hold the front and the rear, and which slot does the next `enQueue` write to?
> The front is in slot 3, the rear in slot (3 + 2 − 1) % 4 = 0, and the next add writes to slot (3 + 2) % 4 = 1.

> [!question]- Frequency stacks: push 4, 4, 6, 4, 6, then pop four times. What comes out?
> The stacks are `groups[1] = [4, 6]`, `groups[2] = [4, 6]`, `groups[3] = [4]`. The pops return 4 (frequency 3), 6 (tied at frequency 2, 6 is closer to the top), 4, then 6.

> [!question]- The stack from a queue has an O(n) `push`. Can you move that cost to `pop`, and when should you?
> Yes: `push` only adds at the back, and `pop` rotates n − 1 elements to the back to reach the last one. Pick this when pushes far outnumber pops; rotate on `push` when `pop` and `top` are called often.

## References

- LeetCode: [232. Implement Queue using Stacks](https://leetcode.com/problems/implement-queue-using-stacks/), [225. Implement Stack using Queues](https://leetcode.com/problems/implement-stack-using-queues/), [622. Design Circular Queue](https://leetcode.com/problems/design-circular-queue/), [895. Maximum Frequency Stack](https://leetcode.com/problems/maximum-frequency-stack/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (problem list and groups)
- Cormen, Leiserson, Rivest, Stein, *Introduction to Algorithms*: section 10.1 (stacks, queues on a circular array, exercises building a queue from two stacks and the reverse) and the amortized analysis chapter (chapter 17 in the 3rd edition, chapter 16 in the 4th)
- Python docs, [`collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque): why `list.pop(0)` costs O(n)
- Rust docs, [`VecDeque`](https://doc.rust-lang.org/std/collections/struct.VecDeque.html): a deque on a growable ring buffer
- Java docs, [`ArrayDeque`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html), and PHP, [`SplQueue`](https://www.php.net/manual/en/class.splqueue.php)
