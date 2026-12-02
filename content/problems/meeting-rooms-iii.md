---
title: "Meeting Rooms III"
description: "Ghép hai min-heap để chọn đúng phòng trống hoặc đặt lịch dời khi mọi phòng đều bận."
date: 2026-12-02
tags: [algorithms, neetcode, heap]
type: problem
level: advanced
draft: false
lc: 2402
sources:
  - https://leetcode.com/problems/meeting-rooms-iii/
  - https://docs.python.org/3/library/heapq.html
  - https://pkg.go.dev/container/heap
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html
  - https://www.php.net/manual/en/class.splpriorityqueue.php
  - https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER
---

> [!tldr] Đọc nhanh
> - Sắp cuộc họp theo giờ bắt đầu **gốc** để lượt chờ được xử lý theo đúng thứ tự.
> - Một min-heap giữ số phòng trống. Min-heap kia giữ cặp `(giờ kết thúc đã đặt, số phòng)`.
> - Trả lại mọi phòng kết thúc trước hoặc đúng giờ bắt đầu gốc. Hết phòng thì chọn phòng rảnh sớm nhất, giữ nguyên thời lượng.
> - Lịch dồn có thể vượt giới hạn số nguyên 32 bit. Khi số lượt bằng nhau, trả số phòng nhỏ nhất.

> [!info] Bối cảnh
> Bài LeetCode 2402 thuộc [[posts/2026-11-24-neetcode-two-heaps|ga SRCH-04 (Hai heap và lập lịch)]] trên tuyến NeetCode: Tìm kiếm và heap. Bài mô phỏng bàn đặt phòng họp. Bạn chỉ cần biết mảng, sắp xếp và cách lấy giá trị nhỏ nhất.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Khoảng nửa mở** `[s,e)` chiếm phòng từ mốc `s` đến ngay trước `e`. Mốc `e` đã được dùng lại.
> - **Giờ bắt đầu gốc** là thời điểm yêu cầu xin phòng, giữ nguyên dù cuộc họp bị dời.
> - [[concepts/heap|Min-heap]] cho đọc khóa nhỏ nhất ở đỉnh, ngay cả khi thứ tự thay đổi qua mỗi cuộc họp.

## Hình dung trước: hai khay ở bàn đặt phòng

Khay thứ nhất giữ chìa khóa phòng trống, nhỏ nhất ở trên. Khay thứ hai giữ thẻ ghi giờ phòng sẽ trống theo lịch đã đặt. Khi có yêu cầu, nhân viên kiểm tra những phòng đã tới lúc được trả, rồi ưu tiên chìa khóa có số nhỏ nhất.

| Đời thường | Khái niệm |
|---|---|
| Xấp yêu cầu theo giờ xin phòng | Danh sách sắp theo giờ bắt đầu gốc |
| Khay chìa khóa | Heap theo số phòng trống |
| Khay thẻ giờ trả phòng | Heap theo `(giờ kết thúc, số phòng)` |
| Ghi lịch mới liền sau lịch cũ | Dời giờ bắt đầu và giữ thời lượng cũ |

## Vấn đề: phòng nào nhận nhiều cuộc họp nhất?

Có n phòng đánh số từ 0 tới n − 1, với `1 ≤ n ≤ 100`. Có từ 1 tới 100.000 cuộc họp, mọi mốc gốc thỏa `0 ≤ start < end ≤ 500000` và các `start` khác nhau. Yêu cầu đến sớm được xử lý trước. Nếu có phòng trống, chọn phòng có số thấp nhất. Nếu tất cả đang được dùng, đặt cuộc họp vào phòng trống sớm nhất, vẫn ưu tiên số phòng thấp khi cùng thời điểm. Cuộc họp bị dời vẫn dài `end − start`. Trả số phòng có nhiều lượt nhất, hòa thì trả số nhỏ hơn. [Đề gốc LeetCode](https://leetcode.com/problems/meeting-rooms-iii/)

Với 2 phòng và lịch gốc `[[0,13],[3,6],[4,11],[5,18]]`, mình có lịch sau.

| Khoảng gốc | Phòng | Khoảng thực tế |
|---|---|---|
| `[0,13)` | 0 | `[0,13)` |
| `[3,6)` | 1 | `[3,6)` |
| `[4,11)` | 1 | `[6,13)` |
| `[5,18)` | 0 | `[13,26)` |

Cả hai phòng hết đặt ở mốc 13 khi xét yêu cầu cuối, nên phòng 0 nhận lượt đó. Mỗi phòng nhận hai cuộc họp, đáp án là 0.

## Cơ chế

### Quét đồng hồ từng phòng

Sắp m cuộc họp theo giờ bắt đầu gốc. Duy trì `finish[room]` là lúc phòng hết lịch đã đặt. Với mỗi cuộc họp, duyệt phòng theo chỉ số tăng. Gặp `finish[room] <= start` thì chọn ngay. Nếu đã quét hết và chưa gặp phòng trống, chọn phòng có `finish` nhỏ nhất, chỉ đổi ứng viên khi thấy mốc **nhỏ hơn** để giữ đúng thứ tự khi hòa. Cập nhật `finish = max(start, finish) + (end - start)` rồi tăng lượt. Cách này tốn O(m log m + mn) thời gian và O(m + n) bộ nhớ khi sao chép lịch trước khi sắp.

### Hai heap cho hai thứ tự ưu tiên

Giữ `free` theo số phòng và `busy` theo cặp `(finish, room)`. Ban đầu mọi phòng nằm trong `free`. Xét từng cuộc họp theo giờ bắt đầu gốc:

1. Chuyển mọi phần tử trong `busy` có `finish <= start` sang `free`. Chuyển hết để số phòng nhỏ nhất thực sự đứng trên đỉnh.
2. Nếu `free` có phần tử, lấy phòng từ đó và giữ giờ kết thúc đã yêu cầu.
3. Nếu `free` rỗng, lấy phòng ở đỉnh `busy` và lấy `finish` cũ làm giờ bắt đầu thực tế. Giờ kết thúc mới là `finish + (end - start)`.
4. Đưa phòng kèm giờ kết thúc mới vào `busy`. Tăng bộ đếm của phòng.

```mermaid
flowchart TB
  A["Yêu cầu: mốc 5 đến 18"] --> B["Cả hai phòng<br/>đã đặt tới mốc 13"]
  B --> C["Hòa giờ, chọn phòng 0"]
  C --> D["Giữ thời lượng 13<br/>Đặt tới mốc 26"]
```

Trước khi chọn, mỗi phòng có đúng một trạng thái. Phòng trống tại giờ gốc nằm trong `free`, còn `busy` giữ giờ phòng rảnh sau tất cả cuộc họp đã đặt ở đó, kể cả những cuộc chưa bắt đầu. Khi không có phòng trống, đỉnh `busy` cho đúng lần mở cửa đầu tiên và số phòng nhỏ nhất ở mốc đó. Đặt trước vào thời điểm tương lai vẫn đúng vì những yêu cầu có giờ gốc nhỏ hơn đã được xử lý. Yêu cầu đến sau sẽ thấy lịch mới và không chen vào lượt này. Cuối cùng duyệt bộ đếm theo chỉ số tăng, chỉ đổi đáp án khi thấy số lượt cao hơn.

Sắp xếp tốn O(m log m). Khởi tạo hai heap tốn O(n) trong các bản mẫu: số phòng được thêm theo thứ tự tăng hoặc dựng trực tiếp. Mỗi cuộc họp tạo đúng một lần đẩy vào `busy`, và bản ghi đó bị lấy ra tối đa một lần. Hai heap chứa tổng cộng n phòng. Tổng thời gian O(m log m + m log(n + 1) + n), bộ nhớ O(m + n) với bản sao để sắp, trong đó dữ liệu riêng của bộ lập lịch là O(n).

Mình đo trên Node với 100 phòng và 2.000 cuộc họp, mỗi cuộc dài 100.000 đơn vị, giờ bắt đầu từ 0 đến 1.999. Bản quét kiểm tra 195.050 ô phòng. Hai heap có 2.100 lần đẩy (kể cả khởi tạo) và 2.000 lần lấy ra. Số đếm chưa tính sắp xếp và mỗi thao tác heap có thể đi qua O(log(n + 1)) tầng.

## Ví dụ chạy được

Hai cách trong mỗi file kiểm sáu ca, gồm phòng rảnh đúng lúc, nhiều phòng cùng rảnh, hòa bộ đếm và 11.000 cuộc họp khiến giờ đặt dồn vượt giới hạn 32 bit.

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

Kết quả ở mỗi ngôn ngữ.

```text
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Với `[start,end)`, `finish == start` nghĩa là đã trả phòng. Giữ điều kiện `<=` khi chuyển phòng.
- Nếu có nhiều phòng trống, chọn số nhỏ nhất dù phòng khác đã trống từ sớm hơn. Nếu tất cả bận, giờ kết thúc mới là khóa chính.
- Giữ căn cứ tính thời lượng là cặp giờ gốc. Phải cộng nguyên `end - start` khi dời lịch.
- Giờ kết thúc có cận `500000 + m × 500000`, nên Java lưu `long` và so bằng `comparingLong`. Go dùng `int64`, Rust dùng `i64`, PHP cần hệ 64 bit, còn `number` của TypeScript và JavaScript giữ chính xác mọi số nguyên trong cận này.
- Python so tuple từ trái trong `heapq`, Rust dùng `Reverse` cho toàn bộ cặp, Go viết cả hai khóa trong `Less`, và PHP đảo chiều cả hai khóa của max-heap `SplPriorityQueue`. Thứ tự chèn không thay cho khóa phòng.

## Câu hỏi tự kiểm tra

> [!question]- Trước yêu cầu ở mốc 20, phòng 1 xong lúc 15, phòng 0 xong lúc 18. Chọn phòng nào?
> Chọn phòng 0. Cả hai được chuyển sang `free`, nơi khóa chính là số phòng.

> [!question]- Cả hai phòng xong lúc 13 và cuộc chờ dài 4 đơn vị. Cập nhật giờ nào?
> Lấy phòng có chỉ số nhỏ hơn ở đỉnh `busy` và ghi giờ kết thúc mới là 17. Giờ kết thúc của phòng kia vẫn là 13.

> [!question]- Vì sao không cần xếp thêm một hàng đợi cuộc họp bị dời?
> Giờ bắt đầu gốc đã xác định thứ tự của hàng chờ. Đặt trước cuộc họp khi duyệt nó giữ nguyên lượt, còn `busy` ghi lại thời điểm phòng thật sự có thể nhận cuộc tiếp theo.

## Tham khảo

- [LeetCode 2402 — Meeting Rooms III](https://leetcode.com/problems/meeting-rooms-iii/)
- [Python heapq](https://docs.python.org/3/library/heapq.html) · [Go container/heap](https://pkg.go.dev/container/heap) · [Java PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
- [PHP SplPriorityQueue](https://www.php.net/manual/en/class.splpriorityqueue.php) · [Rust BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html) · [JavaScript Number.MAX_SAFE_INTEGER](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER)
