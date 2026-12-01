---
title: "Remove Element"
description: "Remove values in place and compare the write counts of two linear methods."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
level: beginner
draft: false
type: problem
lc: 27
lang: en
sources:
  - https://leetcode.com/problems/remove-element/
  - https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference
---

> [!tldr] Quick read
> - Return the number of kept values, `k`. The judge checks `nums[0..k)` and allows any order within that prefix.
> - Scan with a read pointer and compact kept values into the next write position. This preserves relative order in O(n) time and O(1) extra space.
> - Replace an unwanted value with the last value in the active range. Keep the read pointer in place to inspect the incoming value.

> [!info] Context
> This is LeetCode problem 27 at [[en/posts/2026-11-23-neetcode-two-pointers|station ARR-04: Two Pointers]] on **the NeetCode line: Arrays and Strings**. Picture a shelf of boxes, some to keep and some to return. You only need to know how to loop through and write into an array.

> [!abstract]- Quick glossary for this post (click to open)
> - **In-place mutation** writes the result into the original array. The algorithms below use O(1) extra storage for their tracking variables.
> - The **prefix** `nums[0..k)` contains the first `k` elements and stops before index `k`.
> - **Preserving relative order** means every pair of kept values appears in the same order as in the input.

## Picture it first: compact a row of boxes

To preserve shelf order, I read labels left to right and move each kept box into the first empty spot. If only the contents matter, I can fill a gap with the last box. That box might also be marked for return, so I check it next.

| Everyday life | Concept |
|---|---|
| Read labels from left to right | Read pointer |
| Place a box into the first open spot | Write pointer, an application of [[en/concepts/two-pointers\|two pointers]] |
| Pull the last box over and check its label | Shrink the active range and keep the read pointer |
| Hand over the filled part of the shelf | Return `k` and check only the prefix |

```mermaid
flowchart TB
  A["Shelf: 4, 2, 4, 6, 4"]
  B["Read left to right"]
  C["Write labels<br/>other than 4"]
  D["Prefix: 2, 6<br/>Return k = 2"]
  A --> B --> C --> D
```

## The problem: keep values other than val

The input contains 0 to 100 elements in `0..50`, and `val` is in `0..100`. Modify `nums` so the prefix contains exactly the elements unequal to `val`, including repeated values. Return the prefix length. For example, `[4,2,4,6,4]` with `val = 4` returns `2`, with a prefix containing `2` and `6` in either order. [Original LeetCode 27 problem](https://leetcode.com/problems/remove-element/)

I first thought every removal had to shift the entire suffix. The judge checks the final prefix, so I only need to know what I have read and where to write next.

## How it works

### Shift the suffix for each removal

Keep `end` as the active length. On seeing `val`, shift `nums[read+1..end)` left by one, decrement `end`, and inspect `read` again. This preserves order. If every value is removed, the shifts take `n−1, n−2, …, 0` writes. Worst-case time is O(n²), with O(1) extra space.

### Compact forward with a write pointer

At each `read`, the [[en/concepts/loop-invariant|loop invariant]] is that `nums[0..write)` contains exactly the kept values from earlier positions. Read the current value first. If it belongs in the result, write to `nums[write]` and advance `write`. Because `write ≤ read`, the write reaches only the current slot or one already examined. At the end, `write` is `k`.

### Fill the gap from the tail

The prefix `nums[0..read)` is valid. The range `nums[read..end)` remains unclassified, and positions at or after `end` do not affect the result. On seeing `val`, reduce `end` and copy `nums[end]` to `nums[read]`. Keep `read` in place to inspect the copied value. If the value is kept, advance `read`. Each iteration shrinks the unclassified range by one, so the loop runs exactly n iterations and uses O(1) extra space. The order may change.

### Count array writes

I wrapped the input in a JavaScript Proxy to count element assignments by the three functions. This counts writes to the input array only.

| n = 100, val = 9 | Shift | Compact | Replace from tail |
|---|---:|---:|---:|
| 99 ones followed by 9 | 0 | 99 | 1 |
| All 100 values are 9 | 4,950 | 0 | 100 |

Both linear approaches take O(n) time, but compaction writes once per kept value, while replacement from the tail writes once per removed value, including a final copy from a slot to itself.

## Runnable example

[TypeScript](../code/neetcode-remove-element/solution.ts) · [Python](../code/neetcode-remove-element/solution.py) · [Go](../code/neetcode-remove-element/solution.go) · [Java](../code/neetcode-remove-element/solution.java) · [JavaScript](../code/neetcode-remove-element/solution.js) · [PHP](../code/neetcode-remove-element/solution.php) · [Rust](../code/neetcode-remove-element/solution.rs)

```ts
import assert from "node:assert/strict";

function removeByShift(nums: number[], val: number): number {
  let read = 0;
  let end = nums.length;
  while (read < end) {
    if (nums[read] !== val) {
      read++;
      continue;
    }
    for (let i = read + 1; i < end; i++) nums[i - 1] = nums[i];
    end--;
  }
  return end;
}

function removeElement(nums: number[], val: number): number {
  let write = 0;
  for (const value of nums) {
    if (value !== val) nums[write++] = value;
  }
  return write;
}

function removeByTail(nums: number[], val: number): number {
  let read = 0;
  let end = nums.length;
  while (read < end) {
    if (nums[read] === val) nums[read] = nums[--end];
    else read++;
  }
  return end;
}
```
```py
def remove_by_shift(nums, val):
    read, end = 0, len(nums)
    while read < end:
        if nums[read] != val:
            read += 1
            continue
        for i in range(read + 1, end):
            nums[i - 1] = nums[i]
        end -= 1
    return end


def remove_element(nums, val):
    write = 0
    for value in nums:
        if value != val:
            nums[write] = value
            write += 1
    return write


def remove_by_tail(nums, val):
    read, end = 0, len(nums)
    while read < end:
        if nums[read] == val:
            end -= 1
            nums[read] = nums[end]
        else:
            read += 1
    return end
```
```go
package main

import (
	"fmt"
	"slices"
)

func removeByShift(nums []int, val int) int {
	read, end := 0, len(nums)
	for read < end {
		if nums[read] != val {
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

func removeElement(nums []int, val int) int {
	write := 0
	for _, value := range nums {
		if value != val {
			nums[write] = value
			write++
		}
	}
	return write
}

func removeByTail(nums []int, val int) int {
	read, end := 0, len(nums)
	for read < end {
		if nums[read] == val {
			end--
			nums[read] = nums[end]
		} else {
			read++
		}
	}
	return end
}
```
```java
import java.util.Arrays;

class Solution {
  static int removeByShift(int[] nums, int val) {
    int read = 0;
    int end = nums.length;
    while (read < end) {
      if (nums[read] != val) {
        read++;
        continue;
      }
      for (int i = read + 1; i < end; i++) nums[i - 1] = nums[i];
      end--;
    }
    return end;
  }

  static int removeElement(int[] nums, int val) {
    int write = 0;
    for (int value : nums) {
      if (value != val) nums[write++] = value;
    }
    return write;
  }

  static int removeByTail(int[] nums, int val) {
    int read = 0;
    int end = nums.length;
    while (read < end) {
      if (nums[read] == val) nums[read] = nums[--end];
      else read++;
    }
    return end;
  }
}
```
```js
import assert from "node:assert/strict";

function removeByShift(nums, val) {
  let read = 0;
  let end = nums.length;
  while (read < end) {
    if (nums[read] !== val) {
      read++;
      continue;
    }
    for (let i = read + 1; i < end; i++) nums[i - 1] = nums[i];
    end--;
  }
  return end;
}

function removeElement(nums, val) {
  let write = 0;
  for (const value of nums) {
    if (value !== val) nums[write++] = value;
  }
  return write;
}

function removeByTail(nums, val) {
  let read = 0;
  let end = nums.length;
  while (read < end) {
    if (nums[read] === val) nums[read] = nums[--end];
    else read++;
  }
  return end;
}
```
```php
<?php

function removeByShift(array &$nums, int $val): int {
    $read = 0;
    $end = count($nums);
    while ($read < $end) {
        if ($nums[$read] !== $val) {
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

function removeElement(array &$nums, int $val): int {
    $write = 0;
    $n = count($nums);
    for ($read = 0; $read < $n; $read++) {
        $value = $nums[$read];
        if ($value !== $val) {
            $nums[$write++] = $value;
        }
    }
    return $write;
}

function removeByTail(array &$nums, int $val): int {
    $read = 0;
    $end = count($nums);
    while ($read < $end) {
        if ($nums[$read] === $val) {
            $nums[$read] = $nums[--$end];
        } else {
            $read++;
        }
    }
    return $end;
}
```
```rs
fn remove_by_shift(nums: &mut [i32], val: i32) -> usize {
    let mut read = 0;
    let mut end = nums.len();
    while read < end {
        if nums[read] != val {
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

fn remove_element(nums: &mut [i32], val: i32) -> usize {
    let mut write = 0;
    for read in 0..nums.len() {
        let value = nums[read];
        if value != val {
            nums[write] = value;
            write += 1;
        }
    }
    write
}

fn remove_by_tail(nums: &mut [i32], val: i32) -> usize {
    let mut read = 0;
    let mut end = nums.len();
    while read < end {
        if nums[read] == val {
            end -= 1;
            nums[read] = nums[end];
        } else {
            read += 1;
        }
    }
    end
}
```

All three approaches run the same seven cases. The order-preserving approaches are checked against the expected prefix directly. For replacement from the tail, the checks sort a **copy** of the prefix to compare both values and their counts. The seven versions print:

```text
21/21 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Advancing `read` immediately after a replacement skips the new value. Try `[4,2,4]` with `val = 4`.
- Write into the caller's array. Assigning a filtered copy to the local name `nums` leaves the caller's array unchanged.
- In PHP, use a reference parameter `&$nums` to update the caller's array. In Go and Rust, a writable slice can share storage with the caller.

## Self-check questions

> [!question]- Why does forward compaction preserve unread values?
> Each decision first reads one element, and the number of writes cannot exceed the number of elements read. The write index is never to the right of the slot just read.

> [!question]- Which linear method fits if order matters?
> Use forward compaction. It writes the kept values in the order it reads them.

## References

- [LeetCode 27 – Remove Element](https://leetcode.com/problems/remove-element/)
- [PHP – Passing arguments by reference](https://www.php.net/manual/en/functions.arguments.php#functions.arguments.by-reference)
