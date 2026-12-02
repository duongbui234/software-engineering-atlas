---
title: "Longest Happy String"
description: "Append the most abundant eligible letter, using a three-slot scan or max-heap to maximize length."
date: 2026-12-02
tags: [algorithms, neetcode, heap, greedy]
type: problem
level: intermediate
draft: false
lc: 1405
lang: en
sources:
  - https://leetcode.com/problems/longest-happy-string/
---

> [!tldr] Quick read
> - Each letter count is an upper limit, so excess copies can remain unused.
> - Each turn, choose the most abundant eligible letter. A letter is blocked if it already appears twice at the end.
> - With exactly three letters, a direct scan is simple and linear in the result length. A max-heap applies the same rule to larger alphabets.

> [!info] Context
> LeetCode 1405 belongs to [[en/posts/2026-11-23-neetcode-heap-top-k|station SRCH-03: Heaps and Top K]] on **the NeetCode line: Search and Heaps**. I adapt the rule from [[en/problems/reorganize-string|Reorganize String]] to allow two equal letters next to each other. You only need arrays and loops.

> [!abstract]- Quick glossary for this post (click to open)
> - The **suffix** is the end of the string. Its last two letters reveal which letter is blocked.
> - A **separator** breaks up runs of another letter.
> - A [[en/concepts/greedy-choice|greedy choice]] uses the current state to pick the next step. I will check that this choice preserves the maximum length.

## Picture it first: hanging flags on a line

I have five red flags and one yellow flag. Up to two of the same color can hang in a row. After hanging two reds, I need a yellow flag to start a fresh red pair. When the separator color runs out, I stop with one red flag unused.

| Everyday life | Concept |
|---|---|
| Largest remaining stack of flags | Highest priority |
| Two red flags at the end | New `a` is blocked |
| A yellow flag in between | Separator that makes `a` eligible again |

```mermaid
flowchart TB
  A["Stock: a 5, c 1"] --> B["Place aa, block a"]
  B --> C["Place c, unblock a"]
  C --> D["Place aa and stop"]
```

## The problem: use as many letters as possible

There are up to `a` copies of `a`, `b` copies of `b` and `c` copies of `c`. Each count is between 0 and 100 and at least one is positive. Build the longest string with no run of three identical letters. Any string with maximum length is accepted. With stock `(5, 0, 1)`, `"aacaa"` has the maximum length of 5. [Original problem](https://leetcode.com/problems/longest-happy-string/)

## How it works

### Try every append

From a prefix, try any letter with copies left that would keep the prefix valid. Undo the append on return to try another choice. Take the longest prefix visited. With `N = a + b + c`, the time is bounded by O(3ᴺ), and the stack and prefix use O(N) space. I use this to verify small cases.

### Choose the most abundant eligible letter

Scan the three counts, ignore the letter already at the end twice and take the largest eligible count. Append one letter, decrement its count and repeat. Return the current result when no eligible choice remains. The max-heap version pops the first entry. If that letter is blocked, take the next one and put the first back with its old count. Only decrement the letter actually appended.

If `L` is the result length, scanning three letters takes O(L) time and O(1) state beyond the output buffer. With `σ` letters, a scan costs O(σ) per turn. Building from the counts with heapify takes O(σ + L log(σ + 1)) total time and O(σ) state. Inserting every entry individually adds an O(σ log(σ + 1)) setup term. For stock `(100, 10, 10)`, both methods return 62 letters. A JavaScript run counted 189 candidate inspections for scanning (including the stop), and 83 pushes and 83 pops for the heap approach (including setup). Inspections and heap operations have different costs.

### Why does it stop at the maximum length?

Let `m` be the largest letter count and `t = N - m`. The other letters can separate the most frequent letter into at most `t + 1` runs of at most two copies each. This bounds the result length by `t + min(m, 2(t + 1))`.

- **When `m > 2(t + 1)`**, that letter remains the most abundant after the first append in each pair. The algorithm appends two copies and then a different letter. Each such round reduces `m` by 2 and `t` by 1, so the gap above the limit stays positive. When the separators run out, the algorithm places one last pair and meets the bound.
- **When `m ≤ 2(t + 1)`**, every letter initially has enough room. For a letter with `u` copies left and `v` other letters, its capacity is `2(v + 1) - r`, where `r` is the number of consecutive copies of that letter at the end of the prefix (0, 1 or 2). Appending `y` maintains its own bound because it uses one copy and one slot. A different letter `x` could newly run out of room only if it had `u > 2v` before the append. Then it was uniquely most abundant and could not have been blocked by two trailing copies, since being blocked would already require `u ≤ 2v`. Greedy would have chosen it. The invariant holds until the algorithm uses all stock.

## Runnable example

Eight cases check the result length, the stock of each letter and every stretch of three consecutive letters. Brute force only runs on small inputs, including one with unused copies and one with just enough separators. A separate JavaScript run compared both greedy lengths with brute force across 563 small inventories.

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
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **Try to use the entire stock.** The counts are upper limits. For `(0, 0, 4)`, `"cc"` is already optimal.
- **Take the next entry and lose the first.** The blocked letter's remaining count has not changed. Return it to the heap once a separator has been chosen.
- **Append two letters per turn regardless of the suffix.** If the suffix already ends in one copy, there is only room for one more. The example appends one letter at a time and checks the last two positions.
- **Compare strings directly.** Tied heap entries can produce different answers. Test length, stock and triples. Java reverses its comparator, Go reverses `Less` and Rust's `BinaryHeap` is already a max-heap. Python uses negative keys, PHP extracts the data and priority together, and TS and JS use the same sift operations.

## Self-check questions

> [!question]- What if the suffix is `aa` and only `a` remains in the heap?
> Stop. There is no separator available to let another `a` fit.

> [!question]- How many copies of `a` can I use with ten copies and two other letters?
> Two other letters create three runs. Each can contain at most two copies of `a`, so the maximum is six.

> [!question]- Do I need a heap to pick from three letters?
> No. Scanning three slots already costs constant time each turn and implements the same greedy rule.

## References

- Official statement and limits. [LeetCode 1405](https://leetcode.com/problems/longest-happy-string/)
- Heap order and extracted data. [Python heapq](https://docs.python.org/3/library/heapq.html) · [Go container/heap](https://pkg.go.dev/container/heap) · [Java PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html) · [PHP SplPriorityQueue](https://www.php.net/manual/en/class.splpriorityqueue.php) · [Rust BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html)
