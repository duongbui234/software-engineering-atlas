---
title: "Preallocation"
description: "When the output size is known up front, request the memory once instead of letting a dynamic array reallocate several times."
tags: [algorithms, neetcode, arrays]
type: note
region: Algorithms Region
lang: en
---

**Preallocation** creates the output array at full size from the start (`new Array(2 * n)`, `make([]int, 2*n)`, `[0] * (2 * n)`, `vec![0; 2 * n]`) and writes each slot by [[en/concepts/index-mapping|index mapping]]. Appending to a dynamic array costs only [[en/concepts/amortized-o1|amortized O(1)]] per push, so preallocation does not change the complexity class; it removes the reallocations and copies, and states in the code that the size is known. When the size is not known in advance, let the dynamic array grow.

I use it for [[en/problems/concatenation-of-array|Concatenation of Array]]. Read more in [[en/posts/2026-12-11-neetcode-array-string-scans|station 11: Array and String Scans]].
