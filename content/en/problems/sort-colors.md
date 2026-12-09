---
title: "Sort Colors"
description: "Sort an array of only 0, 1 and 2 in place: count and rewrite in two passes, or split it like the Dutch flag in one pass with three pointers, and why you must not advance i after swapping with hi."
date: 2026-12-09
tags: [algorithms, neetcode, sorting, two-pointers]
type: problem
lc: 75
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/sort-colors/
  - https://algs4.cs.princeton.edu/23quicksort/
  - https://en.wikipedia.org/wiki/Dutch_national_flag_problem
---

> [!tldr] Quick read
> - The array holds only three values, 0, 1 and 2 (red, white, blue). Sort it in place without the built-in sort.
> - The simplest way is to **count, then rewrite**: one pass counts the 0s, 1s and 2s, the next overwrites the array. O(n) time, O(1) extra memory, but two passes over the array.
> - The one-pass way is Dijkstra's **Dutch national flag** with three pointers `lo`, `i`, `hi`: on 0 swap it to the front, on 2 swap it to the back, on 1 leave it.
> - The one trap: after swapping with `hi`, **do not advance `i`**, because the number swapped in has not been examined. The version that advances `i` turns `[1, 2, 0]` into `[1, 0, 2]`.

> [!info] Context
> This is LeetCode problem 75, on [[en/posts/2026-12-09-neetcode-in-place-sorting|station 08: Sorting and In-place Rearrangement]] of **the NeetCode Line: Arrays and Strings**. It is a scaled-down version of the three-way split inside quicksort in [[en/problems/sort-an-array|Sort an Array]], with the pivot fixed at 1. You only need arrays, loops and swapping two elements.

> [!abstract]- Quick glossary for this post (click to open)
> - **In place** means editing the input array itself, using only a few extra variables.
> - A [[en/concepts/counting-array|counting array]] is a small array indexed by the values themselves. Here it has just three cells, counting the 0s, the 1s and the 2s.
> - [[en/concepts/three-way-partition|Three-way partition]] splits an array into three blocks, smaller than, equal to and larger than a pivot, in one pass. Dijkstra called it the "Dutch national flag" problem because the flag has three stripes: red, white, blue.
> - A [[en/concepts/loop-invariant|loop invariant]] is something true before and after every round. Here it says what each block of the array holds.
> - [[en/concepts/two-pointers|Two pointers]] are two indices walking the same array. This problem uses three.

## Picture it first: sorting three colors of shirts on a rack

A shop assistant has a long rack with red, white and blue shirts hanging in a jumble. The job is to push the red ones to the front of the rack, blue to the back, white in the middle. Each move may only swap two hangers.

The assistant uses two cardboard markers and one finger. The left marker shows where the red section ends, the right marker shows where the blue section begins, and the finger points at the shirt being looked at. On a red shirt, swap it with the one just past the left marker, then move the left marker and the finger. On a blue shirt, swap it with the one just before the right marker, then move the right marker. The finger **does not move on yet**, because the shirt just swapped in from the back has not been looked at. On a white shirt, leave it and move on. When the finger passes the right marker, the job is done.

| Everyday life | Concept |
|---|---|
| Red, white, blue shirts | Values 0, 1, 2 |
| Left marker: end of the red section | Pointer `lo` |
| Finger: the shirt being looked at | Pointer `i` |
| Right marker: start of the blue section | Pointer `hi` |
| Swapping two hangers | Swapping two elements |
| The shirt just swapped in from the back is unseen | Do not advance `i` after swapping with `hi` |
| The finger passes the right marker | Stop condition `i > hi` |

```mermaid
flowchart TB
  A["Has finger i passed<br/>the right marker hi?"]
  Z["Done"]
  B["Red shirt (0)?"]
  C["Swap with lo<br/>move lo and i"]
  D["Blue shirt (2)?"]
  E["Swap with hi, move hi<br/>i stays put"]
  F["White shirt (1):<br/>move i"]
  A -- "passed" --> Z
  A -- "not yet" --> B
  B -- "yes" --> C
  B -- "no" --> D
  D -- "yes" --> E
  D -- "no" --> F
```

## The problem: sort three colors in place

Given an array `nums` of length 1 to 300 where every element is 0, 1 or 2, sort it **in place** so all 0s come first, then all 1s, then all 2s. No built-in sort. The follow-up: do it in one pass with O(1) extra memory. [Original LeetCode 75](https://leetcode.com/problems/sort-colors/)

For `[2, 0, 2, 1, 1, 0]` the answer is `[0, 0, 1, 1, 2, 2]`. For `[2, 0, 1]` it is `[0, 1, 2]`.

I used to think two pointers (front and back) would be enough, like quicksort's partition. But two pointers only split into two blocks. Three values need three blocks, so you need one more boundary.

## How it works

### Approach 1: call the built-in sort (for comparison)

Calling the built-in sort finishes immediately, O(n log n). The problem bans it, and it also wastes the fact that there are only three values.

### Approach 2: count, then rewrite

1. Walk the array once, counting into `count[0]`, `count[1]`, `count[2]`.
2. Overwrite the array: `count[0]` zeros, then `count[1]` ones, then `count[2]` twos.

O(n) time, two passes. O(1) extra memory, because the count array always has just three cells. This is counting sort with a value range of 3. It is correct and simple, but it does not answer the "one pass" follow-up. It also only works when the elements *are* the values: if each element is a record with a color key (an order with a priority level), writing back zeros cannot restore the records.

### Approach 3: Dutch national flag, one pass

Three pointers split the array into four blocks. The [[en/concepts/loop-invariant|invariant]] holds before every round:

| Block | Holds |
|---|---|
| `nums[0..lo)` | all 0 |
| `nums[lo..i)` | all 1 |
| `nums[i..hi]` | unseen |
| `nums(hi..n)` | all 2 |

Start with `lo = 0`, `i = 0`, `hi = n − 1`: the "unseen" block is the whole array and the other three are empty, so the invariant holds. Each round looks at `nums[i]`:

- **0:** swap `nums[i]` with `nums[lo]`. Cell `lo` is the first 1 of the middle block (or `i` itself when the middle block is empty), so after the swap the 0 joins the end of the red block and the 1 joins the end of the white block. Advance both `lo` and `i`.
- **2:** swap `nums[i]` with `nums[hi]`, move `hi` back. The number swapped into cell `i` comes from the unseen block, so nobody knows what it is. That is why `i` **stays put**, so the next round examines it.
- **1:** already in place (end of the white block), just advance `i`.

Each round either advances `i` or moves `hi` back, so the unseen block shrinks by at least one cell per round. The loop stops at `i > hi`, when the unseen block is empty, and the invariant then says the array is sorted. At most n rounds, and at most n swaps.

```mermaid
flowchart TB
  S["[1, 2, 0]<br/>lo=0, i=0, hi=2"]
  A["nums[0]=1: advance i<br/>lo=0, i=1, hi=2"]
  B["nums[1]=2: swap with hi<br/>[1, 0, 2], hi=1, i still 1"]
  C["nums[1]=0: swap with lo<br/>[0, 1, 2], lo=1, i=2"]
  D["i=2 > hi=1: stop<br/>[0, 1, 2]"]
  S --> A --> B --> C --> D
```

The case `[1, 2, 0]` shows why `i` must stay put. In the second step, the 0 from the end of the array is swapped into cell 1. If `i` advanced to 2, the loop would stop right away (`i > hi`), the 0 would be stuck in the middle, and the result would be `[1, 0, 2]`.

| Approach | Time | Passes | Extra memory | Works with records? |
|---|---|---|---|---|
| Built-in sort | O(n log n) | many | depends on the language | yes |
| Count, then rewrite | O(n) | 2 | O(1) | no |
| Dutch national flag | O(n) | 1 | O(1) | yes, but not stable |

With n ≤ 300, both O(n) approaches take only a few hundred operations, so this problem has no time difference worth measuring. The real difference is the number of passes, and that approach 3 moves the elements themselves instead of rewriting values.

## Runnable example

[TypeScript](../code/neetcode-sort-colors/solution.ts) · [Python](../code/neetcode-sort-colors/solution.py) · [Go](../code/neetcode-sort-colors/solution.go) · [Java](../code/neetcode-sort-colors/solution.java) · [JavaScript](../code/neetcode-sort-colors/solution.js) · [PHP](../code/neetcode-sort-colors/solution.php) · [Rust](../code/neetcode-sort-colors/solution.rs)

```ts
// Approach 1: count, then rewrite (two passes). Pass one counts the 0s, 1s and 2s; pass two overwrites the array
// in that order. O(n) time, O(1) extra memory.
function sortColorsCounting(nums: number[]): void {
    const count = [0, 0, 0]
    for (const x of nums) count[x]++
    let k = 0
    for (let color = 0; color < 3; color++) {
        for (let c = 0; c < count[color]; c++) nums[k++] = color
    }
}

// Approach 2: Dutch national flag (one pass). Invariant of the three pointers:
//   nums[0..lo) all 0, nums[lo..i) all 1, nums[i..hi] unseen, nums(hi..n) all 2.
// On 0: swap it to the start of the 1s block, then advance both lo and i. On 2: swap it to the end, move hi back,
// and do NOT advance i, because the cell just swapped in is unseen. On 1: just advance i.
function sortColors(nums: number[]): void {
    let lo = 0, i = 0, hi = nums.length - 1
    while (i <= hi) {
        if (nums[i] === 0) {
            ;[nums[lo], nums[i]] = [nums[i], nums[lo]]
            lo++
            i++
        } else if (nums[i] === 2) {
            ;[nums[i], nums[hi]] = [nums[hi], nums[i]]
            hi--
        } else {
            i++
        }
    }
}
```

```python
# Approach 1: count, then rewrite (two passes). Pass one counts the 0s, 1s and 2s; pass two overwrites the array
# in that order. O(n) time, O(1) extra memory.
def sort_colors_counting(nums: list[int]) -> None:
    count = [0, 0, 0]
    for x in nums:
        count[x] += 1
    k = 0
    for color in range(3):
        for _ in range(count[color]):
            nums[k] = color
            k += 1


# Approach 2: Dutch national flag (one pass). Invariant of the three pointers:
#   nums[0:lo] all 0, nums[lo:i] all 1, nums[i:hi+1] unseen, nums[hi+1:] all 2.
# On 0: swap it to the start of the 1s block, then advance both lo and i. On 2: swap it to the end, move hi back,
# and do NOT advance i, because the cell just swapped in is unseen. On 1: just advance i.
def sort_colors(nums: list[int]) -> None:
    lo, i, hi = 0, 0, len(nums) - 1
    while i <= hi:
        if nums[i] == 0:
            nums[lo], nums[i] = nums[i], nums[lo]
            lo += 1
            i += 1
        elif nums[i] == 2:
            nums[i], nums[hi] = nums[hi], nums[i]
            hi -= 1
        else:
            i += 1
```

```go
// Approach 1: count, then rewrite (two passes). Pass one counts the 0s, 1s and 2s; pass two overwrites the array
// in that order. O(n) time, O(1) extra memory.
func sortColorsCounting(nums []int) {
	var count [3]int
	for _, x := range nums {
		count[x]++
	}
	k := 0
	for color := 0; color < 3; color++ {
		for c := 0; c < count[color]; c++ {
			nums[k] = color
			k++
		}
	}
}

// Approach 2: Dutch national flag (one pass). Invariant of the three pointers:
//
//	nums[0:lo] all 0, nums[lo:i] all 1, nums[i:hi+1] unseen, nums[hi+1:] all 2.
//
// On 0: swap it to the start of the 1s block, then advance both lo and i. On 2: swap it to the end, move hi back,
// and do NOT advance i, because the cell just swapped in is unseen. On 1: just advance i.
func sortColors(nums []int) {
	lo, i, hi := 0, 0, len(nums)-1
	for i <= hi {
		switch nums[i] {
		case 0:
			nums[lo], nums[i] = nums[i], nums[lo]
			lo++
			i++
		case 2:
			nums[i], nums[hi] = nums[hi], nums[i]
			hi--
		default:
			i++
		}
	}
}
```

```java
// Approach 1: count, then rewrite (two passes). Pass one counts the 0s, 1s and 2s; pass two overwrites the array
// in that order. O(n) time, O(1) extra memory.
static void sortColorsCounting(int[] nums) {
    int[] count = new int[3];
    for (int x : nums) count[x]++;
    int k = 0;
    for (int color = 0; color < 3; color++) {
        for (int c = 0; c < count[color]; c++) nums[k++] = color;
    }
}

// Approach 2: Dutch national flag (one pass). Invariant of the three pointers:
//   nums[0..lo) all 0, nums[lo..i) all 1, nums[i..hi] unseen, nums(hi..n) all 2.
// On 0: swap it to the start of the 1s block, then advance both lo and i. On 2: swap it to the end, move hi back,
// and do NOT advance i, because the cell just swapped in is unseen. On 1: just advance i.
static void sortColors(int[] nums) {
    int lo = 0, i = 0, hi = nums.length - 1;
    while (i <= hi) {
        if (nums[i] == 0) {
            int t = nums[lo]; nums[lo] = nums[i]; nums[i] = t;
            lo++;
            i++;
        } else if (nums[i] == 2) {
            int t = nums[i]; nums[i] = nums[hi]; nums[hi] = t;
            hi--;
        } else {
            i++;
        }
    }
}
```

```js
// Approach 1: count, then rewrite (two passes). Pass one counts the 0s, 1s and 2s; pass two overwrites the array
// in that order. O(n) time, O(1) extra memory.
function sortColorsCounting(nums) {
    const count = [0, 0, 0]
    for (const x of nums) count[x]++
    let k = 0
    for (let color = 0; color < 3; color++) {
        for (let c = 0; c < count[color]; c++) nums[k++] = color
    }
}

// Approach 2: Dutch national flag (one pass). Invariant of the three pointers:
//   nums[0..lo) all 0, nums[lo..i) all 1, nums[i..hi] unseen, nums(hi..n) all 2.
// On 0: swap it to the start of the 1s block, then advance both lo and i. On 2: swap it to the end, move hi back,
// and do NOT advance i, because the cell just swapped in is unseen. On 1: just advance i.
function sortColors(nums) {
    let lo = 0, i = 0, hi = nums.length - 1
    while (i <= hi) {
        if (nums[i] === 0) {
            ;[nums[lo], nums[i]] = [nums[i], nums[lo]]
            lo++
            i++
        } else if (nums[i] === 2) {
            ;[nums[i], nums[hi]] = [nums[hi], nums[i]]
            hi--
        } else {
            i++
        }
    }
}
```

```php
<?php
// Approach 1: count, then rewrite (two passes). Pass one counts the 0s, 1s and 2s; pass two overwrites the array
// in that order. O(n) time, O(1) extra memory.
function sortColorsCounting(array &$nums): void {
    $count = [0, 0, 0];
    foreach ($nums as $x) $count[$x]++;
    $k = 0;
    for ($color = 0; $color < 3; $color++) {
        for ($c = 0; $c < $count[$color]; $c++) $nums[$k++] = $color;
    }
}

// Approach 2: Dutch national flag (one pass). Invariant of the three pointers:
//   nums[0..lo) all 0, nums[lo..i) all 1, nums[i..hi] unseen, nums(hi..n) all 2.
// On 0: swap it to the start of the 1s block, then advance both lo and i. On 2: swap it to the end, move hi back,
// and do NOT advance i, because the cell just swapped in is unseen. On 1: just advance i.
// The parameter must be &$nums: without &, PHP edits a copy and the caller's array stays the same.
function sortColors(array &$nums): void {
    $lo = 0; $i = 0; $hi = count($nums) - 1;
    while ($i <= $hi) {
        if ($nums[$i] === 0) {
            [$nums[$lo], $nums[$i]] = [$nums[$i], $nums[$lo]];
            $lo++;
            $i++;
        } elseif ($nums[$i] === 2) {
            [$nums[$i], $nums[$hi]] = [$nums[$hi], $nums[$i]];
            $hi--;
        } else {
            $i++;
        }
    }
}
```

```rust
// Approach 1: count, then rewrite (two passes). Pass one counts the 0s, 1s and 2s; pass two overwrites the array
// in that order. O(n) time, O(1) extra memory.
fn sort_colors_counting(nums: &mut Vec<i32>) {
    let mut count = [0usize; 3];
    for &x in nums.iter() {
        count[x as usize] += 1;
    }
    let mut k = 0;
    for color in 0..3 {
        for _ in 0..count[color] {
            nums[k] = color as i32;
            k += 1;
        }
    }
}

// Approach 2: Dutch national flag (one pass). Invariant of the three pointers:
//   nums[0..lo) all 0, nums[lo..i) all 1, nums[i..hi) unseen, nums[hi..n) all 2.
// On 0: swap it to the start of the 1s block, then advance both lo and i. On 2: move hi back, then swap it to the end,
// and do NOT advance i, because the cell just swapped in is unseen. On 1: just advance i.
// `hi` is an open bound (usize cannot go negative): with 1 element, hi = len - 1 then hi -= 1 would underflow.
fn sort_colors(nums: &mut Vec<i32>) {
    let (mut lo, mut i, mut hi) = (0usize, 0usize, nums.len());
    while i < hi {
        match nums[i] {
            0 => {
                nums.swap(lo, i);
                lo += 1;
                i += 1;
            }
            2 => {
                hi -= 1;
                nums.swap(i, hi);
            }
            _ => i += 1,
        }
    }
}
```

Each file checks 10 cases. Eight fixed cases cover the problem's examples, a one-element array, a single-color array, a sorted array, a reversed array and the trap case `[1, 2, 0]`. The ninth case generates 300 random arrays of length up to 300 with the same Park-Miller generator in every language and requires both approaches to match the built-in sort (used only for checking). The tenth runs the buggy version that advances `i` after swapping with `hi`, and checks that it gives exactly the wrong result analyzed above. The result in all seven languages:

```text
version advancing i after swapping with hi: [1, 2, 0] becomes [1, 0, 2]
10/10 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **Advancing `i` after a swap with `hi`.** The number swapped in has not been examined. `[1, 2, 0]` becomes `[1, 0, 2]`. The bug only shows when the swapped-in number is 0 or 2, so a few small tests may still pass.
- **Stopping at `i < hi` instead of `i <= hi`.** Cell `hi` is also unseen. With `[2, 0]`: after the swap you get `[0, 2]` and `hi = 0`, and stopping at `i < hi` means the 0 in cell 0 is never examined. In this case it happens to be in the right place, but `[1, 0]` is not so lucky: `i` advances to 1, `i < hi` is `1 < 1`, false, the loop stops and the array stays `[1, 0]`.
- **Worrying that a swap with `lo` also needs `i` to stay put.** It does not: cell `lo` is in the region `i` has already passed, so it holds a 1 (or is cell `i` itself when `lo = i`). Swapping it back gives `i` a 1, which is in the right place.
- **"Count, then rewrite" can always replace the Dutch flag.** Only when the elements are the values. When sorting records by a 0/1/2 key, only swapping keeps the records.
- **Thinking the Dutch flag is stable.** It is not: swapping a 2 from the front to the back can jump it over other 2s. If you need stability, use counting sort with three lists.
- **Rust: `hi` as `usize` cannot go negative.** With a one-element array holding 2, `hi = len − 1 = 0`, then `hi -= 1` underflows and the program panics in a debug build. The Rust version uses an open bound `hi = len` and moves `hi` back before swapping.
- **PHP: forgetting `&` on the parameter.** `function sortColors(array $nums)` edits a copy, the caller's array stays the same and every test fails. It has to be `array &$nums`.
- **Python: writing `nums = sorted(nums)` inside the function.** That only rebinds the local name `nums` to a new list; the caller's list is unchanged. To edit in place, use `nums[:] = …` or swap elements.

## Self-check questions

> [!question]- Why can `i` advance after a swap with `lo` but not after a swap with `hi`?
> Cell `lo` is in the region `i` has already passed, so it holds a 1 (or is cell `i` itself). Cell `hi` is in the unseen region, so the number swapped in could be 0, 1 or 2 and has to be examined.

> [!question]- Run the Dutch flag on `[2, 0, 1]`. Write down `lo`, `i`, `hi` and the array after each step.
> Start: `lo=0, i=0, hi=2`. `nums[0]=2`: swap with cell 2 to get `[1, 0, 2]`, `hi=1`. `nums[0]=1`: `i=1`. `nums[1]=0`: swap with cell 0 to get `[0, 1, 2]`, `lo=1, i=2`. `i > hi`: stop.

> [!question]- What is the maximum number of swaps the Dutch flag makes?
> Every swap comes with either an advance of `i` (on a 0) or a step back of `hi` (on a 2). Together those happen at most n times, so at most n swaps.

> [!question]- What if there were four colors, 0, 1, 2, 3?
> The Dutch flag only splits into three blocks in one pass. With four colors you can run two passes (the first separates {0, 1} from {2, 3}, the second splits each half), or count and rewrite with four cells.

## References

- [LeetCode 75: Sort Colors](https://leetcode.com/problems/sort-colors/)
- [Wikipedia: Dutch national flag problem](https://en.wikipedia.org/wiki/Dutch_national_flag_problem), the problem Dijkstra posed in *A Discipline of Programming* (1976)
- [Sedgewick and Wayne, Algorithms 4th ed., section 2.3](https://algs4.cs.princeton.edu/23quicksort/), three-way partitioning
