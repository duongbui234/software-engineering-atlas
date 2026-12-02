---
title: "Reorganize String"
description: "Xếp lại chữ với một lượt chờ trong max-heap, hoặc điền trực tiếp ô chẵn rồi ô lẻ."
date: 2026-12-02
tags: [algorithms, neetcode, heap, greedy]
type: problem
level: intermediate
draft: false
lc: 767
sources:
  - https://leetcode.com/problems/reorganize-string/
---

> [!tldr] Đọc nhanh
> - Một chữ xuất hiện quá `ceil(n/2)` lần sẽ thiếu chữ khác để ngăn cách.
> - Max-heap chọn chữ còn nhiều nhất. Giữ chữ vừa dùng ngoài heap cho tới khi đặt được chữ khác.
> - Với cả chuỗi có sẵn, đặt chữ nhiều nhất vào các ô chẵn trước. Điền các chữ còn lại theo thứ tự ô chẵn rồi ô lẻ để đạt O(n + σ).

> [!info] Bối cảnh
> Bài LeetCode 767 thuộc [[posts/2026-11-23-neetcode-heap-top-k|ga SRCH-03: Heap và top K]] trên **tuyến NeetCode: Tìm kiếm và heap**. Mình dùng bài này để thấy vì sao một phần tử đứng đầu heap đôi khi phải chờ đúng một lượt. Bạn chỉ cần biết mảng và vòng lặp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Đa tập** giữ số bản sao của mỗi chữ, còn thứ tự có thể đổi.
> - [[concepts/heap|Max-heap]] lấy phần tử có độ ưu tiên lớn nhất trước.
> - **Hậu tố** là phần cuối của chuỗi đang xếp. Ở đây chỉ cần nhớ chữ cuối.

## Hình dung trước: xếp thẻ màu lên hàng móc

Mình có ba thẻ xanh và hai thẻ đỏ. Bất cứ hai móc cạnh nhau đều phải mang màu khác. Nếu chọn thẻ từ chồng lớn nhất, mình đặt chồng vừa dùng sang bên trước khi chọn lượt kế tiếp.

| Đời thường | Khái niệm |
|---|---|
| Chồng thẻ theo màu | Bảng đếm số lần xuất hiện |
| Chồng lớn nhất đang mở | Đỉnh [[concepts/heap\|max-heap]] |
| Chồng vừa dùng để bên cạnh | Chữ cuối chờ một lượt |

```mermaid
flowchart TB
  A["Còn k: 3, j: 2"] --> B["Đặt k, giữ k lại"]
  B --> C["Đặt j, trả k về heap"]
  C --> D["Xếp tiếp thành kjkjk"]
```

## Vấn đề: dùng đủ mọi chữ

Chuỗi `s` dài từ 1 đến 500, chỉ dùng chữ thường tiếng Anh. Đổi thứ tự để hai chữ cạnh nhau luôn khác nhau. Kết quả phải giữ đúng số bản sao của từng chữ. Trả chuỗi rỗng nếu không thể xếp. Ví dụ `"kkjkj"` có thể thành `"kjkjk"`, còn `"vvvvx"` có bốn chữ `v` nhưng chỉ một chữ ngăn cách. [Đề gốc](https://leetcode.com/problems/reorganize-string/)

## Cơ chế

Gọi `n` là độ dài chuỗi, `σ` là kích thước bảng chữ cái. Muốn đặt `m` bản sao của một chữ, cần ít nhất `m - 1` chữ khác làm dấu ngăn. Vì có `n - m` chữ khác, điều kiện cần là `m ≤ ceil(n/2)`. Hai cách tham lam dưới đây biến điều kiện đó thành một phép dựng.

### Vét cạn các tiền tố

Thử từng chữ còn kho và khác chữ cuối. Đặt chữ, giảm số đếm rồi đi sâu. Khi nhánh thất bại thì gỡ chữ để thử nhánh kế tiếp. Khác với thử hoán vị theo vị trí, hai bản sao cùng chữ mở một nhánh chung. Thời gian có chặn trên O(σⁿ) với `σ ≥ 2`, bộ nhớ phụ O(n + σ). Mình chỉ dùng bản này để đối chiếu ca ngắn.

### Max-heap và một lượt chờ

Đưa mỗi chữ có số đếm dương vào heap. Lấy chữ còn nhiều nhất, nối nó vào kết quả rồi đưa chữ đã giữ từ vòng trước trở lại heap nếu nó còn bản sao. Giảm số đếm chữ mới chọn và giữ nó ngoài heap. Khi heap cạn mà chữ giữ vẫn còn bản sao, trả chuỗi rỗng.

Để thấy lựa chọn này giữ được đường đi, gọi `M` là số chữ còn lại và `u` là số bản sao còn lại của một chữ. Mỗi chữ cần thỏa `u ≤ M - u + 1`. Riêng chữ ở cuối tiền tố mất chỗ đứng ngay đầu phần còn lại, nên phải thỏa `u ≤ M - u`. Sau khi đặt chữ `y`, giới hạn của chính `y` vẫn đúng vì số bản sao của `y` giảm một. Một chữ khác `x` chỉ có thể bị thiếu chỗ mới nếu số bản sao của nó lớn hơn tổng số bản sao của mọi chữ khác trước lượt đặt. Khi đó `x` là chữ nhiều nhất duy nhất và không bị giữ, vì một chữ bị giữ vốn đã phải thỏa giới hạn chặt hơn. Heap sẽ chọn chính `x`. Bất biến bắt đầu từ điều kiện `m ≤ ceil(n/2)` và giữ đến khi dùng hết chữ.

Có tối đa `σ` mục trong heap. Tính cả bảng đếm, bản heap mất O(σ + n log(σ + 1)) thời gian và O(σ) bộ nhớ phụ ngoài kết quả.

### Điền ô chẵn rồi đến ô lẻ

Tạo một mảng kết quả dài `n`. Điền toàn bộ chữ nhiều nhất trước tại các ô 0, 2, 4, rồi điền lần lượt từng nhóm chữ còn lại. Khi hết ô chẵn, chuyển sang 1, 3, 5. Các bản sao trong cùng một nhóm cách nhau hai ô, trừ nhóm có thể đi qua mốc chuyển.

Gọi `E = ceil(n/2)` là số ô chẵn. Nhóm nào có đúng `E` bản sao mà chưa được đặt đầu tiên thì nhóm đầu tiên đã dùng hết ô chẵn. Một nhóm thật sự đi qua mốc chuyển vì vậy có `u < E` bản sao. Nếu nó bắt đầu ở ô chẵn `2p`, nó lấy `E - p` ô chẵn và `u - E + p` ô lẻ đầu tiên. Ô lẻ cuối của nó không vượt `2p - 3`, nên không kề ô chẵn đầu của nó. Với `"xxxxxyyyyyz"`, nhóm `y` đi qua mốc đó, chiếm ô 10 rồi 1, 3, 5, 7.

Cách điền ô mất O(n + σ) thời gian, O(σ) bộ nhớ phụ ngoài kết quả. Với bảng chữ cái cố định, cả heap và điền ô đều tuyến tính theo `n`. Lượt đo JavaScript trên chuỗi gồm 250 chữ `m` và 250 chữ `n` đếm 500 lần đưa vào và 500 lần lấy ra khỏi heap; bản điền ô ghi đúng 500 vị trí. Phép đo đếm thao tác sau khi có bảng tần suất, chưa tính chi phí từng lần vun heap.

## Ví dụ chạy được

Mỗi bản kiểm tám ca, xét số bản sao và các cặp liền kề. Hai ca dài 500 chữ nằm hai phía của giới hạn `ceil(n/2)`. Bộ đối chiếu JavaScript riêng còn so heap và điền ô với vét cạn trên 2.555 bảng đếm nhỏ.

[TypeScript](../code/neetcode-reorganize-string/solution.ts) · [Python](../code/neetcode-reorganize-string/solution.py) · [Go](../code/neetcode-reorganize-string/solution.go) · [Java](../code/neetcode-reorganize-string/solution.java) · [JavaScript](../code/neetcode-reorganize-string/solution.js) · [PHP](../code/neetcode-reorganize-string/solution.php) · [Rust](../code/neetcode-reorganize-string/solution.rs)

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

function counts(s: string): number[] {
  const result = Array(26).fill(0);
  for (const ch of s) result[ch.charCodeAt(0) - 97]++;
  return result;
}

function brute(s: string): string {
  const left = counts(s);
  const path: number[] = [];
  function visit(): boolean {
    if (path.length === s.length) return true;
    for (let id = 0; id < left.length; id++) {
      if (left[id] === 0 || path.at(-1) === id) continue;
      left[id]--;
      path.push(id);
      if (visit()) return true;
      path.pop();
      left[id]++;
    }
    return false;
  }
  return visit() ? String.fromCharCode(...path.map(id => id + 97)) : "";
}

function byHeap(s: string): string {
  const queue = new MaxHeap();
  counts(s).forEach((n, id) => { if (n > 0) queue.push([n, id]); });
  const out: string[] = [];
  let held: Entry = [0, -1];
  while (queue.size) {
    const [n, id] = queue.pop();
    out.push(String.fromCharCode(97 + id));
    if (held[0] > 0) queue.push(held);
    held = [n - 1, id];
  }
  return held[0] === 0 ? out.join("") : "";
}

function bySlots(s: string): string {
  const left = counts(s);
  const maxId = left.indexOf(Math.max(...left));
  if (left[maxId] > Math.ceil(s.length / 2)) return "";
  const out: string[] = Array(s.length);
  let slot = 0;
  function place(id: number): void {
    for (let copies = 0; copies < left[id]; copies++) {
      if (slot >= s.length) slot = 1;
      out[slot] = String.fromCharCode(97 + id);
      slot += 2;
    }
  }
  place(maxId);
  left.forEach((_, id) => { if (id !== maxId) place(id); });
  return out.join("");
}

const cases: [string, boolean][] = [
  ["g", true], ["kkjkj", true], ["vvvvx", false], ["aabbcc", true],
  ["bbbddd", true], ["xxxxxyyyyyz", true], ["z".repeat(251) + "a".repeat(249), false],
  ["m".repeat(250) + "n".repeat(250), true],
];
for (const [input, possible] of cases) {
  const results = [byHeap(input), bySlots(input)];
  if (input.length <= 12) results.push(brute(input));
  for (const out of results) {
    assert.equal(Boolean(out), possible);
    if (possible) {
      assert.deepEqual(counts(out), counts(input));
      assert.ok(!/(.)\1/.test(out));
    }
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
from heapq import heapify, heappop, heappush


def counts(s):
    left = [0] * 26
    for ch in s:
        left[ord(ch) - 97] += 1
    return left


def brute(s):
    left = counts(s)
    path = []

    def visit():
        if len(path) == len(s):
            return True
        for i in range(26):
            if not left[i] or (path and path[-1] == i):
                continue
            left[i] -= 1
            path.append(i)
            if visit():
                return True
            path.pop()
            left[i] += 1
        return False

    return "".join(chr(i + 97) for i in path) if visit() else ""


def by_heap(s):
    queue = [(-n, i) for i, n in enumerate(counts(s)) if n]
    heapify(queue)
    held = (0, -1)
    out = []
    while queue:
        neg_count, i = heappop(queue)
        out.append(chr(i + 97))
        if held[0] < 0:
            heappush(queue, held)
        held = (neg_count + 1, i)
    return "".join(out) if held[0] == 0 else ""


def by_slots(s):
    left = counts(s)
    most = left.index(max(left))
    if left[most] > (len(s) + 1) // 2:
        return ""
    out = [""] * len(s)
    slot = 0
    for i in [most] + [j for j in range(26) if j != most]:
        for _ in range(left[i]):
            if slot >= len(s):
                slot = 1
            out[slot] = chr(i + 97)
            slot += 2
    return "".join(out)


cases = [
    ("g", True), ("kkjkj", True), ("vvvvx", False), ("aabbcc", True),
    ("bbbddd", True), ("xxxxxyyyyyz", True), ("z" * 251 + "a" * 249, False),
    ("m" * 250 + "n" * 250, True),
]
for s, possible in cases:
    outputs = [by_heap(s), by_slots(s)]
    if len(s) <= 12:
        outputs.append(brute(s))
    for out in outputs:
        assert bool(out) == possible
        if possible:
            assert counts(out) == counts(s)
            assert all(a != b for a, b in zip(out, out[1:]))
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"container/heap"
	"fmt"
	"slices"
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

func histogram(s string) (left [26]int) {
	for i := range s {
		left[s[i]-'a']++
	}
	return left
}

func brute(s string) string {
	left := histogram(s)
	path := make([]byte, 0, len(s))
	var visit func(last int) bool
	visit = func(last int) bool {
		if len(path) == len(s) {
			return true
		}
		for i, n := range left {
			if n == 0 || i == last {
				continue
			}
			left[i]--
			path = append(path, 'a'+byte(i))
			if visit(i) {
				return true
			}
			path = path[:len(path)-1]
			left[i]++
		}
		return false
	}
	if visit(-1) {
		return string(path)
	}
	return ""
}

func byHeap(s string) string {
	queue := maxHeap{}
	for i, n := range histogram(s) {
		if n > 0 {
			queue = append(queue, entry{n, i})
		}
	}
	heap.Init(&queue)
	out := make([]byte, 0, len(s))
	held := entry{0, -1}
	for queue.Len() > 0 {
		chosen := heap.Pop(&queue).(entry)
		out = append(out, 'a'+byte(chosen.id))
		if held.count > 0 {
			heap.Push(&queue, held)
		}
		held = entry{chosen.count - 1, chosen.id}
	}
	if held.count > 0 {
		return ""
	}
	return string(out)
}

func bySlots(s string) string {
	left := histogram(s)
	most := slices.Index(left[:], slices.Max(left[:]))
	if left[most] > (len(s)+1)/2 {
		return ""
	}
	out := make([]byte, len(s))
	slot := 0
	place := func(i int) {
		for copies := 0; copies < left[i]; copies++ {
			if slot >= len(out) {
				slot = 1
			}
			out[slot] = 'a' + byte(i)
			slot += 2
		}
	}
	place(most)
	for i := range left {
		if i != most {
			place(i)
		}
	}
	return string(out)
}

func main() {
	cases := []struct {
		s        string
		possible bool
	}{
		{"g", true}, {"kkjkj", true}, {"vvvvx", false}, {"aabbcc", true},
		{"bbbddd", true}, {"xxxxxyyyyyz", true}, {strings.Repeat("z", 251) + strings.Repeat("a", 249), false},
		{strings.Repeat("m", 250) + strings.Repeat("n", 250), true},
	}
	for _, c := range cases {
		outputs := []string{byHeap(c.s), bySlots(c.s)}
		if len(c.s) <= 12 {
			outputs = append(outputs, brute(c.s))
		}
		for _, out := range outputs {
			if (out != "") != c.possible || (c.possible && histogram(out) != histogram(c.s)) {
				panic("Sai kết quả")
			}
			for i := 1; i < len(out); i++ {
				if out[i] == out[i-1] {
					panic("Hai chữ liền nhau")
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

    static int[] counts(String s) {
        int[] left = new int[26];
        for (int i = 0; i < s.length(); i++) {
            left[s.charAt(i) - 'a']++;
        }
        return left;
    }

    static boolean visit(int[] left, StringBuilder path, int last, int size) {
        if (path.length() == size) {
            return true;
        }
        for (int i = 0; i < left.length; i++) {
            if (left[i] == 0 || i == last) {
                continue;
            }
            left[i]--;
            path.append((char) ('a' + i));
            if (visit(left, path, i, size)) {
                return true;
            }
            path.setLength(path.length() - 1);
            left[i]++;
        }
        return false;
    }

    static String brute(String s) {
        StringBuilder path = new StringBuilder();
        return visit(counts(s), path, -1, s.length()) ? path.toString() : "";
    }

    static String byHeap(String s) {
        int[] left = counts(s);
        var queue = maxHeap();
        for (int i = 0; i < left.length; i++) {
            if (left[i] > 0) {
                queue.add(new Entry(left[i], i));
            }
        }
        var out = new StringBuilder(s.length());
        var held = new Entry(0, -1);
        while (!queue.isEmpty()) {
            var chosen = queue.remove();
            out.append((char) ('a' + chosen.id()));
            if (held.count() > 0) {
                queue.add(held);
            }
            held = new Entry(chosen.count() - 1, chosen.id());
        }
        return held.count() == 0 ? out.toString() : "";
    }

    static String bySlots(String s) {
        int[] left = counts(s);
        int most = 0;
        for (int i = 1; i < left.length; i++) {
            if (left[i] > left[most]) {
                most = i;
            }
        }
        if (left[most] > (s.length() + 1) / 2) {
            return "";
        }
        char[] out = new char[s.length()];
        int slot = fill(out, 0, most, left[most]);
        for (int i = 0; i < left.length; i++) {
            if (i != most) {
                slot = fill(out, slot, i, left[i]);
            }
        }
        return new String(out);
    }

    static int fill(char[] out, int slot, int id, int count) {
        for (int copies = 0; copies < count; copies++) {
            if (slot >= out.length) {
                slot = 1;
            }
            out[slot] = (char) ('a' + id);
            slot += 2;
        }
        return slot;
    }

    public static void main(String[] args) {
        String[] cases = {
            "g", "kkjkj", "vvvvx", "aabbcc", "bbbddd", "xxxxxyyyyyz",
            "z".repeat(251) + "a".repeat(249), "m".repeat(250) + "n".repeat(250)
        };
        boolean[] expected = {true, true, false, true, true, true, false, true};
        for (int i = 0; i < cases.length; i++) {
            String s = cases[i];
            boolean possible = expected[i];
            String[] outputs = s.length() <= 12
                ? new String[]{byHeap(s), bySlots(s), brute(s)}
                : new String[]{byHeap(s), bySlots(s)};
            for (String out : outputs) {
                check(!out.isEmpty() == possible);
                if (possible) {
                    check(Arrays.equals(counts(out), counts(s)));
                }
                for (int j = 1; j < out.length(); j++) {
                    check(out.charAt(j - 1) != out.charAt(j));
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

function counts(s) {
  const result = Array(26).fill(0);
  for (const ch of s) result[ch.charCodeAt(0) - 97]++;
  return result;
}

function brute(s) {
  const left = counts(s);
  const path = [];
  function visit() {
    if (path.length === s.length) return true;
    for (let id = 0; id < left.length; id++) {
      if (left[id] === 0 || path.at(-1) === id) continue;
      left[id]--;
      path.push(id);
      if (visit()) return true;
      path.pop();
      left[id]++;
    }
    return false;
  }
  return visit() ? String.fromCharCode(...path.map(id => id + 97)) : "";
}

function byHeap(s) {
  const queue = new MaxHeap();
  counts(s).forEach((n, id) => { if (n > 0) queue.push([n, id]); });
  const out = [];
  let held = [0, -1];
  while (queue.size) {
    const [n, id] = queue.pop();
    out.push(String.fromCharCode(97 + id));
    if (held[0] > 0) queue.push(held);
    held = [n - 1, id];
  }
  return held[0] === 0 ? out.join("") : "";
}

function bySlots(s) {
  const left = counts(s);
  const maxId = left.indexOf(Math.max(...left));
  if (left[maxId] > Math.ceil(s.length / 2)) return "";
  const out = Array(s.length);
  let slot = 0;
  function place(id) {
    for (let copies = 0; copies < left[id]; copies++) {
      if (slot >= s.length) slot = 1;
      out[slot] = String.fromCharCode(97 + id);
      slot += 2;
    }
  }
  place(maxId);
  left.forEach((_, id) => { if (id !== maxId) place(id); });
  return out.join("");
}

const cases = [
  ["g", true], ["kkjkj", true], ["vvvvx", false], ["aabbcc", true],
  ["bbbddd", true], ["xxxxxyyyyyz", true], ["z".repeat(251) + "a".repeat(249), false],
  ["m".repeat(250) + "n".repeat(250), true],
];
for (const [input, possible] of cases) {
  const results = [byHeap(input), bySlots(input)];
  if (input.length <= 12) results.push(brute(input));
  for (const out of results) {
    assert.equal(Boolean(out), possible);
    if (possible) {
      assert.deepEqual(counts(out), counts(input));
      assert.ok(!/(.)\1/.test(out));
    }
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

function counts(string $s): array {
    $left = array_fill(0, 26, 0);
    foreach (str_split($s) as $ch) {
        $left[ord($ch) - 97]++;
    }
    return $left;
}

function brute(string $s): string {
    $left = counts($s);
    $path = "";
    $visit = function () use (&$visit, &$left, &$path, $s): bool {
        if (strlen($path) === strlen($s)) {
            return true;
        }
        foreach ($left as $i => $n) {
            $ch = chr(97 + $i);
            if (!$n || str_ends_with($path, $ch)) {
                continue;
            }
            $left[$i]--;
            $path .= $ch;
            if ($visit()) {
                return true;
            }
            $path = substr($path, 0, -1);
            $left[$i]++;
        }
        return false;
    };
    return $visit() ? $path : "";
}

function byHeap(string $s): string {
    $queue = new SplPriorityQueue();
    $queue->setExtractFlags(SplPriorityQueue::EXTR_BOTH);
    foreach (counts($s) as $i => $n) {
        if ($n > 0) {
            $queue->insert($i, $n);
        }
    }
    $out = "";
    $heldId = -1;
    $heldCount = 0;
    while (!$queue->isEmpty()) {
        $item = $queue->extract();
        $out .= chr(97 + $item["data"]);
        if ($heldCount > 0) {
            $queue->insert($heldId, $heldCount);
        }
        $heldId = $item["data"];
        $heldCount = $item["priority"] - 1;
    }
    return $heldCount === 0 ? $out : "";
}

function bySlots(string $s): string {
    $left = counts($s);
    $n = strlen($s);
    $max = max($left);
    $most = array_search($max, $left, true);
    if ($max > intdiv($n + 1, 2)) {
        return "";
    }
    $out = str_repeat(" ", $n);
    $slot = 0;
    $order = array_merge([$most], array_diff(range(0, 25), [$most]));
    foreach ($order as $i) {
        for ($copies = 0; $copies < $left[$i]; $copies++) {
            if ($slot >= $n) {
                $slot = 1;
            }
            $out[$slot] = chr(97 + $i);
            $slot += 2;
        }
    }
    return $out;
}

$cases = [
    ["g", true], ["kkjkj", true], ["vvvvx", false], ["aabbcc", true],
    ["bbbddd", true], ["xxxxxyyyyyz", true], [str_repeat("z", 251) . str_repeat("a", 249), false],
    [str_repeat("m", 250) . str_repeat("n", 250), true],
];
foreach ($cases as [$s, $possible]) {
    $outputs = [byHeap($s), bySlots($s)];
    if (strlen($s) <= 12) {
        $outputs[] = brute($s);
    }
    foreach ($outputs as $out) {
        check(($out !== "") === $possible);
        if ($possible) {
            check(counts($out) === counts($s));
            check(preg_match('/(.)\1/', $out) === 0);
        }
    }
}

printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
use std::collections::BinaryHeap;

fn counts(s: &str) -> [usize; 26] {
    let mut left = [0; 26];
    for ch in s.bytes() {
        left[(ch - b'a') as usize] += 1;
    }
    left
}

fn brute(s: &str) -> String {
    fn visit(left: &mut [usize; 26], path: &mut Vec<u8>, len: usize) -> bool {
        if path.len() == len {
            return true;
        }
        for i in 0..left.len() {
            let ch = b'a' + i as u8;
            if left[i] == 0 || path.last() == Some(&ch) {
                continue;
            }
            left[i] -= 1;
            path.push(ch);
            if visit(left, path, len) {
                return true;
            }
            path.pop();
            left[i] += 1;
        }
        false
    }
    let mut path = Vec::with_capacity(s.len());
    if visit(&mut counts(s), &mut path, s.len()) {
        String::from_utf8(path).unwrap()
    } else {
        String::new()
    }
}

fn by_heap(s: &str) -> String {
    let mut queue = BinaryHeap::from_iter(
        counts(s)
            .into_iter()
            .enumerate()
            .filter(|&(_, n)| n > 0)
            .map(|(i, n)| (n, i)),
    );
    let mut out = String::with_capacity(s.len());
    let mut held = (0, 0);
    while let Some((n, i)) = queue.pop() {
        out.push((b'a' + i as u8) as char);
        if held.0 > 0 {
            queue.push(held);
        }
        held = (n - 1, i);
    }
    if held.0 == 0 {
        out
    } else {
        String::new()
    }
}

fn by_slots(s: &str) -> String {
    let left = counts(s);
    let (most, max) = left
        .into_iter()
        .enumerate()
        .max_by_key(|&(_, n)| n)
        .unwrap();
    if max > s.len().div_ceil(2) {
        return String::new();
    }
    let mut out = vec![0; s.len()];
    let mut slot = 0;
    for i in std::iter::once(most).chain((0..left.len()).filter(|&i| i != most)) {
        for _ in 0..left[i] {
            if slot >= out.len() {
                slot = 1;
            }
            out[slot] = b'a' + i as u8;
            slot += 2;
        }
    }
    String::from_utf8(out).unwrap()
}

fn main() {
    let cases = [
        ("g".to_string(), true),
        ("kkjkj".to_string(), true),
        ("vvvvx".to_string(), false),
        ("aabbcc".to_string(), true),
        ("bbbddd".to_string(), true),
        ("xxxxxyyyyyz".to_string(), true),
        ("z".repeat(251) + &"a".repeat(249), false),
        ("m".repeat(250) + &"n".repeat(250), true),
    ];
    for (s, possible) in &cases {
        let mut outputs = vec![by_heap(s), by_slots(s)];
        if s.len() <= 12 {
            outputs.push(brute(s));
        }
        for out in outputs {
            assert_eq!(!out.is_empty(), *possible);
            if *possible {
                assert_eq!(counts(&out), counts(s));
                assert!(out.as_bytes().windows(2).all(|w| w[0] != w[1]));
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

- **Trả chữ vừa dùng vào heap quá sớm.** Nó có thể vẫn đứng đầu. Chỉ trả chữ cũ sau khi lấy và đặt một chữ khác, rồi cất riêng chữ mới.
- **So kết quả với một đáp án cố định.** Đồng hạng có thể cho nhiều cách xếp đúng. Python dùng tuple `(-số_đếm, mã_chữ)`, Rust dùng tuple `(số_đếm, mã_chữ)` trong max-heap, nên thứ tự đồng hạng có thể khác.
- **Đảo chiều ưu tiên.** Java dùng comparator giảm dần, Go đổi `Less` và gọi `heap.Pop` để duy trì heap, còn PHP bật `EXTR_BOTH` khi cần cả chữ và số đếm.
- **Mở rộng sang Unicode mà vẫn lấy mã trừ 97.** Các bản ở đây dựa vào bảng chữ cái ASCII. Go và Rust có thể đếm byte vì đề chỉ cho `a..z`. TypeScript và JavaScript ghi vào mảng rồi ghép chuỗi hoặc dùng bộ đệm dài đã biết.

## Câu hỏi tự kiểm tra

> [!question]- Với sáu chữ, nếu một chữ xuất hiện bốn lần thì sao?
> Ba dấu ngăn mới tách được bốn bản sao. Chỉ còn hai chữ khác, nên không thể xếp.

> [!question]- Giữ chữ vừa chọn ngoài heap thêm hai lượt có đúng không?
> Không. `"kjk"` hợp lệ và cần dùng lại `k` sau đúng một chữ khác.

> [!question]- Điền ô lẻ trước ngay từ đầu được không?
> Khi `n` lẻ, số ô lẻ ít hơn số ô chẵn một ô. Chữ nhiều nhất có thể cần toàn bộ `ceil(n/2)` ô chẵn.

## Tham khảo

- Đề và giới hạn chính thức. [LeetCode 767](https://leetcode.com/problems/reorganize-string/)
- Thứ tự ưu tiên, so sánh và dữ liệu trả về. [Python heapq](https://docs.python.org/3/library/heapq.html) · [Go container/heap](https://pkg.go.dev/container/heap) · [Java PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html) · [PHP SplPriorityQueue](https://www.php.net/manual/en/class.splpriorityqueue.php) · [Rust BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html)
