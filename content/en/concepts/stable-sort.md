---
title: "Stable Sort"
description: "A stable sorting algorithm keeps the original order of elements with equal keys; merge sort is stable, heap sort and ordinary quicksort are not."
tags: [algorithms, sorting]
type: note
region: Algorithms Region
lang: en
---

In a bare array of integers, nobody can tell when two 5s trade places. It matters once each element carries data: sort orders by time placed, then sort again by customer name, and I want each customer's orders to stay in time order. A **stable** algorithm guarantees that: two elements with equal keys come out in the order they went in.

Merge sort is stable if, when two keys are equal during the merge, it takes the element from the left half first (`<=`, not `<`). Heap sort is not stable: the step that moves the largest element to the end jumps over elements equal to it. Quicksort with in-place partitioning is not stable either. Standard libraries choose differently: Python's `sorted` and JavaScript's `Array.prototype.sort` (since ES2019) are stable; Java's `Arrays.sort` is stable on object arrays but makes no promise for primitive arrays; Go has separate `sort.Stable` and `slices.SortStableFunc`; Rust has `sort` (stable) and `sort_unstable`. The stable version usually needs O(n) extra memory, so for bare integers the unstable one is enough.

Read more in [[en/posts/2026-12-09-neetcode-in-place-sorting|Sorting and In-place Rearrangement]] and [[en/problems/sort-an-array|Sort an Array]].
