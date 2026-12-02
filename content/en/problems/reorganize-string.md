---
title: "Reorganize String"
description: "Reorder letters with a one-turn wait in a max-heap or fill even slots and then odd ones."
date: 2026-12-02
tags: [algorithms, neetcode, heap, greedy]
type: problem
level: intermediate
draft: false
lc: 767
lang: en
sources:
  - https://leetcode.com/problems/reorganize-string/
---

> [!tldr] Quick read
> - A letter with more than `ceil(n/2)` copies runs out of other letters to separate them.
> - A max-heap picks the letter with the most copies left. Keep the last letter outside the heap until you place a different one.
> - When the whole string is available, put the most common letter in the even slots first. Fill the remaining even slots and then the odd slots in O(n + σ).

> [!info] Context
> LeetCode 767 belongs to [[en/posts/2026-11-23-neetcode-heap-top-k|station SRCH-03: Heaps and Top K]] on **the NeetCode line: Search and Heaps**. I use this problem to see why the heap's top entry sometimes has to wait exactly one turn. You only need arrays and loops.

> [!abstract]- Quick glossary for this post (click to open)
> - A **multiset** keeps the number of copies of each letter and allows them in any order.
> - A [[en/concepts/heap|max-heap]] returns the highest-priority entry first.
> - The **suffix** is the end of the string being built. Here I only need its last letter.

## Picture it first: colored cards on a row of hooks

I have three blue cards and two red ones. Adjacent hooks must hold different colors. If I take a card from the tallest stack, I set that stack aside before making the next choice.

| Everyday life | Concept |
|---|---|
| A stack of cards for each color | Frequency table |
| Tallest available stack | Top of the [[en/concepts/heap\|max-heap]] |
| Last stack set aside | Last letter waits one turn |

```mermaid
flowchart TB
  A["Left: k 3, j 2"] --> B["Place k, hold k"]
  B --> C["Place j, restore k"]
  C --> D["Continue to kjkjk"]
```

## The problem: use every letter

The string `s` has between 1 and 500 lowercase English letters. Rearrange them so adjacent letters always differ. Preserve every letter count. Return an empty string if no arrangement works. For example, `"kkjkj"` can become `"kjkjk"`, while `"vvvvx"` has four copies of `v` and only one separator. [Original problem](https://leetcode.com/problems/reorganize-string/)

## How it works

Let `n` be the string length and `σ` the alphabet size. To place `m` copies of a letter, I need at least `m - 1` other letters as separators. There are `n - m` other letters, so `m ≤ ceil(n/2)` is necessary. The two greedy approaches below turn that condition into a construction.

### Brute force over prefixes

Try every available letter different from the last one. Append it, decrement its count and recurse. Undo the append when a branch fails. Two copies of the same letter share one branch because this works with counts. Time is bounded by O(σⁿ) for `σ ≥ 2`, with O(n + σ) auxiliary space. I use this version to verify short cases.

### Max-heap and a one-turn wait

Put each letter with a positive count into the heap. Pop the letter with the most copies left and append it. Return the letter held from the previous round if it still has copies, then decrement and hold the newly chosen letter. If the heap empties while the held letter still has copies, return the empty string.

Let `M` be the total number of letters left and `u` the number of remaining copies of a particular letter. Every letter must satisfy `u ≤ M - u + 1`. The last letter of the prefix cannot start the remainder, so it must satisfy `u ≤ M - u`. When I append `y`, the bound for `y` survives because its count decreases by one. A different letter `x` can newly exceed its capacity only if it had more copies than all other letters combined before this move. Then `x` was uniquely most frequent and was eligible, since the held letter already had to satisfy the stricter bound. The heap would have chosen `x`. The invariant starts with `m ≤ ceil(n/2)` and persists until all letters are used.

The heap holds at most `σ` entries. Including frequency counting, this takes O(σ + n log(σ + 1)) time and O(σ) auxiliary space beyond the result.

### Fill even slots, then odd ones

Allocate an output array of length `n`. Place all copies of the most frequent letter in slots 0, 2, 4 and so on. Keep placing the remaining letters one group at a time. Switch to slots 1, 3, 5 when the even ones run out. Copies within a group are two slots apart, except at the possible switch between parities.

Let `E = ceil(n/2)` be the number of even slots. If a later group has exactly `E` copies, the first group already filled all even slots. A group spanning the switch therefore has `u < E` copies. If it starts at even slot `2p`, it uses `E - p` even slots and the first `u - E + p` odd slots. Its last odd slot is at most `2p - 3`, far enough from its first even slot. With `"xxxxxyyyyyz"`, the `y` group crosses the boundary and occupies slot 10 followed by 1, 3, 5 and 7.

Slot filling takes O(n + σ) time and O(σ) auxiliary space beyond the result. On the fixed alphabet both methods are linear in `n`. A JavaScript run on 250 copies each of `m` and `n` counted 500 heap pushes and 500 pops, while slot filling wrote exactly 500 positions. This counts operations after building the frequency table and leaves out the cost of individual sifts.

## Runnable example

Each file checks eight cases, including letter counts and adjacent pairs. Two 500-letter cases sit on opposite sides of the `ceil(n/2)` cap. A separate JavaScript check also compared the heap and slot approaches with brute force on 2,555 small frequency tables.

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
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **Return the latest letter to the heap too soon.** It might still be the top entry. Pop and append a different letter before returning the old entry, then hold the new one.
- **Compare with one expected string.** Ties can give several valid arrangements. Python uses `(-count, letter_id)` tuples and Rust uses `(count, letter_id)` tuples in a max-heap, so they may break ties differently.
- **Reverse the wrong ordering.** Java uses a descending comparator. Go reverses `Less` and calls `heap.Pop` to maintain the heap. PHP sets `EXTR_BOTH` when it needs both the letter and its count.
- **Apply code point minus 97 to Unicode.** These versions use the ASCII alphabet. Go and Rust can count bytes because the input is limited to `a..z`. TypeScript and JavaScript accumulate an array to join or use a buffer of known size.

## Self-check questions

> [!question]- What if one of six letters appears four times?
> The four copies need three separators. Only two other letters are available, so there is no arrangement.

> [!question]- Can I hold each chosen letter out of the heap for two turns?
> No. `"kjk"` is valid and needs `k` again after exactly one different letter.

> [!question]- Can I start with odd slots instead?
> For odd `n`, there is one fewer odd slot. The most frequent letter can need all `ceil(n/2)` even slots.

## References

- Official statement and constraints. [LeetCode 767](https://leetcode.com/problems/reorganize-string/)
- Priority order, comparison and extracted data. [Python heapq](https://docs.python.org/3/library/heapq.html) · [Go container/heap](https://pkg.go.dev/container/heap) · [Java PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html) · [PHP SplPriorityQueue](https://www.php.net/manual/en/class.splpriorityqueue.php) · [Rust BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html)
