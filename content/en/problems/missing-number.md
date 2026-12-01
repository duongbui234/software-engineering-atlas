---
title: "Missing Number"
description: "Find the missing value in zero through n by XORing the expected sequence with the given array."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: beginner
draft: false
type: problem
lc: 268
lang: en
sources:
  - https://leetcode.com/problems/missing-number/
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1
  - https://www.php.net/manual/en/function.intdiv.php
---

> [!tldr] Quick read
> - The array has `n` elements, but the expected range `0..n` has `n + 1` values. Include the endpoint `n`.
> - I can mark seen values, subtract the input sum from the expected sum, or XOR both sequences to cancel every value that appears in the array.
> - The XOR method starts with `n` and combines the index and value in each step. It uses O(n) time and O(1) extra space.

> [!info] Context
> This is LeetCode 268 at [[en/posts/2026-12-01-neetcode-bit-manipulation|station MISC-08: Bit Manipulation]] on **the NeetCode line: Mixed Techniques**. I picture a set of numbered keys and a complete list to see what's missing. You only need array traversal and basic XOR.

> [!abstract]- Quick glossary for this post (click to open)
> - The **expected sequence** contains every integer from 0 through `n`, including both endpoints.
> - A **marker array** uses each value as an index. A marked slot means I've seen the value.
> - With [[en/concepts/xor-cancellation|XOR Cancellation]], two identical values cancel when XORed together because `x ^ x = 0`.

## Picture it first: check a set of keys

A cabinet has hooks numbered 0 through 4. I receive four keys in the order 4, 0, 3, 1. I can hang each key, compare the totals on the tags, or cross each received key off the complete list. With XOR, each number that appears on both sides cancels.

| Everyday life | Concept |
|---|---|
| Hang the key on the matching hook | Marker array |
| Subtract the received labels from the total on the cabinet | Difference of two sums |
| Cross out both occurrences of the same label | [[en/concepts/xor-cancellation\|XOR Cancellation]] |
| The hook with a missing key | The remaining value |

```mermaid
flowchart TB
  A["Full list<br/>0, 1, 2, 3, 4"] --> B["Keys received<br/>4, 0, 3, 1"]
  B --> C["Match the labels<br/>0, 1, 3, 4"]
  C --> D["Only key 2 is missing"]
```

## The problem: find a gap from zero through n

An array of length `n`, with `1 ≤ n ≤ 10,000`, contains distinct integers in the inclusive range from 0 to `n`. Return the only value in that range absent from the array. For `[4, 0, 3, 1]`, the result is `2`. The follow-up asks for O(n) time and O(1) extra space. [Original LeetCode 268 problem](https://leetcode.com/problems/missing-number/)

I first wanted to inspect adjacent numbers for a break in the sequence. The array can arrive in any order, just like the keys I've been handed, so adjacency in the array tells me little about empty hooks.

## How it works

### Scan for each number, then try a marker array

Try each candidate from 0 through `n` and scan the array to check whether it appears. The first absent candidate is the answer. The worst case takes up to `n + 1` scans, for O(n²) time and O(1) extra space.

To read the input fewer times, set `seen[value]` for each value encountered. Scan the marker array from 0 through `n` to find the unmarked slot. The two scans take O(n) time. The `n + 1` slots use O(n) extra space.

### Subtract the received values from the expected sum

The sum from 0 through `n` is `n × (n + 1) / 2`. Initialize a variable with that sum and subtract each array value. In our example, `10 − (4 + 0 + 3 + 1) = 2`. This takes O(n) time and O(1) extra space. At `n = 10,000`, the maximum intermediate product is `100,010,000`, which fits in a signed 32-bit integer.

### Cancel common values with XOR

Imagine concatenating the full range and the input. Every value present in the array appears twice in the combined sequence, and the missing value appears once. XORing the entire combined sequence returns the missing value by the same argument as in [[en/problems/single-number|Single Number]].

This can run in one pass. Array indices cover `0..n-1`, so initialize `remaining = n` to include the endpoint. After processing `k` elements, `remaining` is the XOR of `n`, the indices read so far, and the values at those indices. For `[4, 0, 3, 1]`:

| Step | Update the accumulator | Result |
|---|---|---:|
| Initialize | `n = 4` | 4 |
| Index 0 | `4 ^ 0 ^ 4` | 0 |
| Index 1 | `0 ^ 1 ^ 0` | 1 |
| Index 2 | `1 ^ 2 ^ 3` | 0 |
| Index 3 | `0 ^ 3 ^ 1` | 2 |

Each step performs two XORs and writes back one variable. Total time is O(n) and extra space is O(1).

### Count operations and storage slots

I ran all four methods on the sequence descending from 1,999 to 0. The answer is 2,000. With a counter, the brute-force scan made **2,003,000** value comparisons. The marker array allocated **2,001** slots. The XOR version made **4,000** XOR operations. The sum method also reads the array in one pass, with one subtraction per item after calculating the expected sum.

## Runnable example

The tabs show all four functions from each file. Seven cases cover missing zero, missing `n`, a missing middle value, and a one-element array. Download the code in [TypeScript](../code/neetcode-missing-number/missing.ts) · [Python](../code/neetcode-missing-number/missing.py) · [Go](../code/neetcode-missing-number/missing.go) · [Java](../code/neetcode-missing-number/missing.java) · [JavaScript](../code/neetcode-missing-number/missing.js) · [PHP](../code/neetcode-missing-number/missing.php) · [Rust](../code/neetcode-missing-number/missing.rs).

```ts
function missingByScan(nums: number[]): number {
  for (let candidate = 0; candidate <= nums.length; candidate++) {
    if (!nums.includes(candidate)) return candidate;
  }
  throw new Error("Expected one missing value");
}

function missingByMarker(nums: number[]): number {
  const seen = new Uint8Array(nums.length + 1);
  for (const value of nums) seen[value] = 1;
  return seen.indexOf(0);
}

function missingBySum(nums: number[]): number {
  const n = nums.length;
  let remaining = n * (n + 1) / 2;
  for (const value of nums) remaining -= value;
  return remaining;
}

function missingNumber(nums: number[]): number {
  let remaining = nums.length;
  for (let i = 0; i < nums.length; i++) remaining ^= i ^ nums[i];
  return remaining;
}
```
```py
def missing_by_scan(nums):
    for candidate in range(len(nums) + 1):
        if candidate not in nums:
            return candidate
    raise ValueError("Expected one missing value")


def missing_by_marker(nums):
    seen = bytearray(len(nums) + 1)
    for value in nums:
        seen[value] = 1
    return seen.index(0)


def missing_by_sum(nums):
    n = len(nums)
    remaining = n * (n + 1) // 2
    for value in nums:
        remaining -= value
    return remaining


def missing_number(nums):
    remaining = len(nums)
    for i, value in enumerate(nums):
        remaining ^= i ^ value
    return remaining
```
```go
func missingByScan(nums []int) int {
	for candidate := 0; candidate <= len(nums); candidate++ {
		found := false
		for _, value := range nums {
			if candidate == value {
				found = true
				break
			}
		}
		if !found {
			return candidate
		}
	}
	panic("Expected one missing value")
}

func missingByMarker(nums []int) int {
	seen := make([]bool, len(nums)+1)
	for _, value := range nums {
		seen[value] = true
	}
	for candidate, found := range seen {
		if !found {
			return candidate
		}
	}
	panic("Expected one missing value")
}

func missingBySum(nums []int) int {
	n := len(nums)
	remaining := n * (n + 1) / 2
	for _, value := range nums {
		remaining -= value
	}
	return remaining
}

func missingNumber(nums []int) int {
	remaining := len(nums)
	for i, value := range nums {
		remaining ^= i ^ value
	}
	return remaining
}
```
```java
class Missing {
    static int missingByScan(int[] nums) {
        for (int candidate = 0; candidate <= nums.length; candidate++) {
            boolean found = false;
            for (int value : nums) {
                if (candidate == value) {
                    found = true;
                    break;
                }
            }
            if (!found) return candidate;
        }
        throw new IllegalArgumentException("Expected one missing value");
    }

    static int missingByMarker(int[] nums) {
        boolean[] seen = new boolean[nums.length + 1];
        for (int value : nums) seen[value] = true;
        for (int i = 0; i < seen.length; i++) {
            if (!seen[i]) return i;
        }
        throw new IllegalArgumentException("Expected one missing value");
    }

    static int missingBySum(int[] nums) {
        int n = nums.length;
        int remaining = n * (n + 1) / 2;
        for (int value : nums) remaining -= value;
        return remaining;
    }

    static int missingNumber(int[] nums) {
        int remaining = nums.length;
        for (int i = 0; i < nums.length; i++) remaining ^= i ^ nums[i];
        return remaining;
    }
}
```
```js
function missingByScan(nums) {
  for (let candidate = 0; candidate <= nums.length; candidate++) {
    if (!nums.includes(candidate)) return candidate;
  }
  throw new Error("Expected one missing value");
}

function missingByMarker(nums) {
  const seen = new Uint8Array(nums.length + 1);
  for (const value of nums) seen[value] = 1;
  return seen.indexOf(0);
}

function missingBySum(nums) {
  const n = nums.length;
  let remaining = n * (n + 1) / 2;
  for (const value of nums) remaining -= value;
  return remaining;
}

function missingNumber(nums) {
  let remaining = nums.length;
  for (let i = 0; i < nums.length; i++) remaining ^= i ^ nums[i];
  return remaining;
}
```
```php
<?php

function missingByScan(array $nums): int {
    for ($candidate = 0; $candidate <= count($nums); $candidate++) {
        if (!in_array($candidate, $nums, true)) return $candidate;
    }
    throw new InvalidArgumentException("Expected one missing value");
}

function missingByMarker(array $nums): int {
    $seen = array_fill(0, count($nums) + 1, false);
    foreach ($nums as $value) $seen[$value] = true;
    return array_search(false, $seen, true);
}

function missingBySum(array $nums): int {
    $n = count($nums);
    $remaining = intdiv($n * ($n + 1), 2);
    foreach ($nums as $value) $remaining -= $value;
    return $remaining;
}

function missingNumber(array $nums): int {
    $remaining = count($nums);
    foreach ($nums as $i => $value) $remaining ^= $i ^ $value;
    return $remaining;
}
```
```rs
fn missing_by_scan(nums: &[i32]) -> i32 {
    for candidate in 0..=nums.len() as i32 {
        if !nums.contains(&candidate) {
            return candidate;
        }
    }
    panic!("Expected one missing value");
}

fn missing_by_marker(nums: &[i32]) -> i32 {
    let mut seen = vec![false; nums.len() + 1];
    for &value in nums {
        seen[value as usize] = true;
    }
    seen.iter()
        .position(|&found| !found)
        .expect("Expected one missing value") as i32
}

fn missing_by_sum(nums: &[i32]) -> i32 {
    let n = nums.len() as i32;
    let mut remaining = n * (n + 1) / 2;
    for &value in nums {
        remaining -= value;
    }
    remaining
}

fn missing_number(nums: &[i32]) -> i32 {
    let mut remaining = nums.len() as i32;
    for (i, &value) in nums.iter().enumerate() {
        remaining ^= i as i32 ^ value;
    }
    remaining
}
```

```text
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Using `0..n-1` for the expected side drops `n`. For `[0]`, XORing index 0 with value 0 gives 0, while the answer is 1.
- If you apply the sum formula to larger data, check the intermediate product before dividing. At `n = 46,341`, `n * (n + 1)` exceeds the signed 32-bit limit even though the final sum fits. In Java, widen an operand to `long` before multiplying. The PHP version uses `intdiv` for integer division and relies on the problem's ordinary list indices in its `foreach`.
- XOR on JavaScript and TypeScript `number` values uses signed 32-bit integers. The input range `0..10,000` fits. Reconsider the bit width before reusing the formula with a larger range.
- Duplicates break the matching argument. For the out-of-domain input `[0, 0]`, XOR gives 3 even though both 1 and 2 are missing.

## Self-check questions

> [!question]- Why does the XOR version still work when n is missing?
> The initial value includes `n`. Every smaller value pairs with an index, leaving only `n`.

> [!question]- How many slots does the marker array need?
> It needs `n + 1` slots because values can reach `n` and indexing starts at zero.

> [!question]- Does swapping two input elements change the XOR result?
> Swapping changes the order of the combined sequence, while the values and their multiplicities stay the same. XOR is commutative and associative, so the answer stays the same.

## References

- [LeetCode 268: Missing Number](https://leetcode.com/problems/missing-number/)
- [ECMAScript: Number::bitwiseXOR](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR)
- [Java Language Specification: multiplication and integer overflow](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.1)
- [PHP Manual: intdiv](https://www.php.net/manual/en/function.intdiv.php)
