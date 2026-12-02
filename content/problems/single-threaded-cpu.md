---
title: "Single-Threaded CPU"
description: "Mô phỏng CPU bằng con trỏ theo thời điểm đến và min-heap theo thời lượng cùng chỉ số gốc."
date: 2026-12-02
tags: [algorithms, neetcode, heap]
type: problem
level: intermediate
draft: false
lc: 1834
sources:
  - https://leetcode.com/problems/single-threaded-cpu/
  - https://docs.python.org/3/library/heapq.html
  - https://pkg.go.dev/container/heap
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html
  - https://www.php.net/manual/en/class.splpriorityqueue.php
  - https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER
---

> [!tldr] Đọc nhanh
> - Sắp công việc theo lúc đến để con trỏ nạp mỗi việc vào hàng chờ đúng một lần.
> - Trong số việc đã đến, min-heap ưu tiên theo cặp `(thời lượng, chỉ số gốc)`.
> - CPU chạy hết việc đang làm. Khi hết việc chờ, nhảy đồng hồ tới lúc đến tiếp theo.
> - Thời gian O(n log n), bộ nhớ O(n). Đồng hồ tích lũy cần số nguyên 64 bit ở Java, Go và Rust.

> [!info] Bối cảnh
> Bài LeetCode 1834 thuộc [[posts/2026-11-24-neetcode-two-heaps|ga SRCH-04 (Hai heap và lập lịch)]] trên tuyến NeetCode: Tìm kiếm và heap. Mình theo dấu một CPU chỉ xử lý một việc mỗi lần. Bạn chỉ cần biết cách duyệt mảng và chọn phần tử nhỏ nhất.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Thời điểm đến** là lúc việc bắt đầu đủ điều kiện để chạy.
> - **Không ngắt giữa chừng** nghĩa là một việc đã bắt đầu sẽ giữ CPU đến khi xong.
> - [[concepts/priority-queue|Hàng đợi ưu tiên]] lấy việc theo khóa ưu tiên. Min-heap đưa khóa nhỏ nhất lên đỉnh.

## Hình dung trước: một máy in ở quầy

Mỗi khách mang tới một tập giấy. Thợ in chỉ thấy những khách đã tới và chọn tập in nhanh nhất trong số đó. Một khách mới có thể tới trong khi máy đang chạy, nhưng phải đợi máy in xong.

| Đời thường | Khái niệm |
|---|---|
| Phiếu ghi lúc khách tới | Thời điểm đưa việc vào hàng chờ |
| Tập in nhanh nhất, cùng tốc độ thì chọn số phiếu nhỏ | Khóa `(thời lượng, chỉ số gốc)` |
| Quầy vắng tới khi khách sau xuất hiện | Nhảy đồng hồ tới sự kiện kế tiếp |

## Vấn đề: CPU sẽ chạy theo thứ tự nào?

Cho từ 1 tới 100.000 công việc; việc thứ `i` có thời điểm đến và thời lượng đều là số nguyên trong `1..10⁹`. Mỗi khi CPU rảnh, chọn việc sẵn sàng có thời lượng ngắn nhất, rồi dùng chỉ số gốc nhỏ nhất để phân xử. Việc đã khởi động chạy đến hết. Trả về các chỉ số theo thứ tự bắt đầu. [Đề gốc LeetCode](https://leetcode.com/problems/single-threaded-cpu/)

Ví dụ, với `[[8,2],[1,3],[1,3],[4,1],[3,4]]`, kết quả là `[1,3,2,0,4]`. Ở mốc 1, hai việc cùng mất 3 đơn vị nên việc 1 thắng. Việc 4 đến ở mốc 3 trong khi CPU đang bận. Đến mốc 4, việc 3 vừa tới được xét ngay và chỉ mất 1 đơn vị. Ở mốc 8, việc 0 vừa tới mất 2 đơn vị nên được chọn trước việc 4.

## Cơ chế

### Quét tất cả việc ở mỗi lần chọn

Duyệt theo chỉ số gốc, bỏ qua việc đã xong. Trong các việc đã đến, giữ ứng viên ngắn nhất. Khi bằng thời lượng, giữ ứng viên đã gặp trước, tức chỉ số nhỏ hơn. Nếu chưa có việc nào sẵn sàng, nhảy tới thời điểm đến nhỏ nhất còn lại. Có n lần chọn, tối đa n lần nhảy khi rỗi, mỗi vòng quét n ô. Tổng thời gian O(n²) và bộ nhớ O(n) cho dấu đã xong và kết quả.

### Dùng con trỏ cho thời điểm đến và heap cho thứ tự chạy

1. Gắn chỉ số gốc vào từng việc, rồi sắp một bản sao theo thời điểm đến. Con trỏ `next` trỏ vào việc đầu tiên chưa nạp.
2. Nếu heap trống, đặt `now = max(now, arrivals[next].enqueue)`. Cập nhật này giữ nguyên đồng hồ khi việc tiếp theo đã đến trong lúc CPU bận.
3. Đưa **tất cả** việc có thời điểm đến ≤ `now` vào heap theo cặp `(thời lượng, chỉ số)`.
4. Lấy đỉnh, ghi chỉ số rồi cộng thời lượng vào đồng hồ. Lặp tới khi ghi đủ n việc.

```mermaid
flowchart TB
  A["Mốc 1: việc 1 và 2"] --> B["Cùng mất 3<br/>Chọn việc 1"]
  B --> C["Mốc 4: nạp việc 4 và 3"]
  C --> D["Việc 3 ngắn nhất<br/>Chạy đến mốc 5"]
```

Sau khi nạp, heap chứa đúng các việc chưa chạy có thời điểm đến ≤ `now`: con trỏ đã đi qua toàn bộ tiền tố đủ điều kiện và mỗi pop loại đúng một việc. Với bất biến đó, đỉnh heap chính là lựa chọn cho bước kế. Nếu không có việc sẵn sàng, không thể có quyết định mới trước lúc đến nhỏ nhất tiếp theo. Nhảy thẳng qua đoạn rỗi vì vậy giữ nguyên lịch. Trong lúc chạy, mọi việc vừa đến chỉ cần được nạp khi CPU xong.

Sắp xếp O(n log n). Mỗi việc vào và ra heap đúng một lần, nên tổng O(n log n) thời gian và O(n) bộ nhớ cho bản sao, heap và kết quả. Khi đo bằng Node với 2.000 việc cùng đến ở mốc 1, thời lượng giảm từ 2.000 đến 1, bản quét đọc 4.002.000 ô. Bản heap đẩy 2.000 và lấy 2.000 phần tử. Số thao tác heap chưa tính bước sắp xếp và mỗi thao tác có thể đi qua O(log n) tầng.

## Ví dụ chạy được

Hai bản mô phỏng trong mỗi file cùng kiểm sáu ca, gồm việc đến đồng thời, đến đúng lúc CPU rảnh, khoảng nghỉ dài và đồng hồ vượt giới hạn 32 bit.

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

Kết quả ở mỗi ngôn ngữ.

```text
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Chỉ so thời lượng sau khi đã lọc việc đến. Sắp toàn bộ danh sách theo thời lượng sẽ để việc tương lai chạy sớm.
- Dùng `enqueue <= now`. Việc đến đúng lúc việc trước xong được quyền tranh lượt mới. Nạp một việc thay vì cả tiền tố có thể bỏ sót ứng viên ngắn hơn.
- Vòng lặp trên không ngắt việc đang chạy. Dùng quy tắc đó như trình lập lịch cho phép ngắt sẽ cho lịch khác.
- Mốc kết thúc có thể lên tới `10⁹ + n × 10⁹`. Dùng `long` ở Java, `int64` ở Go, `i64` ở Rust và PHP 64 bit. `number` của TypeScript và JavaScript giữ chính xác mọi số nguyên trong cận này. Tránh ép đồng hồ về 32 bit bằng toán tử bit.
- `heapq` của Python và `Reverse` của Rust dùng thứ tự từng trường của tuple. Java nối comparator bằng `thenComparingInt`. Go cài cùng thứ tự trong `Less`. PHP dùng `SplPriorityQueue` vốn là max-heap nên đảo cả hai phép so sánh. Đừng dựa vào thứ tự chèn khi hai thời lượng bằng nhau.

## Câu hỏi tự kiểm tra

> [!question]- Hai việc cùng cần 3 đơn vị, số 2 đến trước số 1. Việc nào chạy trước?
> Nếu cả hai đều sẵn sàng ở lúc CPU chọn, việc 1 chạy trước. Nếu việc 2 đã chạy trước khi số 1 đến thì cứ chạy đến hết.

> [!question]- Heap rỗng ở mốc 12, việc chưa nạp kế tiếp đến ở mốc 9. Đồng hồ đi đâu?
> Vẫn ở 12. Sau đó nạp toàn bộ công việc đến trước hoặc đúng mốc 12.

## Tham khảo

- [LeetCode 1834 — Single-Threaded CPU](https://leetcode.com/problems/single-threaded-cpu/)
- [Python heapq](https://docs.python.org/3/library/heapq.html) · [Go container/heap](https://pkg.go.dev/container/heap) · [Java PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
- [PHP SplPriorityQueue](https://www.php.net/manual/en/class.splpriorityqueue.php) · [Rust BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html) · [JavaScript Number.MAX_SAFE_INTEGER](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER)
