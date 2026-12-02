---
title: "Capacity To Ship Packages Within D Days"
description: "Find the minimum capacity for shipping packages in order with a greedy test and binary search."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search, greedy]
type: problem
level: intermediate
draft: false
lc: 1011
sources:
  - https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/
  - https://www.php.net/manual/en/function.intdiv.php
  - https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-math.floor
lang: en
---

> [!tldr] Quick read
> - The ship must carry the heaviest package. A capacity equal to the total weight can ship everything in one day.
> - For a given capacity, fill the ship until the next package would exceed it, then start another day. This test uses as few days as possible.
> - If a capacity meets the deadline, every larger capacity does too. Use binary search to find the first true value.

> [!info] Context
> LeetCode 1011 belongs to [[en/posts/2026-11-23-neetcode-binary-search-answer|station SRCH-02: Binary Search on the Answer]] on the NeetCode Search and Heaps line. I need the smallest ship that can carry a line of packages before the deadline. You only need arrays and loops.

> [!abstract]- Quick glossary for this post (click to open)
> - **Capacity** is the maximum total weight a ship can carry in one day.
> - **Greedy** means making a decision based on what is immediately in front of you. Here I need to show that loading another package whenever it fits is safe.
> - **Lower bound** is the first position where a condition becomes true. See [[en/concepts/lower-bound|Lower Bound]].

## Picture it first: ship packages in line

Four packages weigh 8, 2, 5, and 3 and are waiting on a conveyor belt. At capacity 10, I load 8 and 2 on day one. The package weighing 5 waits until day two, when it goes with 3. At capacity 9, the package weighing 8 takes up day one, 2 and 5 go on day two, and 3 waits until day three.

| Everyday life | Concept |
|---|---|
| The belt preserves the package order | Split the array into contiguous blocks |
| Load packages until the ship is full | [[en/concepts/greedy-choice\|Greedy choice]] |
| A larger ship can use the same schedule | [[en/concepts/monotonic-predicate\|Monotonic predicate]] |

```mermaid
flowchart TB
  A["Try capacity 10"] --> B["Day 1 ships 8 and 2"]
  B --> C["Day 2 ships 5 and 3"]
  C --> D["Done in two days"]
```

## The problem: choose the smallest capacity that meets the deadline

The array `weights` contains between 1 and 50,000 packages, each weighing between 1 and 500. The number of days `days` is between 1 and the number of packages. Each day, load the next packages in their original order. Keep them whole and stay within capacity. Return the smallest integer capacity that ships everything in **at most** `days` days. For example, `[8, 2, 5, 3]` needs capacity 10 with a two-day deadline. [Original problem](https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/)

## How it works

### Fix a capacity and count the fewest days

Let `M = max(weights)` and `S = sum(weights)`. Only test capacities `c ≥ M`, so every package fits on an empty ship. Start day 1 with a load of 0. If the next package would exceed `c`, start another day and move that same package to the new day. Stop as soon as you exceed `days` days.

At the end of each day, the greedy schedule has reached at least as far as any valid schedule. On day one it takes the longest prefix that fits. Suppose at the end of the previous day the greedy schedule reached `p` and another schedule reached `q ≤ p`. Let `r` be where the other schedule ends the next day. If `r ≤ p`, the greedy schedule is already far enough. If `r > p`, the block from `p` to `r` is a suffix of the valid block from `q` to `r`. Since the weights are positive, the shorter block still fits. Greedy therefore reaches at least `r`. Applying the argument each day shows that greedy uses the fewest days.

### Scan capacities from the minimum upward

Start at `M` and increase by one until a capacity passes the test. Capacity `S` fits everything on day one, so the scan always stops. Each test inspects at most `n` packages. The time bound is O(n × (S − M + 1)), and auxiliary space is O(1).

### Binary search over capacity

If a schedule works at capacity `c`, that same schedule works at every larger capacity. I keep the answer in `[M, S]` and find the first true value. When `mid` meets the deadline, set `hi = mid` because it may be the minimum capacity. Otherwise set `lo = mid + 1`. When `lo = hi`, return the remaining capacity.

Initializing the bounds costs O(n). Total time is O(n × (1 + log(S − M + 1))) and auxiliary space is O(1). In the Python version I counted feasibility tests for 100 packages weighing 500 each with a one-day deadline. Both approaches returned 50,000. The linear scan called the checker 49,501 times and binary search called it 15 times.

## Runnable example

All seven files compare both algorithms on seven small cases. The eighth uses binary search for 50,000 packages weighing 500 each and one day, returning 25,000,000.

[TypeScript](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.ts) · [Python](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.py) · [Go](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.go) · [Java](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.java) · [JavaScript](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.js) · [PHP](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.php) · [Rust](../code/neetcode-capacity-to-ship-packages-within-d-days/solution.rs)

```ts
import { strictEqual } from "node:assert";

function fits(weights: number[], days: number, capacity: number): boolean {
  let used = 1;
  let load = 0;
  for (const weight of weights) {
    if (load + weight > capacity) {
      if (++used > days) return false;
      load = 0;
    }
    load += weight;
  }
  return true;
}

function linearShip(weights: number[], days: number): number {
  let capacity = weights.reduce((heaviest, weight) => Math.max(heaviest, weight), 0);
  while (!fits(weights, days, capacity)) capacity++;
  return capacity;
}

function shipWithinDays(weights: number[], days: number): number {
  let lo = 0;
  let hi = 0;
  for (const weight of weights) {
    lo = Math.max(lo, weight);
    hi += weight;
  }
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (fits(weights, days, mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const cases: [number[], number, number][] = [
  [[9], 1, 9], [[8, 2, 5, 3], 2, 10], [[7, 4, 1, 8], 3, 8],
  [[7, 4, 1, 8], 1, 20], [[7, 4, 1, 8], 4, 8],
  [[3, 3, 3, 3, 3], 2, 9], [[1, 1, 1, 40], 2, 40],
];
for (const [weights, days, expected] of cases) {
  strictEqual(linearShip(weights, days), expected);
  strictEqual(shipWithinDays(weights, days), expected);
}
strictEqual(shipWithinDays(Array(50_000).fill(500), 1), 25_000_000);
const count = cases.length + 1;
console.log(count + "/" + count + " ca đúng");
```
```py
def fits(weights, days, capacity):
    used, load = 1, 0
    for weight in weights:
        if load + weight > capacity:
            used += 1
            if used > days:
                return False
            load = 0
        load += weight
    return True


def linear_ship(weights, days):
    capacity = max(weights)
    while not fits(weights, days, capacity):
        capacity += 1
    return capacity


def ship_within_days(weights, days):
    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if fits(weights, days, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


cases = [
    ([9], 1, 9), ([8, 2, 5, 3], 2, 10), ([7, 4, 1, 8], 3, 8),
    ([7, 4, 1, 8], 1, 20), ([7, 4, 1, 8], 4, 8),
    ([3, 3, 3, 3, 3], 2, 9), ([1, 1, 1, 40], 2, 40),
]
for weights, days, expected in cases:
    assert linear_ship(weights, days) == ship_within_days(weights, days) == expected
assert ship_within_days([500] * 50_000, 1) == 25_000_000
count = len(cases) + 1
print(f"{count}/{count} ca đúng")
```
```go
package main

import "fmt"

func fits(weights []int, days, capacity int) bool {
	used, load := 1, 0
	for _, weight := range weights {
		if load+weight > capacity {
			used++
			if used > days {
				return false
			}
			load = 0
		}
		load += weight
	}
	return true
}

func linearShip(weights []int, days int) int {
	capacity := 0
	for _, weight := range weights {
		capacity = max(capacity, weight)
	}
	for !fits(weights, days, capacity) {
		capacity++
	}
	return capacity
}

func shipWithinDays(weights []int, days int) int {
	lo, hi := 0, 0
	for _, weight := range weights {
		lo = max(lo, weight)
		hi += weight
	}
	for lo < hi {
		mid := lo + (hi-lo)/2
		if fits(weights, days, mid) {
			hi = mid
		} else {
			lo = mid + 1
		}
	}
	return lo
}

func main() {
	cases := []struct {
		weights  []int
		days     int
		expected int
	}{
		{[]int{9}, 1, 9}, {[]int{8, 2, 5, 3}, 2, 10}, {[]int{7, 4, 1, 8}, 3, 8},
		{[]int{7, 4, 1, 8}, 1, 20}, {[]int{7, 4, 1, 8}, 4, 8},
		{[]int{3, 3, 3, 3, 3}, 2, 9}, {[]int{1, 1, 1, 40}, 2, 40},
	}
	for _, test := range cases {
		if linearShip(test.weights, test.days) != test.expected ||
			shipWithinDays(test.weights, test.days) != test.expected {
			panic(fmt.Sprintf("%+v", test))
		}
	}
	large := make([]int, 50_000)
	for i := range large {
		large[i] = 500
	}
	if shipWithinDays(large, 1) != 25_000_000 {
		panic("wrong maximum total")
	}
	count := len(cases) + 1
	fmt.Printf("%d/%d ca đúng\n", count, count)
}
```
```java
import java.util.Arrays;

class Main {
    static boolean fits(int[] weights, int days, int capacity) {
        int used = 1;
        int load = 0;
        for (int weight : weights) {
            if (load + weight > capacity) {
                if (++used > days) {
                    return false;
                }
                load = 0;
            }
            load += weight;
        }
        return true;
    }

    static int linearShip(int[] weights, int days) {
        int capacity = 0;
        for (int weight : weights) {
            capacity = Math.max(capacity, weight);
        }
        while (!fits(weights, days, capacity)) {
            capacity++;
        }
        return capacity;
    }

    static int shipWithinDays(int[] weights, int days) {
        int lo = 0;
        int hi = 0;
        for (int weight : weights) {
            lo = Math.max(lo, weight);
            hi += weight;
        }
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (fits(weights, days, mid)) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        return lo;
    }

    record Case(int[] weights, int days, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{9}, 1, 9),
            new Case(new int[]{8, 2, 5, 3}, 2, 10),
            new Case(new int[]{7, 4, 1, 8}, 3, 8),
            new Case(new int[]{7, 4, 1, 8}, 1, 20),
            new Case(new int[]{7, 4, 1, 8}, 4, 8),
            new Case(new int[]{3, 3, 3, 3, 3}, 2, 9),
            new Case(new int[]{1, 1, 1, 40}, 2, 40),
        };
        for (Case test : cases) {
            if (linearShip(test.weights(), test.days()) != test.expected()
                    || shipWithinDays(test.weights(), test.days()) != test.expected()) {
                throw new AssertionError(Arrays.toString(test.weights()));
            }
        }
        int[] large = new int[50_000];
        Arrays.fill(large, 500);
        if (shipWithinDays(large, 1) != 25_000_000) {
            throw new AssertionError("wrong maximum total");
        }
        int count = cases.length + 1;
        System.out.printf("%d/%d ca đúng%n", count, count);
    }
}
```
```js
import { strictEqual } from "node:assert";

function fits(weights, days, capacity) {
  let used = 1;
  let load = 0;
  for (const weight of weights) {
    if (load + weight > capacity) {
      if (++used > days) return false;
      load = 0;
    }
    load += weight;
  }
  return true;
}

function linearShip(weights, days) {
  let capacity = weights.reduce((heaviest, weight) => Math.max(heaviest, weight), 0);
  while (!fits(weights, days, capacity)) capacity++;
  return capacity;
}

function shipWithinDays(weights, days) {
  let lo = 0;
  let hi = 0;
  for (const weight of weights) {
    lo = Math.max(lo, weight);
    hi += weight;
  }
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (fits(weights, days, mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const cases = [
  [[9], 1, 9], [[8, 2, 5, 3], 2, 10], [[7, 4, 1, 8], 3, 8],
  [[7, 4, 1, 8], 1, 20], [[7, 4, 1, 8], 4, 8],
  [[3, 3, 3, 3, 3], 2, 9], [[1, 1, 1, 40], 2, 40],
];
for (const [weights, days, expected] of cases) {
  strictEqual(linearShip(weights, days), expected);
  strictEqual(shipWithinDays(weights, days), expected);
}
strictEqual(shipWithinDays(Array(50_000).fill(500), 1), 25_000_000);
const count = cases.length + 1;
console.log(count + "/" + count + " ca đúng");
```
```php
<?php

function fits(array $weights, int $days, int $capacity): bool
{
    $used = 1;
    $load = 0;
    foreach ($weights as $weight) {
        if ($load + $weight > $capacity) {
            if (++$used > $days) {
                return false;
            }
            $load = 0;
        }
        $load += $weight;
    }
    return true;
}

function linearShip(array $weights, int $days): int
{
    $capacity = max($weights);
    while (!fits($weights, $days, $capacity)) {
        $capacity++;
    }
    return $capacity;
}

function shipWithinDays(array $weights, int $days): int
{
    $lo = max($weights);
    $hi = array_sum($weights);
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if (fits($weights, $days, $mid)) {
            $hi = $mid;
        } else {
            $lo = $mid + 1;
        }
    }
    return $lo;
}

$cases = [
    [[9], 1, 9], [[8, 2, 5, 3], 2, 10], [[7, 4, 1, 8], 3, 8],
    [[7, 4, 1, 8], 1, 20], [[7, 4, 1, 8], 4, 8],
    [[3, 3, 3, 3, 3], 2, 9], [[1, 1, 1, 40], 2, 40],
];
foreach ($cases as [$weights, $days, $expected]) {
    if (linearShip($weights, $days) !== $expected || shipWithinDays($weights, $days) !== $expected) {
        throw new RuntimeException(json_encode($weights));
    }
}
if (shipWithinDays(array_fill(0, 50_000, 500), 1) !== 25_000_000) {
    throw new RuntimeException("wrong maximum total");
}
$count = count($cases) + 1;
printf("%d/%d ca đúng\n", $count, $count);
```
```rs
fn fits(weights: &[i32], days: usize, capacity: i32) -> bool {
    let (mut used, mut load) = (1, 0);
    for &weight in weights {
        if load + weight > capacity {
            used += 1;
            if used > days {
                return false;
            }
            load = 0;
        }
        load += weight;
    }
    true
}

fn linear_ship(weights: &[i32], days: usize) -> i32 {
    let mut capacity = *weights.iter().max().unwrap();
    while !fits(weights, days, capacity) {
        capacity += 1;
    }
    capacity
}

fn ship_within_days(weights: &[i32], days: usize) -> i32 {
    let mut lo = *weights.iter().max().unwrap();
    let mut hi = weights.iter().sum();
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if fits(weights, days, mid) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}

fn main() {
    let cases: &[(&[i32], usize, i32)] = &[
        (&[9], 1, 9),
        (&[8, 2, 5, 3], 2, 10),
        (&[7, 4, 1, 8], 3, 8),
        (&[7, 4, 1, 8], 1, 20),
        (&[7, 4, 1, 8], 4, 8),
        (&[3, 3, 3, 3, 3], 2, 9),
        (&[1, 1, 1, 40], 2, 40),
    ];
    for &(weights, days, expected) in cases {
        assert_eq!(linear_ship(weights, days), expected);
        assert_eq!(ship_within_days(weights, days), expected);
    }
    assert_eq!(ship_within_days(&vec![500; 50_000], 1), 25_000_000);
    println!("{0}/{0} ca đúng", cases.len() + 1);
}
```

```text
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Reordering changes the problem. With `[6, 4, 6, 4]`, two days require capacity 10. Sorting to `[4, 4, 6, 6]` increases the minimum to 12.
- Start a new day when `load + weight > capacity`. Using `>=` starts a spurious day even when the package fits exactly.
- The checker accepts **at most** the given number of days. With a high capacity, the greedy schedule can finish early.
- Load variables fit in a signed 32-bit integer because the total is at most 25,000,000. Java, Go, and Rust use `lo + (hi − lo) / 2` with integer division. Python uses `//`, PHP uses `intdiv`, and TypeScript and JavaScript use `Math.floor`. Scanning for the TypeScript and JavaScript maximum also avoids spreading the array into an argument list.

## Self-check questions

> [!question]- Which bound is the answer when only one day is available?
> The total `S`. Every package has to ship on that day.

> [!question]- Why does the check fail as soon as it opens day days + 1?
> Packing each day full has taken the schedule as far as possible with those days. If this schedule needs another day, every other valid schedule misses the deadline too.

## References

- [LeetCode 1011, Capacity To Ship Packages Within D Days](https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/)
- [PHP intdiv](https://www.php.net/manual/en/function.intdiv.php)
- [ECMAScript Math.floor](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-math.floor)
