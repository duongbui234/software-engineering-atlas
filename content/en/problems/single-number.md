---
title: "Single Number"
description: "Find the value that appears once among matching pairs in a single XOR pass with one accumulator."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: beginner
draft: false
type: problem
lc: 136
lang: en
sources:
  - https://leetcode.com/problems/single-number/
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR
  - https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types
  - https://go.dev/ref/spec#Arithmetic_operators
  - https://www.php.net/manual/en/language.operators.bitwise.php
---

> [!tldr] Quick read
> - XOR of two equal values is zero. XOR with zero leaves a value unchanged.
> - XOR lets me reorder and regroup operations, so two occurrences cancel even when they are far apart in the array.
> - XORing the whole array starting at zero takes O(n) time and O(1) extra space.

> [!info] Context
> This is LeetCode 136 at [[en/posts/2026-12-01-neetcode-bit-manipulation|station MISC-08: Bit Manipulation]] on **the NeetCode line: Mixed Techniques**. I picture each number controlling a row of lights to see how a pair disappears. You only need loops and the bit representation of integers.

> [!abstract]- Quick glossary for this post (click to open)
> - **XOR** (`^`) yields 1 when the two bits at a position differ and 0 when they match.
> - A **hash set** stores distinct values. A typical hash table inserts, looks up, or removes a key in O(1) time on average.
> - An **accumulator** holds the result so far for the portion of the array already read.

## Picture it first: a row of toggle lights

All the lights start off. Each card tells me to toggle the lights corresponding to its 1 bits. Receiving the same card twice restores those lights to the state they would have had without those two toggles, even when other cards come in between.

| Everyday life | Concept |
|---|---|
| Toggle only the lights marked on the card | XOR into the accumulator |
| Toggle the same group of lights twice | [[en/concepts/xor-cancellation\|XOR Cancellation]] |
| Read the lights after the last card | The value that appears once |

```mermaid
flowchart TB
  A["All lights off<br/>000"] --> B["Toggle card 4<br/>100"]
  B --> C["Toggle card 7<br/>011"]
  C --> D["Toggle card 4 again<br/>111"]
  D --> E["Read 7"]
```

## The problem: find the unpaired number

The array contains 1 to 30,000 integers, each in [−30,000, 30,000]. Exactly one value appears once, and all other values appear exactly twice. For instance, `[4, 7, 4]` returns `7`. The required bounds are linear time and constant extra space. [Original LeetCode 136 problem](https://leetcode.com/problems/single-number/)

I could find the unpaired number by scanning again for each item's partner. When the singleton is last and each pair is far apart, the same slots get read over and over.

## How it works

### Scan for each partner

For each index `i`, look for a different index `j` with the same value. Return as soon as a value has no partner. The method takes O(1) extra space and O(n²) time in the worst case.

### Keep track of unpaired values

Add a number to the set if it is absent. Remove it on its second occurrence if it is already present. After each step, the set contains the values that have appeared an odd number of times in the portion read so far. The only entry left at the end is the answer. Each item gets one step, giving O(n) expected time and O(n) extra space when many unmatched values accumulate.

### Cancel with XOR

Look at a single bit position. Each 1 bit flips the accumulated bit and each 0 bit leaves it alone. The result bit is therefore 1 exactly when the number of 1 bits at that position is odd. This makes XOR commutative and associative. Each matching pair contributes two toggles at exactly the same positions, so it cancels out.

For `[4, 7, 4]`, the result is `0 ^ 4 ^ 7 ^ 4 = (4 ^ 4) ^ 7 = 7`. After reading `k` slots, the accumulator holds the XOR of exactly those `k` slots. Once the array is exhausted, every pair has canceled. Each read updates a single variable, for O(n) time and O(1) extra space.

### Count the work on the same array

I added counters to the JavaScript version and ran it on two consecutive blocks of `1..999` followed by `-30000`. The brute-force scan made **1,998,000** value comparisons. The hash set held at most **999** entries. XOR used **1,999** updates to one variable. These figures measure work on this specific array.

## Runnable example

The tabs show all three functions from each file. Six cases cover a one-element array, a zero answer, a negative answer, interleaved pairs, and both ends of the value range. Download the code in [TypeScript](../code/neetcode-single-number/single.ts) · [Python](../code/neetcode-single-number/single.py) · [Go](../code/neetcode-single-number/single.go) · [Java](../code/neetcode-single-number/single.java) · [JavaScript](../code/neetcode-single-number/single.js) · [PHP](../code/neetcode-single-number/single.php) · [Rust](../code/neetcode-single-number/single.rs).

```ts
function singleByScan(nums: number[]): number {
  for (let i = 0; i < nums.length; i++) {
    let paired = false;
    for (let j = 0; j < nums.length; j++) {
      if (i !== j && nums[i] === nums[j]) {
        paired = true;
        break;
      }
    }
    if (!paired) return nums[i];
  }
  throw new Error("Expected one unpaired value");
}

function singleBySet(nums: number[]): number {
  const unpaired = new Set<number>();
  for (const value of nums) {
    if (!unpaired.delete(value)) unpaired.add(value);
  }
  for (const value of unpaired) return value;
  throw new Error("Expected one unpaired value");
}

function singleNumber(nums: number[]): number {
  let remaining = 0;
  for (const value of nums) remaining ^= value;
  return remaining;
}
```
```py
def single_by_scan(nums):
    for i, value in enumerate(nums):
        for j, other in enumerate(nums):
            if i != j and value == other:
                break
        else:
            return value
    raise ValueError("Expected one unpaired value")


def single_by_set(nums):
    unpaired = set()
    for value in nums:
        if value in unpaired:
            unpaired.remove(value)
        else:
            unpaired.add(value)
    return next(iter(unpaired))


def single_number(nums):
    remaining = 0
    for value in nums:
        remaining ^= value
    return remaining
```
```go
func singleByScan(nums []int) int {
	for i, value := range nums {
		paired := false
		for j, other := range nums {
			if i != j && value == other {
				paired = true
				break
			}
		}
		if !paired {
			return value
		}
	}
	panic("Expected one unpaired value")
}

func singleBySet(nums []int) int {
	unpaired := make(map[int]struct{})
	for _, value := range nums {
		if _, ok := unpaired[value]; ok {
			delete(unpaired, value)
		} else {
			unpaired[value] = struct{}{}
		}
	}
	for value := range unpaired {
		return value
	}
	panic("Expected one unpaired value")
}

func singleNumber(nums []int) int {
	remaining := 0
	for _, value := range nums {
		remaining ^= value
	}
	return remaining
}
```
```java
import java.util.HashSet;
import java.util.Set;

class Single {
    static int singleByScan(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            boolean paired = false;
            for (int j = 0; j < nums.length; j++) {
                if (i != j && nums[i] == nums[j]) {
                    paired = true;
                    break;
                }
            }
            if (!paired) return nums[i];
        }
        throw new IllegalArgumentException("Expected one unpaired value");
    }

    static int singleBySet(int[] nums) {
        Set<Integer> unpaired = new HashSet<>();
        for (int value : nums) {
            if (!unpaired.remove(value)) unpaired.add(value);
        }
        return unpaired.iterator().next();
    }

    static int singleNumber(int[] nums) {
        int remaining = 0;
        for (int value : nums) remaining ^= value;
        return remaining;
    }
}
```
```js
function singleByScan(nums) {
  for (let i = 0; i < nums.length; i++) {
    let paired = false;
    for (let j = 0; j < nums.length; j++) {
      if (i !== j && nums[i] === nums[j]) {
        paired = true;
        break;
      }
    }
    if (!paired) return nums[i];
  }
  throw new Error("Expected one unpaired value");
}

function singleBySet(nums) {
  const unpaired = new Set();
  for (const value of nums) {
    if (!unpaired.delete(value)) unpaired.add(value);
  }
  for (const value of unpaired) return value;
  throw new Error("Expected one unpaired value");
}

function singleNumber(nums) {
  let remaining = 0;
  for (const value of nums) remaining ^= value;
  return remaining;
}
```
```php
<?php

function singleByScan(array $nums): int {
    foreach ($nums as $i => $value) {
        $paired = false;
        foreach ($nums as $j => $other) {
            if ($i !== $j && $value === $other) {
                $paired = true;
                break;
            }
        }
        if (!$paired) return $value;
    }
    throw new InvalidArgumentException("Expected one unpaired value");
}

function singleBySet(array $nums): int {
    $unpaired = [];
    foreach ($nums as $value) {
        if (isset($unpaired[$value])) {
            unset($unpaired[$value]);
        } else {
            $unpaired[$value] = true;
        }
    }
    return array_key_first($unpaired);
}

function singleNumber(array $nums): int {
    $remaining = 0;
    foreach ($nums as $value) $remaining ^= $value;
    return $remaining;
}
```
```rs
use std::collections::HashSet;

fn single_by_scan(nums: &[i32]) -> i32 {
    for (i, &value) in nums.iter().enumerate() {
        let paired = nums
            .iter()
            .enumerate()
            .any(|(j, &other)| i != j && value == other);
        if !paired {
            return value;
        }
    }
    panic!("Expected one unpaired value");
}

fn single_by_set(nums: &[i32]) -> i32 {
    let mut unpaired = HashSet::new();
    for &value in nums {
        if !unpaired.remove(&value) {
            unpaired.insert(value);
        }
    }
    *unpaired.iter().next().expect("Expected one unpaired value")
}

fn single_number(nums: &[i32]) -> i32 {
    let mut remaining = 0;
    for &value in nums {
        remaining ^= value;
    }
    remaining
}
```

```text
6/6 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Initialize the accumulator to zero. Starting with the first element and then reading the full array counts that element twice.
- The `^` operator on JavaScript and TypeScript `number` values works on signed 32-bit integers. This problem's domain fits. Preserve a negative answer as signed, because `>>> 0` would reinterpret its bits as unsigned. Python defines integer bit operations in terms of two's complement with an unlimited number of sign bits.
- In Go, `a ^ b` is XOR and `^a` complements the bits. In PHP, `^` between two strings works byte by byte, so the example passes integers.

## Self-check questions

> [!question]- Do identical cards have to be next to each other?
> They can be regrouped next to each other in the calculation because XOR is commutative and associative. Reading the array in a different order leaves the answer unchanged.

> [!question]- What does the accumulator represent after reading three slots?
> It holds the XOR of exactly the first three slots. At every position, the result bit tracks whether the number of 1 bits seen so far is even or odd.

> [!question]- What happens if there are three unpaired values instead of one?
> XOR combines all three unpaired values into one result. Isolating a single unpaired value relies on the problem's one-singleton guarantee.

## References

- [LeetCode 136: Single Number](https://leetcode.com/problems/single-number/)
- [ECMAScript: Number::bitwiseXOR](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-bitwiseXOR)
- [Python: bitwise operations on integers](https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types)
- [Go Language Specification: arithmetic operators](https://go.dev/ref/spec#Arithmetic_operators)
- [PHP Manual: bitwise operators](https://www.php.net/manual/en/language.operators.bitwise.php)
