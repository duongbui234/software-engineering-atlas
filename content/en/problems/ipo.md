---
title: "IPO"
description: "Unlock projects by their capital thresholds and choose the highest profit with a max-heap."
date: 2026-12-02
tags: [algorithms, neetcode, heap, greedy]
type: problem
level: advanced
draft: false
lc: 502
lang: en
sources:
  - https://leetcode.com/problems/ipo/
---

> [!tldr] Quick read
> - Required capital is the threshold to start a project. After finishing, add only the profit to current capital.
> - Each round, choose the most profitable project you can start. This grows capital the most and unlocks at least as many options as any other choice.
> - Sort projects by required capital, unlock them with one pointer and pop the largest profit from a max-heap.

> [!info] Context
> LeetCode 502 belongs to [[en/posts/2026-11-23-neetcode-heap-top-k|station SRCH-03: Heaps and Top K]] on **the NeetCode line: Search and Heaps**. I use it to study repeated choices when capital changes the candidate set. You only need arrays, loops and the meaning of a max-heap.

> [!abstract]- Quick glossary for this post (click to open)
> - **Required capital** is the threshold for starting a project.
> - **Net profit** is the amount added to capital after completion.
> - **Unlock** means moving an affordable project into the set of choices.
> - A [[en/concepts/heap|max-heap]] returns the candidate with the largest profit.

## Picture it first: taking jobs as limits permit

I have a job register. Each entry lists a minimum balance and the amount credited when that work is done. A higher balance lets me turn to more pages. The desk holds only the unlocked jobs I have not done yet.

| Everyday life | Concept |
|---|---|
| Register ordered by minimum balance | Project array sorted by required capital |
| Bookmark at the next locked page | Pointer into the sorted array |
| Best-paying job on the desk | Top of the profit [[en/concepts/heap\|max-heap]] |

```mermaid
flowchart TB
  A["Capital 1, unlock profit 2"] --> B["Take profit 2<br/>Capital rises to 3"]
  B --> C["Unlock profits 4 and 8"]
  C --> D["Take profit 8<br/>Final capital 11"]
```

## The problem: maximize capital after up to k projects

Start with capital `w`. Project `i` is available when current capital ≥ `capital[i]`. Completing it adds `profits[i]` to current capital. Choose up to `k` distinct projects. There are 1 to 100,000 projects, `k` is between 1 and 100,000, starting capital and thresholds range from 0 to 10⁹, and profits range from 0 to 10,000. The maximum final capital fits in a signed 32-bit integer.

For example, take `k = 2, w = 1, profits = [2, 8, 4], capital = [1, 3, 2]`. The first project earns 2, raising capital to 3. Both remaining projects are now affordable, so select profit 8 and finish with 11. [Original problem](https://leetcode.com/problems/ipo/)

## How it works

### Brute force over project order

At each round, try every unfinished project that is affordable. Mark it, add its profit, recurse and undo the mark for the next choice. Also consider stopping with the current capital, since **at most** `k` choices are allowed. For `n` projects and `K = min(k, n)`, time is bounded by O(nᴷ). Each state before depth `K` considers at most `n` entries. The used markers and the call stack take O(n) auxiliary space.

### Greedy with a repeated scan

In each round, scan unfinished projects, skip the ones that are still unaffordable and pick the largest available profit. An exchange argument proves the choice. Let `g` be the greedy project and `h` the first project in an optimal remaining sequence:

- If the optimal sequence omits `g`, replace `h` with `g`. All later steps have at least their original capital because `g` earns at least as much.
- If `g` appears later, swap `g` and `h`. Capital at intervening steps is at least what it was in the old sequence. At its new turn, `h` is still affordable because capital never drops. Once both projects are done, the totals coincide again.

Repeat this exchange at every round. If no project is affordable or the best profit is 0, capital cannot grow and no further project can unlock. The repeated scan takes O(nK) time and O(n) space for the used markers.

### Sort by threshold, choose by profit

Required capital controls when a project **enters** the heap. Profit controls when it **comes out**. I sort pairs of `(threshold, profit)` by threshold and keep a pointer to the first locked entry:

1. While the threshold at the pointer is ≤ current capital, push that profit into the max-heap and advance.
2. Stop if the heap is empty or the largest profit is 0.
3. Pop the largest profit, add it to capital and go back to step 1 if a turn remains.

Capital is monotonic, so unlocked projects stay eligible. Each project enters the heap exactly once as the pointer passes it. The heap can store duplicates when distinct projects share a profit.

Sorting costs O(n log(n + 1)). There are at most `n` pushes and `K` pops. Total time is O(n log(n + 1)) and auxiliary space is O(n). A JavaScript run with 10,000 projects, all with threshold 0 and profit 1, and `k = 1,000`, gave 10,000,000 inspections in the scan. The heap pushed 10,000 entries and popped 1,000, before accounting for comparisons during sorting or sifting. Both finished with capital 1,000.

## Runnable example

Eight cases cover a threshold equal to current capital, no affordable project, zero profit, tied profits, more turns than projects and large starting capital. All three approaches check final capital. A separate JavaScript run also tried 1,000 small project sets from a fixed seed.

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
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **Subtract the required capital when doing a project.** Required capital is just the threshold. The only update is adding the net profit.
- **Order the heap by threshold or insert every profit up front.** The heap key is profit, and locked projects must stay outside. Sorting the input arrays separately would split each project's threshold from its profit.
- **Store profits in a set.** Two projects paying 2 are still distinct, and both can be done if turns remain.
- **Use the wrong heap direction.** Python uses negative profits with `heapq`. Java uses `Comparator.reverseOrder()`, Go reverses `Less`, and PHP and Rust provide max-priority queues. TS and JS sort thresholds with a numeric comparator and sift by profit in the max-heap.

## Self-check questions

> [!question]- Can a project start when its threshold equals current capital?
> Yes. The pointer advances when the requirement is ≤ current capital, including equality.

> [!question]- Can a zero-profit project unlock a new choice?
> No. Capital stays the same. If zero is the best available profit, it is safe to stop.

> [!question]- When can scan and heap pick different projects with the same final capital?
> When several eligible projects tie for best profit. Either choice increases capital by the same amount. Untouched tied projects remain eligible.

## References

- Official statement, capital thresholds and limits. [LeetCode 502](https://leetcode.com/problems/ipo/)
- Comparison rules in the standard heaps. [Python heapq](https://docs.python.org/3/library/heapq.html) · [Go container/heap](https://pkg.go.dev/container/heap) · [Java PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html) · [PHP SplPriorityQueue](https://www.php.net/manual/en/class.splpriorityqueue.php) · [Rust BinaryHeap](https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html)
