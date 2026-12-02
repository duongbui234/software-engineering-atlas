---
title: "Single-Threaded CPU"
description: "Simulate a CPU with an arrival pointer and a min-heap keyed by duration and original index."
date: 2026-12-02
tags: [algorithms, neetcode, heap]
type: problem
level: intermediate
draft: false
lc: 1834
lang: en
sources:
  - https://leetcode.com/problems/single-threaded-cpu/
  - https://docs.python.org/3/library/heapq.html
  - https://pkg.go.dev/container/heap
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html
  - https://www.php.net/manual/en/class.splpriorityqueue.php
  - https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER
---

> [!tldr] Quick read
> - Sort jobs by arrival so a pointer admits each job to the waiting queue exactly once.
> - Among jobs that have arrived, a min-heap orders them by `(duration, original index)`.
> - The CPU finishes the job it started. When nothing is waiting, jump the clock to the next arrival.
> - Time is O(n log n) and space is O(n). The accumulated clock needs a 64-bit integer in Java, Go, and Rust.

> [!info] Context
> LeetCode 1834 belongs to [[en/posts/2026-11-24-neetcode-two-heaps|station SRCH-04 (Two Heaps and Scheduling)]] on the NeetCode Line: Search and Heaps. I trace a CPU that processes one job at a time. You only need to know how to scan an array and find its minimum.

> [!abstract]- Quick glossary for this post (click to open)
> - **Arrival time** is the first instant a job is eligible to run.
> - **Non-preemptive** means a job keeps the CPU until it finishes once it has started.
> - A [[en/concepts/priority-queue|priority queue]] selects jobs by a priority key. A min-heap exposes the smallest key first.

## Picture it first: one printer at a shop

Each customer brings a stack of papers. The operator can see only customers who have arrived and prints the quickest stack among them. Someone may arrive while the machine is running, but they wait until the printer finishes.

| Everyday life | Concept |
|---|---|
| Ticket records when the customer arrives | When a job can join the waiting queue |
| Quickest stack, smaller ticket number on a tie | The key `(duration, original index)` |
| Shop stays quiet until the next customer walks in | Jump the clock to the next event |

## The problem: which order will the CPU run?

There are between 1 and 100,000 jobs. Job `i` has an integer arrival time and duration, both in `1..10⁹`. Whenever the CPU is free, pick the shortest available job, breaking ties by the smallest original index. A job runs to completion once started. Return the original indices in the order the jobs start. [Original LeetCode problem](https://leetcode.com/problems/single-threaded-cpu/)

For `[[8,2],[1,3],[1,3],[4,1],[3,4]]`, the result is `[1,3,2,0,4]`. At time 1, two jobs take 3 units, so job 1 wins. Job 4 arrives at time 3 while the CPU is busy. At time 4, job 3 has just arrived and needs only 1 unit, so it gets picked immediately. At time 8, job 0 has just arrived and takes 2 units, so it runs ahead of job 4.

## How it works

### Scan all jobs at each decision

Scan in original index order, skipping finished jobs. Among the jobs that have arrived, keep the shortest. On equal durations, keep the one encountered first, which has the smaller index. If none are ready, jump to the earliest remaining arrival. There are n choices and at most n idle jumps, and each iteration scans n slots. This is O(n²) time and O(n) space for completion markers and the result.

### Use a pointer for arrivals and a heap for execution order

1. Attach the original index to each job and sort a copy by arrival. The pointer `next` marks the first job that has yet to enter the heap.
2. If the heap is empty, set `now = max(now, arrivals[next].enqueue)`. This keeps the clock unchanged when the next job arrived while the CPU was busy.
3. Push **every** job whose arrival time is ≤ `now` into the heap, keyed by `(duration, index)`.
4. Pop the root, record its index, and add its duration to the clock. Repeat until n jobs have been recorded.

```mermaid
flowchart TB
  A["Time 1: jobs 1 and 2"] --> B["Both take 3<br/>Pick job 1"]
  B --> C["Time 4: admit jobs 4 and 3"]
  C --> D["Job 3 is shortest<br/>Run until time 5"]
```

After admission, the heap contains exactly the unprocessed jobs whose arrival time is ≤ `now`. The pointer has crossed the entire eligible prefix, and each pop removes exactly one job. With this invariant, the root is the required choice. If no jobs are ready, nothing can change the decision before the earliest remaining arrival. Jumping over that idle time keeps the schedule intact. Any jobs that arrive during a run can enter the heap when the CPU finishes.

Sorting costs O(n log n). Each job enters and leaves the heap once, so total time is O(n log n) and space is O(n) for the copy, heap, and result. In a Node measurement on 2,000 jobs arriving together at time 1 with durations descending from 2,000 to 1, the scan read 4,002,000 slots. The heap version pushed 2,000 items and popped 2,000. These heap counts exclude sorting, and each heap operation may still move through O(log n) levels.

## Runnable example

Each file runs both simulations over six cases, including simultaneous arrivals, an arrival at the exact release time, a long idle interval, and a clock value outside the 32-bit range.

[TypeScript](../code/neetcode-single-threaded-cpu/solution.ts) · [Python](../code/neetcode-single-threaded-cpu/solution.py) · [Go](../code/neetcode-single-threaded-cpu/solution.go) · [Java](../code/neetcode-single-threaded-cpu/solution.java) · [JavaScript](../code/neetcode-single-threaded-cpu/solution.js) · [PHP](../code/neetcode-single-threaded-cpu/solution.php) · [Rust](../code/neetcode-single-threaded-cpu/solution.rs)

```ts
import { deepStrictEqual } from "node:assert/strict"

class MinHeap<T> {
  private data: T[] = []
  private before: (a: T, b: T) => boolean

  constructor(before: (a: T, b: T) => boolean) {
    this.before = before
  }

  peek(): T | undefined {
    return this.data[0]
  }

  push(value: T): void {
    const a = this.data
    let i = a.length
    a.push(value)
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2)
      if (!this.before(a[i], a[parent])) break
      ;[a[i], a[parent]] = [a[parent], a[i]]
      i = parent
    }
  }

  pop(): T {
    const a = this.data
    const first = a[0]
    const last = a.pop()!
    if (a.length === 0) return first
    a[0] = last
    let i = 0
    while (2 * i + 1 < a.length) {
      const left = 2 * i + 1
      const right = left + 1
      const child = right < a.length && this.before(a[right], a[left]) ? right : left
      if (!this.before(a[child], a[i])) break
      ;[a[i], a[child]] = [a[child], a[i]]
      i = child
    }
    return first
  }
}

type Task = [enqueue: number, duration: number]

function scanOrder(tasks: Task[]): number[] {
  const done = new Set<number>()
  const order = []
  let now = 0
  while (order.length < tasks.length) {
    let best = -1
    let nextArrival = Infinity
    for (let id = 0; id < tasks.length; id++) {
      if (done.has(id)) continue
      const [enqueue, duration] = tasks[id]
      if (enqueue > now) {
        nextArrival = Math.min(nextArrival, enqueue)
      } else if (best < 0 || duration < tasks[best][1]) {
        best = id
      }
    }
    if (best < 0) {
      now = nextArrival
      continue
    }
    now += tasks[best][1]
    done.add(best)
    order.push(best)
  }
  return order
}

function heapOrder(tasks: Task[]): number[] {
  const arrivals = tasks.map(([enqueue, duration], id) => ({ enqueue, duration, id }))
  arrivals.sort((a, b) => a.enqueue - b.enqueue)
  const ready = new MinHeap<(typeof arrivals)[number]>(
    (a, b) => a.duration < b.duration || (a.duration === b.duration && a.id < b.id),
  )
  const order = []
  let now = 0
  let next = 0
  while (order.length < tasks.length) {
    if (ready.peek() === undefined) now = Math.max(now, arrivals[next].enqueue)
    while (next < arrivals.length && arrivals[next].enqueue <= now) {
      ready.push(arrivals[next++])
    }
    const task = ready.pop()
    order.push(task.id)
    now += task.duration
  }
  return order
}

const cases: [Task[], number[]][] = [
  [[[4, 6]], [0]],
  [
    [
      [8, 2],
      [1, 3],
      [1, 3],
      [4, 1],
      [3, 4],
    ],
    [1, 3, 2, 0, 4],
  ],
  [
    [
      [2, 5],
      [3, 1],
      [7, 1],
      [1, 1],
    ],
    [3, 0, 1, 2],
  ],
  [
    [
      [50, 1],
      [1, 1],
      [20, 2],
    ],
    [1, 2, 0],
  ],
  [
    [
      [1, 1_000_000_000],
      [2, 1_000_000_000],
      [3, 1_000_000_000],
      [1_000_000_000, 1],
    ],
    [0, 3, 1, 2],
  ],
  [
    [
      [6, 4],
      [6, 2],
      [6, 2],
      [6, 1],
    ],
    [3, 1, 2, 0],
  ],
]

for (const [tasks, expected] of cases) {
  deepStrictEqual(scanOrder(tasks), expected)
  deepStrictEqual(heapOrder(tasks), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```py
from heapq import heappop, heappush
from math import inf


def scan_order(tasks):
    done = set()
    order = []
    now = 0
    while len(order) < len(tasks):
        best = None
        next_arrival = inf
        for task_id, (enqueue, duration) in enumerate(tasks):
            if task_id in done:
                continue
            if enqueue > now:
                next_arrival = min(next_arrival, enqueue)
            elif best is None or duration < tasks[best][1]:
                best = task_id
        if best is None:
            now = next_arrival
            continue
        now += tasks[best][1]
        done.add(best)
        order.append(best)
    return order


def heap_order(tasks):
    arrivals = sorted((enqueue, duration, task_id)
                      for task_id, (enqueue, duration) in enumerate(tasks))
    ready = []
    order = []
    now = next_task = 0
    while len(order) < len(tasks):
        if not ready:
            now = max(now, arrivals[next_task][0])
        while next_task < len(arrivals) and arrivals[next_task][0] <= now:
            _, duration, task_id = arrivals[next_task]
            heappush(ready, (duration, task_id))
            next_task += 1
        duration, task_id = heappop(ready)
        order.append(task_id)
        now += duration
    return order


cases = [
    ([(4, 6)], [0]),
    ([(8, 2), (1, 3), (1, 3), (4, 1), (3, 4)], [1, 3, 2, 0, 4]),
    ([(2, 5), (3, 1), (7, 1), (1, 1)], [3, 0, 1, 2]),
    ([(50, 1), (1, 1), (20, 2)], [1, 2, 0]),
    ([(1, 10**9), (2, 10**9), (3, 10**9), (10**9, 1)], [0, 3, 1, 2]),
    ([(6, 4), (6, 2), (6, 2), (6, 1)], [3, 1, 2, 0]),
]
for tasks, expected in cases:
    assert scan_order(tasks) == expected
    assert heap_order(tasks) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"container/heap"
	"fmt"
	"math"
	"slices"
	"sort"
)

type item struct {
	time int64
	id   int
}

type minHeap []item

func (h minHeap) Len() int      { return len(h) }
func (h minHeap) Swap(i, j int) { h[i], h[j] = h[j], h[i] }
func (h minHeap) Less(i, j int) bool {
	a, b := h[i], h[j]
	return a.time < b.time || (a.time == b.time && a.id < b.id)
}
func (h *minHeap) Push(x any) { *h = append(*h, x.(item)) }
func (h *minHeap) Pop() any {
	last := len(*h) - 1
	x := (*h)[last]
	*h = (*h)[:last]
	return x
}

type task [2]int64

func scanOrder(tasks []task) []int {
	done := make([]bool, len(tasks))
	order := make([]int, 0, len(tasks))
	var now int64
	for len(order) < len(tasks) {
		best := -1
		nextArrival := int64(math.MaxInt64)
		for id, t := range tasks {
			if done[id] {
				continue
			}
			if t[0] > now {
				nextArrival = min(nextArrival, t[0])
			} else if best < 0 || t[1] < tasks[best][1] {
				best = id
			}
		}
		if best < 0 {
			now = nextArrival
			continue
		}
		now += tasks[best][1]
		done[best] = true
		order = append(order, best)
	}
	return order
}

func heapOrder(tasks []task) []int {
	arrivals := make([]item, len(tasks))
	for id, t := range tasks {
		arrivals[id] = item{time: t[0], id: id}
	}
	sort.Slice(arrivals, func(i, j int) bool { return arrivals[i].time < arrivals[j].time })

	ready := &minHeap{}
	order := make([]int, 0, len(tasks))
	var now int64
	next := 0
	for len(order) < len(tasks) {
		if ready.Len() == 0 {
			now = max(now, arrivals[next].time)
		}
		for next < len(arrivals) && arrivals[next].time <= now {
			id := arrivals[next].id
			heap.Push(ready, item{time: tasks[id][1], id: id})
			next++
		}
		current := heap.Pop(ready).(item)
		order = append(order, current.id)
		now += current.time
	}
	return order
}

func main() {
	cases := []struct {
		tasks []task
		want  []int
	}{
		{[]task{{4, 6}}, []int{0}},
		{[]task{{8, 2}, {1, 3}, {1, 3}, {4, 1}, {3, 4}}, []int{1, 3, 2, 0, 4}},
		{[]task{{2, 5}, {3, 1}, {7, 1}, {1, 1}}, []int{3, 0, 1, 2}},
		{[]task{{50, 1}, {1, 1}, {20, 2}}, []int{1, 2, 0}},
		{[]task{{1, 1_000_000_000}, {2, 1_000_000_000}, {3, 1_000_000_000}, {1_000_000_000, 1}}, []int{0, 3, 1, 2}},
		{[]task{{6, 4}, {6, 2}, {6, 2}, {6, 1}}, []int{3, 1, 2, 0}},
	}
	for _, c := range cases {
		if !slices.Equal(scanOrder(c.tasks), c.want) || !slices.Equal(heapOrder(c.tasks), c.want) {
			panic("Kết quả sai")
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.Arrays;
import java.util.Comparator;
import java.util.PriorityQueue;

class Main {
    record Task(int enqueue, int duration, int id) {}
    record Case(int[][] tasks, int[] want) {}

    static int[] scanOrder(int[][] tasks) {
        var done = new boolean[tasks.length];
        var order = new int[tasks.length];
        long now = 0;
        int count = 0;
        while (count < tasks.length) {
            int best = -1;
            long nextArrival = Long.MAX_VALUE;
            for (int id = 0; id < tasks.length; id++) {
                if (done[id]) continue;
                if (tasks[id][0] > now) {
                    nextArrival = Math.min(nextArrival, tasks[id][0]);
                } else if (best < 0 || tasks[id][1] < tasks[best][1]) {
                    best = id;
                }
            }
            if (best < 0) {
                now = nextArrival;
                continue;
            }
            done[best] = true;
            order[count++] = best;
            now += tasks[best][1];
        }
        return order;
    }

    static int[] heapOrder(int[][] tasks) {
        var arrivals = new Task[tasks.length];
        for (int id = 0; id < tasks.length; id++) {
            arrivals[id] = new Task(tasks[id][0], tasks[id][1], id);
        }
        Arrays.sort(arrivals, Comparator.comparingInt(Task::enqueue));
        var ready = new PriorityQueue<>(
            Comparator.comparingInt(Task::duration).thenComparingInt(Task::id)
        );
        var order = new int[tasks.length];
        long now = 0;
        int next = 0;
        for (int i = 0; i < tasks.length; i++) {
            if (ready.isEmpty()) now = Math.max(now, arrivals[next].enqueue());
            while (next < arrivals.length && arrivals[next].enqueue() <= now) {
                ready.add(arrivals[next++]);
            }
            Task task = ready.remove();
            order[i] = task.id();
            now += task.duration();
        }
        return order;
    }

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[][]{{4, 6}}, new int[]{0}),
            new Case(new int[][]{{8, 2}, {1, 3}, {1, 3}, {4, 1}, {3, 4}}, new int[]{1, 3, 2, 0, 4}),
            new Case(new int[][]{{2, 5}, {3, 1}, {7, 1}, {1, 1}}, new int[]{3, 0, 1, 2}),
            new Case(new int[][]{{50, 1}, {1, 1}, {20, 2}}, new int[]{1, 2, 0}),
            new Case(new int[][]{{1, 1_000_000_000}, {2, 1_000_000_000}, {3, 1_000_000_000}, {1_000_000_000, 1}},
                new int[]{0, 3, 1, 2}),
            new Case(new int[][]{{6, 4}, {6, 2}, {6, 2}, {6, 1}}, new int[]{3, 1, 2, 0})
        };
        for (Case c : cases) {
            if (!Arrays.equals(scanOrder(c.tasks()), c.want()) ||
                !Arrays.equals(heapOrder(c.tasks()), c.want())) {
                throw new IllegalStateException("Kết quả sai");
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import { deepStrictEqual } from "node:assert/strict"

class MinHeap {
  data = []
  before

  constructor(before) {
    this.before = before
  }

  peek() {
    return this.data[0]
  }

  push(value) {
    const a = this.data
    let i = a.length
    a.push(value)
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2)
      if (!this.before(a[i], a[parent])) break
      ;[a[i], a[parent]] = [a[parent], a[i]]
      i = parent
    }
  }

  pop() {
    const a = this.data
    const first = a[0]
    const last = a.pop()
    if (a.length === 0) return first
    a[0] = last
    let i = 0
    while (2 * i + 1 < a.length) {
      const left = 2 * i + 1
      const right = left + 1
      const child = right < a.length && this.before(a[right], a[left]) ? right : left
      if (!this.before(a[child], a[i])) break
      ;[a[i], a[child]] = [a[child], a[i]]
      i = child
    }
    return first
  }
}

function scanOrder(tasks) {
  const done = new Set()
  const order = []
  let now = 0
  while (order.length < tasks.length) {
    let best = -1
    let nextArrival = Infinity
    for (let id = 0; id < tasks.length; id++) {
      if (done.has(id)) continue
      const [enqueue, duration] = tasks[id]
      if (enqueue > now) {
        nextArrival = Math.min(nextArrival, enqueue)
      } else if (best < 0 || duration < tasks[best][1]) {
        best = id
      }
    }
    if (best < 0) {
      now = nextArrival
      continue
    }
    now += tasks[best][1]
    done.add(best)
    order.push(best)
  }
  return order
}

function heapOrder(tasks) {
  const arrivals = tasks.map(([enqueue, duration], id) => ({ enqueue, duration, id }))
  arrivals.sort((a, b) => a.enqueue - b.enqueue)
  const ready = new MinHeap(
    (a, b) => a.duration < b.duration || (a.duration === b.duration && a.id < b.id),
  )
  const order = []
  let now = 0
  let next = 0
  while (order.length < tasks.length) {
    if (ready.peek() === undefined) now = Math.max(now, arrivals[next].enqueue)
    while (next < arrivals.length && arrivals[next].enqueue <= now) {
      ready.push(arrivals[next++])
    }
    const task = ready.pop()
    order.push(task.id)
    now += task.duration
  }
  return order
}

const cases = [
  [[[4, 6]], [0]],
  [
    [
      [8, 2],
      [1, 3],
      [1, 3],
      [4, 1],
      [3, 4],
    ],
    [1, 3, 2, 0, 4],
  ],
  [
    [
      [2, 5],
      [3, 1],
      [7, 1],
      [1, 1],
    ],
    [3, 0, 1, 2],
  ],
  [
    [
      [50, 1],
      [1, 1],
      [20, 2],
    ],
    [1, 2, 0],
  ],
  [
    [
      [1, 1_000_000_000],
      [2, 1_000_000_000],
      [3, 1_000_000_000],
      [1_000_000_000, 1],
    ],
    [0, 3, 1, 2],
  ],
  [
    [
      [6, 4],
      [6, 2],
      [6, 2],
      [6, 1],
    ],
    [3, 1, 2, 0],
  ],
]

for (const [tasks, expected] of cases) {
  deepStrictEqual(scanOrder(tasks), expected)
  deepStrictEqual(heapOrder(tasks), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```php
<?php
declare(strict_types=1);

function scanOrder(array $tasks): array {
    $done = array_fill(0, count($tasks), false);
    $order = [];
    $now = 0;
    while (count($order) < count($tasks)) {
        $best = -1;
        $nextArrival = PHP_INT_MAX;
        foreach ($tasks as $id => [$enqueue, $duration]) {
            if ($done[$id]) continue;
            if ($enqueue > $now) {
                $nextArrival = min($nextArrival, $enqueue);
            } elseif ($best < 0 || $duration < $tasks[$best][1]) {
                $best = $id;
            }
        }
        if ($best < 0) {
            $now = $nextArrival;
            continue;
        }
        $now += $tasks[$best][1];
        $done[$best] = true;
        $order[] = $best;
    }
    return $order;
}

class ReadyTasks extends SplPriorityQueue {
    public function compare(mixed $a, mixed $b): int {
        return ($b[0] <=> $a[0]) ?: ($b[1] <=> $a[1]);
    }
}

function heapOrder(array $tasks): array {
    $arrivals = [];
    foreach ($tasks as $id => [$enqueue, $duration]) {
        $arrivals[] = [$enqueue, $duration, $id];
    }
    usort($arrivals, fn ($a, $b) => $a[0] <=> $b[0]);
    $ready = new ReadyTasks();
    $order = [];
    $now = $next = 0;
    while (count($order) < count($tasks)) {
        if ($ready->isEmpty()) $now = max($now, $arrivals[$next][0]);
        while ($next < count($arrivals) && $arrivals[$next][0] <= $now) {
            [, $duration, $id] = $arrivals[$next++];
            $ready->insert([$duration, $id], [$duration, $id]);
        }
        [$duration, $id] = $ready->extract();
        $order[] = $id;
        $now += $duration;
    }
    return $order;
}

$cases = [
    [[[4, 6]], [0]],
    [[[8, 2], [1, 3], [1, 3], [4, 1], [3, 4]], [1, 3, 2, 0, 4]],
    [[[2, 5], [3, 1], [7, 1], [1, 1]], [3, 0, 1, 2]],
    [[[50, 1], [1, 1], [20, 2]], [1, 2, 0]],
    [[[1, 1_000_000_000], [2, 1_000_000_000], [3, 1_000_000_000], [1_000_000_000, 1]], [0, 3, 1, 2]],
    [[[6, 4], [6, 2], [6, 2], [6, 1]], [3, 1, 2, 0]],
];
foreach ($cases as [$tasks, $expected]) {
    if (scanOrder($tasks) !== $expected || heapOrder($tasks) !== $expected) {
        throw new RuntimeException("Kết quả sai");
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn scan_order(tasks: &[[i64; 2]]) -> Vec<usize> {
    let mut done = vec![false; tasks.len()];
    let mut order = Vec::with_capacity(tasks.len());
    let mut now = 0;
    while order.len() < tasks.len() {
        let mut best: Option<usize> = None;
        let mut next_arrival = i64::MAX;
        for (id, &[enqueue, duration]) in tasks.iter().enumerate() {
            if done[id] {
                continue;
            }
            if enqueue > now {
                next_arrival = next_arrival.min(enqueue);
            } else if best.is_none_or(|current| duration < tasks[current][1]) {
                best = Some(id);
            }
        }
        let Some(id) = best else {
            now = next_arrival;
            continue;
        };
        now += tasks[id][1];
        done[id] = true;
        order.push(id);
    }
    order
}

fn heap_order(tasks: &[[i64; 2]]) -> Vec<usize> {
    let mut arrivals: Vec<_> = tasks.iter().enumerate().collect();
    arrivals.sort_unstable_by_key(|&(_, task)| task[0]);
    let mut ready = BinaryHeap::new();
    let mut order = Vec::with_capacity(tasks.len());
    let mut now = 0;
    let mut next = 0;
    while order.len() < tasks.len() {
        if ready.is_empty() {
            now = now.max(arrivals[next].1[0]);
        }
        while next < arrivals.len() && arrivals[next].1[0] <= now {
            let (id, &[_, duration]) = arrivals[next];
            ready.push(Reverse((duration, id)));
            next += 1;
        }
        let Reverse((duration, id)) = ready.pop().unwrap();
        order.push(id);
        now += duration;
    }
    order
}

fn main() {
    let cases = [
        (vec![[4, 6]], vec![0]),
        (
            vec![[8, 2], [1, 3], [1, 3], [4, 1], [3, 4]],
            vec![1, 3, 2, 0, 4],
        ),
        (vec![[2, 5], [3, 1], [7, 1], [1, 1]], vec![3, 0, 1, 2]),
        (vec![[50, 1], [1, 1], [20, 2]], vec![1, 2, 0]),
        (
            vec![
                [1, 1_000_000_000],
                [2, 1_000_000_000],
                [3, 1_000_000_000],
                [1_000_000_000, 1],
            ],
            vec![0, 3, 1, 2],
        ),
        (vec![[6, 4], [6, 2], [6, 2], [6, 1]], vec![3, 1, 2, 0]),
    ];
    for (tasks, expected) in &cases {
        assert_eq!(scan_order(tasks), *expected);
        assert_eq!(heap_order(tasks), *expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

Output from each language.

```text
6/6 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Compare durations after filtering by arrival. Sorting all jobs by duration could run a future job too early.
- Use `enqueue <= now`. A job arriving exactly as the CPU finishes can compete immediately. Admitting one job instead of the whole eligible prefix can miss a shorter candidate.
- The loop runs each job to completion. Applying it to a scheduler that can preempt a running job gives a different schedule.
- The finish time can reach `10⁹ + n × 10⁹`. Use `long` in Java, `int64` in Go, `i64` in Rust, and 64-bit PHP. TypeScript and JavaScript `number` can represent every integer exactly within this bound. Avoid bitwise operators that coerce the clock to a 32-bit integer.
- Python's `heapq` and Rust's `Reverse` use tuple field order. Java chains the comparator with `thenComparingInt`, and Go implements the same order in `Less`. PHP's `SplPriorityQueue` is a max-heap, so reverse both comparisons. Insertion order cannot handle tied durations.

## Self-check questions

> [!question]- Two jobs take 3 units each. Job 2 arrives before job 1. Which runs first?
> If both are ready when the CPU chooses, job 1 goes first. If job 2 started before job 1 arrived, it runs to completion.

> [!question]- The heap is empty at time 12 and the next unadmitted job arrived at time 9. Where does the clock move?
> It stays at 12. Then admit every job that arrived at or before time 12.

## References

- [LeetCode 1834 — Single-Threaded CPU](https://leetcode.com/problems/single-threaded-cpu/)
- [Python heapq](https://docs.python.org/3/library/heapq.html) · [Go container/heap](https://pkg.go.dev/container/heap) · [Java PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
- [PHP SplPriorityQueue](https://www.php.net/manual/en/class.splpriorityqueue.php) · [Rust BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html) · [JavaScript Number.MAX_SAFE_INTEGER](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER)
