---
title: "Subarray Sum Equals K: count matching prefix frequencies"
description: "Look up earlier prefix-sum frequencies to count ranges summing to k, including in arrays with negative numbers."
date: 2026-12-02
tags: [algorithms, neetcode, prefix-sum]
type: problem
lc: 560
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/subarray-sum-equals-k/
---

> [!tldr] Quick read
> - If the current running sum is `P`, a subarray ending here needs an earlier prefix sum of `P-k`.
> - The hash map stores a frequency because the same total can mark multiple starting positions.
> - Initialize `freq[0] = 1` and look up the complement before recording the current sum. One pass takes O(n) expected time.

> [!info] Context
> This is LeetCode 560 at [[en/posts/2026-11-23-neetcode-prefix-suffix-encoding|station ARR-03: Prefix, Suffix and Encoding]] on **the NeetCode line: Arrays and Strings**. I treat each value as a credit or charge and ask how many consecutive runs change the balance by exactly k. You only need loops, [[en/concepts/prefix-sum|prefix sums]], and [[en/concepts/hash-map|hash maps]].

> [!abstract]- Quick glossary for this post (click to open)
> - A **subarray** is a contiguous sequence with at least one element.
> - A **frequency** counts previous positions with the same prefix sum.
> - The **complement** is the old balance that differs from the new balance by exactly k.

## Picture it first: compare two ledger checkpoints

Each ledger row records the balance after a transaction. The change between two checkpoints is the sum of the transactions between them. To count runs ending at the current row, I look up the number of earlier checkpoints whose balance is exactly k below the current balance.

| Everyday life | Concept |
|---|---|
| Balance after each transaction | [[en/concepts/prefix-sum\|Prefix sum]] |
| Several checkpoints can have the same balance | Frequency of one total |
| Count earlier checkpoints, then record the new one | Look up before incrementing |

```mermaid
flowchart TB
  A["Add the new value<br/>to total P"] --> B["Find old totals<br/>equal to P − k"]
  B --> C["Add to answer"]
  C --> D["Record one more P"]
```

## The problem: count ranges with the same change

There are `1 ≤ n ≤ 20,000` elements, each in `−1000..1000`, and `k` is in `−10⁷..10⁷`. Return the number of subarrays that sum to k. Ranges at different positions count separately. For `[2,-2,2]` with `k=2`, the answer is 3, from two one-element ranges and the whole array. [LeetCode 560](https://leetcode.com/problems/subarray-sum-equals-k/)

## How it works

### Fix the left edge and extend the right edge

For every left edge, keep the running sum as you extend the right edge and compare it with k. This checks every pair of endpoints exactly once, taking O(n²) time and O(1) extra space. The sum can decrease when it encounters a negative value. For example, `[4,-3,1]` with `k=2` needs the entire range starting at 4 even though its initial sum exceeds 2.

### Turn the question into a frequency lookup

Let `P[i]` be the sum of the first i elements. The range `[l,r)` sums to `P[r]-P[l]`. For the current `r`, every checkpoint `l<r` satisfying `P[l]=P[r]-k` gives one answer. The frequency table contains exactly the earlier checkpoints at lookup time. I then record `P[r]` to use for ranges ending later.

| Element just visited | Current total | Earlier complement frequency | Range count so far |
|---|---:|---:|---:|
| `2` | 2 | 1 | 1 |
| `-2` | 0 | 0 | 1 |
| `2` | 2 | 2 | 3 |

Start with one checkpoint at zero before the array to count ranges starting at index 0. Each element takes one complement lookup and one map update, giving O(n) expected time and O(n) extra space.

I ran both versions with 2,000 zeros and `k=0`. The scan checked 2,001,000 endpoint pairs, while the hash-map version made 2,000 complement lookups and updated the map each iteration. Both returned 2,001,000 subarrays. These are candidate-search operation counts rather than elapsed time.

## Runnable example

The six cases cover negative numbers, repeated prefix sums, a matching single element, a nonmatching single element, and ranges starting at index 0.

```typescript
import assert from "node:assert/strict";

function scan(nums: number[], k: number): number {
  let count = 0;
  for (let lo = 0; lo < nums.length; lo++) {
    let sum = 0;
    for (let hi = lo; hi < nums.length; hi++) {
      sum += nums[hi];
      if (sum === k) count++;
    }
  }
  return count;
}

function subarraySum(nums: number[], k: number): number {
  const freq = new Map<number, number>([[0, 1]]);
  let prefix = 0;
  let count = 0;
  for (const value of nums) {
    prefix += value;
    count += freq.get(prefix - k) ?? 0;
    freq.set(prefix, (freq.get(prefix) ?? 0) + 1);
  }
  return count;
}

const tests: [number[], number, number][] = [
  [[2, -2, 2], 2, 3], [[0, 0, 0], 0, 6], [[7], 0, 0], [[-2, 0, -2], -2, 4],
  [[7], 7, 1], [[0, 1, 0, 1], 1, 6],
];
for (const [nums, k, expected] of tests) {
  assert.equal(scan(nums, k), expected);
  assert.equal(subarraySum(nums, k), expected);
}
console.log(`${tests.length}/${tests.length} ca đúng`);
```
```python
def scan(nums, k):
    count = 0
    for lo in range(len(nums)):
        total = 0
        for hi in range(lo, len(nums)):
            total += nums[hi]
            if total == k:
                count += 1
    return count


def subarray_sum(nums, k):
    freq = {0: 1}
    prefix = count = 0
    for value in nums:
        prefix += value
        count += freq.get(prefix - k, 0)
        freq[prefix] = freq.get(prefix, 0) + 1
    return count


if __name__ == "__main__":
    tests = [([2, -2, 2], 2, 3), ([0, 0, 0], 0, 6), ([7], 0, 0),
             ([-2, 0, -2], -2, 4), ([7], 7, 1), ([0, 1, 0, 1], 1, 6)]
    for nums, k, expected in tests:
        assert scan(nums, k) == expected
        assert subarray_sum(nums, k) == expected
    print(f"{len(tests)}/{len(tests)} ca đúng")
```
```go
package main

import "fmt"

func scan(nums []int, k int) int {
	count := 0
	for lo := range nums {
		sum := 0
		for hi := lo; hi < len(nums); hi++ {
			sum += nums[hi]
			if sum == k {
				count++
			}
		}
	}
	return count
}

func subarraySum(nums []int, k int) int {
	freq := map[int]int{0: 1}
	prefix, count := 0, 0
	for _, value := range nums {
		prefix += value
		count += freq[prefix-k]
		freq[prefix]++
	}
	return count
}

func main() {
	tests := []struct {
		nums        []int
		k, expected int
	}{
		{[]int{2, -2, 2}, 2, 3}, {[]int{0, 0, 0}, 0, 6}, {[]int{7}, 0, 0},
		{[]int{-2, 0, -2}, -2, 4}, {[]int{7}, 7, 1}, {[]int{0, 1, 0, 1}, 1, 6},
	}
	for _, t := range tests {
		if scan(t.nums, t.k) != t.expected || subarraySum(t.nums, t.k) != t.expected {
			panic(fmt.Sprintf("failed: %v", t))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(tests), len(tests))
}
```
```java
import java.util.HashMap;

class Subarrays {
    static int scan(int[] nums, int k) {
        int count = 0;
        for (int lo = 0; lo < nums.length; lo++) {
            int sum = 0;
            for (int hi = lo; hi < nums.length; hi++) {
                sum += nums[hi];
                if (sum == k) count++;
            }
        }
        return count;
    }

    static int subarraySum(int[] nums, int k) {
        var freq = new HashMap<Integer, Integer>();
        freq.put(0, 1);
        int prefix = 0, count = 0;
        for (int value : nums) {
            prefix += value;
            count += freq.getOrDefault(prefix - k, 0);
            freq.merge(prefix, 1, Integer::sum);
        }
        return count;
    }

    record Test(int[] nums, int k, int expected) {}

    public static void main(String[] args) {
        Test[] tests = {
            new Test(new int[]{2,-2,2},2,3), new Test(new int[]{0,0,0},0,6), new Test(new int[]{7},0,0),
            new Test(new int[]{-2,0,-2},-2,4), new Test(new int[]{7},7,1), new Test(new int[]{0,1,0,1},1,6),
        };
        for (Test t : tests) {
            if (scan(t.nums(), t.k()) != t.expected() || subarraySum(t.nums(), t.k()) != t.expected())
                throw new AssertionError();
        }
        System.out.printf("%d/%d ca đúng%n", tests.length, tests.length);
    }
}
```
```javascript
import assert from "node:assert/strict";

function scan(nums, k) {
  let count = 0;
  for (let lo = 0; lo < nums.length; lo++) {
    let sum = 0;
    for (let hi = lo; hi < nums.length; hi++) {
      sum += nums[hi];
      if (sum === k) count++;
    }
  }
  return count;
}

function subarraySum(nums, k) {
  const freq = new Map([[0, 1]]);
  let prefix = 0;
  let count = 0;
  for (const value of nums) {
    prefix += value;
    count += freq.get(prefix - k) ?? 0;
    freq.set(prefix, (freq.get(prefix) ?? 0) + 1);
  }
  return count;
}

const tests = [
  [[2, -2, 2], 2, 3], [[0, 0, 0], 0, 6], [[7], 0, 0], [[-2, 0, -2], -2, 4],
  [[7], 7, 1], [[0, 1, 0, 1], 1, 6],
];
for (const [nums, k, expected] of tests) {
  assert.equal(scan(nums, k), expected);
  assert.equal(subarraySum(nums, k), expected);
}
console.log(`${tests.length}/${tests.length} ca đúng`);
```
```php
<?php

function scan(array $nums, int $k): int {
    $count = 0;
    for ($lo = 0; $lo < count($nums); $lo++) {
        $sum = 0;
        for ($hi = $lo; $hi < count($nums); $hi++) {
            $sum += $nums[$hi];
            if ($sum === $k) $count++;
        }
    }
    return $count;
}

function subarraySum(array $nums, int $k): int {
    $freq = [0 => 1];
    $prefix = $count = 0;
    foreach ($nums as $value) {
        $prefix += $value;
        $count += $freq[$prefix - $k] ?? 0;
        $freq[$prefix] = ($freq[$prefix] ?? 0) + 1;
    }
    return $count;
}

$tests = [[[2,-2,2],2,3], [[0,0,0],0,6], [[7],0,0],
          [[-2,0,-2],-2,4], [[7],7,1], [[0,1,0,1],1,6]];
foreach ($tests as [$nums, $k, $expected]) {
    if (scan($nums, $k) !== $expected || subarraySum($nums, $k) !== $expected) throw new RuntimeException("failed");
}
printf("%d/%d ca đúng\n", count($tests), count($tests));
```
```rust
use std::collections::HashMap;

fn scan(nums: &[i32], k: i32) -> i32 {
    let mut count = 0;
    for lo in 0..nums.len() {
        let mut sum = 0;
        for &value in &nums[lo..] {
            sum += value;
            if sum == k {
                count += 1;
            }
        }
    }
    count
}

fn subarray_sum(nums: &[i32], k: i32) -> i32 {
    let mut freq = HashMap::from([(0, 1)]);
    let (mut prefix, mut count) = (0, 0);
    for &value in nums {
        prefix += value;
        count += freq.get(&(prefix - k)).copied().unwrap_or(0);
        *freq.entry(prefix).or_insert(0) += 1;
    }
    count
}

fn main() {
    let tests: [(&[i32], i32, i32); 6] = [
        (&[2, -2, 2], 2, 3),
        (&[0, 0, 0], 0, 6),
        (&[7], 0, 0),
        (&[-2, 0, -2], -2, 4),
        (&[7], 7, 1),
        (&[0, 1, 0, 1], 1, 6),
    ];
    for (nums, k, expected) in tests {
        assert_eq!(scan(nums, k), expected);
        assert_eq!(subarray_sum(nums, k), expected);
    }
    println!("{0}/{0} ca đúng", tests.len());
}
```

[TypeScript](../code/neetcode-subarray-sum-equals-k/subarrays.ts) · [Python](../code/neetcode-subarray-sum-equals-k/subarrays.py) · [Go](../code/neetcode-subarray-sum-equals-k/subarrays.go) · [Java](../code/neetcode-subarray-sum-equals-k/subarrays.java) · [JavaScript](../code/neetcode-subarray-sum-equals-k/subarrays.js) · [PHP](../code/neetcode-subarray-sum-equals-k/subarrays.php) · [Rust](../code/neetcode-subarray-sum-equals-k/subarrays.rs)

```text
6/6 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- A set only records presence. With three zeros and `k=0`, one prefix key must contribute more than once.
- Recording the new sum before the lookup lets `k=0` pair a checkpoint with itself. The case `[7], k=0` must return 0.
- Java uses `getOrDefault` for an absent frequency, and JavaScript uses `?? 0`. A Go map returns zero for a missing integer value.
- The absolute prefix sum is at most 20,000,000, and the answer is at most 200,010,000. The examples using signed 32-bit integers fit these bounds.

## Self-check questions

> [!question]- Why enter a total of zero before the scan?
> A range starting at the first element sums to the current prefix total minus the total of zero elements.

> [!question]- Which total does the lookup seek when `k=0`?
> It looks for the current total among earlier checkpoints. Each previous occurrence gives a distinct left endpoint.

## References

- Contiguous range counting and input limits. [LeetCode 560](https://leetcode.com/problems/subarray-sum-equals-k/)
