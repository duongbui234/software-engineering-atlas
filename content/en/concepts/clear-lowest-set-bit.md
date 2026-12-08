---
title: "Clear Lowest Set Bit"
description: "AND a positive integer with its predecessor to clear exactly its lowest set bit."
tags: [algorithms, bits]
type: note
region: Algorithms Region
lang: en
---

For positive `x`, subtracting one clears its lowest set bit and sets the trailing zeros. AND with `x` preserves the bits on the left and clears the original lowest set bit and all lower bits. I can repeat this to count set bits, as in [[en/problems/number-of-1-bits|Number of 1 Bits]].

Read more in [[en/posts/2026-12-01-neetcode-bit-manipulation|Bit Manipulation]].

[[en/problems/bitwise-and-of-numbers-range|Bitwise AND of Numbers Range]] repeats it on `right` to reduce it to the common bit prefix.
