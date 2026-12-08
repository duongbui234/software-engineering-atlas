---
title: "Circular Subarray"
description: "A contiguous segment of a circular array either sits inside the array or is the complement of a middle segment, so its best sum is the array total minus the smallest segment."
tags: [algorithms, neetcode, greedy]
type: note
region: Algorithms Region
lang: en
---

In a circular array, the element after `nums[n − 1]` is `nums[0]`. A contiguous segment of length at most n either does not cross the edge, or crosses it and consists of a suffix joined to a prefix. In the second case the elements left out form a contiguous segment in the middle, so the wrapping segment's sum is `total` minus the sum of the skipped segment. The largest wrapping segment comes from the smallest contiguous segment, found by [[en/concepts/kadane-algorithm|Kadane]] with `min` in place of `max`. The trap: when every number is negative, the skipped segment is the whole array and what is left is the empty segment.

I use it in [[en/problems/maximum-sum-circular-subarray|Maximum Sum Circular Subarray]]. Read more in [[en/posts/2026-11-28-neetcode-greedy-array|MISC-03]].
