---
title: "Difference Array"
description: "An array that records only where values change: add v to a whole range [l, r) with two writes, diff[l] += v and diff[r] −= v, then take one running sum to get the value at every position."
tags: [algorithms, neetcode, prefix-sum]
type: note
region: Algorithms Region
lang: en
---

I used to think adding v to a whole range meant visiting every cell in it. It turns out you only need to record **where things change**: `diff[l] += v` at the start of the range and `diff[r] −= v` right after its end (a half-open range `[l, r)`). Once every range is written, one left-to-right running sum over `diff` gives the value at each position, because `+v` and `−v` cancel from `r` onward. A difference array is the inverse of a [[en/concepts/prefix-sum|Prefix Sum]]: the prefix sum of the difference array is the original array. The cost is O(number of ranges + array length), so it fits when positions are small and dense. When positions are large or sparse (up to 10⁹), use a [[en/concepts/sweep-line|Sweep Line]] over sorted events instead.

Read more in [[en/problems/car-pooling|Car Pooling]], on [[en/posts/2026-11-28-neetcode-intervals|station MISC-05]].
