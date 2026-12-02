---
title: "Split Array Largest Sum"
description: "Split an array into exactly k blocks, from testing cuts and dynamic programming to binary search over block sums."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search, dynamic-programming, greedy]
type: problem
level: advanced
draft: false
lc: 410
sources:
  - https://leetcode.com/problems/split-array-largest-sum/
  - https://docs.python.org/3/library/itertools.html#itertools.accumulate
  - https://www.php.net/manual/en/function.intdiv.php
  - https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-math.floor
lang: en
---

> [!tldr] Quick read
> - Brute force chooses `k − 1` cut points. Dynamic programming keeps the best value for each pair of block count and prefix length.
> - For a fixed sum limit, a greedy scan uses the fewest blocks. Nonnegative values let you cut those blocks further until you have exactly `k`.
> - A larger limit still admits the same partition. Binary search for the smallest feasible limit.

> [!info] Context
> LeetCode 410 belongs to [[en/posts/2026-11-23-neetcode-binary-search-answer|station SRCH-02: Binary Search on the Answer]] on the NeetCode Search and Heaps line. I build on the capacity check from [[en/problems/capacity-to-ship-packages-within-d-days|Capacity To Ship Packages Within D Days]] and explain what changes when the block count must be exact.

> [!abstract]- Quick glossary for this post (click to open)
> - A **subarray** takes consecutive elements in their original order.
> - The **limit** is the greatest sum I allow in any block.
> - A **prefix sum** stores the total up to each boundary, so the difference between two entries gives the sum of any block. See [[en/concepts/prefix-sum|Prefix Sum]].
> - A **DP state** summarizes a smaller problem that later steps can reuse. See [[en/concepts/dp-state|DP State]].

## Picture it first: divide work along a conveyor belt

Five steps take `[7, 0, 4, 5, 2]` minutes in order and must go to four teams. A team can take only consecutive steps. A limit of 7 minutes lets a scan make three groups, `[7, 0]`, `[4]`, and `[5, 2]`. Give the zero-minute step to its own team to make exactly four. The first step alone takes 7 minutes, so a smaller limit is infeasible.

| Everyday life | Concept |
|---|---|
| One team takes consecutive steps | A nonempty subarray |
| Time for the busiest team | Largest block sum |
| Add a team by splitting assigned work | Go from at most `k` to exactly `k` within the limit |

```mermaid
flowchart TB
  A["Try a limit of 7"] --> B["Scan makes three blocks<br/>[7, 0], [4], [5, 2]"]
  B --> C["Split [7, 0]<br/>into [7] and [0]"]
  C --> D["Exactly four blocks"]
```

## The problem: minimize the largest block sum

The array `nums` has `n` elements with `1 ≤ n ≤ 1,000` and `0 ≤ nums[i] ≤ 10⁶`. Split it into exactly `k` nonempty consecutive blocks with `1 ≤ k ≤ min(50, n)`. Take the largest sum among those blocks. Return the smallest such value over all partitions. For example, `[1, 2, 6, 1]` with `k = 2` gives 7 via `[1, 2]` and `[6, 1]`. The other two cuts each have a largest block sum of 9. [Original problem](https://leetcode.com/problems/split-array-largest-sum/)

## How it works

### Enumerate the cuts

With `g` blocks left and a starting index `start`, try the first block's end `end` from `start + 1` through `n − g + 1`. This leaves at least `g − 1` elements for later blocks. For each choice, take the larger of the first block's sum and the best result for the suffix. If only one block remains, return the remaining sum. A prefix sum array gives each block sum in O(1).

There are `C(n − 1, k − 1)` ways to choose all the cuts. At depth `j`, we have chosen `j` cuts from `n − k + j` locations that leave enough elements. The call tree therefore has `C(n, k − 1)` nodes. Including prefix sums, time is O(n + C(n, k − 1)). The prefix array and at most `k` stack frames use O(n) auxiliary space.

### Dynamic programming on prefixes

Let `dp[g][end]` be the smallest possible largest block sum when dividing the first `end` elements into exactly `g` blocks. The `g = 1` row is the prefix sum array. For `g ≥ 2`, try every final `cut` from `g − 1` through `end − 1`.

```text
dp[g][end] = min over cut of max(dp[g-1][cut], prefix[end] - prefix[cut])
```

Once the cut is fixed, using the optimal prefix solution can only lower or preserve the result of `max`. The minimum over all cuts solves the state. Each state reads the previous row, so two rows along with the prefix array suffice. Time is O(k n²) and auxiliary space is O(n). Reconstructing the cuts requires keeping additional information.

### Binary search over the limit with a greedy scan

Let `M = max(nums)` and `S = sum(nums)`. The answer lies in `[M, S]` because the block containing the largest element has sum at least `M`. Every partition works at limit `S`.

For a limit `T ≥ M`, add elements to the current block until the next element would exceed `T`. Start the new block at that element. After the same number of blocks, taking the longest block each time reaches at least as far as any valid partition. If another partition starts the next block earlier, the suffix of that block starting at the greedy position weighs no more than the whole block because all elements are nonnegative. Greedy therefore reaches at least the same endpoint. See [[en/concepts/greedy-choice|greedy choice]].

If the scan uses more than `k` blocks, the limit fails. If it uses `g ≤ k`, there are `n − g` cut positions inside its blocks. Since `k ≤ n`, we can make `k − g` additional cuts. Each new block has a sum no greater than the block it came from, so the limit still holds. The test `g ≤ k` is therefore equivalent to being able to make **exactly** `k` blocks.

A partition valid at `T` remains valid at all larger limits. Binary search returns the first true value. If `mid` passes, set `hi = mid`. Otherwise set `lo = mid + 1`. Including the initial scan for the bounds, time is O(n × (1 + log(S − M + 1))) and auxiliary space is O(1).

With 120 elements of 1,000,000 and `k = 10`, the Python version returns 12,000,000. DP considers 60,060 cuts across its states. Binary search tries 27 limits and visits 3,065 elements across the feasibility scans. These counters measure the work of the two inner operations, excluding prefix construction or the initial bound scan.

## Runnable example

All seven files compare the three methods on eight small cases, including all zeros and a case that needs additional cuts to reach exactly `k`. The ninth runs only binary search with 1,000 elements of 1,000,000 and `k = 50`, yielding 20,000,000.

[TypeScript](../code/neetcode-split-array-largest-sum/solution.ts) · [Python](../code/neetcode-split-array-largest-sum/solution.py) · [Go](../code/neetcode-split-array-largest-sum/solution.go) · [Java](../code/neetcode-split-array-largest-sum/solution.java) · [JavaScript](../code/neetcode-split-array-largest-sum/solution.js) · [PHP](../code/neetcode-split-array-largest-sum/solution.php) · [Rust](../code/neetcode-split-array-largest-sum/solution.rs)

```ts
import { strictEqual } from "node:assert";

function prefixSums(nums: number[]): number[] {
  const prefix = [0];
  for (const value of nums) prefix.push(prefix[prefix.length - 1] + value);
  return prefix;
}

function splitBrute(nums: number[], k: number): number {
  const n = nums.length;
  const prefix = prefixSums(nums);
  function solve(start: number, groups: number): number {
    if (groups === 1) return prefix[n] - prefix[start];
    let best = Infinity;
    for (let end = start + 1; end <= n - groups + 1; end++) {
      const head = prefix[end] - prefix[start];
      best = Math.min(best, Math.max(head, solve(end, groups - 1)));
    }
    return best;
  }
  return solve(0, k);
}

function splitDp(nums: number[], k: number): number {
  const n = nums.length;
  const prefix = prefixSums(nums);
  let previous = prefix;
  for (let groups = 2; groups <= k; groups++) {
    const current = Array(n + 1).fill(Infinity);
    for (let end = groups; end <= n; end++) {
      for (let cut = groups - 1; cut < end; cut++) {
        const last = prefix[end] - prefix[cut];
        current[end] = Math.min(current[end], Math.max(previous[cut], last));
      }
    }
    previous = current;
  }
  return previous[n];
}

function fits(nums: number[], k: number, limit: number): boolean {
  let groups = 1;
  let sum = 0;
  for (const value of nums) {
    if (sum + value > limit) {
      if (++groups > k) return false;
      sum = 0;
    }
    sum += value;
  }
  return true;
}

function splitArray(nums: number[], k: number): number {
  let lo = 0;
  let hi = 0;
  for (const value of nums) {
    lo = Math.max(lo, value);
    hi += value;
  }
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (fits(nums, k, mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const cases: [number[], number, number][] = [
  [[7, 0, 4, 5, 2], 4, 7], [[8, 2, 5, 3], 2, 10], [[0, 0, 0], 3, 0],
  [[7], 1, 7], [[1, 2, 6, 1], 2, 7], [[5, 1, 0, 4, 2], 1, 12],
  [[5, 1, 0, 4, 2], 5, 5], [[2, 2, 2, 2, 2], 2, 6],
];
for (const [nums, k, expected] of cases) {
  strictEqual(splitBrute(nums, k), expected);
  strictEqual(splitDp(nums, k), expected);
  strictEqual(splitArray(nums, k), expected);
}
strictEqual(splitArray(Array(1000).fill(1_000_000), 50), 20_000_000);
const count = cases.length + 1;
console.log(count + "/" + count + " ca đúng");
```
```py
from itertools import accumulate


def split_brute(nums, k):
    n = len(nums)
    prefix = list(accumulate(nums, initial=0))

    def solve(start, groups):
        if groups == 1:
            return prefix[n] - prefix[start]
        best = float("inf")
        for end in range(start + 1, n - groups + 2):
            head = prefix[end] - prefix[start]
            best = min(best, max(head, solve(end, groups - 1)))
        return best

    return solve(0, k)


def split_dp(nums, k):
    n = len(nums)
    prefix = list(accumulate(nums, initial=0))
    previous = prefix
    for groups in range(2, k + 1):
        current = [float("inf")] * (n + 1)
        for end in range(groups, n + 1):
            for cut in range(groups - 1, end):
                last = prefix[end] - prefix[cut]
                current[end] = min(current[end], max(previous[cut], last))
        previous = current
    return previous[n]


def fits(nums, k, limit):
    groups, total = 1, 0
    for value in nums:
        if total + value > limit:
            groups += 1
            if groups > k:
                return False
            total = 0
        total += value
    return True


def split_array(nums, k):
    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if fits(nums, k, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


cases = [
    ([7, 0, 4, 5, 2], 4, 7), ([8, 2, 5, 3], 2, 10), ([0, 0, 0], 3, 0),
    ([7], 1, 7), ([1, 2, 6, 1], 2, 7), ([5, 1, 0, 4, 2], 1, 12),
    ([5, 1, 0, 4, 2], 5, 5), ([2, 2, 2, 2, 2], 2, 6),
]
for nums, k, expected in cases:
    assert split_brute(nums, k) == split_dp(nums, k) == split_array(nums, k) == expected
assert split_array([1_000_000] * 1000, 50) == 20_000_000
count = len(cases) + 1
print(f"{count}/{count} ca đúng")
```
```go
package main

import (
	"fmt"
	"math"
)

func prefixSums(nums []int) []int {
	prefix := make([]int, len(nums)+1)
	for i, value := range nums {
		prefix[i+1] = prefix[i] + value
	}
	return prefix
}

func splitBrute(nums []int, k int) int {
	n := len(nums)
	prefix := prefixSums(nums)
	var solve func(start, groups int) int
	solve = func(start, groups int) int {
		if groups == 1 {
			return prefix[n] - prefix[start]
		}
		best := math.MaxInt
		for end := start + 1; end <= n-groups+1; end++ {
			head := prefix[end] - prefix[start]
			best = min(best, max(head, solve(end, groups-1)))
		}
		return best
	}
	return solve(0, k)
}

func splitDp(nums []int, k int) int {
	n := len(nums)
	prefix := prefixSums(nums)
	previous := prefix
	for groups := 2; groups <= k; groups++ {
		current := make([]int, n+1)
		for end := groups; end <= n; end++ {
			current[end] = math.MaxInt
			for cut := groups - 1; cut < end; cut++ {
				last := prefix[end] - prefix[cut]
				current[end] = min(current[end], max(previous[cut], last))
			}
		}
		previous = current
	}
	return previous[n]
}

func fits(nums []int, k, limit int) bool {
	groups, sum := 1, 0
	for _, value := range nums {
		if sum+value > limit {
			groups++
			if groups > k {
				return false
			}
			sum = 0
		}
		sum += value
	}
	return true
}

func splitArray(nums []int, k int) int {
	lo, hi := 0, 0
	for _, value := range nums {
		lo = max(lo, value)
		hi += value
	}
	for lo < hi {
		mid := lo + (hi-lo)/2
		if fits(nums, k, mid) {
			hi = mid
		} else {
			lo = mid + 1
		}
	}
	return lo
}

func main() {
	cases := []struct {
		nums     []int
		k        int
		expected int
	}{
		{[]int{7, 0, 4, 5, 2}, 4, 7}, {[]int{8, 2, 5, 3}, 2, 10}, {[]int{0, 0, 0}, 3, 0},
		{[]int{7}, 1, 7}, {[]int{1, 2, 6, 1}, 2, 7}, {[]int{5, 1, 0, 4, 2}, 1, 12},
		{[]int{5, 1, 0, 4, 2}, 5, 5}, {[]int{2, 2, 2, 2, 2}, 2, 6},
	}
	for _, test := range cases {
		if splitBrute(test.nums, test.k) != test.expected ||
			splitDp(test.nums, test.k) != test.expected ||
			splitArray(test.nums, test.k) != test.expected {
			panic(fmt.Sprintf("%+v", test))
		}
	}
	large := make([]int, 1000)
	for i := range large {
		large[i] = 1_000_000
	}
	if splitArray(large, 50) != 20_000_000 {
		panic("wrong maximum-length split")
	}
	count := len(cases) + 1
	fmt.Printf("%d/%d ca đúng\n", count, count)
}
```
```java
import java.util.Arrays;

class Main {
    static int[] prefixSums(int[] nums) {
        int[] prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++) {
            prefix[i + 1] = prefix[i] + nums[i];
        }
        return prefix;
    }

    static int splitBrute(int[] nums, int k) {
        return firstCut(prefixSums(nums), 0, k);
    }

    static int firstCut(int[] prefix, int start, int groups) {
        int n = prefix.length - 1;
        if (groups == 1) {
            return prefix[n] - prefix[start];
        }
        int best = Integer.MAX_VALUE;
        for (int end = start + 1; end <= n - groups + 1; end++) {
            int head = prefix[end] - prefix[start];
            best = Math.min(best, Math.max(head, firstCut(prefix, end, groups - 1)));
        }
        return best;
    }

    static int splitDp(int[] nums, int k) {
        int n = nums.length;
        int[] prefix = prefixSums(nums);
        int[] previous = prefix;
        for (int groups = 2; groups <= k; groups++) {
            int[] current = new int[n + 1];
            for (int end = groups; end <= n; end++) {
                current[end] = Integer.MAX_VALUE;
                for (int cut = groups - 1; cut < end; cut++) {
                    int last = prefix[end] - prefix[cut];
                    current[end] = Math.min(current[end], Math.max(previous[cut], last));
                }
            }
            previous = current;
        }
        return previous[n];
    }

    static boolean fits(int[] nums, int k, int limit) {
        int groups = 1;
        int sum = 0;
        for (int value : nums) {
            if (sum + value > limit) {
                if (++groups > k) {
                    return false;
                }
                sum = 0;
            }
            sum += value;
        }
        return true;
    }

    static int splitArray(int[] nums, int k) {
        int lo = 0;
        int hi = 0;
        for (int value : nums) {
            lo = Math.max(lo, value);
            hi += value;
        }
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (fits(nums, k, mid)) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        return lo;
    }

    record Case(int[] nums, int k, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{7, 0, 4, 5, 2}, 4, 7),
            new Case(new int[]{8, 2, 5, 3}, 2, 10),
            new Case(new int[]{0, 0, 0}, 3, 0),
            new Case(new int[]{7}, 1, 7),
            new Case(new int[]{1, 2, 6, 1}, 2, 7),
            new Case(new int[]{5, 1, 0, 4, 2}, 1, 12),
            new Case(new int[]{5, 1, 0, 4, 2}, 5, 5),
            new Case(new int[]{2, 2, 2, 2, 2}, 2, 6),
        };
        for (Case test : cases) {
            if (splitBrute(test.nums(), test.k()) != test.expected()
                    || splitDp(test.nums(), test.k()) != test.expected()
                    || splitArray(test.nums(), test.k()) != test.expected()) {
                throw new AssertionError(Arrays.toString(test.nums()));
            }
        }
        int[] large = new int[1000];
        Arrays.fill(large, 1_000_000);
        if (splitArray(large, 50) != 20_000_000) {
            throw new AssertionError("wrong maximum-length split");
        }
        int count = cases.length + 1;
        System.out.printf("%d/%d ca đúng%n", count, count);
    }
}
```
```js
import { strictEqual } from "node:assert";

function prefixSums(nums) {
  const prefix = [0];
  for (const value of nums) prefix.push(prefix[prefix.length - 1] + value);
  return prefix;
}

function splitBrute(nums, k) {
  const n = nums.length;
  const prefix = prefixSums(nums);
  function solve(start, groups) {
    if (groups === 1) return prefix[n] - prefix[start];
    let best = Infinity;
    for (let end = start + 1; end <= n - groups + 1; end++) {
      const head = prefix[end] - prefix[start];
      best = Math.min(best, Math.max(head, solve(end, groups - 1)));
    }
    return best;
  }
  return solve(0, k);
}

function splitDp(nums, k) {
  const n = nums.length;
  const prefix = prefixSums(nums);
  let previous = prefix;
  for (let groups = 2; groups <= k; groups++) {
    const current = Array(n + 1).fill(Infinity);
    for (let end = groups; end <= n; end++) {
      for (let cut = groups - 1; cut < end; cut++) {
        const last = prefix[end] - prefix[cut];
        current[end] = Math.min(current[end], Math.max(previous[cut], last));
      }
    }
    previous = current;
  }
  return previous[n];
}

function fits(nums, k, limit) {
  let groups = 1;
  let sum = 0;
  for (const value of nums) {
    if (sum + value > limit) {
      if (++groups > k) return false;
      sum = 0;
    }
    sum += value;
  }
  return true;
}

function splitArray(nums, k) {
  let lo = 0;
  let hi = 0;
  for (const value of nums) {
    lo = Math.max(lo, value);
    hi += value;
  }
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (fits(nums, k, mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const cases = [
  [[7, 0, 4, 5, 2], 4, 7], [[8, 2, 5, 3], 2, 10], [[0, 0, 0], 3, 0],
  [[7], 1, 7], [[1, 2, 6, 1], 2, 7], [[5, 1, 0, 4, 2], 1, 12],
  [[5, 1, 0, 4, 2], 5, 5], [[2, 2, 2, 2, 2], 2, 6],
];
for (const [nums, k, expected] of cases) {
  strictEqual(splitBrute(nums, k), expected);
  strictEqual(splitDp(nums, k), expected);
  strictEqual(splitArray(nums, k), expected);
}
strictEqual(splitArray(Array(1000).fill(1_000_000), 50), 20_000_000);
const count = cases.length + 1;
console.log(count + "/" + count + " ca đúng");
```
```php
<?php

function prefixSums(array $nums): array
{
    $prefix = [0];
    foreach ($nums as $i => $value) {
        $prefix[] = $prefix[$i] + $value;
    }
    return $prefix;
}

function splitBrute(array $nums, int $k): int
{
    return firstCut(prefixSums($nums), 0, $k);
}

function firstCut(array $prefix, int $start, int $groups): int
{
    $n = count($prefix) - 1;
    if ($groups === 1) {
        return $prefix[$n] - $prefix[$start];
    }
    $best = PHP_INT_MAX;
    for ($end = $start + 1; $end <= $n - $groups + 1; $end++) {
        $head = $prefix[$end] - $prefix[$start];
        $best = min($best, max($head, firstCut($prefix, $end, $groups - 1)));
    }
    return $best;
}

function splitDp(array $nums, int $k): int
{
    $n = count($nums);
    $prefix = prefixSums($nums);
    $previous = $prefix;
    for ($groups = 2; $groups <= $k; $groups++) {
        $current = array_fill(0, $n + 1, PHP_INT_MAX);
        for ($end = $groups; $end <= $n; $end++) {
            for ($cut = $groups - 1; $cut < $end; $cut++) {
                $last = $prefix[$end] - $prefix[$cut];
                $current[$end] = min($current[$end], max($previous[$cut], $last));
            }
        }
        $previous = $current;
    }
    return $previous[$n];
}

function fits(array $nums, int $k, int $limit): bool
{
    $groups = 1;
    $sum = 0;
    foreach ($nums as $value) {
        if ($sum + $value > $limit) {
            if (++$groups > $k) {
                return false;
            }
            $sum = 0;
        }
        $sum += $value;
    }
    return true;
}

function splitArray(array $nums, int $k): int
{
    $lo = max($nums);
    $hi = array_sum($nums);
    while ($lo < $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        if (fits($nums, $k, $mid)) {
            $hi = $mid;
        } else {
            $lo = $mid + 1;
        }
    }
    return $lo;
}

$cases = [
    [[7, 0, 4, 5, 2], 4, 7], [[8, 2, 5, 3], 2, 10], [[0, 0, 0], 3, 0],
    [[7], 1, 7], [[1, 2, 6, 1], 2, 7], [[5, 1, 0, 4, 2], 1, 12],
    [[5, 1, 0, 4, 2], 5, 5], [[2, 2, 2, 2, 2], 2, 6],
];
foreach ($cases as [$nums, $k, $expected]) {
    if (splitBrute($nums, $k) !== $expected || splitDp($nums, $k) !== $expected
        || splitArray($nums, $k) !== $expected) {
        throw new RuntimeException(json_encode($nums));
    }
}
if (splitArray(array_fill(0, 1000, 1_000_000), 50) !== 20_000_000) {
    throw new RuntimeException("wrong maximum-length split");
}
$count = count($cases) + 1;
printf("%d/%d ca đúng\n", $count, $count);
```
```rs
fn prefix_sums(nums: &[i32]) -> Vec<i32> {
    let mut prefix = Vec::with_capacity(nums.len() + 1);
    prefix.push(0);
    for &value in nums {
        prefix.push(prefix.last().unwrap() + value);
    }
    prefix
}

fn split_brute(nums: &[i32], k: usize) -> i32 {
    fn first_cut(prefix: &[i32], start: usize, groups: usize) -> i32 {
        let n = prefix.len() - 1;
        if groups == 1 {
            return prefix[n] - prefix[start];
        }
        let mut best = i32::MAX;
        for end in start + 1..=n - groups + 1 {
            let head = prefix[end] - prefix[start];
            best = best.min(head.max(first_cut(prefix, end, groups - 1)));
        }
        best
    }
    first_cut(&prefix_sums(nums), 0, k)
}

fn split_dp(nums: &[i32], k: usize) -> i32 {
    let n = nums.len();
    let prefix = prefix_sums(nums);
    let mut previous = prefix.clone();
    for groups in 2..=k {
        let mut current = vec![i32::MAX; n + 1];
        for end in groups..=n {
            for cut in groups - 1..end {
                let last = prefix[end] - prefix[cut];
                current[end] = current[end].min(previous[cut].max(last));
            }
        }
        previous = current;
    }
    previous[n]
}

fn fits(nums: &[i32], k: usize, limit: i32) -> bool {
    let (mut groups, mut sum) = (1, 0);
    for &value in nums {
        if sum + value > limit {
            groups += 1;
            if groups > k {
                return false;
            }
            sum = 0;
        }
        sum += value;
    }
    true
}

fn split_array(nums: &[i32], k: usize) -> i32 {
    let mut lo = *nums.iter().max().unwrap();
    let mut hi = nums.iter().sum();
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if fits(nums, k, mid) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    lo
}

fn main() {
    let cases: &[(&[i32], usize, i32)] = &[
        (&[7, 0, 4, 5, 2], 4, 7),
        (&[8, 2, 5, 3], 2, 10),
        (&[0, 0, 0], 3, 0),
        (&[7], 1, 7),
        (&[1, 2, 6, 1], 2, 7),
        (&[5, 1, 0, 4, 2], 1, 12),
        (&[5, 1, 0, 4, 2], 5, 5),
        (&[2, 2, 2, 2, 2], 2, 6),
    ];
    for &(nums, k, expected) in cases {
        assert_eq!(split_brute(nums, k), expected);
        assert_eq!(split_dp(nums, k), expected);
        assert_eq!(split_array(nums, k), expected);
    }
    assert_eq!(split_array(&vec![1_000_000; 1000], 50), 20_000_000);
    println!("{0}/{0} ca đúng", cases.len() + 1);
}
```

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Testing `groups == k` can reject a valid limit. For `[7, 0, 4, 5, 2]` with `k = 4`, a limit of 7 produces three greedy blocks that can be split into four.
- Negative numbers invalidate the greedy proof and the bound `M`. With `[4, −3, 2]` and two blocks, `[4, −3]` and `[2]` achieve a limit of 2 even though 4 exceeds it.
- The DP version keeps current and previous rows separate. The last possible cut is `end − 1` so the final block contains an element.
- The total is at most 10⁹, which fits the signed 32-bit integer types in Java, Go, and Rust. Rust uses `usize` for indexes and performs `n − groups` only when enough elements remain. Python uses `itertools.accumulate(..., initial=0)` to include a zero entry. TypeScript and JavaScript use `Math.floor` for the midpoint, while PHP uses `intdiv`.

## Self-check questions

> [!question]- Why does k = n make the largest element the answer?
> Each block must contain one element. The largest block sum is `M`.

> [!question]- With all zeros and k = 3, why is `lo = hi = 0` valid even without calling the scanner?
> Every nonempty block sums to 0. Since `k ≤ n`, there are enough elements to make three blocks, so the upper bound is already feasible.

## References

- [LeetCode 410, Split Array Largest Sum](https://leetcode.com/problems/split-array-largest-sum/)
- [Python itertools.accumulate](https://docs.python.org/3/library/itertools.html#itertools.accumulate)
- [PHP intdiv](https://www.php.net/manual/en/function.intdiv.php)
- [ECMAScript Math.floor](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-math.floor)
