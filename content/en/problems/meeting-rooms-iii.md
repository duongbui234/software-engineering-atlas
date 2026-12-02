---
title: "Meeting Rooms III"
description: "Pair two min-heaps to select the correct free room or delay a booking when every room is busy."
date: 2026-12-02
tags: [algorithms, neetcode, heap]
type: problem
level: advanced
draft: false
lc: 2402
lang: en
sources:
  - https://leetcode.com/problems/meeting-rooms-iii/
  - https://docs.python.org/3/library/heapq.html
  - https://pkg.go.dev/container/heap
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html
  - https://www.php.net/manual/en/class.splpriorityqueue.php
  - https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER
---

> [!tldr] Quick read
> - Sort meetings by their **original** start times to honor the order in which they wait.
> - One min-heap holds available room numbers. The other holds pairs of `(scheduled finish time, room number)`.
> - Release every room that finishes at or before the original start. If all rooms are busy, take the one that frees first and keep the original duration.
> - Delays can drive the clock beyond the 32-bit integer limit. Break a tie in the meeting counts by the smaller room number.

> [!info] Context
> LeetCode 2402 belongs to [[en/posts/2026-11-24-neetcode-two-heaps|station SRCH-04 (Two Heaps and Scheduling)]] on the NeetCode Line: Search and Heaps. This problem simulates a meeting room booking desk. You only need arrays, sorting, and a way to select the smallest value.

> [!abstract]- Quick glossary for this post (click to open)
> - A **half-open interval** `[s,e)` holds a room from time `s` until just before `e`. The room can already be reused at `e`.
> - The **original start time** is when a meeting requests a room. It stays fixed even if the meeting is delayed.
> - A [[en/concepts/heap|min-heap]] exposes its smallest key at the root, even as the order changes after each meeting.

## Picture it first: two trays at the booking desk

The first tray holds keys to empty rooms, with the smallest room number on top. The second holds cards with the next time each reserved room will be free. When a request arrives, the receptionist checks which rooms are free by then and picks the key with the smallest number.

| Everyday life | Concept |
|---|---|
| Stack of requests ordered by requested time | List sorted by original start time |
| Key tray | Heap ordered by free room number |
| Tray for the cards with release times | Heap ordered by `(finish time, room number)` |
| Pencil in a new booking after the existing one | Move the start time and preserve duration |

## The problem: which room holds the most meetings?

There are n rooms numbered from 0 through n − 1, with `1 ≤ n ≤ 100`. The input contains 1 to 100,000 meetings with `0 ≤ start < end ≤ 500000` and distinct original starts. Earlier requests go first. If a room is free, choose the lowest-numbered one. If every room is busy, book the first one to free up, using the lower room number for simultaneous releases. A delayed meeting retains duration `end − start`. Return the room with the most meetings and choose the lower room number on a tie. [Original LeetCode problem](https://leetcode.com/problems/meeting-rooms-iii/)

With 2 rooms and original requests `[[0,13],[3,6],[4,11],[5,18]]`, I get this schedule.

| Original interval | Room | Actual interval |
|---|---|---|
| `[0,13)` | 0 | `[0,13)` |
| `[3,6)` | 1 | `[3,6)` |
| `[4,11)` | 1 | `[6,13)` |
| `[5,18)` | 0 | `[13,26)` |

Both rooms are booked until time 13 when the last request is considered, so room 0 gets it. Each room holds two meetings, and the answer is 0.

## How it works

### Scan each room's clock

Sort the m meetings by original start time. Let `finish[room]` be the end of that room's scheduled bookings. For each meeting, visit rooms in ascending order and take the first with `finish[room] <= start`. If the scan finds none, use the room with the smallest `finish`, replacing the candidate only on a **strictly earlier** finish to handle ties. Set `finish = max(start, finish) + (end - start)` and increment the count. The cost is O(m log m + mn) time and O(m + n) space when copying the input before sorting.

### Two heaps for two different priority rules

Order `free` by room number and `busy` by `(finish, room)`. Initially all rooms are in `free`. For each meeting in original start order:

1. Move every entry with `finish <= start` from `busy` to `free`. Move them all so the smallest free room number is at the root.
2. If `free` contains a room, take it and keep the meeting's requested finish time.
3. If `free` is empty, pop `busy` and use the old `finish` as the actual start. The new finish is `finish + (end - start)`.
4. Push the room and its new finish time into `busy` and increment the room's count.

```mermaid
flowchart TB
  A["Request: time 5 to 18"] --> B["Both rooms booked<br/>until time 13"]
  B --> C["Same release, take room 0"]
  C --> D["Keep duration 13<br/>Book until time 26"]
```

Before choosing, each room has exactly one state. Rooms free at the original start are in `free`. Entries in `busy` hold the time each room is available after all its assigned meetings, including the ones yet to start. If no room is free, the root of `busy` gives the earliest release and the smallest room number at that time. Booking a future slot is safe because every request with an earlier original start has already been handled. A later request sees the updated schedule and cannot jump the line. Finally, scan the counts in ascending room order and update the answer only when the count increases.

Sorting costs O(m log m). Heap setup costs O(n) in the examples because room numbers are inserted in ascending order or built directly. Each meeting creates one entry in `busy` and that entry is popped at most once. Together the heaps contain n rooms. Total time is O(m log m + m log(n + 1) + n), with O(m + n) space including the sorted copy and O(n) scheduling state.

I measured the two approaches in Node with 100 rooms and 2,000 meetings of 100,000 units, starting from time 0 through 1,999. The scan inspected 195,050 room slots. The two heaps performed 2,100 pushes, including initialization, and 2,000 pops. These counts exclude sorting, and each heap operation can visit O(log(n + 1)) levels.

## Runnable example

Both approaches in each file check six cases, including a room available at the exact start, simultaneous releases, tied meeting counts, and 11,000 meetings that drive scheduled finish times beyond the 32-bit limit.

[TypeScript](../code/neetcode-meeting-rooms-iii/solution.ts) · [Python](../code/neetcode-meeting-rooms-iii/solution.py) · [Go](../code/neetcode-meeting-rooms-iii/solution.go) · [Java](../code/neetcode-meeting-rooms-iii/solution.java) · [JavaScript](../code/neetcode-meeting-rooms-iii/solution.js) · [PHP](../code/neetcode-meeting-rooms-iii/solution.php) · [Rust](../code/neetcode-meeting-rooms-iii/solution.rs)

```ts
import { strictEqual } from "node:assert/strict"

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

type Meeting = [start: number, end: number]
type Booking = { end: number; room: number }

function mostUsed(counts: number[]): number {
  let best = 0
  for (let room = 1; room < counts.length; room++) {
    if (counts[room] > counts[best]) best = room
  }
  return best
}

function scanRooms(n: number, meetings: Meeting[]): number {
  const finish = Array(n).fill(0)
  const counts = Array(n).fill(0)
  for (const [start, end] of meetings.slice().sort((a, b) => a[0] - b[0])) {
    let best = 0
    for (let room = 0; room < n; room++) {
      if (finish[room] <= start) {
        best = room
        break
      }
      if (finish[room] < finish[best]) best = room
    }
    finish[best] = Math.max(start, finish[best]) + (end - start)
    counts[best]++
  }
  return mostUsed(counts)
}

function heapRooms(n: number, meetings: Meeting[]): number {
  const free = new MinHeap<number>((a, b) => a < b)
  const busy = new MinHeap<Booking>((a, b) => a.end < b.end || (a.end === b.end && a.room < b.room))
  for (let room = 0; room < n; room++) free.push(room)
  const counts = Array(n).fill(0)
  for (const [start, end] of meetings.slice().sort((a, b) => a[0] - b[0])) {
    let booking = busy.peek()
    while (booking !== undefined && booking.end <= start) {
      free.push(busy.pop().room)
      booking = busy.peek()
    }
    let room: number
    let finish = end
    if (free.peek() !== undefined) {
      room = free.pop()
    } else {
      const booking = busy.pop()
      room = booking.room
      finish = booking.end + (end - start)
    }
    busy.push({ end: finish, room })
    counts[room]++
  }
  return mostUsed(counts)
}

const longQueue: Meeting[] = Array.from({ length: 11_000 }, (_, s) => [
  s,
  s + (s === 0 ? 500_000 : 400_000),
])
const cases: [number, Meeting[], number][] = [
  [
    1,
    [
      [4, 6],
      [1, 3],
    ],
    0,
  ],
  [
    2,
    [
      [9, 19],
      [11, 17],
      [17, 18],
      [19, 32],
    ],
    0,
  ],
  [
    2,
    [
      [0, 12],
      [3, 6],
      [4, 9],
      [18, 19],
    ],
    0,
  ],
  [
    2,
    [
      [5, 18],
      [0, 13],
      [4, 11],
      [3, 6],
    ],
    0,
  ],
  [
    2,
    [
      [0, 15],
      [1, 3],
      [2, 4],
      [4, 6],
    ],
    1,
  ],
  [2, longQueue, 0],
]

for (const [rooms, meetings, expected] of cases) {
  strictEqual(scanRooms(rooms, meetings), expected)
  strictEqual(heapRooms(rooms, meetings), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```py
from heapq import heappop, heappush


def most_used(counts):
    return max(range(len(counts)), key=counts.__getitem__)


def scan_rooms(n, meetings):
    finish = [0] * n
    counts = [0] * n
    for start, end in sorted(meetings):
        best = 0
        for room in range(n):
            if finish[room] <= start:
                best = room
                break
            if finish[room] < finish[best]:
                best = room
        finish[best] = max(start, finish[best]) + (end - start)
        counts[best] += 1
    return most_used(counts)


def heap_rooms(n, meetings):
    free = list(range(n))
    busy = []
    counts = [0] * n
    for start, end in sorted(meetings):
        while busy and busy[0][0] <= start:
            _, room = heappop(busy)
            heappush(free, room)
        if free:
            room = heappop(free)
        else:
            available_at, room = heappop(busy)
            end = available_at + (end - start)
        heappush(busy, (end, room))
        counts[room] += 1
    return most_used(counts)


long_queue = [(s, s + (500_000 if s == 0 else 400_000)) for s in range(11_000)]
cases = [
    (1, [(4, 6), (1, 3)], 0),
    (2, [(9, 19), (11, 17), (17, 18), (19, 32)], 0),
    (2, [(0, 12), (3, 6), (4, 9), (18, 19)], 0),
    (2, [(5, 18), (0, 13), (4, 11), (3, 6)], 0),
    (2, [(0, 15), (1, 3), (2, 4), (4, 6)], 1),
    (2, long_queue, 0),
]
for rooms, meetings, expected in cases:
    assert scan_rooms(rooms, meetings) == expected
    assert heap_rooms(rooms, meetings) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"container/heap"
	"fmt"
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

type meeting [2]int64

func sortedMeetings(meetings []meeting) []meeting {
	ordered := slices.Clone(meetings)
	sort.Slice(ordered, func(i, j int) bool { return ordered[i][0] < ordered[j][0] })
	return ordered
}

func mostUsed(counts []int) int {
	best := 0
	for room, count := range counts {
		if count > counts[best] {
			best = room
		}
	}
	return best
}

func scanRooms(n int, meetings []meeting) int {
	finish := make([]int64, n)
	counts := make([]int, n)
	for _, m := range sortedMeetings(meetings) {
		start, end := m[0], m[1]
		best := 0
		for room := 0; room < n; room++ {
			if finish[room] <= start {
				best = room
				break
			}
			if finish[room] < finish[best] {
				best = room
			}
		}
		finish[best] = max(start, finish[best]) + (end - start)
		counts[best]++
	}
	return mostUsed(counts)
}

func heapRooms(n int, meetings []meeting) int {
	free, busy := &minHeap{}, &minHeap{}
	for room := 0; room < n; room++ {
		heap.Push(free, item{id: room})
	}
	counts := make([]int, n)
	for _, m := range sortedMeetings(meetings) {
		start, end := m[0], m[1]
		for busy.Len() > 0 && (*busy)[0].time <= start {
			released := heap.Pop(busy).(item)
			heap.Push(free, item{id: released.id})
		}
		var room int
		if free.Len() > 0 {
			room = heap.Pop(free).(item).id
		} else {
			booking := heap.Pop(busy).(item)
			room, end = booking.id, booking.time+(end-start)
		}
		heap.Push(busy, item{time: end, id: room})
		counts[room]++
	}
	return mostUsed(counts)
}

func main() {
	longQueue := make([]meeting, 11_000)
	for i := range longQueue {
		s := int64(i)
		longQueue[i] = meeting{s, s + 400_000}
	}
	longQueue[0][1] = 500_000
	cases := []struct {
		n        int
		meetings []meeting
		want     int
	}{
		{1, []meeting{{4, 6}, {1, 3}}, 0},
		{2, []meeting{{9, 19}, {11, 17}, {17, 18}, {19, 32}}, 0},
		{2, []meeting{{0, 12}, {3, 6}, {4, 9}, {18, 19}}, 0},
		{2, []meeting{{5, 18}, {0, 13}, {4, 11}, {3, 6}}, 0},
		{2, []meeting{{0, 15}, {1, 3}, {2, 4}, {4, 6}}, 1},
		{2, longQueue, 0},
	}
	for _, c := range cases {
		if scanRooms(c.n, c.meetings) != c.want || heapRooms(c.n, c.meetings) != c.want {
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
    record Booking(long end, int room) {}
    record Case(int n, int[][] meetings, int want) {}

    static int[][] sortedMeetings(int[][] meetings) {
        var ordered = meetings.clone();
        Arrays.sort(ordered, Comparator.comparingInt(meeting -> meeting[0]));
        return ordered;
    }

    static int mostUsed(int[] counts) {
        int best = 0;
        for (int room = 1; room < counts.length; room++) {
            if (counts[room] > counts[best]) best = room;
        }
        return best;
    }

    static int scanRooms(int n, int[][] meetings) {
        var finish = new long[n];
        var counts = new int[n];
        for (int[] meeting : sortedMeetings(meetings)) {
            int start = meeting[0], end = meeting[1];
            int best = 0;
            for (int room = 0; room < n; room++) {
                if (finish[room] <= start) {
                    best = room;
                    break;
                }
                if (finish[room] < finish[best]) best = room;
            }
            finish[best] = Math.max(start, finish[best]) + (end - start);
            counts[best]++;
        }
        return mostUsed(counts);
    }

    static int heapRooms(int n, int[][] meetings) {
        var free = new PriorityQueue<Integer>();
        var busy = new PriorityQueue<>(
            Comparator.comparingLong(Booking::end).thenComparingInt(Booking::room)
        );
        for (int room = 0; room < n; room++) free.add(room);
        var counts = new int[n];
        for (int[] meeting : sortedMeetings(meetings)) {
            int start = meeting[0];
            long end = meeting[1];
            while (!busy.isEmpty() && busy.peek().end() <= start) {
                free.add(busy.remove().room());
            }
            int room;
            if (free.isEmpty()) {
                Booking booking = busy.remove();
                room = booking.room();
                end = booking.end() + (end - start);
            } else {
                room = free.remove();
            }
            busy.add(new Booking(end, room));
            counts[room]++;
        }
        return mostUsed(counts);
    }

    public static void main(String[] args) {
        var longQueue = new int[11_000][2];
        for (int s = 0; s < longQueue.length; s++) {
            longQueue[s][0] = s;
            longQueue[s][1] = s + (s == 0 ? 500_000 : 400_000);
        }
        Case[] cases = {
            new Case(1, new int[][]{{4, 6}, {1, 3}}, 0),
            new Case(2, new int[][]{{9, 19}, {11, 17}, {17, 18}, {19, 32}}, 0),
            new Case(2, new int[][]{{0, 12}, {3, 6}, {4, 9}, {18, 19}}, 0),
            new Case(2, new int[][]{{5, 18}, {0, 13}, {4, 11}, {3, 6}}, 0),
            new Case(2, new int[][]{{0, 15}, {1, 3}, {2, 4}, {4, 6}}, 1),
            new Case(2, longQueue, 0),
        };
        for (Case c : cases) {
            if (scanRooms(c.n(), c.meetings()) != c.want() || heapRooms(c.n(), c.meetings()) != c.want()) {
                throw new IllegalStateException("Kết quả sai");
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import { strictEqual } from "node:assert/strict"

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

function mostUsed(counts) {
  let best = 0
  for (let room = 1; room < counts.length; room++) {
    if (counts[room] > counts[best]) best = room
  }
  return best
}

function scanRooms(n, meetings) {
  const finish = Array(n).fill(0)
  const counts = Array(n).fill(0)
  for (const [start, end] of meetings.slice().sort((a, b) => a[0] - b[0])) {
    let best = 0
    for (let room = 0; room < n; room++) {
      if (finish[room] <= start) {
        best = room
        break
      }
      if (finish[room] < finish[best]) best = room
    }
    finish[best] = Math.max(start, finish[best]) + (end - start)
    counts[best]++
  }
  return mostUsed(counts)
}

function heapRooms(n, meetings) {
  const free = new MinHeap((a, b) => a < b)
  const busy = new MinHeap((a, b) => a.end < b.end || (a.end === b.end && a.room < b.room))
  for (let room = 0; room < n; room++) free.push(room)
  const counts = Array(n).fill(0)
  for (const [start, end] of meetings.slice().sort((a, b) => a[0] - b[0])) {
    let booking = busy.peek()
    while (booking !== undefined && booking.end <= start) {
      free.push(busy.pop().room)
      booking = busy.peek()
    }
    let room
    let finish = end
    if (free.peek() !== undefined) {
      room = free.pop()
    } else {
      const booking = busy.pop()
      room = booking.room
      finish = booking.end + (end - start)
    }
    busy.push({ end: finish, room })
    counts[room]++
  }
  return mostUsed(counts)
}

const longQueue = Array.from({ length: 11_000 }, (_, s) => [s, s + (s === 0 ? 500_000 : 400_000)])
const cases = [
  [
    1,
    [
      [4, 6],
      [1, 3],
    ],
    0,
  ],
  [
    2,
    [
      [9, 19],
      [11, 17],
      [17, 18],
      [19, 32],
    ],
    0,
  ],
  [
    2,
    [
      [0, 12],
      [3, 6],
      [4, 9],
      [18, 19],
    ],
    0,
  ],
  [
    2,
    [
      [5, 18],
      [0, 13],
      [4, 11],
      [3, 6],
    ],
    0,
  ],
  [
    2,
    [
      [0, 15],
      [1, 3],
      [2, 4],
      [4, 6],
    ],
    1,
  ],
  [2, longQueue, 0],
]

for (const [rooms, meetings, expected] of cases) {
  strictEqual(scanRooms(rooms, meetings), expected)
  strictEqual(heapRooms(rooms, meetings), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```php
<?php
declare(strict_types=1);

function mostUsed(array $counts): int {
    $best = 0;
    foreach ($counts as $room => $count) {
        if ($count > $counts[$best]) $best = $room;
    }
    return $best;
}

function scanRooms(int $n, array $meetings): int {
    usort($meetings, fn ($a, $b) => $a[0] <=> $b[0]);
    $finish = $counts = array_fill(0, $n, 0);
    foreach ($meetings as [$start, $end]) {
        $best = 0;
        for ($room = 0; $room < $n; $room++) {
            if ($finish[$room] <= $start) {
                $best = $room;
                break;
            }
            if ($finish[$room] < $finish[$best]) $best = $room;
        }
        $finish[$best] = max($start, $finish[$best]) + ($end - $start);
        $counts[$best]++;
    }
    return mostUsed($counts);
}

class BusyRooms extends SplPriorityQueue {
    public function compare(mixed $a, mixed $b): int {
        return ($b[0] <=> $a[0]) ?: ($b[1] <=> $a[1]);
    }
}

function heapRooms(int $n, array $meetings): int {
    usort($meetings, fn ($a, $b) => $a[0] <=> $b[0]);
    $free = new SplPriorityQueue();
    $busy = new BusyRooms();
    for ($room = 0; $room < $n; $room++) $free->insert($room, -$room);
    $counts = array_fill(0, $n, 0);
    foreach ($meetings as [$start, $end]) {
        while (!$busy->isEmpty() && $busy->top()[0] <= $start) {
            [, $room] = $busy->extract();
            $free->insert($room, -$room);
        }
        if ($free->isEmpty()) {
            [$availableAt, $room] = $busy->extract();
            $end = $availableAt + ($end - $start);
        } else {
            $room = $free->extract();
        }
        $busy->insert([$end, $room], [$end, $room]);
        $counts[$room]++;
    }
    return mostUsed($counts);
}

$longQueue = [];
for ($s = 0; $s < 11_000; $s++) $longQueue[] = [$s, $s + ($s === 0 ? 500_000 : 400_000)];
$cases = [
    [1, [[4, 6], [1, 3]], 0],
    [2, [[9, 19], [11, 17], [17, 18], [19, 32]], 0],
    [2, [[0, 12], [3, 6], [4, 9], [18, 19]], 0],
    [2, [[5, 18], [0, 13], [4, 11], [3, 6]], 0],
    [2, [[0, 15], [1, 3], [2, 4], [4, 6]], 1],
    [2, $longQueue, 0],
];
foreach ($cases as [$rooms, $meetings, $expected]) {
    if (scanRooms($rooms, $meetings) !== $expected || heapRooms($rooms, $meetings) !== $expected) {
        throw new RuntimeException("Kết quả sai");
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn most_used(counts: &[usize]) -> usize {
    let mut best = 0;
    for (room, &count) in counts.iter().enumerate() {
        if count > counts[best] {
            best = room;
        }
    }
    best
}

fn scan_rooms(n: usize, meetings: &[[i64; 2]]) -> usize {
    let mut ordered = meetings.to_vec();
    ordered.sort_unstable_by_key(|m| m[0]);
    let mut finish = vec![0; n];
    let mut counts = vec![0; n];
    for [start, end] in ordered {
        let mut best = 0;
        for room in 0..n {
            if finish[room] <= start {
                best = room;
                break;
            }
            if finish[room] < finish[best] {
                best = room;
            }
        }
        finish[best] = start.max(finish[best]) + (end - start);
        counts[best] += 1;
    }
    most_used(&counts)
}

fn heap_rooms(n: usize, meetings: &[[i64; 2]]) -> usize {
    let mut ordered = meetings.to_vec();
    ordered.sort_unstable_by_key(|m| m[0]);
    let mut free = BinaryHeap::from((0..n).map(Reverse).collect::<Vec<_>>());
    let mut busy: BinaryHeap<Reverse<(i64, usize)>> = BinaryHeap::new();
    let mut counts = vec![0; n];
    for [start, end] in ordered {
        while busy
            .peek()
            .is_some_and(|Reverse((finish, _))| *finish <= start)
        {
            let Reverse((_, room)) = busy.pop().unwrap();
            free.push(Reverse(room));
        }
        let (finish, room) = match free.pop() {
            Some(Reverse(room)) => (end, room),
            None => {
                let Reverse((available_at, room)) = busy.pop().unwrap();
                (available_at + (end - start), room)
            }
        };
        busy.push(Reverse((finish, room)));
        counts[room] += 1;
    }
    most_used(&counts)
}

fn main() {
    let long_queue = (0..11_000)
        .map(|s| [s, s + if s == 0 { 500_000 } else { 400_000 }])
        .collect();
    let cases = [
        (1, vec![[4, 6], [1, 3]], 0),
        (2, vec![[9, 19], [11, 17], [17, 18], [19, 32]], 0),
        (2, vec![[0, 12], [3, 6], [4, 9], [18, 19]], 0),
        (2, vec![[5, 18], [0, 13], [4, 11], [3, 6]], 0),
        (2, vec![[0, 15], [1, 3], [2, 4], [4, 6]], 1),
        (2, long_queue, 0),
    ];
    for (n, meetings, expected) in &cases {
        assert_eq!(scan_rooms(*n, meetings), *expected);
        assert_eq!(heap_rooms(*n, meetings), *expected);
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

- With `[start,end)`, a room with `finish == start` has already been released. Use `<=` in the release loop.
- With multiple free rooms, choose the smallest number even if another room has been free longer. If all are booked, finish time becomes the primary key.
- Compute duration from the original endpoints. When delaying a meeting, add the full `end - start`.
- The finish time is bounded by `500000 + m × 500000`. Java keeps it in a `long` and compares it with `comparingLong`. Go uses `int64`, Rust uses `i64`, PHP needs a 64-bit runtime, and TypeScript and JavaScript `number` can represent each integer exactly within the bound.
- Python compares tuples left to right in `heapq`. Rust wraps the entire pair in `Reverse`, Go implements both keys in `Less`, and PHP reverses both keys of the max-heap `SplPriorityQueue`. Insertion order cannot substitute for the room key.

## Self-check questions

> [!question]- Before a request at time 20, room 1 finishes at 15 and room 0 finishes at 18. Which do you pick?
> Pick room 0. Both move into `free`, where the primary key is the room number.

> [!question]- Both rooms finish at 13 and the waiting meeting lasts 4 units. Which finish time changes?
> Take the lower-numbered room from the root of `busy` and record its new finish time as 17. The other room still finishes at 13.

> [!question]- Why is there no extra queue for delayed meetings?
> The original start times already define the waiting order. Booking each meeting as you reach it preserves that order, and `busy` records when each room can actually accept its next meeting.

## References

- [LeetCode 2402 — Meeting Rooms III](https://leetcode.com/problems/meeting-rooms-iii/)
- [Python heapq](https://docs.python.org/3/library/heapq.html) · [Go container/heap](https://pkg.go.dev/container/heap) · [Java PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
- [PHP SplPriorityQueue](https://www.php.net/manual/en/class.splpriorityqueue.php) · [Rust BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html) · [JavaScript Number.MAX_SAFE_INTEGER](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER)
