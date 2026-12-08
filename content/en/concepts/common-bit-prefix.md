---
title: "Common Bit Prefix"
description: "The AND of every number in a range keeps only the leading bits both endpoints share; from the first differing bit down, everything becomes 0."
tags: [algorithms, bits]
type: note
region: Algorithms Region
lang: en
---

Counting from `left` up to `right`, the leading bits the two numbers share never change. From the highest bit where they differ downward, every column is 0 at some point, because the range contains the number with the shared prefix, that bit set and every lower bit 0. So the AND of the whole range is the **common bit prefix** followed by zeros. There are two ways to find it in at most 31 rounds: shift both numbers right until they are equal and shift back, or clear the lowest set bit of `right` until `right ≤ left`. The OR of the whole range is symmetric: the prefix stays, and the lower columns become 1.

Read more in [[en/problems/bitwise-and-of-numbers-range|Bitwise AND of Numbers Range]].
