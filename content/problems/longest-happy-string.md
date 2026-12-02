---
title: "Longest Happy String"
description: "Nối chữ còn nhiều nhất được phép, dùng quét ba ô hoặc max-heap để tối đa hóa độ dài."
date: 2026-12-02
tags: [algorithms, neetcode, heap, greedy]
type: problem
level: intermediate
draft: false
lc: 1405
sources:
  - https://leetcode.com/problems/longest-happy-string/
---

> [!tldr] Đọc nhanh
> - Đây là bài dùng **tối đa** mỗi số chữ, nên có thể bỏ phần thừa.
> - Mỗi lượt chọn chữ còn nhiều nhất trong số các chữ được phép. Chữ vừa đứng hai lần ở cuối tạm bị chặn.
> - Có đúng ba chữ nên quét trực tiếp đơn giản và tuyến tính theo độ dài kết quả. Max-heap thực hiện cùng quy tắc khi bảng chữ cái lớn hơn.

> [!info] Bối cảnh
> Bài LeetCode 1405 thuộc [[posts/2026-11-23-neetcode-heap-top-k|ga SRCH-03: Heap và top K]] trên **tuyến NeetCode: Tìm kiếm và heap**. Mình đổi luật của [[problems/reorganize-string|Reorganize String]] thành cho phép hai chữ giống nhau đứng cạnh nhau. Bạn chỉ cần biết mảng và vòng lặp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Hậu tố** là phần cuối của chuỗi. Hai chữ cuối cho biết chữ nào đang bị chặn.
> - **Chữ phân cách** tách hai lượt dùng của một chữ khác.
> - [[concepts/greedy-choice|Lựa chọn tham lam]] là chọn ở lượt hiện tại dựa vào trạng thái đang có. Mình sẽ kiểm tra lựa chọn đó có giữ được độ dài tối đa hay không.

## Hình dung trước: trang trí dây cờ

Mình có năm cờ đỏ và một cờ vàng, được phép treo tối đa hai cờ cùng màu liền nhau. Khi đã treo đôi đỏ, mình cần một cờ vàng để bắt đầu đôi đỏ tiếp. Sau khi hết màu xen giữa thì dừng, dù còn một cờ đỏ.

| Đời thường | Khái niệm |
|---|---|
| Chồng cờ còn nhiều nhất | Ưu tiên cao nhất |
| Đã có hai cờ đỏ ở cuối | Chặn thêm chữ `a` |
| Một cờ vàng ở giữa | Dấu phân cách để dùng lại `a` |

```mermaid
flowchart TB
  A["Kho a: 5, c: 1"] --> B["Đặt aa, chặn a"]
  B --> C["Đặt c để mở chặn"]
  C --> D["Đặt aa, rồi dừng"]
```

## Vấn đề: xếp được nhiều chữ nhất

Có tối đa `a` chữ `a`, `b` chữ `b` và `c` chữ `c`. Mỗi số nằm trong 0 đến 100 và ít nhất một số dương. Hãy dựng chuỗi dài nhất không có bộ ba chữ giống nhau liên tiếp. Có thể trả bất kỳ kết quả nào đạt độ dài tối đa. Với kho `(5, 0, 1)`, `"aacaa"` dài 5 là tối đa. [Đề gốc](https://leetcode.com/problems/longest-happy-string/)

## Cơ chế

### Vét cạn mọi bước nối

Từ một tiền tố, thử nối từng chữ còn kho mà không tạo bộ ba. Gỡ chữ khi quay về để thử lựa chọn khác. Lấy độ dài lớn nhất của mọi tiền tố đã gặp. Với `N = a + b + c`, có chặn trên O(3ᴺ) thời gian và O(N) bộ nhớ cho ngăn xếp cùng tiền tố. Mình dùng bản vét cạn để làm chuẩn cho các ca nhỏ.

### Chọn chữ còn nhiều nhất trong số chữ hợp lệ

Quét ba số đếm, bỏ qua chữ đã đứng hai lần ở cuối rồi chọn chữ có số đếm lớn nhất. Nối đúng một chữ, giảm kho và lặp lại. Khi không còn lựa chọn hợp lệ, trả kết quả hiện có. Bản dùng max-heap lấy phần tử đầu tiên. Nếu chữ đó bị chặn, lấy phần tử kế, rồi trả chữ đầu về heap với số đếm cũ. Chỉ giảm số đếm của chữ thực sự được nối.

Nếu `L` là độ dài kết quả, bản quét ba chữ mất O(L) thời gian, O(1) trạng thái ngoài vùng dựng kết quả. Với `σ` loại chữ, quét mỗi lượt tốn O(σ), còn heap dựng từ bảng đếm tốn O(σ + L log(σ + 1)) nếu dùng heapify và dùng O(σ) trạng thái. Các bản dựng bằng cách chèn từng mục có thêm O(σ log(σ + 1)) ở bước khởi tạo. Với kho `(100, 10, 10)`, cả hai trả 62 chữ. Lượt đo JavaScript đếm 189 lần xét ô kho ở bản quét (kể cả lượt dừng), 83 lần push và 83 lần pop ở bản heap (gồm khởi tạo). Số lần xét ô và thao tác heap có chi phí khác nhau.

### Vì sao dừng ở đúng độ dài tối đa?

Gọi `m` là số bản sao của chữ nhiều nhất và `t = N - m`. Các chữ khác chia chữ nhiều nhất thành nhiều nhất `t + 1` khối, mỗi khối tối đa hai chữ. Độ dài bị chặn trên bởi `t + min(m, 2(t + 1))`.

- **Khi `m > 2(t + 1)`**, chữ đó vẫn nhiều nhất sau lần nối đầu của mỗi cặp. Thuật toán đặt hai bản sao rồi một chữ khác. Sau mỗi lượt như vậy, `m` giảm 2 còn `t` giảm 1, nên phần chênh so với giới hạn vẫn dương. Khi hết chữ ngăn, đặt hai bản sao cuối và đạt đúng chặn trên.
- **Khi `m ≤ 2(t + 1)`**, mọi chữ ban đầu đều có đủ chỗ. Với một chữ còn `u` bản sao và `v` chữ khác, lượng chỗ là `2(v + 1) - r`, trong đó `r` là số bản sao của chính chữ đó đã nằm liền nhau ở cuối tiền tố (0, 1 hoặc 2). Nối chữ `y` giữ được giới hạn của chính `y` vì dùng một bản sao cho một chỗ. Một chữ khác `x` chỉ có thể mất đủ chỗ nếu trước lượt đó nó có `u > 2v`. Nó là chữ nhiều nhất duy nhất và chưa bị chặn bởi hai bản sao, vì nếu bị chặn thì giới hạn cũ đã yêu cầu `u ≤ 2v`. Quy tắc tham lam đã chọn nó, nên tình huống thiếu chỗ không xảy ra. Bất biến giữ cho đến khi dùng hết kho.

## Ví dụ chạy được

Tám ca kiểm độ dài, kho của từng chữ và mọi bộ ba liền nhau. Bản vét cạn chạy trên kho nhỏ, gồm cả ca cần bỏ bản sao thừa và ca vừa đủ chữ phân cách. Lượt kiểm JavaScript riêng đối chiếu độ dài với vét cạn trên 563 bộ số đếm nhỏ.

[TypeScript](../code/neetcode-longest-happy-string/solution.ts) · [Python](../code/neetcode-longest-happy-string/solution.py) · [Go](../code/neetcode-longest-happy-string/solution.go) · [Java](../code/neetcode-longest-happy-string/solution.java) · [JavaScript](../code/neetcode-longest-happy-string/solution.js) · [PHP](../code/neetcode-longest-happy-string/solution.php) · [Rust](../code/neetcode-longest-happy-string/solution.rs)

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

function blocked(out: number[], id: number): boolean {
  return out.at(-1) === id && out.at(-2) === id;
}

function bruteLength(inventory: number[]): number {
  const left = [...inventory];
  const path: number[] = [];
  function visit(): number {
    let best = path.length;
    for (let id = 0; id < 3; id++) {
      if (left[id] === 0 || blocked(path, id)) continue;
      left[id]--;
      path.push(id);
      best = Math.max(best, visit());
      path.pop();
      left[id]++;
    }
    return best;
  }
  return visit();
}

function render(out: number[]): string {
  return String.fromCharCode(...out.map(id => id + 97));
}

function byScan(inventory: number[]): string {
  const left = [...inventory];
  const out: number[] = [];
  while (true) {
    let best = -1;
    for (let id = 0; id < 3; id++) {
      if (left[id] > 0 && !blocked(out, id) && (best < 0 || left[id] > left[best])) best = id;
    }
    if (best < 0) return render(out);
    out.push(best);
    left[best]--;
  }
}

function byHeap(inventory: number[]): string {
  const queue = new MaxHeap();
  inventory.forEach((n, id) => { if (n > 0) queue.push([n, id]); });
  const out: number[] = [];
  while (queue.size) {
    const first = queue.pop();
    let choice = first;
    if (blocked(out, first[1])) {
      if (!queue.size) break;
      choice = queue.pop();
      queue.push(first);
    }
    const [n, id] = choice;
    out.push(id);
    if (n > 1) queue.push([n - 1, id]);
  }
  return render(out);
}

const cases: [number[], number][] = [
  [[0, 0, 4], 2], [[5, 0, 1], 5], [[2, 2, 2], 6], [[8, 1, 2], 11],
  [[12, 2, 1], 11], [[1, 3, 5], 9], [[100, 0, 0], 2], [[100, 100, 100], 300],
];
for (const [inventory, expected] of cases) {
  if (inventory.reduce((a, b) => a + b, 0) <= 15) assert.equal(bruteLength(inventory), expected);
  for (const out of [byScan(inventory), byHeap(inventory)]) {
    assert.equal(out.length, expected);
    assert.ok(!/(.)\1\1/.test(out));
    inventory.forEach((limit, id) => {
      assert.ok([...out].filter(ch => ch.charCodeAt(0) === 97 + id).length <= limit);
    });
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
from heapq import heapify, heappop, heappush


def blocked(out, i):
    return len(out) >= 2 and out[-1] == i and out[-2] == i


def brute_length(inventory):
    left = list(inventory)
    path = []

    def visit():
        best = len(path)
        for i in range(3):
            if not left[i] or blocked(path, i):
                continue
            left[i] -= 1
            path.append(i)
            best = max(best, visit())
            path.pop()
            left[i] += 1
        return best

    return visit()


def by_scan(inventory):
    left, out = list(inventory), []
    while True:
        best = -1
        for i in range(3):
            if left[i] and not blocked(out, i) and (best < 0 or left[i] > left[best]):
                best = i
        if best < 0:
            return "".join(chr(i + 97) for i in out)
        out.append(best)
        left[best] -= 1


def by_heap(inventory):
    queue = [(-n, i) for i, n in enumerate(inventory) if n]
    heapify(queue)
    out = []
    while queue:
        first = heappop(queue)
        if blocked(out, first[1]):
            if not queue:
                break
            chosen = heappop(queue)
            heappush(queue, first)
        else:
            chosen = first
        neg_count, i = chosen
        out.append(i)
        if neg_count < -1:
            heappush(queue, (neg_count + 1, i))
    return "".join(chr(i + 97) for i in out)


cases = [
    ([0, 0, 4], 2), ([5, 0, 1], 5), ([2, 2, 2], 6), ([8, 1, 2], 11),
    ([12, 2, 1], 11), ([1, 3, 5], 9), ([100, 0, 0], 2), ([100, 100, 100], 300),
]
for inventory, expected in cases:
    if sum(inventory) <= 15:
        assert brute_length(inventory) == expected
    for out in [by_scan(inventory), by_heap(inventory)]:
        assert len(out) == expected
        assert all(not letter * 3 in out for letter in "abc")
        assert all(out.count(ch) <= n for ch, n in zip("abc", inventory))
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"container/heap"
	"fmt"
	"strings"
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

func blocked(out []byte, i int) bool {
	n := len(out)
	ch := 'a' + byte(i)
	return n >= 2 && out[n-1] == ch && out[n-2] == ch
}

func bruteLength(left [3]int) int {
	path := []byte{}
	var visit func() int
	visit = func() int {
		best := len(path)
		for i, n := range left {
			if n == 0 || blocked(path, i) {
				continue
			}
			left[i]--
			path = append(path, 'a'+byte(i))
			best = max(best, visit())
			path = path[:len(path)-1]
			left[i]++
		}
		return best
	}
	return visit()
}

func byScan(left [3]int) string {
	out := []byte{}
	for {
		best := -1
		for i, n := range left {
			if n > 0 && !blocked(out, i) && (best < 0 || n > left[best]) {
				best = i
			}
		}
		if best < 0 {
			return string(out)
		}
		out = append(out, 'a'+byte(best))
		left[best]--
	}
}

func byHeap(inventory [3]int) string {
	queue := maxHeap{}
	for i, n := range inventory {
		if n > 0 {
			queue = append(queue, entry{n, i})
		}
	}
	heap.Init(&queue)
	out := []byte{}
	for queue.Len() > 0 {
		first := heap.Pop(&queue).(entry)
		chosen := first
		if blocked(out, first.id) {
			if queue.Len() == 0 {
				break
			}
			chosen = heap.Pop(&queue).(entry)
			heap.Push(&queue, first)
		}
		out = append(out, 'a'+byte(chosen.id))
		if chosen.count > 1 {
			heap.Push(&queue, entry{chosen.count - 1, chosen.id})
		}
	}
	return string(out)
}

func main() {
	cases := []struct {
		inventory [3]int
		expected  int
	}{
		{[3]int{0, 0, 4}, 2}, {[3]int{5, 0, 1}, 5}, {[3]int{2, 2, 2}, 6}, {[3]int{8, 1, 2}, 11},
		{[3]int{12, 2, 1}, 11}, {[3]int{1, 3, 5}, 9}, {[3]int{100, 0, 0}, 2}, {[3]int{100, 100, 100}, 300},
	}
	for _, c := range cases {
		a, b, z := c.inventory[0], c.inventory[1], c.inventory[2]
		if a+b+z <= 15 && bruteLength(c.inventory) != c.expected {
			panic("Sai độ dài")
		}
		for _, out := range []string{byScan(c.inventory), byHeap(c.inventory)} {
			if len(out) != c.expected {
				panic("Sai độ dài")
			}
			for i, n := range c.inventory {
				ch := string('a' + byte(i))
				if strings.Contains(out, strings.Repeat(ch, 3)) || strings.Count(out, ch) > n {
					panic("Sai ràng buộc")
				}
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
    record Entry(int count, int id) {}

    static PriorityQueue<Entry> maxHeap() {
        return new PriorityQueue<>(Comparator.comparingInt(Entry::count).reversed());
    }

    static void check(boolean ok) {
        if (!ok) {
            throw new AssertionError("Sai kết quả");
        }
    }

    static boolean blocked(StringBuilder out, int id) {
        int n = out.length();
        char ch = (char) ('a' + id);
        return n >= 2 && out.charAt(n - 1) == ch && out.charAt(n - 2) == ch;
    }

    static int bruteLength(int[] left, StringBuilder path) {
        int best = path.length();
        for (int i = 0; i < left.length; i++) {
            if (left[i] == 0 || blocked(path, i)) {
                continue;
            }
            left[i]--;
            path.append((char) ('a' + i));
            best = Math.max(best, bruteLength(left, path));
            path.setLength(path.length() - 1);
            left[i]++;
        }
        return best;
    }

    static String byScan(int[] inventory) {
        int[] left = inventory.clone();
        var out = new StringBuilder();
        while (true) {
            int best = -1;
            for (int i = 0; i < left.length; i++) {
                if (left[i] > 0 && !blocked(out, i) && (best < 0 || left[i] > left[best])) {
                    best = i;
                }
            }
            if (best < 0) {
                return out.toString();
            }
            out.append((char) ('a' + best));
            left[best]--;
        }
    }

    static String byHeap(int[] inventory) {
        var queue = maxHeap();
        for (int i = 0; i < inventory.length; i++) {
            if (inventory[i] > 0) {
                queue.add(new Entry(inventory[i], i));
            }
        }
        var out = new StringBuilder();
        while (!queue.isEmpty()) {
            var first = queue.remove();
            var chosen = first;
            if (blocked(out, first.id())) {
                if (queue.isEmpty()) {
                    break;
                }
                chosen = queue.remove();
                queue.add(first);
            }
            out.append((char) ('a' + chosen.id()));
            if (chosen.count() > 1) {
                queue.add(new Entry(chosen.count() - 1, chosen.id()));
            }
        }
        return out.toString();
    }

    public static void main(String[] args) {
        int[][] cases = {{0,0,4}, {5,0,1}, {2,2,2}, {8,1,2}, {12,2,1}, {1,3,5}, {100,0,0}, {100,100,100}};
        int[] expected = {2, 5, 6, 11, 11, 9, 2, 300};
        for (int i = 0; i < cases.length; i++) {
            int[] inventory = cases[i];
            if (Arrays.stream(inventory).sum() <= 15) {
                check(bruteLength(inventory.clone(), new StringBuilder()) == expected[i]);
            }
            for (String out : new String[]{byScan(inventory), byHeap(inventory)}) {
                check(out.length() == expected[i]);
                for (int id = 0; id < inventory.length; id++) {
                    char ch = (char) ('a' + id);
                    check(!out.contains(String.valueOf(ch).repeat(3)));
                    check(out.chars().filter(c -> c == ch).count() <= inventory[id]);
                }
            }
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

function blocked(out, id) {
  return out.at(-1) === id && out.at(-2) === id;
}

function bruteLength(inventory) {
  const left = [...inventory];
  const path = [];
  function visit() {
    let best = path.length;
    for (let id = 0; id < 3; id++) {
      if (left[id] === 0 || blocked(path, id)) continue;
      left[id]--;
      path.push(id);
      best = Math.max(best, visit());
      path.pop();
      left[id]++;
    }
    return best;
  }
  return visit();
}

function render(out) {
  return String.fromCharCode(...out.map(id => id + 97));
}

function byScan(inventory) {
  const left = [...inventory];
  const out = [];
  while (true) {
    let best = -1;
    for (let id = 0; id < 3; id++) {
      if (left[id] > 0 && !blocked(out, id) && (best < 0 || left[id] > left[best])) best = id;
    }
    if (best < 0) return render(out);
    out.push(best);
    left[best]--;
  }
}

function byHeap(inventory) {
  const queue = new MaxHeap();
  inventory.forEach((n, id) => { if (n > 0) queue.push([n, id]); });
  const out = [];
  while (queue.size) {
    const first = queue.pop();
    let choice = first;
    if (blocked(out, first[1])) {
      if (!queue.size) break;
      choice = queue.pop();
      queue.push(first);
    }
    const [n, id] = choice;
    out.push(id);
    if (n > 1) queue.push([n - 1, id]);
  }
  return render(out);
}

const cases = [
  [[0, 0, 4], 2], [[5, 0, 1], 5], [[2, 2, 2], 6], [[8, 1, 2], 11],
  [[12, 2, 1], 11], [[1, 3, 5], 9], [[100, 0, 0], 2], [[100, 100, 100], 300],
];
for (const [inventory, expected] of cases) {
  if (inventory.reduce((a, b) => a + b, 0) <= 15) assert.equal(bruteLength(inventory), expected);
  for (const out of [byScan(inventory), byHeap(inventory)]) {
    assert.equal(out.length, expected);
    assert.ok(!/(.)\1\1/.test(out));
    inventory.forEach((limit, id) => {
      assert.ok([...out].filter(ch => ch.charCodeAt(0) === 97 + id).length <= limit);
    });
  }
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

function blocked(string $out, int $i): bool {
    return str_ends_with($out, str_repeat(chr(97 + $i), 2));
}

function bruteLength(array $left): int {
    $path = "";
    $visit = function () use (&$visit, &$left, &$path): int {
        $best = strlen($path);
        for ($i = 0; $i < 3; $i++) {
            if (!$left[$i] || blocked($path, $i)) {
                continue;
            }
            $left[$i]--;
            $path .= chr(97 + $i);
            $best = max($best, $visit());
            $path = substr($path, 0, -1);
            $left[$i]++;
        }
        return $best;
    };
    return $visit();
}

function byScan(array $left): string {
    $out = "";
    while (true) {
        $best = -1;
        for ($i = 0; $i < 3; $i++) {
            if ($left[$i] && !blocked($out, $i) && ($best < 0 || $left[$i] > $left[$best])) {
                $best = $i;
            }
        }
        if ($best < 0) {
            return $out;
        }
        $out .= chr(97 + $best);
        $left[$best]--;
    }
}

function byHeap(array $inventory): string {
    $queue = new SplPriorityQueue();
    $queue->setExtractFlags(SplPriorityQueue::EXTR_BOTH);
    foreach ($inventory as $i => $n) {
        if ($n > 0) {
            $queue->insert($i, $n);
        }
    }
    $out = "";
    while (!$queue->isEmpty()) {
        $first = $queue->extract();
        $chosen = $first;
        if (blocked($out, $first["data"])) {
            if ($queue->isEmpty()) {
                break;
            }
            $chosen = $queue->extract();
            $queue->insert($first["data"], $first["priority"]);
        }
        $out .= chr(97 + $chosen["data"]);
        if ($chosen["priority"] > 1) {
            $queue->insert($chosen["data"], $chosen["priority"] - 1);
        }
    }
    return $out;
}

$cases = [
    [[0, 0, 4], 2], [[5, 0, 1], 5], [[2, 2, 2], 6], [[8, 1, 2], 11],
    [[12, 2, 1], 11], [[1, 3, 5], 9], [[100, 0, 0], 2], [[100, 100, 100], 300],
];
foreach ($cases as [$inventory, $expected]) {
    if (array_sum($inventory) <= 15) {
        check(bruteLength($inventory) === $expected);
    }
    foreach ([byScan($inventory), byHeap($inventory)] as $out) {
        check(strlen($out) === $expected);
        check(preg_match('/(.)\1\1/', $out) === 0);
        foreach ($inventory as $i => $n) {
            check(substr_count($out, chr(97 + $i)) <= $n);
        }
    }
}

printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
use std::collections::BinaryHeap;

fn blocked(out: &[u8], id: usize) -> bool {
    let ch = b'a' + id as u8;
    out.ends_with(&[ch, ch])
}

fn brute_length(mut left: [usize; 3]) -> usize {
    fn visit(left: &mut [usize; 3], path: &mut Vec<u8>) -> usize {
        let mut best = path.len();
        for i in 0..left.len() {
            if left[i] == 0 || blocked(path, i) {
                continue;
            }
            left[i] -= 1;
            path.push(b'a' + i as u8);
            best = best.max(visit(left, path));
            path.pop();
            left[i] += 1;
        }
        best
    }
    visit(&mut left, &mut Vec::new())
}

fn by_scan(mut left: [usize; 3]) -> String {
    let mut out = Vec::new();
    loop {
        let best = (0..left.len())
            .filter(|&i| left[i] > 0 && !blocked(&out, i))
            .max_by_key(|&i| left[i]);
        let Some(i) = best else { break };
        out.push(b'a' + i as u8);
        left[i] -= 1;
    }
    String::from_utf8(out).unwrap()
}

fn by_heap(inventory: [usize; 3]) -> String {
    let mut queue = BinaryHeap::from_iter(
        inventory
            .into_iter()
            .enumerate()
            .filter(|&(_, n)| n > 0)
            .map(|(i, n)| (n, i)),
    );
    let mut out = Vec::new();
    while let Some(first) = queue.pop() {
        let (n, i) = if blocked(&out, first.1) {
            let Some(second) = queue.pop() else { break };
            queue.push(first);
            second
        } else {
            first
        };
        out.push(b'a' + i as u8);
        if n > 1 {
            queue.push((n - 1, i));
        }
    }
    String::from_utf8(out).unwrap()
}

fn main() {
    let cases = [
        ([0, 0, 4], 2),
        ([5, 0, 1], 5),
        ([2, 2, 2], 6),
        ([8, 1, 2], 11),
        ([12, 2, 1], 11),
        ([1, 3, 5], 9),
        ([100, 0, 0], 2),
        ([100, 100, 100], 300),
    ];
    for (inventory, expected) in cases {
        if inventory.iter().sum::<usize>() <= 15 {
            assert_eq!(brute_length(inventory), expected);
        }
        for out in [by_scan(inventory), by_heap(inventory)] {
            assert_eq!(out.len(), expected);
            assert!(out
                .as_bytes()
                .windows(3)
                .all(|w| w[0] != w[1] || w[1] != w[2]));
            for (i, n) in inventory.into_iter().enumerate() {
                assert!(out.bytes().filter(|&ch| ch == b'a' + i as u8).count() <= n);
            }
        }
    }
    println!("{0}/{0} ca đúng", cases.len());
}
```

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Cố dùng hết kho.** Đề chỉ cấp hạn mức. Với `(0, 0, 4)`, kết quả `"cc"` đã đạt tối đa.
- **Chọn nhì rồi làm mất chữ đứng đầu.** Chữ bị chặn vẫn còn nguyên số đếm. Đưa nó trở lại heap sau khi lấy được chữ phân cách.
- **Đặt hai chữ mỗi lượt bất kể hậu tố.** Nếu hậu tố đã có một chữ giống chữ chọn, chỉ thêm được một. Bản mẫu nối từng chữ để kiểm tra đúng hai vị trí cuối.
- **So chuỗi thay vì kiểm ràng buộc.** Thứ tự đồng hạng khác nhau giữa heap; hãy kiểm độ dài, kho và bộ ba. Java đảo comparator, Go đảo `Less`, Rust dùng `BinaryHeap` sẵn chiều max. Python dùng khóa âm, PHP lấy cả dữ liệu và độ ưu tiên, TS và JS dùng cùng một cách vun heap.

## Câu hỏi tự kiểm tra

> [!question]- Nếu hậu tố là `aa` và heap chỉ còn `a`, làm gì?
> Dừng. Không có chữ phân cách để đặt thêm `a`.

> [!question]- Với mười chữ `a` và hai chữ khác, đặt được tối đa bao nhiêu chữ `a`?
> Hai chữ khác tạo ba khối. Mỗi khối chứa tối đa hai chữ `a`, nên đặt được tối đa sáu.

> [!question]- Có cần dùng heap để chọn từ ba chữ không?
> Không. Quét ba ô đã có chi phí hằng số mỗi lượt và giữ nguyên quy tắc tham lam.

## Tham khảo

- Đề và giới hạn chính thức. [LeetCode 1405](https://leetcode.com/problems/longest-happy-string/)
- Thứ tự heap và dữ liệu lấy ra. [Python heapq](https://docs.python.org/3/library/heapq.html) · [Go container/heap](https://pkg.go.dev/container/heap) · [Java PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html) · [PHP SplPriorityQueue](https://www.php.net/manual/en/class.splpriorityqueue.php) · [Rust BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html)
