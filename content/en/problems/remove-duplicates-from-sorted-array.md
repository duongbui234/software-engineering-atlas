---
title: "Remove Duplicates from Sorted Array"
description: "Keep one representative from each equal-value run in order with read and write pointers."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
level: beginner
draft: false
type: problem
lc: 26
lang: en
sources:
  - https://leetcode.com/problems/remove-duplicates-from-sorted-array/
  - https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference
---

> [!tldr] Quick read
> - The array is sorted, so all copies of the same value form one contiguous group.
> - Use two pointers to move one representative of each group to the front. The written prefix stays in increasing order, and its length is the answer.
> - Shifting the suffix after every removal can take O(n²) time. One forward compaction pass takes O(n) time and O(1) extra space.

> [!info] Context
> This is LeetCode problem 26 at [[en/posts/2026-11-23-neetcode-two-pointers|station ARR-04: Two Pointers]] on **the NeetCode line: Arrays and Strings**. Picture a row of cards sorted by number. I want one card from each group. You need array indices and loops.

> [!abstract]- Quick glossary for this post (click to open)
> - **Nondecreasing** means each value is greater than or equal to the previous one.
> - The **prefix** `nums[0..k)` contains the first `k` slots.
> - **Forward compaction** uses one index for reading and one for writing answers into slots already visited.

## Picture it first: pick one card per group

I lay out the cards in sorted order. When I see a new number, I move that card into the first open spot on the left. Subsequent cards in its group only need to be read. The write pointer stays behind or at the position just read.

| Everyday life | Concept |
|---|---|
| Equal cards sit together | Equal-value runs in a nondecreasing array |
| Check the last card placed to decide whether to keep a new one | Compare with `nums[write−1]` |
| Read the next card and track the next open slot | Read and write [[en/concepts/two-pointers\|pointers]] |
| Hand over the filled part of the shelf | Prefix containing exactly the distinct values |

```mermaid
flowchart TB
  A["Cards: −8, −8, −5, −5, 6"]
  B["Keep −8"]
  C["Skip the copy, keep −5"]
  D["Skip the copy, keep 6"]
  E["Prefix: −8, −5, 6"]
  A --> B --> C --> D --> E
```

## The problem: keep one representative per group

The input is sorted in nondecreasing order. It has 1 to 30,000 elements, each in `−100..100`. Place each distinct value once at the front of the same array, in increasing order, and return the number of filled slots. For example, `[-8,-8,-5,-5,6]` gives `k = 3` with prefix `[-8,-5,6]`. Slots at index `k` or later can hold any value. [Original LeetCode 26 problem](https://leetcode.com/problems/remove-duplicates-from-sorted-array/)

My first thought was to call `splice` whenever I met a repeat. Every shift costs work, while the judge only reads the final prefix.

## How it works

### Shift the suffix when a duplicate appears

Start checking at the second slot. If the current value equals its left neighbor, shift the suffix left one step and reduce the active length. Recheck the same index to process the value just moved into it. Otherwise move right. With all values equal, the shifts write `(n−2) + … + 1 + 0` times. Worst-case time is O(n²), with O(1) extra space.

### Keep the write index at the end of the prefix

Read each value once. When `write == 0` or the value differs from `nums[write−1]`, write it into `nums[write]` and advance `write`. Nondecreasing order guarantees a group that ended never reappears. The [[en/concepts/loop-invariant|loop invariant]] after each read is that `nums[0..write)` contains the representatives of all groups seen so far in order. Since `write ≤ read` before a write, unread data stays intact. This takes O(n) time and O(1) extra space.

### Count array writes

I ran both JavaScript functions on 1,000 sevens and wrapped the input in a Proxy to count index assignments. Shifting wrote **498,501** times. Forward compaction wrote **once** and still read all 1,000 inputs. These are counts of writes. They exclude comparisons and runtime overhead.

## Runnable example

[TypeScript](../code/neetcode-remove-duplicates-from-sorted-array/solution.ts) · [Python](../code/neetcode-remove-duplicates-from-sorted-array/solution.py) · [Go](../code/neetcode-remove-duplicates-from-sorted-array/solution.go) · [Java](../code/neetcode-remove-duplicates-from-sorted-array/solution.java) · [JavaScript](../code/neetcode-remove-duplicates-from-sorted-array/solution.js) · [PHP](../code/neetcode-remove-duplicates-from-sorted-array/solution.php) · [Rust](../code/neetcode-remove-duplicates-from-sorted-array/solution.rs)

```ts
import assert from "node:assert/strict";

function deduplicateByShift(nums: number[]): number {
  let end = nums.length;
  let read = 1;
  while (read < end) {
    if (nums[read] !== nums[read - 1]) {
      read++;
      continue;
    }
    for (let i = read + 1; i < end; i++) nums[i - 1] = nums[i];
    end--;
  }
  return end;
}

function removeDuplicates(nums: number[]): number {
  let write = 0;
  for (const value of nums) {
    if (write === 0 || value !== nums[write - 1]) nums[write++] = value;
  }
  return write;
}
```
```py
def deduplicate_by_shift(nums):
    read, end = 1, len(nums)
    while read < end:
        if nums[read] != nums[read - 1]:
            read += 1
            continue
        for i in range(read + 1, end):
            nums[i - 1] = nums[i]
        end -= 1
    return end


def remove_duplicates(nums):
    write = 0
    for value in nums:
        if write == 0 or value != nums[write - 1]:
            nums[write] = value
            write += 1
    return write
```
```go
package main

import (
	"fmt"
	"slices"
)

func deduplicateByShift(nums []int) int {
	read, end := 1, len(nums)
	for read < end {
		if nums[read] != nums[read-1] {
			read++
			continue
		}
		for i := read + 1; i < end; i++ {
			nums[i-1] = nums[i]
		}
		end--
	}
	return end
}

func removeDuplicates(nums []int) int {
	write := 0
	for _, value := range nums {
		if write == 0 || value != nums[write-1] {
			nums[write] = value
			write++
		}
	}
	return write
}
```
```java
import java.util.Arrays;

class Solution {
  static int deduplicateByShift(int[] nums) {
    int end = nums.length;
    int read = 1;
    while (read < end) {
      if (nums[read] != nums[read - 1]) {
        read++;
        continue;
      }
      for (int i = read + 1; i < end; i++) nums[i - 1] = nums[i];
      end--;
    }
    return end;
  }

  static int removeDuplicates(int[] nums) {
    int write = 0;
    for (int value : nums) {
      if (write == 0 || value != nums[write - 1]) nums[write++] = value;
    }
    return write;
  }
}
```
```js
import assert from "node:assert/strict";

function deduplicateByShift(nums) {
  let end = nums.length;
  let read = 1;
  while (read < end) {
    if (nums[read] !== nums[read - 1]) {
      read++;
      continue;
    }
    for (let i = read + 1; i < end; i++) nums[i - 1] = nums[i];
    end--;
  }
  return end;
}

function removeDuplicates(nums) {
  let write = 0;
  for (const value of nums) {
    if (write === 0 || value !== nums[write - 1]) nums[write++] = value;
  }
  return write;
}
```
```php
<?php

function deduplicateByShift(array &$nums): int {
    $read = 1;
    $end = count($nums);
    while ($read < $end) {
        if ($nums[$read] !== $nums[$read - 1]) {
            $read++;
            continue;
        }
        for ($i = $read + 1; $i < $end; $i++) {
            $nums[$i - 1] = $nums[$i];
        }
        $end--;
    }
    return $end;
}

function removeDuplicates(array &$nums): int {
    $write = 0;
    $n = count($nums);
    for ($read = 0; $read < $n; $read++) {
        $value = $nums[$read];
        if ($write === 0 || $value !== $nums[$write - 1]) {
            $nums[$write++] = $value;
        }
    }
    return $write;
}
```
```rs
fn deduplicate_by_shift(nums: &mut [i32]) -> usize {
    let mut read = 1;
    let mut end = nums.len();
    while read < end {
        if nums[read] != nums[read - 1] {
            read += 1;
            continue;
        }
        for i in read + 1..end {
            nums[i - 1] = nums[i];
        }
        end -= 1;
    }
    end
}

fn remove_duplicates(nums: &mut [i32]) -> usize {
    let mut write = 0;
    for read in 0..nums.len() {
        let value = nums[read];
        if write == 0 || value != nums[write - 1] {
            nums[write] = value;
            write += 1;
        }
    }
    write
}
```

Each file runs both approaches on six cases. The checks compare the length and each element of the prefix in order. All seven languages print:

```text
12/12 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Nondecreasing order makes comparison with the last written value sufficient. On an unsorted array like `[2,1,2]`, this approach keeps both twos.
- The judge requires a sorted prefix. Tail replacement from [[en/problems/remove-element|Remove Element]] can break that order.
- PHP needs `&$nums` for mutation. Java, TypeScript, JavaScript, and Python need to write through the original array. Go and Rust can take a writable slice.
- Check `write == 0` before accessing `nums[write−1]` when the prefix is empty. Rust uses `usize` here, and subtracting one from zero is an error.

## Self-check questions

> [!question]- For `[-3,-3,0,0,2]`, what is k and what does the judge read?
> `k = 3`. The judge reads the first three slots and expects `[-3,0,2]`.

> [!question]- Why only compare with the last written slot on the third copy of a value?
> The copies are adjacent, and the last written slot already stores their group's representative.

## References

- [LeetCode 26 – Remove Duplicates from Sorted Array](https://leetcode.com/problems/remove-duplicates-from-sorted-array/)
- [PHP – Passing arguments by reference](https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference)
