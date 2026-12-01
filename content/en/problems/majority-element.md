---
title: "Majority Element"
description: "Find the majority value with a frequency table or use Boyer–Moore voting to reduce extra space to O(1)."
date: 2026-12-02
tags: [algorithms, neetcode, hashing]
level: beginner
draft: false
type: problem
lc: 169
lang: en
sources:
  - https://leetcode.com/problems/majority-element/
  - https://www.cs.utexas.edu/~moore/best-ideas/mjrty/
---

> [!tldr] Quick read
> - A majority value occurs more than half the time. The problem guarantees one such value.
> - Counting with a hash map needs one input pass and memory proportional to the number of distinct values.
> - Boyer–Moore tracks one candidate and a balance. Cancelling pairs of unequal values preserves the majority and takes O(1) extra space.

> [!info] Context
> LeetCode 169 belongs to [[en/posts/2026-11-22-neetcode-hash-lookup|station ARR-01: Hash Lookup]] on the **NeetCode line: Arrays and Strings**. I start with a tally to see which facts matter. Then I try discarding the tally by pairing votes for different teams.

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/frequency-counting|Frequency counting]] records how often each value occurs.
> - A candidate is the label of the elements left after cancellation.
> - The balance is how many candidate copies remain in the processed prefix.

## Picture it first: pairing ballots

The counting machine knows one team got more than half the votes. I can tally each ballot, or stack ballots for the same team and remove one from the stack every time I see a ballot for another team. When the stack empties, the next ballot opens a new stack.

| Everyday life | Concept |
|---|---|
| A tally line for each team | [[en/concepts/hash-map\|Hash Map]] |
| The team label on the stack | Candidate |
| Discard two ballots for different teams together | Pair cancellation |
| The ballots left in the stack | Balance |

```mermaid
flowchart TB
  A["Read next ballot"] --> B["Stack empty?"]
  B -->|"Yes"| C["Start a new stack"]
  B -->|"No"| D["Same team?"]
  D -->|"Yes"| E["Add one ballot"]
  D -->|"No"| F["Discard a pair"]
```

## The problem: find the value occurring more than half the time

Given `n` integers with `1 ≤ n ≤ 50,000` and values in `[-10⁹, 10⁹]`, return the value occurring more than `⌊n/2⌋` times. For example, `[4,9,4,4,6]` returns `4`, whose frequency is 3. The follow-up asks for linear time with constant extra space. [Original LeetCode 169 problem](https://leetcode.com/problems/majority-element/)

I used to keep a count for every value even when I only needed the winner. The majority guarantee lets me cancel opposing ballots.

## How it works

### From repeated scans to a tally

Try each element as a candidate and scan the array to count it. Stop when `2 × count > n`. This takes O(n²) time in the worst case and O(1) extra space. With a hash tally, each step updates one value's count. After the pass, scan the keys for a count above the threshold. Expected time is O(n), and space is O(d) for d distinct values.

### Boyer–Moore and the cancellation invariant

After each processed prefix, I can group its elements into discarded pairs of unequal values and the surviving copies of one candidate. When the balance is zero, the current element becomes the new candidate. If it matches, increase the balance. If it differs, pair it with a surviving copy and decrease the balance.

| Ballot just processed | Surviving candidate | Balance |
|---|---|---:|
| 4 | 4 | 1 |
| 9 | — | 0 |
| 4 | 4 | 1 |
| 4 | 4 | 2 |
| 6 | 4 | 1 |

Each discarded pair contains at most one winning ballot. If the winner had more votes than all other teams combined, discarding such a pair preserves that inequality. At the end only one team has ballots left, so it is the winner. Voting uses O(n) time and O(1) extra space.

### Measuring comparison counts

I counted comparisons inside the brute-force counting loop of the JavaScript version. With 500 distinct values from 0 to 499 followed by 501 copies of `-7`, brute force makes 501,501 comparisons. The tally keeps 501 keys. Voting reads 1,001 elements and keeps two state variables. All three return `-7`.

## Runnable example

Each program runs the same fixtures through every approach.

[TypeScript](../code/neetcode-majority-element/solution.ts) · [Python](../code/neetcode-majority-element/solution.py) · [Go](../code/neetcode-majority-element/solution.go) · [Java](../code/neetcode-majority-element/solution.java) · [JavaScript](../code/neetcode-majority-element/solution.js) · [PHP](../code/neetcode-majority-element/solution.php) · [Rust](../code/neetcode-majority-element/solution.rs)

```ts
import assert from "node:assert/strict"

function brute(nums: number[]): number {
  for (const candidate of nums) {
    let count = 0
    for (const value of nums) if (value === candidate) count++
    if (count * 2 > nums.length) return candidate
  }
  throw new Error("missing majority")
}

function frequency(nums: number[]): number {
  const counts = new Map<number, number>()
  for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1)
  for (const [value, count] of counts) {
    if (count * 2 > nums.length) return value
  }
  throw new Error("missing majority")
}

function vote(nums: number[]): number {
  let candidate = 0
  let balance = 0
  for (const value of nums) {
    if (balance === 0) candidate = value
    balance += value === candidate ? 1 : -1
  }
  return candidate
}

const cases: [number[], number][] = [[[7], 7], [[0, -1, 0, -1, -1], -1], [[9, 8, 7, 9, 9], 9], [[2, 1, 1, 2, 2, 2], 2], [[1000000000, -1000000000, 1000000000], 1000000000]]
for (const solve of [brute, frequency, vote]) {
  for (const [nums, expected] of cases) assert.equal(solve(nums), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```py
def brute(nums):
    for candidate in nums:
        if nums.count(candidate) * 2 > len(nums):
            return candidate
    raise ValueError("missing majority")


def frequency(nums):
    counts = {}
    for value in nums:
        counts[value] = counts.get(value, 0) + 1
    return next(value for value, count in counts.items() if count * 2 > len(nums))


def vote(nums):
    candidate = balance = 0
    for value in nums:
        if balance == 0:
            candidate = value
        balance += 1 if value == candidate else -1
    return candidate

cases = [([7], 7), ([0, -1, 0, -1, -1], -1), ([9, 8, 7, 9, 9], 9), ([2, 1, 1, 2, 2, 2], 2), ([1000000000, -1000000000, 1000000000], 1000000000)]
for solve in (brute, frequency, vote):
    for value, expected in cases:
        assert solve(value) == expected, (solve.__name__, value)
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import "fmt"

func brute(nums []int) int {
	for _, candidate := range nums {
		count := 0
		for _, value := range nums {
			if value == candidate {
				count++
			}
		}
		if count*2 > len(nums) {
			return candidate
		}
	}
	panic("missing majority")
}

func frequency(nums []int) int {
	counts := make(map[int]int)
	for _, value := range nums {
		counts[value]++
	}
	for value, count := range counts {
		if count*2 > len(nums) {
			return value
		}
	}
	panic("missing majority")
}

func vote(nums []int) int {
	candidate, balance := 0, 0
	for _, value := range nums {
		if balance == 0 {
			candidate = value
		}
		if value == candidate {
			balance++
		} else {
			balance--
		}
	}
	return candidate
}

func main() {
	cases := []struct {
		value    []int
		expected int
	}{
		{[]int{7}, 7},
		{[]int{0, -1, 0, -1, -1}, -1},
		{[]int{9, 8, 7, 9, 9}, 9},
		{[]int{2, 1, 1, 2, 2, 2}, 2},
		{[]int{1000000000, -1000000000, 1000000000}, 1000000000},
	}
	for _, solve := range []func([]int) int{brute, frequency, vote} {
		for _, c := range cases {
			got := solve(c.value)
			if got != c.expected {
				panic(fmt.Sprint(c.value, got))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.HashMap;

class MajorityCheck {
    static int brute(int[] nums) {
        for (int candidate : nums) {
            int count = 0;
            for (int value : nums) if (value == candidate) count++;
            if (count * 2 > nums.length) return candidate;
        }
        throw new IllegalArgumentException("missing majority");
    }

    static int frequency(int[] nums) {
        var counts = new HashMap<Integer, Integer>();
        for (int value : nums) counts.merge(value, 1, Integer::sum);
        for (var entry : counts.entrySet()) {
            if (entry.getValue() * 2 > nums.length) return entry.getKey();
        }
        throw new IllegalArgumentException("missing majority");
    }

    static int vote(int[] nums) {
        int candidate = 0, balance = 0;
        for (int value : nums) {
            if (balance == 0) candidate = value;
            balance += value == candidate ? 1 : -1;
        }
        return candidate;
    }

record Case(int[] value, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{7}, 7),
            new Case(new int[]{0, -1, 0, -1, -1}, -1),
            new Case(new int[]{9, 8, 7, 9, 9}, 9),
            new Case(new int[]{2, 1, 1, 2, 2, 2}, 2),
            new Case(new int[]{1000000000, -1000000000, 1000000000}, 1000000000),
        };
        for (Case c : cases) {
            if (brute(c.value()) != c.expected() ||
                    frequency(c.value()) != c.expected() ||
                    vote(c.value()) != c.expected()) {
                throw new AssertionError(c);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict"

function brute(nums) {
  for (const candidate of nums) {
    let count = 0
    for (const value of nums) if (value === candidate) count++
    if (count * 2 > nums.length) return candidate
  }
  throw new Error("missing majority")
}

function frequency(nums) {
  const counts = new Map()
  for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1)
  for (const [value, count] of counts) {
    if (count * 2 > nums.length) return value
  }
  throw new Error("missing majority")
}

function vote(nums) {
  let candidate = 0
  let balance = 0
  for (const value of nums) {
    if (balance === 0) candidate = value
    balance += value === candidate ? 1 : -1
  }
  return candidate
}

const cases = [[[7], 7], [[0, -1, 0, -1, -1], -1], [[9, 8, 7, 9, 9], 9], [[2, 1, 1, 2, 2, 2], 2], [[1000000000, -1000000000, 1000000000], 1000000000]]
for (const solve of [brute, frequency, vote]) {
  for (const [nums, expected] of cases) assert.equal(solve(nums), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```php
<?php

function brute(array $nums): int {
    foreach ($nums as $candidate) {
        $count = 0;
        foreach ($nums as $value) {
            if ($value === $candidate) $count++;
        }
        if ($count * 2 > count($nums)) return $candidate;
    }
    throw new LogicException('missing majority');
}

function frequency(array $nums): int {
    foreach (array_count_values($nums) as $value => $count) {
        if ($count * 2 > count($nums)) return $value;
    }
    throw new LogicException('missing majority');
}

function vote(array $nums): int {
    $candidate = $balance = 0;
    foreach ($nums as $value) {
        if ($balance === 0) $candidate = $value;
        $balance += $value === $candidate ? 1 : -1;
    }
    return $candidate;
}

$cases = [
    [[7], 7],
    [[0, -1, 0, -1, -1], -1],
    [[9, 8, 7, 9, 9], 9],
    [[2, 1, 1, 2, 2, 2], 2],
    [[1000000000, -1000000000, 1000000000], 1000000000],
];
foreach (['brute', 'frequency', 'vote'] as $solve) {
    foreach ($cases as [$value, $expected]) {
        $result = $solve($value);
        if ($result !== $expected) throw new RuntimeException($solve);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
use std::collections::HashMap;

fn brute(nums: &[i32]) -> i32 {
    for &candidate in nums {
        if nums.iter().filter(|&&value| value == candidate).count() * 2 > nums.len() {
            return candidate;
        }
    }
    panic!("missing majority");
}

fn frequency(nums: &[i32]) -> i32 {
    let mut counts = HashMap::new();
    for &value in nums {
        *counts.entry(value).or_insert(0) += 1;
    }
    counts
        .into_iter()
        .find_map(|(value, count)| (count * 2 > nums.len()).then_some(value))
        .expect("missing majority")
}

fn vote(nums: &[i32]) -> i32 {
    let (mut candidate, mut balance) = (0, 0);
    for &value in nums {
        if balance == 0 {
            candidate = value;
        }
        balance += if value == candidate { 1 } else { -1 };
    }
    candidate
}

fn main() {
    let cases: &[(&[i32], i32)] = &[
        (&[7], 7),
        (&[0, -1, 0, -1, -1], -1),
        (&[9, 8, 7, 9, 9], 9),
        (&[2, 1, 1, 2, 2, 2], 2),
        (&[1000000000, -1000000000, 1000000000], 1000000000),
    ];
    let solvers: [fn(&[i32]) -> i32; 3] = [brute, frequency, vote];
    for solve in solvers {
        for &(value, expected) in cases {
            assert_eq!(solve(value), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
5/5 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- The final balance counts ballots left after cancellation. It can be smaller than the true frequency.
- Zero and negative values can win. Use `balance === 0` to identify an empty stack.
- Two teams with exactly half the ballots each both miss the threshold. If real inputs drop the guarantee, verify the candidate with a second pass.
- In JavaScript and TypeScript, use numeric `Map` keys and update with `get` and `set`. Java and Rust can create the entry as part of the update.

## Self-check questions

> [!question]- Does a final balance of 1 mean the candidate occurred once?
> No. In the table, 4 occurs three times. Two copies were paired away and one survives.

> [!question]- Does discarding a pair containing a winner's ballot destroy its strict majority?
> Each side loses one ballot. The difference between the winner's votes and all other votes stays the same.

## References

- [LeetCode 169 · Majority Element](https://leetcode.com/problems/majority-element/) — statement, constraints, and space follow-up.
- [J Strother Moore · A Linear-Time Majority Vote Algorithm](https://www.cs.utexas.edu/~moore/best-ideas/mjrty/) — voting algorithm and the original Boyer–Moore paper.
