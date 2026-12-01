---
title: "Majority Element II"
description: "Cancel distinct triples to keep two candidates, then verify which values occur more than one third of the time."
date: 2026-12-02
tags: [algorithms, neetcode, hashing]
level: intermediate
draft: false
type: problem
lc: 229
lang: en
sources:
  - https://leetcode.com/problems/majority-element-ii/
  - https://www.cs.utexas.edu/~misra/scannedPdf.dir/FindRepeatedElements.pdf
---

> [!tldr] Quick read
> - At most two values can occur more than `⌊n/3⌋` times.
> - Two ballot stacks are enough to track candidates. When both stacks are active and a third value arrives, discard one ballot from each stack along with the new ballot.
> - A balance keeps a possible candidate. After selection, count the true frequencies to remove candidates at or below the threshold.

> [!info] Context
> LeetCode 229 belongs to [[en/posts/2026-11-22-neetcode-hash-lookup|station ARR-01: Hash Lookup]] on the **NeetCode line: Arrays and Strings**. In [[en/problems/majority-element|Majority Element]], one stack is enough to determine a winner with more than half the votes. With the lower threshold of one third, I keep two stacks.

> [!abstract]- Quick glossary for this post (click to open)
> - `⌊n/3⌋` is the integer quotient of the array length divided by 3.
> - An active candidate has a positive balance.
> - The verification pass counts candidate occurrences in the original array.
> - [[en/concepts/frequency-counting|Frequency counting]] keeps a counter for each value to record exact totals.

## Picture it first: two stacks of ballots

I keep two slots for ballots. A ballot for a team with an existing stack joins that stack. A new team can start a stack in an empty slot. If both slots are occupied, three ballots for three different teams go into one discard bag. At the end, I check the surviving labels against the original ballots.

| Everyday life | Concept |
|---|---|
| Two slots on the table | Two possible active candidates |
| A stack with at least one ballot | Positive balance |
| Three ballots from different teams in a bag | Cancel a triple of distinct values |
| Check the original ballot record | Verify against the original input |
| One tally line per team | [[en/concepts/hash-map\|Hash Map]] |

```mermaid
flowchart TB
  A["Read a ballot"] --> B["Matching stack?"]
  B -->|"Yes"| C["Increase balance"]
  B -->|"No"| D["Empty slot?"]
  D -->|"Yes"| E["Open a stack"]
  D -->|"No"| F["Discard a triple"]
```

## The problem: find values above one third

Given an array of `1 ≤ n ≤ 50,000` integers in `[-10⁹, 10⁹]`, return all values that occur more than `⌊n/3⌋` times in any order. The array `[2,0,7,0,2,0,2,9]` returns `[0,2]`. Each occurs three times, and the threshold is 2. No value is guaranteed to clear the threshold. [Original LeetCode 229 problem](https://leetcode.com/problems/majority-element-ii/)

If three values qualified, each would need at least `⌊n/3⌋ + 1` copies. That sum would exceed n. Therefore the answer has at most two values.

## How it works

### Repeated scans and a frequency table

Try each candidate and scan the input to count it, skipping candidates already in the result. Because the result has at most two values, the duplicate check takes constant space. The brute-force scan takes O(n²) time in the worst case. The hash table updates one key per input element. Scan the counters for entries satisfying `3 × count > n`. This takes O(n) expected time and O(d) space for d distinct values.

### Cancel triples and verify

In the first pass, I check both active candidates before filling an empty slot. That ordering keeps active candidates distinct. When a value differs from the labels of both active stacks, decrement both balances and discard the incoming ballot. For example, processing `2,0,7` opens two stacks and then cancels the three ballots.

Each discarded triple takes at most one copy of any specific value. After discarding t triples, a value that originally had `f > n/3` occurrences still has at least `f − t > (n − 3t)/3` occurrences. Its count is positive and it holds a slot. The converse can fail. After processing `[5,6,7,8]`, the value 8 survives once, exactly at the threshold. I recount surviving candidates and use a strict inequality.

Each element is read a constant number of times. JavaScript recounts both candidates in one pass. Python and Rust may scan separately for each candidate. Both variants use O(n) time and O(1) extra space.

### Measuring work

I counted comparisons in the JavaScript brute-force loop on an array with 300 distinct values from 0 to 299, 301 copies of `-1`, and 301 copies of `-2`. Brute force makes 272,404 comparisons. The hash map stores 302 keys. Voting keeps two slots and reads the 902-element array twice, for 1,804 element reads. All three return `-1` and `-2`.

## Runnable example

Each program runs the same fixtures through every approach.

[TypeScript](../code/neetcode-majority-element-ii/solution.ts) · [Python](../code/neetcode-majority-element-ii/solution.py) · [Go](../code/neetcode-majority-element-ii/solution.go) · [Java](../code/neetcode-majority-element-ii/solution.java) · [JavaScript](../code/neetcode-majority-element-ii/solution.js) · [PHP](../code/neetcode-majority-element-ii/solution.php) · [Rust](../code/neetcode-majority-element-ii/solution.rs)

```ts
import assert from "node:assert/strict"

function brute(nums: number[]): number[] {
  const result: number[] = []
  for (const candidate of nums) {
    if (result.includes(candidate)) continue
    let count = 0
    for (const value of nums) if (value === candidate) count++
    if (count * 3 > nums.length) result.push(candidate)
  }
  return result
}

function frequency(nums: number[]): number[] {
  const counts = new Map<number, number>()
  for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1)
  const result: number[] = []
  for (const [value, count] of counts) {
    if (count * 3 > nums.length) result.push(value)
  }
  return result
}

function vote(nums: number[]): number[] {
  let first = 0, second = 0, a = 0, b = 0
  for (const value of nums) {
    if (a > 0 && value === first) a++
    else if (b > 0 && value === second) b++
    else if (a === 0) { first = value; a = 1 }
    else if (b === 0) { second = value; b = 1 }
    else { a--; b-- }
  }

  let firstCount = 0, secondCount = 0
  for (const value of nums) {
    if (a > 0 && value === first) firstCount++
    else if (b > 0 && value === second) secondCount++
  }
  const result: number[] = []
  if (firstCount * 3 > nums.length) result.push(first)
  if (secondCount * 3 > nums.length) result.push(second)
  return result
}

const cases: [number[], number[]][] = [[[0], [0]], [[0, -4], [-4, 0]], [[5, 6, 7], []], [[1, 2, 3, 4, 5, 6, 7], []], [[2, 2, 1, 7, 8, 9], []], [[0, 1, 3, 0, 1, 0, 1], [0, 1]], [[-6, -6, 8, 3, 4, 1, 2, -6], [-6]], [[5, 5, 6, 7, 6, 8], []]]
for (const solve of [brute, frequency, vote]) {
  for (const [nums, expected] of cases) {
    assert.deepEqual(solve(nums).sort((a, b) => a - b), expected)
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```py
def brute(nums):
    result = []
    for candidate in nums:
        if candidate not in result and nums.count(candidate) * 3 > len(nums):
            result.append(candidate)
    return result


def frequency(nums):
    counts = {}
    for value in nums:
        counts[value] = counts.get(value, 0) + 1
    return [value for value, count in counts.items() if count * 3 > len(nums)]


def vote(nums):
    first = second = a = b = 0
    for value in nums:
        if a and value == first:
            a += 1
        elif b and value == second:
            b += 1
        elif not a:
            first, a = value, 1
        elif not b:
            second, b = value, 1
        else:
            a -= 1
            b -= 1
    result = []
    if a and nums.count(first) * 3 > len(nums):
        result.append(first)
    if b and nums.count(second) * 3 > len(nums):
        result.append(second)
    return result

cases = [([0], [0]), ([0, -4], [-4, 0]), ([5, 6, 7], []), ([1, 2, 3, 4, 5, 6, 7], []), ([2, 2, 1, 7, 8, 9], []), ([0, 1, 3, 0, 1, 0, 1], [0, 1]), ([-6, -6, 8, 3, 4, 1, 2, -6], [-6]), ([5, 5, 6, 7, 6, 8], [])]
for solve in (brute, frequency, vote):
    for value, expected in cases:
        assert sorted(solve(value)) == expected, (solve.__name__, value)
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
)

func brute(nums []int) []int {
	result := []int{}
	for _, candidate := range nums {
		if slices.Contains(result, candidate) {
			continue
		}
		count := 0
		for _, value := range nums {
			if value == candidate {
				count++
			}
		}
		if count*3 > len(nums) {
			result = append(result, candidate)
		}
	}
	return result
}

func frequency(nums []int) []int {
	counts := make(map[int]int)
	for _, value := range nums {
		counts[value]++
	}
	result := []int{}
	for value, count := range counts {
		if count*3 > len(nums) {
			result = append(result, value)
		}
	}
	return result
}

func vote(nums []int) []int {
	first, second, a, b := 0, 0, 0, 0
	for _, value := range nums {
		switch {
		case a > 0 && value == first:
			a++
		case b > 0 && value == second:
			b++
		case a == 0:
			first, a = value, 1
		case b == 0:
			second, b = value, 1
		default:
			a--
			b--
		}
	}
	firstCount, secondCount := 0, 0
	for _, value := range nums {
		if a > 0 && value == first {
			firstCount++
		} else if b > 0 && value == second {
			secondCount++
		}
	}
	result := []int{}
	if firstCount*3 > len(nums) {
		result = append(result, first)
	}
	if secondCount*3 > len(nums) {
		result = append(result, second)
	}
	return result
}

func main() {
	cases := []struct {
		value    []int
		expected []int
	}{
		{[]int{0}, []int{0}},
		{[]int{0, -4}, []int{-4, 0}},
		{[]int{5, 6, 7}, []int{}},
		{[]int{1, 2, 3, 4, 5, 6, 7}, []int{}},
		{[]int{2, 2, 1, 7, 8, 9}, []int{}},
		{[]int{0, 1, 3, 0, 1, 0, 1}, []int{0, 1}},
		{[]int{-6, -6, 8, 3, 4, 1, 2, -6}, []int{-6}},
		{[]int{5, 5, 6, 7, 6, 8}, []int{}},
	}
	for _, solve := range []func([]int) []int{brute, frequency, vote} {
		for _, c := range cases {
			got := solve(c.value)
			slices.Sort(got)
			if !slices.Equal(got, c.expected) {
				panic(fmt.Sprint(c.value, got))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

class MajorityCheck {
    static List<Integer> brute(int[] nums) {
        List<Integer> result = new ArrayList<>();
        for (int candidate : nums) {
            if (result.contains(candidate)) continue;
            int count = 0;
            for (int value : nums) if (value == candidate) count++;
            if (count * 3 > nums.length) result.add(candidate);
        }
        return result;
    }

    static List<Integer> frequency(int[] nums) {
        var counts = new HashMap<Integer, Integer>();
        for (int value : nums) counts.merge(value, 1, Integer::sum);
        List<Integer> result = new ArrayList<>();
        for (var entry : counts.entrySet()) {
            if (entry.getValue() * 3 > nums.length) result.add(entry.getKey());
        }
        return result;
    }

    static List<Integer> vote(int[] nums) {
        int first = 0, second = 0, a = 0, b = 0;
        for (int value : nums) {
            if (a > 0 && value == first) {
                a++;
            } else if (b > 0 && value == second) {
                b++;
            } else if (a == 0) {
                first = value;
                a = 1;
            } else if (b == 0) {
                second = value;
                b = 1;
            } else {
                a--;
                b--;
            }
        }

        int firstCount = 0, secondCount = 0;
        for (int value : nums) {
            if (a > 0 && value == first) firstCount++;
            else if (b > 0 && value == second) secondCount++;
        }
        List<Integer> result = new ArrayList<>();
        if (firstCount * 3 > nums.length) result.add(first);
        if (secondCount * 3 > nums.length) result.add(second);
        return result;
    }

record Case(int[] value, List<Integer> expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{0}, List.of(0)),
            new Case(new int[]{0, -4}, List.of(-4, 0)),
            new Case(new int[]{5, 6, 7}, List.of()),
            new Case(new int[]{1, 2, 3, 4, 5, 6, 7}, List.of()),
            new Case(new int[]{2, 2, 1, 7, 8, 9}, List.of()),
            new Case(new int[]{0, 1, 3, 0, 1, 0, 1}, List.of(0, 1)),
            new Case(new int[]{-6, -6, 8, 3, 4, 1, 2, -6}, List.of(-6)),
            new Case(new int[]{5, 5, 6, 7, 6, 8}, List.of()),
        };
        for (Case c : cases) {
            for (var result : List.of(brute(c.value()), frequency(c.value()), vote(c.value()))) {
                result.sort(null);
                if (!result.equals(c.expected())) throw new AssertionError(result);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict"

function brute(nums) {
  const result = []
  for (const candidate of nums) {
    if (result.includes(candidate)) continue
    let count = 0
    for (const value of nums) if (value === candidate) count++
    if (count * 3 > nums.length) result.push(candidate)
  }
  return result
}

function frequency(nums) {
  const counts = new Map()
  for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1)
  const result = []
  for (const [value, count] of counts) {
    if (count * 3 > nums.length) result.push(value)
  }
  return result
}

function vote(nums) {
  let first = 0, second = 0, a = 0, b = 0
  for (const value of nums) {
    if (a > 0 && value === first) a++
    else if (b > 0 && value === second) b++
    else if (a === 0) { first = value; a = 1 }
    else if (b === 0) { second = value; b = 1 }
    else { a--; b-- }
  }

  let firstCount = 0, secondCount = 0
  for (const value of nums) {
    if (a > 0 && value === first) firstCount++
    else if (b > 0 && value === second) secondCount++
  }
  const result = []
  if (firstCount * 3 > nums.length) result.push(first)
  if (secondCount * 3 > nums.length) result.push(second)
  return result
}

const cases = [[[0], [0]], [[0, -4], [-4, 0]], [[5, 6, 7], []], [[1, 2, 3, 4, 5, 6, 7], []], [[2, 2, 1, 7, 8, 9], []], [[0, 1, 3, 0, 1, 0, 1], [0, 1]], [[-6, -6, 8, 3, 4, 1, 2, -6], [-6]], [[5, 5, 6, 7, 6, 8], []]]
for (const solve of [brute, frequency, vote]) {
  for (const [nums, expected] of cases) {
    assert.deepEqual(solve(nums).sort((a, b) => a - b), expected)
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```php
<?php

function brute(array $nums): array {
    $result = [];
    foreach ($nums as $candidate) {
        if (in_array($candidate, $result, true)) continue;
        $count = 0;
        foreach ($nums as $value) {
            if ($value === $candidate) $count++;
        }
        if ($count * 3 > count($nums)) $result[] = $candidate;
    }
    return $result;
}

function frequency(array $nums): array {
    $result = [];
    foreach (array_count_values($nums) as $value => $count) {
        if ($count * 3 > count($nums)) $result[] = $value;
    }
    return $result;
}

function vote(array $nums): array {
    $first = $second = $a = $b = 0;
    foreach ($nums as $value) {
        if ($a > 0 && $value === $first) {
            $a++;
        } elseif ($b > 0 && $value === $second) {
            $b++;
        } elseif ($a === 0) {
            $first = $value;
            $a = 1;
        } elseif ($b === 0) {
            $second = $value;
            $b = 1;
        } else {
            $a--;
            $b--;
        }
    }

    $firstCount = $secondCount = 0;
    foreach ($nums as $value) {
        if ($a > 0 && $value === $first) $firstCount++;
        elseif ($b > 0 && $value === $second) $secondCount++;
    }
    $result = [];
    if ($firstCount * 3 > count($nums)) $result[] = $first;
    if ($secondCount * 3 > count($nums)) $result[] = $second;
    return $result;
}

$cases = [
    [[0], [0]],
    [[0, -4], [-4, 0]],
    [[5, 6, 7], []],
    [[1, 2, 3, 4, 5, 6, 7], []],
    [[2, 2, 1, 7, 8, 9], []],
    [[0, 1, 3, 0, 1, 0, 1], [0, 1]],
    [[-6, -6, 8, 3, 4, 1, 2, -6], [-6]],
    [[5, 5, 6, 7, 6, 8], []],
];
foreach (['brute', 'frequency', 'vote'] as $solve) {
    foreach ($cases as [$value, $expected]) {
        $result = $solve($value);
        sort($result, SORT_NUMERIC);
        if ($result !== $expected) throw new RuntimeException($solve);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
use std::collections::HashMap;

fn brute(nums: &[i32]) -> Vec<i32> {
    let mut result = Vec::new();
    for &candidate in nums {
        if !result.contains(&candidate)
            && nums.iter().filter(|&&value| value == candidate).count() * 3 > nums.len()
        {
            result.push(candidate);
        }
    }
    result
}

fn frequency(nums: &[i32]) -> Vec<i32> {
    let mut counts = HashMap::new();
    for &value in nums {
        *counts.entry(value).or_insert(0) += 1;
    }
    counts
        .into_iter()
        .filter_map(|(value, count)| (count * 3 > nums.len()).then_some(value))
        .collect()
}

fn vote(nums: &[i32]) -> Vec<i32> {
    let (mut first, mut second, mut a, mut b) = (0, 0, 0, 0);
    for &value in nums {
        if a > 0 && value == first {
            a += 1;
        } else if b > 0 && value == second {
            b += 1;
        } else if a == 0 {
            first = value;
            a = 1;
        } else if b == 0 {
            second = value;
            b = 1;
        } else {
            a -= 1;
            b -= 1;
        }
    }

    let mut result = Vec::new();
    for (candidate, balance) in [(first, a), (second, b)] {
        if balance > 0 && nums.iter().filter(|&&value| value == candidate).count() * 3 > nums.len()
        {
            result.push(candidate);
        }
    }
    result
}

fn main() {
    let cases: &[(&[i32], &[i32])] = &[
        (&[0], &[0]),
        (&[0, -4], &[-4, 0]),
        (&[5, 6, 7], &[]),
        (&[1, 2, 3, 4, 5, 6, 7], &[]),
        (&[2, 2, 1, 7, 8, 9], &[]),
        (&[0, 1, 3, 0, 1, 0, 1], &[0, 1]),
        (&[-6, -6, 8, 3, 4, 1, 2, -6], &[-6]),
        (&[5, 5, 6, 7, 6, 8], &[]),
    ];
    let solvers: [fn(&[i32]) -> Vec<i32>; 3] = [brute, frequency, vote];
    for solve in solvers {
        for &(value, expected) in cases {
            let mut result = solve(value);
            result.sort_unstable();
            assert_eq!(result, expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Filling an empty slot before checking both candidates may put the same value in two slots. Always match against both active stacks first.
- The threshold is **strict**. For example, `[5,5,6,7,6,8]` returns an empty array.
- Zero and negative values are valid candidates. The balance tells us whether a slot is empty. The stored candidate label may be stale.
- A hash map can return values in a different order. The test runner sorts the result to compare value sets. In JavaScript, use `sort((a, b) => a - b)` for numeric order.

## Self-check questions

> [!question]- For `n = 2` and two distinct numbers, why do both qualify?
> The threshold `⌊2/3⌋` is zero. Each value appears once, so both qualify.

> [!question]- Why do we verify the surviving candidates?
> Candidate selection keeps every value above the threshold, and can also keep values below it. The verification pass distinguishes them using their original counts.

## References

- Problem and constraints. [LeetCode 229 · Majority Element II](https://leetcode.com/problems/majority-element-ii/)
- The paper extending the majority case to a general `n/k` threshold. [Misra and Gries · Finding Repeated Elements](https://www.cs.utexas.edu/~misra/scannedPdf.dir/FindRepeatedElements.pdf)
