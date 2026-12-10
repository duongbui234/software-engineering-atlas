---
title: "Index Mapping"
description: "Answer “which input slot does output slot j come from” first, then write straight into the right slot instead of appending or inserting step by step."
tags: [algorithms, neetcode, arrays]
type: note
region: Algorithms Region
lang: en
---

**Index mapping** writes the relation between output indices and input indices as a formula. For Concatenation of Array, output slot j is `nums[j % n]`; seen from the input, `nums[i]` goes to slots i and i + n. Once there is a formula, the loop just writes each slot in one pass, and since the output size is known up front it can be [[en/concepts/preallocation|preallocated]]. The same idea shows up in array rotation (slot `(i + k) % n`) and in a [[en/concepts/ring-buffer|ring buffer]].

I use it for [[en/problems/concatenation-of-array|Concatenation of Array]]. Read more in [[en/posts/2026-12-11-neetcode-array-string-scans|station 11: Array and String Scans]].
