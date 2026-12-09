---
title: "Sort an Array"
description: "Write the sort yourself, no built-in: merge sort, heap sort, quicksort with a random pivot and three-way partition, and counting sort, plus why fixed-pivot quicksort collapses to O(n²) on sorted or all-duplicate input."
date: 2026-12-09
tags: [algorithms, neetcode, sorting]
type: problem
lc: 912
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/sort-an-array/
  - https://algs4.cs.princeton.edu/23quicksort/
  - https://algs4.cs.princeton.edu/22mergesort/
  - https://algs4.cs.princeton.edu/24pq/
---

> [!tldr] Quick read
> - The problem bans the built-in sort and asks for O(n log n) with as little extra memory as possible. Four solutions are worth knowing: **merge sort**, **heap sort**, **quicksort** and **counting sort**.
> - Merge sort is always O(n log n) and keeps equal elements in their original order, but needs an O(n) buffer. Heap sort is also always O(n log n) with only O(1) extra memory, but it reorders equal elements.
> - Quicksort with a **fixed** pivot collapses to O(n²) on a sorted array. A **random** pivot fixes that, but it still collapses on an all-duplicate array if it only splits in two. It has to split in three: smaller, equal, larger than the pivot.
> - Values only run from −50,000 to 50,000, so counting sort runs in O(n + 100,001) without a single comparison. Measured at n = 50,000, it is four to five times faster than the other three.

> [!info] Context
> This is LeetCode problem 912, on [[en/posts/2026-12-09-neetcode-in-place-sorting|station 08: Sorting and In-place Rearrangement]] of **the NeetCode Line: Arrays and Strings**. It is a review problem: it packs the classic sorting algorithms into one task. You only need arrays, loops and recursive functions. Heaps get a short refresher below.

> [!abstract]- Quick glossary for this post (click to open)
> - **In-place sorting** sorts the input array itself, using only a few extra variables or a small call stack.
> - A [[en/concepts/stable-sort|stable sort]] keeps equal elements in their original order.
> - The **pivot** is the value quicksort picks to split the array: smaller to the left, larger to the right.
> - A [[en/concepts/heap|heap]] is a complete binary tree stored in an array: the parent at cell `i` has children at `2i + 1` and `2i + 2`. In a max-heap every parent is greater than or equal to its children, so the largest element sits at cell 0.
> - [[en/concepts/heapify|Heapify]] builds a heap from any array in O(n) by sifting each node down, from the bottom up.
> - The [[en/concepts/recursion-depth-limit|recursion depth limit]] is how many nested calls a language allows before it reports a stack overflow.

## Picture it first: a librarian sorting a stack of slips

A librarian gets a messy stack of loan slips, each with a number, and has to put them in increasing order. There is no sorting machine. Four familiar ways to do it:

- **Hand it to two assistants.** Split the stack in half, and each assistant sorts their half (splitting further among other assistants). When the two sorted halves come back, the librarian merges them by repeatedly taking the smaller of the two top slips. That is merge sort. The librarian needs an empty tray to put the merged slips on.
- **Always move the largest slip to the end.** The librarian lays the slips out as a knockout tournament on the desk, with the largest slip always on top. Each round, the top slip goes to the end of the row and the tournament is rearranged. That is heap sort, no extra tray.
- **Pick a marker slip.** Draw a slip at random and split the stack into three piles: smaller, equal, larger than the marker. The "equal" pile is done; the other two start over. That is quicksort.
- **A shelf with a slot for every number.** If the numbers only run from −50,000 to 50,000, the librarian sets up a shelf with 100,001 slots, drops each slip into its slot, and reads the shelf from left to right. That is counting sort.

| Everyday life | Concept |
|---|---|
| Hand halves to two assistants, then merge | Merge sort, [[en/concepts/divide-and-conquer-merge\|divide-and-conquer merge]] |
| An empty tray for the merged slips | O(n) buffer |
| Knockout tournament, largest slip on top | Max-[[en/concepts/heap\|heap]] |
| Move the top slip to the end of the row | Swap `nums[0]` with the last cell, sift down |
| A marker slip drawn at random | Random pivot |
| Three piles: smaller, equal, larger | [[en/concepts/three-way-partition\|Three-way partition]] |
| A shelf with 100,001 slots | Count array, counting sort |

```mermaid
flowchart TB
  A["A stack of slips"]
  B["Small value<br/>range?"]
  C["counting sort"]
  D["Keep equal slips<br/>in order?"]
  E["merge sort"]
  F["No spare<br/>tray?"]
  G["heap sort"]
  H["three-way<br/>quicksort"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D
  D -- "yes" --> E
  D -- "no" --> F
  F -- "yes" --> G
  F -- "no" --> H
```

## The problem: sort an array without the built-in

Given an integer array `nums` of 1 to 5 · 10⁴ elements, each from −5 · 10⁴ to 5 · 10⁴, return it sorted in increasing order. You may not call the language's built-in sort; the problem asks for O(n log n) time and the smallest extra memory possible. [Original LeetCode 912](https://leetcode.com/problems/sort-an-array/)

For `[5, 2, 3, 1]` the answer is `[1, 2, 3, 5]`. For `[5, 1, 1, 2, 0, 0]` it is `[0, 0, 1, 1, 2, 5]`: duplicates must keep their full count.

I used to think "just write quicksort, it's the fastest". Submitting fixed-pivot quicksort hits the time limit: the test set deliberately includes sorted arrays and arrays full of duplicates. What the problem really asks is: *where does each algorithm break, and how do you fix it?*

## How it works

Any comparison-based sort needs at least about n log₂ n comparisons in the worst case (the [[en/concepts/sorting-lower-bound|sorting lower bound]]). So the first three approaches only compete on constants and memory. Only counting sort gets past that bound, because it never compares.

### Approach 1: merge sort

Split the range `[lo, hi)` in half at `mid`, sort each half recursively, then **merge**. Two pointers `i` and `j` start at the heads of the two halves. At each step, whichever points at the smaller number copies it into the buffer `buf` and moves on. When one half runs out, copy the rest of the other.

- The recursion tree is log₂ n levels tall and each level merges n elements in total, so the time is O(n log n) **in every case**.
- Extra memory is O(n) for `buf`. Allocate `buf` once and share it across all merges; allocating a new one per merge wastes time on allocation.
- Comparing `nums[i] <= nums[j]` (with the equals sign) lets the left half go first on ties, so merge sort is [[en/concepts/stable-sort|stable]].

### Approach 2: heap sort

1. [[en/concepts/heapify|Heapify]]: sift down every node that has children, from cell `n/2 − 1` back to 0, to turn the array into a max-heap. This step is O(n), not O(n log n), because most nodes sit near the leaves and can only sink a few levels.
2. Loop `end` from `n − 1` down to 1: swap `nums[0]` (the largest in the heap) with `nums[end]`, then sift `nums[0]` down in the heap, which has shrunk to `end` cells.

After every round, the tail `nums[end..n)` is sorted and every number in it is greater than or equal to every number still in the heap. That is heap sort's [[en/concepts/loop-invariant|loop invariant]]. Time O(n log n) in every case, extra memory O(1). The price is that it is not stable, and the jumps from `i` to `2i + 1` hurt cache locality.

### Approach 3: quicksort, and three ways it breaks

Pick a pivot, split the range into the part smaller and the part larger than the pivot, then sort each part. When the pivot splits evenly, the recursion tree is log₂ n tall and the time is O(n log n). When it splits unevenly, things go wrong:

- **Fixed pivot on a sorted array.** Taking the last element as the pivot for `[1, 2, …, n]`, each split removes only the pivot, so there are n levels and n²/2 comparisons in total. And sorted input is very common.
- **Random pivot, but only two parts.** A random pivot makes "always lopsided" practically impossible on a sorted array. But on an array of all 7s, Lomuto partitioning sends every number "not smaller than the pivot" to one side. Each split still removes one element, whatever the pivot.
- **Recursion too deep.** n levels of recursion overflow the call stack: Python stops at 1000 levels with `RecursionError`, and Java and Rust report a stack overflow once n is large enough.

The solution keeps all three fixes:

1. **A random pivot**, so no fixed input can force lopsided splits.
2. **Three-way partition** (Dutch national flag, [[en/concepts/three-way-partition|Three-way Partition]]) with three pointers: `[lo, lt)` smaller than the pivot, `[lt, i)` equal, `[i, gt]` unseen, `(gt, hi]` larger. The "equal" block is already in place and never recursed into again, so an all-7s array is done after one pass.
3. **Recurse into the smaller block, loop on the larger one.** The recursed block is at most half the current range, so the call stack is at most log₂ n deep, even with unlucky pivots.

Expected time O(n log n), extra memory O(log n) for the call stack. Quicksort is not stable either.

```mermaid
flowchart TB
  S["random pivot p<br/>lt = i = lo, gt = hi"]
  Q["i ≤ gt?"]
  R["recurse on smaller<br/>loop on larger"]
  C1["nums[i] < p?"]
  L["swap with lt<br/>lt++, i++"]
  C2["nums[i] > p?"]
  G["swap with gt<br/>gt--, i stays"]
  E["equal: i++"]
  N["next cell"]
  S --> Q
  Q -- "no" --> R
  Q -- "yes" --> C1
  C1 -- "yes" --> L
  C1 -- "no" --> C2
  C2 -- "yes" --> G
  C2 -- "no" --> E
  L --> N
  G --> N
  E --> N
```

`i` stays put after a swap with `gt` because the number swapped in from the end of the range has not been examined yet. After a swap with `lt`, `i` can advance, because the number at `lt` was already examined and equals the pivot (or is `nums[i]` itself when `lt = i`). This is also the main trap of [[en/problems/sort-colors|Sort Colors]] on the same station.

### Approach 4: counting sort

Values fall in a range of 100,001 numbers, so count how often each value appears in an array `count` (shift the index by 50,000 so negatives get a cell), then walk `count` from left to right and write the values back. Time O(n + K) with K = 100,001, extra memory O(K). There are no comparisons, so the n log n bound does not apply. It fits here because the value range is about as small as n. If values went up to 10⁹, the count array would no longer be usable.

| Approach | Time | Extra memory | Stable? | Weak spot |
|---|---|---|---|---|
| Merge sort | O(n log n) every case | O(n) | yes | the buffer |
| Heap sort | O(n log n) every case | O(1) | no | slow jumps across the array |
| Random three-way quicksort | O(n log n) expected | O(log n) | no | O(n²) with bad luck, extremely rare |
| Counting sort | O(n + K) | O(K) | yes (when sorting records) | needs a small value range |

The problem asks for "the smallest extra memory", so heap sort is the tightest answer: O(1), and still O(n log n) in every case.

### Measurement: fixed pivot, random two-way and three-way

The measurement in `solution.ts`, Node 24, n = 5000, counting the partition step's comparisons (one run):

| Input | Fixed pivot | Random pivot, 2 parts | Three parts |
|---|---|---|---|
| random | 68,299 comparisons, 4.5 ms | 68,892 comparisons, 2.9 ms | 0.5 ms |
| sorted | 12,497,500 comparisons, 36.4 ms | 72,233 comparisons, 1.9 ms | 0.3 ms |
| all 7s | 12,497,500 comparisons, 16.7 ms | 12,497,500 comparisons, 15.4 ms | 0.0 ms |

12,497,500 = 5000 · 4999 / 2, exactly the worst-case count. A random pivot fixes the sorted array but not duplicates. Three parts fix both. The times in the first rows also include the JavaScript engine warming up, so the comparison counts are more trustworthy than the milliseconds.

The same file times the four approaches on 50,000 random numbers, averaged over 20 runs:

| Approach | Time per run |
|---|---|
| Merge sort | about 7.3 ms |
| Heap sort | about 7.6 ms |
| Three-way quicksort | about 6.1 ms |
| Counting sort | about 1.2 ms |
| `Array.prototype.sort` (for comparison) | about 9.3 ms |

## Runnable example

[TypeScript](../code/neetcode-sort-an-array/solution.ts) · [Python](../code/neetcode-sort-an-array/solution.py) · [Go](../code/neetcode-sort-an-array/solution.go) · [Java](../code/neetcode-sort-an-array/solution.java) · [JavaScript](../code/neetcode-sort-an-array/solution.js) · [PHP](../code/neetcode-sort-an-array/solution.php) · [Rust](../code/neetcode-sort-an-array/solution.rs)

```ts
// Approach 1: merge sort. Split in half down to 1-element ranges, then merge the two sorted halves.
// One shared buffer `buf` for every merge: O(n) extra memory, stable.
function mergeSort(nums: number[]): number[] {
    const buf = new Array<number>(nums.length)
    const sort = (lo: number, hi: number): void => { // sorts nums[lo..hi)
        if (hi - lo < 2) return
        const mid = (lo + hi) >> 1
        sort(lo, mid)
        sort(mid, hi)
        let i = lo, j = mid, k = lo
        while (i < mid && j < hi) buf[k++] = nums[i] <= nums[j] ? nums[i++] : nums[j++] // <= keeps it stable
        while (i < mid) buf[k++] = nums[i++]
        while (j < hi) buf[k++] = nums[j++]
        for (k = lo; k < hi; k++) nums[k] = buf[k]
    }
    sort(0, nums.length)
    return nums
}

// Approach 2: heap sort. Build a max-heap right inside the array, then repeatedly swap the top (the largest)
// to the end and sift the rest down again. O(n log n) in every case, O(1) extra memory.
function heapSort(nums: number[]): number[] {
    const n = nums.length
    const siftDown = (i: number, size: number): void => {
        while (true) {
            const l = 2 * i + 1, r = l + 1
            let big = i
            if (l < size && nums[l] > nums[big]) big = l
            if (r < size && nums[r] > nums[big]) big = r
            if (big === i) return
            ;[nums[i], nums[big]] = [nums[big], nums[i]]
            i = big
        }
    }
    for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(i, n) // heapify O(n)
    for (let end = n - 1; end > 0; end--) {
        ;[nums[0], nums[end]] = [nums[end], nums[0]]
        siftDown(0, end)
    }
    return nums
}

// Approach 3: quicksort with a random pivot and three-way partition (< pivot | = pivot | > pivot).
// A random pivot defuses sorted input; the "= pivot" block defuses all-duplicate input.
// Recurse into the smaller block, loop on the larger one: the call stack stays O(log n) deep.
function quickSort(nums: number[]): number[] {
    const sort = (lo: number, hi: number): void => { // sorts nums[lo..hi]
        while (lo < hi) {
            const pivot = nums[lo + Math.floor(Math.random() * (hi - lo + 1))]
            let lt = lo, i = lo, gt = hi
            while (i <= gt) {
                const x = nums[i]
                if (x < pivot) { nums[i] = nums[lt]; nums[lt] = x; lt++; i++ }
                else if (x > pivot) { nums[i] = nums[gt]; nums[gt] = x; gt-- } // i stays put: the cell just swapped in is unseen
                else i++
            }
            // [lo, lt) < pivot, [lt, gt] = pivot, (gt, hi] > pivot
            if (lt - lo < hi - gt) { sort(lo, lt - 1); lo = gt + 1 }
            else { sort(gt + 1, hi); hi = lt - 1 }
        }
    }
    sort(0, nums.length - 1)
    return nums
}

// Approach 4: counting sort. Values only run from -50000 to 50000, so count how often each value
// appears, then write them back in order. O(n + K) with K = 100001, no comparisons at all.
function countingSort(nums: number[]): number[] {
    const OFFSET = 50000
    const count = new Int32Array(2 * OFFSET + 1)
    for (const x of nums) count[x + OFFSET]++
    let k = 0
    for (let v = 0; v < count.length; v++) {
        for (let c = count[v]; c > 0; c--) nums[k++] = v - OFFSET
    }
    return nums
}
```

```python
import random


# Approach 1: merge sort. Split in half down to 1-element ranges, then merge the two sorted halves.
# One shared buffer `buf` for every merge: O(n) extra memory, stable.
def merge_sort(nums: list[int]) -> list[int]:
    buf = [0] * len(nums)

    def sort(lo: int, hi: int) -> None:  # sorts nums[lo:hi]
        if hi - lo < 2:
            return
        mid = (lo + hi) // 2
        sort(lo, mid)
        sort(mid, hi)
        i, j, k = lo, mid, lo
        while i < mid and j < hi:
            if nums[i] <= nums[j]:  # <= keeps it stable
                buf[k] = nums[i]
                i += 1
            else:
                buf[k] = nums[j]
                j += 1
            k += 1
        buf[k:k + mid - i] = nums[i:mid]
        k += mid - i
        buf[k:k + hi - j] = nums[j:hi]
        nums[lo:hi] = buf[lo:hi]

    sort(0, len(nums))
    return nums


# Approach 2: heap sort. Build a max-heap right inside the array, then repeatedly swap the top (the largest)
# to the end and sift the rest down again. O(n log n) in every case, O(1) extra memory.
def heap_sort(nums: list[int]) -> list[int]:
    n = len(nums)

    def sift_down(i: int, size: int) -> None:
        while True:
            l, r, big = 2 * i + 1, 2 * i + 2, i
            if l < size and nums[l] > nums[big]:
                big = l
            if r < size and nums[r] > nums[big]:
                big = r
            if big == i:
                return
            nums[i], nums[big] = nums[big], nums[i]
            i = big

    for i in range(n // 2 - 1, -1, -1):  # heapify O(n)
        sift_down(i, n)
    for end in range(n - 1, 0, -1):
        nums[0], nums[end] = nums[end], nums[0]
        sift_down(0, end)
    return nums


# Approach 3: quicksort with a random pivot and three-way partition (< pivot | = pivot | > pivot).
# A random pivot defuses sorted input; the "= pivot" block defuses all-duplicate input.
# Recurse into the smaller block, loop on the larger one: the call stack stays O(log n) deep.
def quick_sort(nums: list[int]) -> list[int]:
    def sort(lo: int, hi: int) -> None:  # sorts nums[lo..hi]
        while lo < hi:
            pivot = nums[random.randint(lo, hi)]
            lt, i, gt = lo, lo, hi
            while i <= gt:
                x = nums[i]
                if x < pivot:
                    nums[i], nums[lt] = nums[lt], x
                    lt += 1
                    i += 1
                elif x > pivot:
                    nums[i], nums[gt] = nums[gt], x
                    gt -= 1  # i stays put: the cell just swapped in is unseen
                else:
                    i += 1
            # [lo, lt) < pivot, [lt, gt] = pivot, (gt, hi] > pivot
            if lt - lo < hi - gt:
                sort(lo, lt - 1)
                lo = gt + 1
            else:
                sort(gt + 1, hi)
                hi = lt - 1

    sort(0, len(nums) - 1)
    return nums


# Approach 4: counting sort. Values only run from -50000 to 50000, so count how often each value
# appears, then write them back in order. O(n + K) with K = 100001, no comparisons at all.
def counting_sort(nums: list[int]) -> list[int]:
    OFFSET = 50000
    count = [0] * (2 * OFFSET + 1)
    for x in nums:
        count[x + OFFSET] += 1
    k = 0
    for v, c in enumerate(count):
        for _ in range(c):
            nums[k] = v - OFFSET
            k += 1
    return nums
```

```go
// Approach 1: merge sort. Split in half down to 1-element ranges, then merge the two sorted halves.
// One shared buffer `buf` for every merge: O(n) extra memory, stable.
func mergeSort(nums []int) []int {
	buf := make([]int, len(nums))
	var sort func(lo, hi int) // sorts nums[lo:hi]
	sort = func(lo, hi int) {
		if hi-lo < 2 {
			return
		}
		mid := (lo + hi) / 2
		sort(lo, mid)
		sort(mid, hi)
		i, j, k := lo, mid, lo
		for i < mid && j < hi {
			if nums[i] <= nums[j] { // <= keeps it stable
				buf[k] = nums[i]
				i++
			} else {
				buf[k] = nums[j]
				j++
			}
			k++
		}
		k += copy(buf[k:], nums[i:mid])
		copy(buf[k:], nums[j:hi])
		copy(nums[lo:hi], buf[lo:hi])
	}
	sort(0, len(nums))
	return nums
}

// Approach 2: heap sort. Build a max-heap right inside the array, then repeatedly swap the top (the largest)
// to the end and sift the rest down again. O(n log n) in every case, O(1) extra memory.
func heapSort(nums []int) []int {
	n := len(nums)
	siftDown := func(i, size int) {
		for {
			l, r, big := 2*i+1, 2*i+2, i
			if l < size && nums[l] > nums[big] {
				big = l
			}
			if r < size && nums[r] > nums[big] {
				big = r
			}
			if big == i {
				return
			}
			nums[i], nums[big] = nums[big], nums[i]
			i = big
		}
	}
	for i := n/2 - 1; i >= 0; i-- { // heapify O(n)
		siftDown(i, n)
	}
	for end := n - 1; end > 0; end-- {
		nums[0], nums[end] = nums[end], nums[0]
		siftDown(0, end)
	}
	return nums
}

// Approach 3: quicksort with a random pivot and three-way partition (< pivot | = pivot | > pivot).
// A random pivot defuses sorted input; the "= pivot" block defuses all-duplicate input.
// Recurse into the smaller block, loop on the larger one: the call stack stays O(log n) deep.
func quickSort(nums []int) []int {
	var sort func(lo, hi int) // sorts nums[lo..hi]
	sort = func(lo, hi int) {
		for lo < hi {
			pivot := nums[lo+rand.Intn(hi-lo+1)]
			lt, i, gt := lo, lo, hi
			for i <= gt {
				x := nums[i]
				if x < pivot {
					nums[i], nums[lt] = nums[lt], x
					lt++
					i++
				} else if x > pivot {
					nums[i], nums[gt] = nums[gt], x
					gt-- // i stays put: the cell just swapped in is unseen
				} else {
					i++
				}
			}
			// [lo, lt) < pivot, [lt, gt] = pivot, (gt, hi] > pivot
			if lt-lo < hi-gt {
				sort(lo, lt-1)
				lo = gt + 1
			} else {
				sort(gt+1, hi)
				hi = lt - 1
			}
		}
	}
	sort(0, len(nums)-1)
	return nums
}

// Approach 4: counting sort. Values only run from -50000 to 50000, so count how often each value
// appears, then write them back in order. O(n + K) with K = 100001, no comparisons at all.
func countingSort(nums []int) []int {
	const offset = 50000
	var count [2*offset + 1]int
	for _, x := range nums {
		count[x+offset]++
	}
	k := 0
	for v, c := range count {
		for ; c > 0; c-- {
			nums[k] = v - offset
			k++
		}
	}
	return nums
}
```

```java
// Approach 1: merge sort. Split in half down to 1-element ranges, then merge the two sorted halves.
// One shared buffer `buf` for every merge: O(n) extra memory, stable.
static int[] mergeSort(int[] nums) {
    mergeSortRange(nums, new int[nums.length], 0, nums.length);
    return nums;
}

static void mergeSortRange(int[] nums, int[] buf, int lo, int hi) { // sorts nums[lo..hi)
    if (hi - lo < 2) return;
    int mid = (lo + hi) >>> 1;
    mergeSortRange(nums, buf, lo, mid);
    mergeSortRange(nums, buf, mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) buf[k++] = nums[i] <= nums[j] ? nums[i++] : nums[j++]; // <= keeps it stable
    while (i < mid) buf[k++] = nums[i++];
    while (j < hi) buf[k++] = nums[j++];
    System.arraycopy(buf, lo, nums, lo, hi - lo);
}

// Approach 2: heap sort. Build a max-heap right inside the array, then repeatedly swap the top (the largest)
// to the end and sift the rest down again. O(n log n) in every case, O(1) extra memory.
static int[] heapSort(int[] nums) {
    int n = nums.length;
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(nums, i, n); // heapify O(n)
    for (int end = n - 1; end > 0; end--) {
        int t = nums[0]; nums[0] = nums[end]; nums[end] = t;
        siftDown(nums, 0, end);
    }
    return nums;
}

static void siftDown(int[] nums, int i, int size) {
    while (true) {
        int l = 2 * i + 1, r = l + 1, big = i;
        if (l < size && nums[l] > nums[big]) big = l;
        if (r < size && nums[r] > nums[big]) big = r;
        if (big == i) return;
        int t = nums[i]; nums[i] = nums[big]; nums[big] = t;
        i = big;
    }
}

// Approach 3: quicksort with a random pivot and three-way partition (< pivot | = pivot | > pivot).
// A random pivot defuses sorted input; the "= pivot" block defuses all-duplicate input.
// Recurse into the smaller block, loop on the larger one: the call stack stays O(log n) deep.
static int[] quickSort(int[] nums) {
    quickSortRange(nums, 0, nums.length - 1);
    return nums;
}

static void quickSortRange(int[] nums, int lo, int hi) { // sorts nums[lo..hi]
    while (lo < hi) {
        int pivot = nums[ThreadLocalRandom.current().nextInt(lo, hi + 1)];
        int lt = lo, i = lo, gt = hi;
        while (i <= gt) {
            int x = nums[i];
            if (x < pivot) { nums[i] = nums[lt]; nums[lt] = x; lt++; i++; }
            else if (x > pivot) { nums[i] = nums[gt]; nums[gt] = x; gt--; } // i stays put: the cell just swapped in is unseen
            else i++;
        }
        // [lo, lt) < pivot, [lt, gt] = pivot, (gt, hi] > pivot
        if (lt - lo < hi - gt) { quickSortRange(nums, lo, lt - 1); lo = gt + 1; }
        else { quickSortRange(nums, gt + 1, hi); hi = lt - 1; }
    }
}

// Approach 4: counting sort. Values only run from -50000 to 50000, so count how often each value
// appears, then write them back in order. O(n + K) with K = 100001, no comparisons at all.
static int[] countingSort(int[] nums) {
    final int OFFSET = 50000;
    int[] count = new int[2 * OFFSET + 1];
    for (int x : nums) count[x + OFFSET]++;
    int k = 0;
    for (int v = 0; v < count.length; v++) {
        for (int c = count[v]; c > 0; c--) nums[k++] = v - OFFSET;
    }
    return nums;
}
```

```js
// Approach 1: merge sort. Split in half down to 1-element ranges, then merge the two sorted halves.
// One shared buffer `buf` for every merge: O(n) extra memory, stable.
function mergeSort(nums) {
    const buf = new Array(nums.length)
    const sort = (lo, hi) => { // sorts nums[lo..hi)
        if (hi - lo < 2) return
        const mid = (lo + hi) >> 1
        sort(lo, mid)
        sort(mid, hi)
        let i = lo, j = mid, k = lo
        while (i < mid && j < hi) buf[k++] = nums[i] <= nums[j] ? nums[i++] : nums[j++] // <= keeps it stable
        while (i < mid) buf[k++] = nums[i++]
        while (j < hi) buf[k++] = nums[j++]
        for (k = lo; k < hi; k++) nums[k] = buf[k]
    }
    sort(0, nums.length)
    return nums
}

// Approach 2: heap sort. Build a max-heap right inside the array, then repeatedly swap the top (the largest)
// to the end and sift the rest down again. O(n log n) in every case, O(1) extra memory.
function heapSort(nums) {
    const n = nums.length
    const siftDown = (i, size) => {
        while (true) {
            const l = 2 * i + 1, r = l + 1
            let big = i
            if (l < size && nums[l] > nums[big]) big = l
            if (r < size && nums[r] > nums[big]) big = r
            if (big === i) return
            ;[nums[i], nums[big]] = [nums[big], nums[i]]
            i = big
        }
    }
    for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(i, n) // heapify O(n)
    for (let end = n - 1; end > 0; end--) {
        ;[nums[0], nums[end]] = [nums[end], nums[0]]
        siftDown(0, end)
    }
    return nums
}

// Approach 3: quicksort with a random pivot and three-way partition (< pivot | = pivot | > pivot).
// A random pivot defuses sorted input; the "= pivot" block defuses all-duplicate input.
// Recurse into the smaller block, loop on the larger one: the call stack stays O(log n) deep.
function quickSort(nums) {
    const sort = (lo, hi) => { // sorts nums[lo..hi]
        while (lo < hi) {
            const pivot = nums[lo + Math.floor(Math.random() * (hi - lo + 1))]
            let lt = lo, i = lo, gt = hi
            while (i <= gt) {
                const x = nums[i]
                if (x < pivot) { nums[i] = nums[lt]; nums[lt] = x; lt++; i++ }
                else if (x > pivot) { nums[i] = nums[gt]; nums[gt] = x; gt-- } // i stays put: the cell just swapped in is unseen
                else i++
            }
            // [lo, lt) < pivot, [lt, gt] = pivot, (gt, hi] > pivot
            if (lt - lo < hi - gt) { sort(lo, lt - 1); lo = gt + 1 }
            else { sort(gt + 1, hi); hi = lt - 1 }
        }
    }
    sort(0, nums.length - 1)
    return nums
}

// Approach 4: counting sort. Values only run from -50000 to 50000, so count how often each value
// appears, then write them back in order. O(n + K) with K = 100001, no comparisons at all.
function countingSort(nums) {
    const OFFSET = 50000
    const count = new Int32Array(2 * OFFSET + 1)
    for (const x of nums) count[x + OFFSET]++
    let k = 0
    for (let v = 0; v < count.length; v++) {
        for (let c = count[v]; c > 0; c--) nums[k++] = v - OFFSET
    }
    return nums
}
```

```php
<?php
// Approach 1: merge sort. Split in half down to 1-element ranges, then merge the two sorted halves.
// One shared buffer $buf for every merge: O(n) extra memory, stable.
function mergeSort(array $nums): array {
    $buf = $nums;
    mergeSortRange($nums, $buf, 0, count($nums));
    return $nums;
}

function mergeSortRange(array &$nums, array &$buf, int $lo, int $hi): void { // sorts nums[lo..hi)
    if ($hi - $lo < 2) return;
    $mid = intdiv($lo + $hi, 2);
    mergeSortRange($nums, $buf, $lo, $mid);
    mergeSortRange($nums, $buf, $mid, $hi);
    $i = $lo; $j = $mid; $k = $lo;
    while ($i < $mid && $j < $hi) $buf[$k++] = $nums[$i] <= $nums[$j] ? $nums[$i++] : $nums[$j++]; // <= keeps it stable
    while ($i < $mid) $buf[$k++] = $nums[$i++];
    while ($j < $hi) $buf[$k++] = $nums[$j++];
    for ($k = $lo; $k < $hi; $k++) $nums[$k] = $buf[$k];
}

// Approach 2: heap sort. Build a max-heap right inside the array, then repeatedly swap the top (the largest)
// to the end and sift the rest down again. O(n log n) in every case, O(1) extra memory.
function heapSort(array $nums): array {
    $n = count($nums);
    for ($i = intdiv($n, 2) - 1; $i >= 0; $i--) siftDown($nums, $i, $n); // heapify O(n)
    for ($end = $n - 1; $end > 0; $end--) {
        [$nums[0], $nums[$end]] = [$nums[$end], $nums[0]];
        siftDown($nums, 0, $end);
    }
    return $nums;
}

function siftDown(array &$nums, int $i, int $size): void {
    while (true) {
        $l = 2 * $i + 1; $r = $l + 1; $big = $i;
        if ($l < $size && $nums[$l] > $nums[$big]) $big = $l;
        if ($r < $size && $nums[$r] > $nums[$big]) $big = $r;
        if ($big === $i) return;
        [$nums[$i], $nums[$big]] = [$nums[$big], $nums[$i]];
        $i = $big;
    }
}

// Approach 3: quicksort with a random pivot and three-way partition (< pivot | = pivot | > pivot).
// A random pivot defuses sorted input; the "= pivot" block defuses all-duplicate input.
// Recurse into the smaller block, loop on the larger one: the call stack stays O(log n) deep.
function quickSort(array $nums): array {
    quickSortRange($nums, 0, count($nums) - 1);
    return $nums;
}

function quickSortRange(array &$nums, int $lo, int $hi): void { // sorts nums[lo..hi]
    while ($lo < $hi) {
        $pivot = $nums[random_int($lo, $hi)];
        $lt = $lo; $i = $lo; $gt = $hi;
        while ($i <= $gt) {
            $x = $nums[$i];
            if ($x < $pivot) { $nums[$i] = $nums[$lt]; $nums[$lt] = $x; $lt++; $i++; }
            elseif ($x > $pivot) { $nums[$i] = $nums[$gt]; $nums[$gt] = $x; $gt--; } // i stays put: the cell just swapped in is unseen
            else $i++;
        }
        // [lo, lt) < pivot, [lt, gt] = pivot, (gt, hi] > pivot
        if ($lt - $lo < $hi - $gt) { quickSortRange($nums, $lo, $lt - 1); $lo = $gt + 1; }
        else { quickSortRange($nums, $gt + 1, $hi); $hi = $lt - 1; }
    }
}

// Approach 4: counting sort. Values only run from -50000 to 50000, so count how often each value
// appears, then write them back in order. O(n + K) with K = 100001, no comparisons at all.
function countingSort(array $nums): array {
    $OFFSET = 50000;
    $count = array_fill(0, 2 * $OFFSET + 1, 0);
    foreach ($nums as $x) $count[$x + $OFFSET]++;
    $k = 0;
    foreach ($count as $v => $c) {
        for (; $c > 0; $c--) $nums[$k++] = $v - $OFFSET;
    }
    return $nums;
}
```

```rust
use std::time::{SystemTime, UNIX_EPOCH};

// Approach 1: merge sort. Split in half down to 1-element ranges, then merge the two sorted halves.
// One shared buffer `buf` for every merge: O(n) extra memory, stable.
fn merge_sort(mut nums: Vec<i32>) -> Vec<i32> {
    fn sort(nums: &mut [i32], buf: &mut [i32]) {
        let n = nums.len();
        if n < 2 {
            return;
        }
        let mid = n / 2;
        sort(&mut nums[..mid], &mut buf[..mid]);
        sort(&mut nums[mid..], &mut buf[mid..]);
        let (mut i, mut j, mut k) = (0, mid, 0);
        while i < mid && j < n {
            if nums[i] <= nums[j] { // <= keeps it stable
                buf[k] = nums[i];
                i += 1;
            } else {
                buf[k] = nums[j];
                j += 1;
            }
            k += 1;
        }
        buf[k..k + mid - i].copy_from_slice(&nums[i..mid]);
        k += mid - i;
        buf[k..k + n - j].copy_from_slice(&nums[j..n]);
        nums.copy_from_slice(&buf[..n]);
    }
    let mut buf = vec![0; nums.len()];
    sort(&mut nums, &mut buf);
    nums
}

// Approach 2: heap sort. Build a max-heap right inside the array, then repeatedly swap the top (the largest)
// to the end and sift the rest down again. O(n log n) in every case, O(1) extra memory.
fn heap_sort(mut nums: Vec<i32>) -> Vec<i32> {
    fn sift_down(nums: &mut [i32], mut i: usize, size: usize) {
        loop {
            let (l, r) = (2 * i + 1, 2 * i + 2);
            let mut big = i;
            if l < size && nums[l] > nums[big] {
                big = l;
            }
            if r < size && nums[r] > nums[big] {
                big = r;
            }
            if big == i {
                return;
            }
            nums.swap(i, big);
            i = big;
        }
    }
    let n = nums.len();
    for i in (0..n / 2).rev() { // heapify O(n)
        sift_down(&mut nums, i, n);
    }
    for end in (1..n).rev() {
        nums.swap(0, end);
        sift_down(&mut nums, 0, end);
    }
    nums
}

// Approach 3: quicksort with a random pivot and three-way partition (< pivot | = pivot | > pivot).
// A random pivot defuses sorted input; the "= pivot" block defuses all-duplicate input.
// Recurse into the smaller block, loop on the larger one: the call stack stays O(log n) deep.
// Rust's standard library has no random generator, so this uses a hand-written xorshift.
fn quick_sort(mut nums: Vec<i32>) -> Vec<i32> {
    fn sort(nums: &mut [i32], rng: &mut u64) {
        let mut s = nums; // the block being sorted, shrinks every round
        while s.len() > 1 {
            *rng ^= *rng << 13;
            *rng ^= *rng >> 7;
            *rng ^= *rng << 17;
            let pivot = s[(*rng % s.len() as u64) as usize];
            let (mut lt, mut i, mut gt) = (0usize, 0usize, s.len()); // gt is an open bound: (gt-1) is the last unseen cell
            while i < gt {
                if s[i] < pivot {
                    s.swap(i, lt);
                    lt += 1;
                    i += 1;
                } else if s[i] > pivot {
                    gt -= 1;
                    s.swap(i, gt); // i stays put: the cell just swapped in is unseen
                } else {
                    i += 1;
                }
            }
            // [0, lt) < pivot, [lt, gt) = pivot, [gt, len) > pivot
            let (left, rest) = s.split_at_mut(lt);
            let right = &mut rest[gt - lt..];
            if left.len() < right.len() {
                sort(left, rng);
                s = right;
            } else {
                sort(right, rng);
                s = left;
            }
        }
    }
    let mut rng = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos() as u64 | 1;
    sort(&mut nums, &mut rng);
    nums
}

// Approach 4: counting sort. Values only run from -50000 to 50000, so count how often each value
// appears, then write them back in order. O(n + K) with K = 100001, no comparisons at all.
fn counting_sort(mut nums: Vec<i32>) -> Vec<i32> {
    const OFFSET: i32 = 50000;
    let mut count = vec![0usize; (2 * OFFSET + 1) as usize];
    for &x in &nums {
        count[(x + OFFSET) as usize] += 1;
    }
    let mut k = 0;
    for (v, &c) in count.iter().enumerate() {
        for _ in 0..c {
            nums[k] = v as i32 - OFFSET;
            k += 1;
        }
    }
    nums
}
```

Each file checks 9 cases. Eight fixed cases cover one element, two elements, all duplicates, a sorted array, a reversed array and both extremes ±50,000. The ninth case generates 300 random arrays with the same Park-Miller generator in every language and requires all four approaches to match the built-in sort (used only for checking). The result in all seven languages:

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The Python version also tries fixed-pivot quicksort on 5000 sorted numbers, to show the recursion trap:

```text
fixed pivot, n=5000 sorted: RecursionError (limit 1000)
random three-way pivot, n=5000 sorted: finished
9/9 cases passed
```

## Misconceptions and common traps

- **"Quicksort is always the fastest."** Only when the pivot splits evenly. With a fixed pivot, a sorted array needs 12.5 million comparisons at n = 5000 instead of about 70 thousand.
- **A random pivot is enough.** No: on an all-duplicate array, two-way partitioning is still O(n²) whatever the pivot. The table above shows exactly 12,497,500 comparisons.
- **Advancing `i` after a swap with `gt`.** The number swapped in has not been examined; advancing `i` skips it and the array comes out wrong.
- **Merge sort allocating a new array per merge.** Still O(n log n), but total allocation is O(n log n) and noticeably slower. Allocate a single `buf`.
- **Using `<` instead of `<=` when merging.** The output is still sorted, but stability is lost: two equal numbers can swap order.
- **Heapifying from the front of the array.** Sifting from cell 0 forward is wrong, because when you sift a node, both of its subtrees must already be heaps. Go from `n/2 − 1` back to 0.
- **Python: deep recursion.** The default limit is 1000 levels. Fixed-pivot quicksort on 5000 sorted numbers raises `RecursionError`. Raising `sys.setrecursionlimit` only hides the problem; recursing into the smaller block fixes the root cause.
- **JavaScript: `sort()` without a comparison function.** The built-in sort compares as strings, so `[10, 9, -1]` becomes `[-1, 10, 9]`. This problem bans the built-in sort, but the test harness still uses it as the reference, so it must pass `(a, b) => a - b`.
- **Java: `(lo + hi) / 2` overflowing.** With n ≤ 5 · 10⁴ it cannot overflow, but the good habit is `(lo + hi) >>> 1`.
- **Go: recursive closures.** You have to declare `var sort func(lo, hi int)` first and assign it afterwards, because a closure cannot call itself while it is being defined.
- **PHP: arrays are passed by value.** Helper functions must take `array &$nums`, or they edit a copy and the original array stays the same.
- **Rust: no random generator in the standard library.** The Rust version uses a hand-written xorshift. And to recurse into one block while keeping the other, it splits the slice with `split_at_mut`, because the borrow checker will not allow two `&mut` references into the same slice.

## Self-check questions

> [!question]- Why does heapify cost only O(n) and not O(n log n)?
> A node at height h sinks at most h steps. About n/2 nodes are at height 0, n/4 at height 1, n/8 at height 2… The total n · (0/2 + 1/4 + 2/8 + …) is bounded by n, so heapify is O(n).

> [!question]- An array of n 7s. How many comparisons do random-pivot two-way and three-way quicksort make?
> Two-way: each split removes only one element, n(n − 1)/2 in total. Three-way: the first pass puts the whole array into the "equal" block, and n − 1 comparisons finish the job.

> [!question]- Why does recursing into the smaller block keep the call stack at most log₂ n deep?
> The smaller block is at most half the range being sorted. So each new recursion level handles a range no more than half of the level above, and that halving can only happen log₂ n times. The larger block is handled by the loop at the same level, so it adds no depth.

> [!question]- If values ranged from −10⁹ to 10⁹, would counting sort still work?
> No: the count array would need 2 · 10⁹ + 1 cells. You could compress the values (keep only those that appear), but that means sorting those values, which brings you back to comparison sorting. Radix sort on groups of bits is another way out.

> [!question]- The problem asks for the smallest extra memory. Which approach, and what is the trade-off?
> Heap sort: O(1) extra memory, O(n log n) in every case. In exchange it is not stable and is usually a bit slower than quicksort, because it jumps across the array.

## References

- [LeetCode 912: Sort an Array](https://leetcode.com/problems/sort-an-array/)
- [Sedgewick and Wayne, Algorithms 4th ed., section 2.3 Quicksort](https://algs4.cs.princeton.edu/23quicksort/), including Dijkstra's three-way partitioning
- [Sedgewick and Wayne, section 2.2 Mergesort](https://algs4.cs.princeton.edu/22mergesort/)
- [Sedgewick and Wayne, section 2.4 Priority Queues](https://algs4.cs.princeton.edu/24pq/), including heap sort
