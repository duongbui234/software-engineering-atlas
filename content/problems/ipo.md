---
title: "IPO"
description: "Mở khóa dự án theo ngưỡng vốn rồi chọn lợi nhuận lớn nhất bằng max-heap."
date: 2026-12-02
tags: [algorithms, neetcode, heap, greedy]
type: problem
level: advanced
draft: false
lc: 502
sources:
  - https://leetcode.com/problems/ipo/
---

> [!tldr] Đọc nhanh
> - Vốn tối thiểu là điều kiện được khởi động. Vốn thực tế chỉ tăng thêm lợi nhuận khi xong một dự án.
> - Mỗi lượt chọn dự án lời nhất trong nhóm đã đủ vốn. Bước đó đưa vốn lên cao nhất, nên mở được ít nhất các lựa chọn mà những bước khác mở được.
> - Sắp dự án theo vốn yêu cầu, dùng một con trỏ để mở khóa, và rút lợi nhuận lớn nhất từ max-heap.

> [!info] Bối cảnh
> Bài LeetCode 502 thuộc [[posts/2026-11-23-neetcode-heap-top-k|ga SRCH-03: Heap và top K]] trên **tuyến NeetCode: Tìm kiếm và heap**. Mình xem đây là bài chọn nhiều lượt khi tập ứng viên thay đổi theo vốn. Bạn chỉ cần biết mảng, vòng lặp và ý nghĩa của max-heap.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Vốn yêu cầu** là ngưỡng phải đạt trước khi bắt đầu một dự án.
> - **Lợi nhuận ròng** là lượng cộng vào vốn khi hoàn tất.
> - **Mở khóa** là chuyển một dự án đủ vốn vào nhóm có thể chọn.
> - [[concepts/heap|Max-heap]] lấy ứng viên có lợi nhuận lớn nhất.

## Hình dung trước: nhận việc theo hạn mức

Mình có một sổ việc, mỗi việc ghi hạn mức tối thiểu và số tiền làm xong sẽ cộng vào quỹ. Khi quỹ tăng, mình lật thêm các trang đã đủ hạn mức. Trên bàn chỉ giữ những việc đã mở và chưa làm.

| Đời thường | Khái niệm |
|---|---|
| Sổ xếp theo hạn mức | Mảng dự án sắp theo vốn yêu cầu |
| Đánh dấu trang chưa mở | Con trỏ trong mảng đã sắp |
| Việc trả nhiều nhất trên bàn | Đỉnh [[concepts/heap\|max-heap]] lợi nhuận |

```mermaid
flowchart TB
  A["Vốn 1, mở việc lời 2"] --> B["Làm việc lời 2<br/>Vốn lên 3"]
  B --> C["Mở thêm việc lời 4 và 8"]
  C --> D["Chọn lời 8<br/>Vốn cuối 11"]
```

## Vấn đề: tối đa hóa vốn sau tối đa k dự án

Bắt đầu với vốn `w`. Dự án thứ `i` có thể làm khi vốn hiện tại ≥ `capital[i]`; sau khi hoàn thành, cộng `profits[i]` vào vốn. Chọn tối đa `k` dự án khác nhau. Có từ 1 đến 100.000 dự án, `k` từ 1 đến 100.000, vốn ban đầu và các ngưỡng từ 0 đến 10⁹, lợi nhuận từ 0 đến 10.000. Vốn tối đa cuối cùng nằm trong số nguyên có dấu 32 bit.

Ví dụ `k = 2, w = 1, profits = [2, 8, 4], capital = [1, 3, 2]`. Dự án đầu tiên cho thêm 2 để vốn lên 3. Cả hai dự án còn lại đều đủ vốn, nên chọn lợi nhuận 8 và kết thúc ở 11. [Đề gốc](https://leetcode.com/problems/ipo/)

## Cơ chế

### Vét cạn thứ tự dự án

Ở mỗi lượt, thử từng dự án chưa chọn và đã đủ vốn. Đánh dấu nó, cộng lợi nhuận, đi sâu rồi bỏ dấu để thử lựa chọn tiếp. Cũng xét dừng tại vốn hiện có vì đề cho **tối đa** `k` lượt. Với `n` dự án và `K = min(k, n)`, thời gian có chặn trên O(nᴷ). Mỗi trạng thái chưa chạm độ sâu `K` thử tối đa `n` mục. Mảng đánh dấu và ngăn xếp dùng O(n) bộ nhớ phụ.

### Tham lam với mảng quét lại

Mỗi lượt quét các dự án chưa làm, bỏ qua mục chưa đủ vốn, và chọn lợi nhuận lớn nhất trong phần còn lại. Chứng minh lựa chọn này bằng đổi chỗ. Gọi `g` là dự án tham lam và `h` là dự án đầu của một thứ tự tối ưu còn lại:

- Nếu thứ tự tối ưu không dùng `g`, thay `h` bằng `g`. Mỗi lượt sau có vốn ít nhất bằng trước vì lợi nhuận của `g` không thấp hơn.
- Nếu `g` nằm ở lượt sau, đổi chỗ `g` và `h`. Vốn ở các lượt giữa ít nhất bằng vốn trong thứ tự cũ. Đến lượt mới của `h`, dự án đó vẫn đủ điều kiện vì vốn không giảm, và sau khi làm cả hai thì tổng vốn trùng lại.

Có thể lặp phép đổi này tại mọi lượt. Nếu không có dự án đủ vốn hoặc lợi nhuận tốt nhất là 0, vốn hiện tại sẽ không tăng và không thể mở thêm dự án. Quét lại mất O(nK) thời gian và O(n) bộ nhớ cho dấu đã chọn.

### Sắp theo ngưỡng, chọn theo lợi nhuận

Ngưỡng vốn quyết định khi nào dự án **được đưa vào** heap. Lợi nhuận quyết định thứ tự **lấy ra**. Mình sắp mỗi cặp `(ngưỡng, lợi nhuận)` theo ngưỡng rồi giữ một con trỏ đến mục chưa mở đầu tiên:

1. Khi ngưỡng ở con trỏ ≤ vốn hiện tại, đẩy lợi nhuận vào max-heap và dịch con trỏ.
2. Nếu heap rỗng hoặc lợi nhuận lớn nhất bằng 0, dừng.
3. Lấy lợi nhuận lớn nhất, cộng vào vốn và quay lại bước 1 nếu còn lượt.

Vốn tăng đơn điệu, nên dự án đã mở không bị khóa lại. Mỗi dự án vào heap đúng một lần khi con trỏ đi qua. Khi có nhiều dự án cùng lợi nhuận, heap có thể giữ nhiều mục bằng nhau vì mỗi mục tương ứng một dự án riêng.

Sắp xếp tốn O(n log(n + 1)). Có tối đa `n` lần push và `K` lần pop. Tổng thời gian O(n log(n + 1)), bộ nhớ phụ O(n). Đo JavaScript với 10.000 dự án đều có ngưỡng 0 và lợi nhuận 1, `k = 1.000`: bản quét xét 10.000.000 mục. Bản heap đưa 10.000 mục vào và lấy 1.000 mục ra, chưa tính so sánh khi sắp xếp hoặc vun heap. Cả hai kết thúc với vốn 1.000.

## Ví dụ chạy được

Tám ca kiểm dự án có ngưỡng bằng vốn, chưa đủ vốn, chỉ có lời 0, trùng lợi nhuận, số lượt vượt số dự án và vốn ban đầu lớn. Tất cả đối chiếu vốn cuối qua ba cách. Lượt kiểm JavaScript riêng còn thử 1.000 bộ dự án nhỏ sinh từ một seed cố định.

[TypeScript](../code/neetcode-ipo/solution.ts) · [Python](../code/neetcode-ipo/solution.py) · [Go](../code/neetcode-ipo/solution.go) · [Java](../code/neetcode-ipo/solution.java) · [JavaScript](../code/neetcode-ipo/solution.js) · [PHP](../code/neetcode-ipo/solution.php) · [Rust](../code/neetcode-ipo/solution.rs)

```ts
import assert from 'node:assert/strict';

type Entry = [number, number];

class MaxHeap {
  private data: Entry[] = [];

  get size(): number { return this.data.length; }

  push(entry: Entry): void {
    const a = this.data;
    let i = a.length;
    a.push(entry);
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (a[p][0] >= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }

  pop(): Entry {
    const a = this.data;
    const top = a[0];
    const last = a.pop()!;
    if (!a.length) return top;
    a[0] = last;
    let i = 0;
    while (2 * i + 1 < a.length) {
      let child = 2 * i + 1;
      if (child + 1 < a.length && a[child + 1][0] > a[child][0]) child++;
      if (a[i][0] >= a[child][0]) break;
      [a[i], a[child]] = [a[child], a[i]];
      i = child;
    }
    return top;
  }
}

function brute(k: number, w: number, profits: number[], capital: number[]): number {
  const used = profits.map(() => false);
  function visit(remaining: number, funds: number): number {
    let best = funds;
    if (remaining === 0) return best;
    for (let i = 0; i < profits.length; i++) {
      if (used[i] || capital[i] > funds) continue;
      used[i] = true;
      best = Math.max(best, visit(remaining - 1, funds + profits[i]));
      used[i] = false;
    }
    return best;
  }
  return visit(Math.min(k, profits.length), w);
}

function byScan(k: number, w: number, profits: number[], capital: number[]): number {
  const used = profits.map(() => false);
  for (let round = 0; round < k; round++) {
    let best = -1;
    for (let i = 0; i < profits.length; i++) {
      if (!used[i] && capital[i] <= w && (best < 0 || profits[i] > profits[best])) best = i;
    }
    if (best < 0 || profits[best] === 0) break;
    used[best] = true;
    w += profits[best];
  }
  return w;
}

function byHeap(k: number, w: number, profits: number[], capital: number[]): number {
  const projects = capital.map((required, i) => ({required, profit: profits[i]}));
  projects.sort((a, b) => a.required - b.required);
  const ready = new MaxHeap();
  let next = 0;
  for (let round = 0; round < k; round++) {
    while (next < projects.length && projects[next].required <= w) {
      ready.push([projects[next].profit, next]);
      next++;
    }
    if (!ready.size) break;
    const [profit] = ready.pop();
    if (profit === 0) break;
    w += profit;
  }
  return w;
}

const cases: [number, number, number[], number[], number][] = [
  [2, 1, [2, 8, 4], [1, 3, 2], 11], [1, 3, [7, 4], [3, 0], 10],
  [4, 0, [2, 8], [1, 2], 0], [5, 0, [0, 8], [0, 1], 0],
  [5, 4, [1, 2], [4, 4], 7], [2, 0, [2, 2, 9], [0, 0, 2], 11],
  [1, 1000000000, [10000], [1000000000], 1000010000],
  [3, 2, [1, 1, 6, 10], [2, 3, 4, 9], 10],
];
for (const [k, w, profits, capital, expected] of cases) {
  assert.equal(brute(k, w, profits, capital), expected);
  assert.equal(byScan(k, w, profits, capital), expected);
  assert.equal(byHeap(k, w, profits, capital), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
from heapq import heappop, heappush


def brute(k, w, profits, capital):
    used = [False] * len(profits)

    def visit(remaining, funds):
        best = funds
        if remaining:
            for i, profit in enumerate(profits):
                if used[i] or capital[i] > funds:
                    continue
                used[i] = True
                best = max(best, visit(remaining - 1, funds + profit))
                used[i] = False
        return best

    return visit(min(k, len(profits)), w)


def by_scan(k, w, profits, capital):
    used = [False] * len(profits)
    for _ in range(k):
        best = -1
        for i, profit in enumerate(profits):
            if not used[i] and capital[i] <= w and (best < 0 or profit > profits[best]):
                best = i
        if best < 0 or profits[best] == 0:
            break
        used[best] = True
        w += profits[best]
    return w


def by_heap(k, w, profits, capital):
    projects = sorted(zip(capital, profits))
    ready = []
    next_project = 0
    for _ in range(k):
        while next_project < len(projects) and projects[next_project][0] <= w:
            heappush(ready, -projects[next_project][1])
            next_project += 1
        if not ready:
            break
        profit = -heappop(ready)
        if profit == 0:
            break
        w += profit
    return w


cases = [
    (2, 1, [2, 8, 4], [1, 3, 2], 11), (1, 3, [7, 4], [3, 0], 10),
    (4, 0, [2, 8], [1, 2], 0), (5, 0, [0, 8], [0, 1], 0),
    (5, 4, [1, 2], [4, 4], 7), (2, 0, [2, 2, 9], [0, 0, 2], 11),
    (1, 10**9, [10000], [10**9], 1000010000), (3, 2, [1, 1, 6, 10], [2, 3, 4, 9], 10),
]
for k, w, profits, capital, expected in cases:
    for solve in (brute, by_scan, by_heap):
        assert solve(k, w, profits, capital) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"cmp"
	"container/heap"
	"fmt"
	"slices"
)

type entry struct{ count, id int }
type maxHeap []entry

func (h maxHeap) Len() int           { return len(h) }
func (h maxHeap) Less(i, j int) bool { return h[i].count > h[j].count }
func (h maxHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *maxHeap) Push(x any)        { *h = append(*h, x.(entry)) }
func (h *maxHeap) Pop() any {
	last := len(*h) - 1
	x := (*h)[last]
	*h = (*h)[:last]
	return x
}

func brute(k, w int, profits, capital []int) int {
	used := make([]bool, len(profits))
	var visit func(remaining, funds int) int
	visit = func(remaining, funds int) int {
		best := funds
		if remaining == 0 {
			return best
		}
		for i, profit := range profits {
			if used[i] || capital[i] > funds {
				continue
			}
			used[i] = true
			best = max(best, visit(remaining-1, funds+profit))
			used[i] = false
		}
		return best
	}
	return visit(min(k, len(profits)), w)
}

func byScan(k, w int, profits, capital []int) int {
	used := make([]bool, len(profits))
	for round := 0; round < k; round++ {
		best := -1
		for i, profit := range profits {
			if !used[i] && capital[i] <= w && (best < 0 || profit > profits[best]) {
				best = i
			}
		}
		if best < 0 || profits[best] == 0 {
			break
		}
		used[best] = true
		w += profits[best]
	}
	return w
}

func byHeap(k, w int, profits, capital []int) int {
	type project struct{ required, profit int }
	projects := make([]project, len(profits))
	for i, profit := range profits {
		projects[i] = project{capital[i], profit}
	}
	slices.SortFunc(projects, func(a, b project) int { return cmp.Compare(a.required, b.required) })
	ready := maxHeap{}
	next := 0
	for round := 0; round < k; round++ {
		for next < len(projects) && projects[next].required <= w {
			heap.Push(&ready, entry{projects[next].profit, next})
			next++
		}
		if ready.Len() == 0 {
			break
		}
		profit := heap.Pop(&ready).(entry).count
		if profit == 0 {
			break
		}
		w += profit
	}
	return w
}

func main() {
	cases := []struct {
		k, w             int
		profits, capital []int
		expected         int
	}{
		{2, 1, []int{2, 8, 4}, []int{1, 3, 2}, 11}, {1, 3, []int{7, 4}, []int{3, 0}, 10},
		{4, 0, []int{2, 8}, []int{1, 2}, 0}, {5, 0, []int{0, 8}, []int{0, 1}, 0},
		{5, 4, []int{1, 2}, []int{4, 4}, 7}, {2, 0, []int{2, 2, 9}, []int{0, 0, 2}, 11},
		{1, 1000000000, []int{10000}, []int{1000000000}, 1000010000},
		{3, 2, []int{1, 1, 6, 10}, []int{2, 3, 4, 9}, 10},
	}
	for _, c := range cases {
		for _, solve := range []func(int, int, []int, []int) int{brute, byScan, byHeap} {
			if solve(c.k, c.w, c.profits, c.capital) != c.expected {
				panic("Sai kết quả")
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.Arrays;
import java.util.Comparator;
import java.util.PriorityQueue;

class Solution {
    static void check(boolean ok) {
        if (!ok) {
            throw new AssertionError("Sai kết quả");
        }
    }

    record Project(int required, int profit) {}
    record Test(int k, int w, int[] profits, int[] capital, int expected) {}

    static int visit(int remaining, int funds, int[] profits, int[] capital, boolean[] used) {
        int best = funds;
        if (remaining == 0) {
            return best;
        }
        for (int i = 0; i < profits.length; i++) {
            if (used[i] || capital[i] > funds) {
                continue;
            }
            used[i] = true;
            best = Math.max(best, visit(remaining - 1, funds + profits[i], profits, capital, used));
            used[i] = false;
        }
        return best;
    }

    static int brute(int k, int w, int[] profits, int[] capital) {
        return visit(Math.min(k, profits.length), w, profits, capital, new boolean[profits.length]);
    }

    static int byScan(int k, int w, int[] profits, int[] capital) {
        boolean[] used = new boolean[profits.length];
        for (int round = 0; round < k; round++) {
            int best = -1;
            for (int i = 0; i < profits.length; i++) {
                if (!used[i] && capital[i] <= w && (best < 0 || profits[i] > profits[best])) {
                    best = i;
                }
            }
            if (best < 0 || profits[best] == 0) {
                break;
            }
            used[best] = true;
            w += profits[best];
        }
        return w;
    }

    static int byHeap(int k, int w, int[] profits, int[] capital) {
        Project[] projects = new Project[profits.length];
        for (int i = 0; i < profits.length; i++) {
            projects[i] = new Project(capital[i], profits[i]);
        }
        Arrays.sort(projects, Comparator.comparingInt(Project::required));
        var ready = new PriorityQueue<Integer>(Comparator.reverseOrder());
        int next = 0;
        for (int round = 0; round < k; round++) {
            while (next < projects.length && projects[next].required() <= w) {
                ready.add(projects[next++].profit());
            }
            if (ready.isEmpty()) {
                break;
            }
            int profit = ready.remove();
            if (profit == 0) {
                break;
            }
            w += profit;
        }
        return w;
    }

    public static void main(String[] args) {
        Test[] cases = {
            new Test(2, 1, new int[]{2,8,4}, new int[]{1,3,2}, 11),
            new Test(1, 3, new int[]{7,4}, new int[]{3,0}, 10),
            new Test(4, 0, new int[]{2,8}, new int[]{1,2}, 0),
            new Test(5, 0, new int[]{0,8}, new int[]{0,1}, 0),
            new Test(5, 4, new int[]{1,2}, new int[]{4,4}, 7),
            new Test(2, 0, new int[]{2,2,9}, new int[]{0,0,2}, 11),
            new Test(1, 1_000_000_000, new int[]{10_000}, new int[]{1_000_000_000}, 1_000_010_000),
            new Test(3, 2, new int[]{1,1,6,10}, new int[]{2,3,4,9}, 10),
        };
        for (Test test : cases) {
            check(brute(test.k(), test.w(), test.profits(), test.capital()) == test.expected());
            check(byScan(test.k(), test.w(), test.profits(), test.capital()) == test.expected());
            check(byHeap(test.k(), test.w(), test.profits(), test.capital()) == test.expected());
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from 'node:assert/strict';


class MaxHeap {
  data = [];

  get size() { return this.data.length; }

  push(entry) {
    const a = this.data;
    let i = a.length;
    a.push(entry);
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (a[p][0] >= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }

  pop() {
    const a = this.data;
    const top = a[0];
    const last = a.pop();
    if (!a.length) return top;
    a[0] = last;
    let i = 0;
    while (2 * i + 1 < a.length) {
      let child = 2 * i + 1;
      if (child + 1 < a.length && a[child + 1][0] > a[child][0]) child++;
      if (a[i][0] >= a[child][0]) break;
      [a[i], a[child]] = [a[child], a[i]];
      i = child;
    }
    return top;
  }
}

function brute(k, w, profits, capital) {
  const used = profits.map(() => false);
  function visit(remaining, funds) {
    let best = funds;
    if (remaining === 0) return best;
    for (let i = 0; i < profits.length; i++) {
      if (used[i] || capital[i] > funds) continue;
      used[i] = true;
      best = Math.max(best, visit(remaining - 1, funds + profits[i]));
      used[i] = false;
    }
    return best;
  }
  return visit(Math.min(k, profits.length), w);
}

function byScan(k, w, profits, capital) {
  const used = profits.map(() => false);
  for (let round = 0; round < k; round++) {
    let best = -1;
    for (let i = 0; i < profits.length; i++) {
      if (!used[i] && capital[i] <= w && (best < 0 || profits[i] > profits[best])) best = i;
    }
    if (best < 0 || profits[best] === 0) break;
    used[best] = true;
    w += profits[best];
  }
  return w;
}

function byHeap(k, w, profits, capital) {
  const projects = capital.map((required, i) => ({required, profit: profits[i]}));
  projects.sort((a, b) => a.required - b.required);
  const ready = new MaxHeap();
  let next = 0;
  for (let round = 0; round < k; round++) {
    while (next < projects.length && projects[next].required <= w) {
      ready.push([projects[next].profit, next]);
      next++;
    }
    if (!ready.size) break;
    const [profit] = ready.pop();
    if (profit === 0) break;
    w += profit;
  }
  return w;
}

const cases = [
  [2, 1, [2, 8, 4], [1, 3, 2], 11], [1, 3, [7, 4], [3, 0], 10],
  [4, 0, [2, 8], [1, 2], 0], [5, 0, [0, 8], [0, 1], 0],
  [5, 4, [1, 2], [4, 4], 7], [2, 0, [2, 2, 9], [0, 0, 2], 11],
  [1, 1000000000, [10000], [1000000000], 1000010000],
  [3, 2, [1, 1, 6, 10], [2, 3, 4, 9], 10],
];
for (const [k, w, profits, capital, expected] of cases) {
  assert.equal(brute(k, w, profits, capital), expected);
  assert.equal(byScan(k, w, profits, capital), expected);
  assert.equal(byHeap(k, w, profits, capital), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```php
<?php
declare(strict_types=1);

function check(bool $ok): void {
    if (!$ok) {
        throw new RuntimeException("Sai kết quả");
    }
}

function brute(int $k, int $w, array $profits, array $capital): int {
    $used = array_fill(0, count($profits), false);
    $visit = function (int $remaining, int $funds) use (&$visit, &$used, $profits, $capital): int {
        $best = $funds;
        if ($remaining === 0) {
            return $best;
        }
        foreach ($profits as $i => $profit) {
            if ($used[$i] || $capital[$i] > $funds) {
                continue;
            }
            $used[$i] = true;
            $best = max($best, $visit($remaining - 1, $funds + $profit));
            $used[$i] = false;
        }
        return $best;
    };
    return $visit(min($k, count($profits)), $w);
}

function byScan(int $k, int $w, array $profits, array $capital): int {
    $used = array_fill(0, count($profits), false);
    for ($round = 0; $round < $k; $round++) {
        $best = -1;
        foreach ($profits as $i => $profit) {
            if (!$used[$i] && $capital[$i] <= $w && ($best < 0 || $profit > $profits[$best])) {
                $best = $i;
            }
        }
        if ($best < 0 || $profits[$best] === 0) {
            break;
        }
        $used[$best] = true;
        $w += $profits[$best];
    }
    return $w;
}

function byHeap(int $k, int $w, array $profits, array $capital): int {
    $projects = [];
    foreach ($capital as $i => $required) {
        $projects[] = [$required, $profits[$i]];
    }
    usort($projects, fn(array $a, array $b): int => $a[0] <=> $b[0]);
    $ready = new SplPriorityQueue();
    $next = 0;
    $n = count($projects);
    for ($round = 0; $round < $k; $round++) {
        while ($next < $n && $projects[$next][0] <= $w) {
            $profit = $projects[$next][1];
            $ready->insert($profit, $profit);
            $next++;
        }
        if ($ready->isEmpty()) {
            break;
        }
        $profit = $ready->extract();
        if ($profit === 0) {
            break;
        }
        $w += $profit;
    }
    return $w;
}

$cases = [
    [2, 1, [2, 8, 4], [1, 3, 2], 11], [1, 3, [7, 4], [3, 0], 10],
    [4, 0, [2, 8], [1, 2], 0], [5, 0, [0, 8], [0, 1], 0],
    [5, 4, [1, 2], [4, 4], 7], [2, 0, [2, 2, 9], [0, 0, 2], 11],
    [1, 1000000000, [10000], [1000000000], 1000010000], [3, 2, [1, 1, 6, 10], [2, 3, 4, 9], 10],
];
foreach ($cases as [$k, $w, $profits, $capital, $expected]) {
    foreach (["brute", "byScan", "byHeap"] as $solve) {
        check($solve($k, $w, $profits, $capital) === $expected);
    }
}

printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
use std::collections::BinaryHeap;

fn brute(k: usize, w: i32, profits: &[i32], capital: &[i32]) -> i32 {
    fn visit(
        remaining: usize,
        funds: i32,
        profits: &[i32],
        capital: &[i32],
        used: &mut [bool],
    ) -> i32 {
        let mut best = funds;
        if remaining == 0 {
            return best;
        }
        for (i, &profit) in profits.iter().enumerate() {
            if used[i] || capital[i] > funds {
                continue;
            }
            used[i] = true;
            best = best.max(visit(remaining - 1, funds + profit, profits, capital, used));
            used[i] = false;
        }
        best
    }
    visit(
        k.min(profits.len()),
        w,
        profits,
        capital,
        &mut vec![false; profits.len()],
    )
}

fn by_scan(k: usize, mut w: i32, profits: &[i32], capital: &[i32]) -> i32 {
    let mut used = vec![false; profits.len()];
    for _ in 0..k {
        let best = (0..profits.len())
            .filter(|&i| !used[i] && capital[i] <= w)
            .max_by_key(|&i| profits[i]);
        let Some(i) = best else { break };
        if profits[i] == 0 {
            break;
        }
        used[i] = true;
        w += profits[i];
    }
    w
}

fn by_heap(k: usize, mut w: i32, profits: &[i32], capital: &[i32]) -> i32 {
    let mut projects: Vec<_> = capital
        .iter()
        .copied()
        .zip(profits.iter().copied())
        .collect();
    projects.sort_unstable_by_key(|&(required, _)| required);
    let mut ready = BinaryHeap::new();
    let mut next = 0;
    for _ in 0..k {
        while next < projects.len() && projects[next].0 <= w {
            ready.push(projects[next].1);
            next += 1;
        }
        let Some(profit) = ready.pop() else { break };
        if profit == 0 {
            break;
        }
        w += profit;
    }
    w
}

fn main() {
    let cases = [
        (2, 1, vec![2, 8, 4], vec![1, 3, 2], 11),
        (1, 3, vec![7, 4], vec![3, 0], 10),
        (4, 0, vec![2, 8], vec![1, 2], 0),
        (5, 0, vec![0, 8], vec![0, 1], 0),
        (5, 4, vec![1, 2], vec![4, 4], 7),
        (2, 0, vec![2, 2, 9], vec![0, 0, 2], 11),
        (
            1,
            1_000_000_000,
            vec![10_000],
            vec![1_000_000_000],
            1_000_010_000,
        ),
        (3, 2, vec![1, 1, 6, 10], vec![2, 3, 4, 9], 10),
    ];
    for (k, w, profits, capital, expected) in &cases {
        for solve in [brute, by_scan, by_heap] {
            assert_eq!(solve(*k, *w, profits, capital), *expected);
        }
    }
    println!("{0}/{0} ca đúng", cases.len());
}
```

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Trừ vốn yêu cầu khi làm dự án.** Vốn yêu cầu chỉ là điều kiện. Phép cập nhật duy nhất là cộng lợi nhuận ròng.
- **Xếp heap theo ngưỡng hoặc xếp mọi lợi nhuận vào ngay.** Khóa heap phải là lợi nhuận, còn các mục chưa đủ vốn phải đứng ngoài. Nếu sắp riêng hai mảng, ngưỡng và lợi nhuận của cùng dự án sẽ bị tách.
- **Dùng set để chứa lợi nhuận.** Hai dự án lời 2 vẫn là hai dự án, có thể làm cả hai nếu đủ lượt.
- **Dùng sai thứ tự của heap.** Python dùng lợi nhuận âm với `heapq`. Java dùng `Comparator.reverseOrder()`, Go đảo `Less`, PHP và Rust có hàng đợi ưu tiên chiều max. TS và JS dùng hàm so sánh số khi sắp ngưỡng, rồi vun max-heap theo lợi nhuận.

## Câu hỏi tự kiểm tra

> [!question]- Vốn đúng bằng ngưỡng có thể làm dự án không?
> Có. Con trỏ đưa dự án vào heap khi ngưỡng ≤ vốn, kể cả khi hai số bằng nhau.

> [!question]- Chọn dự án lời 0 có giúp mở khóa vòng sau không?
> Không. Vốn giữ nguyên. Nếu đó là lợi nhuận lớn nhất đã mở, có thể dừng.

> [!question]- Khi nào bản quét và bản heap có thể chọn khác dự án mà vẫn có cùng vốn cuối?
> Khi nhiều dự án khả dụng cùng lợi nhuận tốt nhất. Dự án nào được lấy cũng làm vốn tăng như nhau; các dự án đồng hạng chưa làm vẫn nằm trong tập ứng viên.

## Tham khảo

- Đề, ngưỡng vốn và giới hạn chính thức. [LeetCode 502](https://leetcode.com/problems/ipo/)
- Hành vi so sánh của các heap thư viện. [Python heapq](https://docs.python.org/3/library/heapq.html) · [Go container/heap](https://pkg.go.dev/container/heap) · [Java PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html) · [PHP SplPriorityQueue](https://www.php.net/manual/en/class.splpriorityqueue.php) · [Rust BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html)
