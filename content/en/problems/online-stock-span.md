---
title: "Online Stock Span"
description: "Merge price blocks with a monotonic stack to compute spans in amortized O(1) time."
date: 2026-12-02
tags: [algorithms, neetcode, monotonic-stack]
type: problem
level: intermediate
draft: false
lc: 901
lang: en
sources:
  - https://leetcode.com/problems/online-stock-span/
---

> [!tldr] Quick read
> - A span includes today and consecutive earlier days whose prices are at most today's price.
> - The stack stores `(price, span)` blocks. Representative prices strictly decrease from bottom to top.
> - For each new price, merge top blocks with representative prices at most the new price. Each block can be popped once, so each call costs amortized O(1).

> [!info] Context
> LeetCode 901 belongs to [[en/posts/2026-11-23-neetcode-monotonic-stack|station ARR-07: Monotonic Stack]] on the NeetCode line for arrays and strings. I picture adding one price card to a notebook each day. You need loops and arrays.

> [!abstract]- Quick glossary for this post (click to open)
> - A **span** counts consecutive days backward from today, including today, until a higher price blocks it.
> - A **block** summarizes consecutive days with its final price and length.
> - [[en/concepts/amortized-o1|Amortized cost]] spreads the total work over a sequence of operations.

## Picture it first: clip cards into piles

I put the price cards in time order. When today's card is at least the price written on the newest pile, I merge the whole pile. I stop at a pile with a higher price because its last day blocks the count.

| Everyday life | Concept |
|---|---|
| The newest card goes on top | [[en/concepts/monotonic-stack\|Monotonic Stack]] |
| A pile contributes the number of days on its label | Add the popped block's span |
| The pile labeled 40 blocks a card priced 34 | The nearest day with a higher price |

```mermaid
flowchart TB
  A["Cards 40, 32, 30"] --> B["Add card 34"]
  B --> C["Merge 30 and 32<br/>Span is 3"]
  C --> D["40 still blocks<br/>Keep block 34"]
```

## The problem: answer each day as data arrives

Each `next(price)` receives a price in `1..100000`. Count backward from that day while consecutive prices are at most the new price. There are at most 10,000 calls. For `[40,32,30,34,33,38]`, the spans are `[1,1,1,3,1,5]`. [Original problem](https://leetcode.com/problems/online-stock-span/)

## How it works

### Scan earlier days again

Keep the entire history. For each price, walk back one day at a time until you hit a higher price or the start. The sample takes the input sequence and applies that scan to the prefix ending at each day. One day can take O(n) in the worst case. An increasing sequence takes O(n²) time in total and the history uses O(n) space.

### Merge blocks with a decreasing stack

Each block is a consecutive range represented by its final day's price. Every price inside is at most the representative, and representatives decrease from bottom to top. Start today's span at 1. For each top block whose price is at most today's, add its span and pop it. At a block with a higher price, its final day is the nearest barrier. Push the new block containing all merged days plus today.

After `34`, the stack holds `(40,1), (34,3)`. At `33`, push `(33,1)`. On `38`, merge the `33` and `34` blocks to get `1+1+3=5`. Adding the block lengths avoids rereading days 32 and 30.

A single call can still pop O(n) blocks. Across n calls, there are n pushes and at most n pops, so the total is O(n), the amortized cost per day is O(1), and space is O(n). For prices increasing from 1 to 1,000, the Node counter recorded 499,500 backward steps for scanning and 999 pops for the stack. These are operation counts, before runtime costs.

## Runnable example

Each file checks seven cases for both approaches, including equal prices, multi-day blocks, the maximum price, and 10,000 decreasing days.

[TypeScript](../code/neetcode-online-stock-span/solution.ts) · [Python](../code/neetcode-online-stock-span/solution.py) · [Go](../code/neetcode-online-stock-span/solution.go) · [Java](../code/neetcode-online-stock-span/solution.java) · [JavaScript](../code/neetcode-online-stock-span/solution.js) · [PHP](../code/neetcode-online-stock-span/solution.php) · [Rust](../code/neetcode-online-stock-span/solution.rs)

```ts
import { deepStrictEqual } from "node:assert";

function scanSpans(prices: number[]): number[] {
  return prices.map((price, day) => {
    let start = day;
    while (start > 0 && prices[start - 1] <= price) start--;
    return day - start + 1;
  });
}

class StockSpanner {
  private stack: [number, number][] = [];

  next(price: number): number {
    let span = 1;
    while (this.stack.length && this.stack.at(-1)![0] <= price) {
      span += this.stack.pop()![1];
    }
    this.stack.push([price, span]);
    return span;
  }
}

const cases = [
  [[43], [1]],
  [[15, 12, 9, 5], [1, 1, 1, 1]],
  [[5, 9, 12, 15], [1, 2, 3, 4]],
  [[25, 25, 25], [1, 2, 3]],
  [[40, 32, 30, 34, 33, 38], [1, 1, 1, 3, 1, 5]],
  [[100000, 1, 100000], [1, 1, 3]],
  [Array.from({ length: 10000 }, (_, i) => 10000 - i), Array(10000).fill(1)],
];
for (const [prices, expected] of cases) {
  const spanner = new StockSpanner();
  deepStrictEqual(scanSpans(prices), expected);
  deepStrictEqual(prices.map(price => spanner.next(price)), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
def scan_spans(prices):
    spans = []
    for day, price in enumerate(prices):
        start = day
        while start > 0 and prices[start - 1] <= price:
            start -= 1
        spans.append(day - start + 1)
    return spans


class StockSpanner:
    def __init__(self):
        self.stack = []

    def next(self, price):
        span = 1
        while self.stack and self.stack[-1][0] <= price:
            span += self.stack.pop()[1]
        self.stack.append((price, span))
        return span


cases = [
    ([43], [1]), ([15, 12, 9, 5], [1, 1, 1, 1]), ([5, 9, 12, 15], [1, 2, 3, 4]),
    ([25, 25, 25], [1, 2, 3]), ([40, 32, 30, 34, 33, 38], [1, 1, 1, 3, 1, 5]),
    ([100000, 1, 100000], [1, 1, 3]), (list(range(10000, 0, -1)), [1] * 10000),
]
for prices, expected in cases:
    spanner = StockSpanner()
    assert scan_spans(prices) == expected
    assert [spanner.next(price) for price in prices] == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
)

func scanSpans(prices []int) []int {
	spans := make([]int, len(prices))
	for day, price := range prices {
		start := day
		for start > 0 && prices[start-1] <= price {
			start--
		}
		spans[day] = day - start + 1
	}
	return spans
}

type block struct{ price, span int }
type StockSpanner struct{ stack []block }

func (s *StockSpanner) Next(price int) int {
	span := 1
	for len(s.stack) > 0 && s.stack[len(s.stack)-1].price <= price {
		last := len(s.stack) - 1
		span += s.stack[last].span
		s.stack = s.stack[:last]
	}
	s.stack = append(s.stack, block{price, span})
	return span
}

func main() {
	cases := []struct{ prices, expected []int }{
		{[]int{43}, []int{1}}, {[]int{15, 12, 9, 5}, []int{1, 1, 1, 1}}, {[]int{5, 9, 12, 15}, []int{1, 2, 3, 4}},
		{[]int{25, 25, 25}, []int{1, 2, 3}}, {[]int{40, 32, 30, 34, 33, 38}, []int{1, 1, 1, 3, 1, 5}},
		{[]int{100000, 1, 100000}, []int{1, 1, 3}},
	}
	descending, ones := make([]int, 10000), make([]int, 10000)
	for i := range descending {
		descending[i], ones[i] = 10000-i, 1
	}
	cases = append(cases, struct{ prices, expected []int }{descending, ones})
	for i, c := range cases {
		if !slices.Equal(scanSpans(c.prices), c.expected) {
			panic(fmt.Sprint(i))
		}
		var s StockSpanner
		for j, price := range c.prices {
			if s.Next(price) != c.expected[j] {
				panic(fmt.Sprint(i, j))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.ArrayDeque;
import java.util.Arrays;

class Solution {
    static int[] scanSpans(int[] prices) {
        int[] spans = new int[prices.length];
        for (int day = 0; day < prices.length; day++) {
            int start = day;
            while (start > 0 && prices[start - 1] <= prices[day]) start--;
            spans[day] = day - start + 1;
        }
        return spans;
    }

    static class StockSpanner {
        private record Block(int price, int span) {}
        private final ArrayDeque<Block> stack = new ArrayDeque<>();

        int next(int price) {
            int span = 1;
            while (!stack.isEmpty() && stack.peek().price() <= price) span += stack.pop().span();
            stack.push(new Block(price, span));
            return span;
        }
    }

    public static void main(String[] args) {
        int[] descending = new int[10000], ones = new int[10000];
        for (int i = 0; i < descending.length; i++) descending[i] = 10000 - i;
        Arrays.fill(ones, 1);
        int[][] prices = {{43}, {15,12,9,5}, {5,9,12,15}, {25,25,25}, {40,32,30,34,33,38}, {100000,1,100000}, descending};
        int[][] expected = {{1}, {1,1,1,1}, {1,2,3,4}, {1,2,3}, {1,1,1,3,1,5}, {1,1,3}, ones};
        for (int i = 0; i < prices.length; i++) {
            StockSpanner s = new StockSpanner();
            if (!Arrays.equals(scanSpans(prices[i]), expected[i])) throw new AssertionError(i);
            for (int j = 0; j < prices[i].length; j++) {
                if (s.next(prices[i][j]) != expected[i][j]) throw new AssertionError(i);
            }
        }
        System.out.printf("%d/%d ca đúng%n", prices.length, prices.length);
    }
}
```
```js
import { deepStrictEqual } from "node:assert";

function scanSpans(prices) {
  return prices.map((price, day) => {
    let start = day;
    while (start > 0 && prices[start - 1] <= price) start--;
    return day - start + 1;
  });
}

class StockSpanner {
  stack = [];

  next(price) {
    let span = 1;
    while (this.stack.length && this.stack.at(-1)[0] <= price) {
      span += this.stack.pop()[1];
    }
    this.stack.push([price, span]);
    return span;
  }
}

const cases = [
  [[43], [1]],
  [[15, 12, 9, 5], [1, 1, 1, 1]],
  [[5, 9, 12, 15], [1, 2, 3, 4]],
  [[25, 25, 25], [1, 2, 3]],
  [[40, 32, 30, 34, 33, 38], [1, 1, 1, 3, 1, 5]],
  [[100000, 1, 100000], [1, 1, 3]],
  [Array.from({ length: 10000 }, (_, i) => 10000 - i), Array(10000).fill(1)],
];
for (const [prices, expected] of cases) {
  const spanner = new StockSpanner();
  deepStrictEqual(scanSpans(prices), expected);
  deepStrictEqual(prices.map(price => spanner.next(price)), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```php
<?php

function scanSpans(array $prices): array {
    $spans = [];
    foreach ($prices as $day => $price) {
        $start = $day;
        while ($start > 0 && $prices[$start - 1] <= $price) $start--;
        $spans[] = $day - $start + 1;
    }
    return $spans;
}

class StockSpanner {
    private array $stack = [];

    public function next(int $price): int {
        $span = 1;
        while ($this->stack && $this->stack[count($this->stack) - 1][0] <= $price) {
            $span += array_pop($this->stack)[1];
        }
        $this->stack[] = [$price, $span];
        return $span;
    }
}

$cases = [
    [[43], [1]], [[15,12,9,5], [1,1,1,1]], [[5,9,12,15], [1,2,3,4]],
    [[25,25,25], [1,2,3]], [[40,32,30,34,33,38], [1,1,1,3,1,5]],
    [[100000,1,100000], [1,1,3]], [range(10000, 1), array_fill(0, 10000, 1)],
];
foreach ($cases as $i => [$prices, $expected]) {
    $s = new StockSpanner();
    if (scanSpans($prices) !== $expected) throw new RuntimeException((string) $i);
    foreach ($prices as $j => $price) {
        if ($s->next($price) !== $expected[$j]) throw new RuntimeException((string) $i);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn scan_spans(prices: &[i32]) -> Vec<i32> {
    prices
        .iter()
        .enumerate()
        .map(|(day, &price)| {
            let mut start = day;
            while start > 0 && prices[start - 1] <= price {
                start -= 1;
            }
            (day - start + 1) as i32
        })
        .collect()
}

#[derive(Default)]
struct StockSpanner {
    stack: Vec<(i32, i32)>,
}

impl StockSpanner {
    fn next(&mut self, price: i32) -> i32 {
        let mut span = 1;
        while let Some(&(top_price, top_span)) = self.stack.last() {
            if top_price > price {
                break;
            }
            self.stack.pop();
            span += top_span;
        }
        self.stack.push((price, span));
        span
    }
}

fn main() {
    let cases = [
        (vec![43], vec![1]),
        (vec![15, 12, 9, 5], vec![1, 1, 1, 1]),
        (vec![5, 9, 12, 15], vec![1, 2, 3, 4]),
        (vec![25, 25, 25], vec![1, 2, 3]),
        (vec![40, 32, 30, 34, 33, 38], vec![1, 1, 1, 3, 1, 5]),
        (vec![100000, 1, 100000], vec![1, 1, 3]),
        ((1..=10000).rev().collect(), vec![1; 10000]),
    ];
    for (prices, expected) in &cases {
        let mut s = StockSpanner::default();
        assert_eq!(scan_spans(prices), *expected);
        let spans: Vec<_> = prices.iter().map(|&price| s.next(price)).collect();
        assert_eq!(spans, *expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- A strict `<` comparison makes equal prices barriers. The sequence `[25,25,25]` has spans `[1,2,3]`.
- After popping a block, add its entire length. Adding 1 loses the days already merged into it.
- Rust uses `&mut self` to update the stack. Go uses a pointer receiver so the object's slice changes persist between calls.

## Self-check questions

> [!question]- Why can a merged block be discarded permanently?
> The new day is at least as expensive as every day in that block and is closer to every future query. The new block preserves the merged range's length.

> [!question]- When does the stack need the most space?
> On a strictly decreasing price sequence, every day creates a block and none merge.

## References

- [LeetCode 901: Online Stock Span](https://leetcode.com/problems/online-stock-span/)
