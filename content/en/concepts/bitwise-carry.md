---
title: "Bitwise Carry"
description: "Add two words with XOR for the partial sum and a shifted AND for the carry."
tags: [algorithms, bits]
type: note
region: Algorithms Region
lang: en
---

I use `a ^ b` for the sum without carries and `(a & b) << 1` to move each column containing two set bits into the next position. Repeat until the carry is zero. In a W-bit word, each iteration moves the lowest set bit of the remaining carry up by at least one position, giving at most W iterations.

Read more in [[en/posts/2026-12-01-neetcode-bit-manipulation|Bit Manipulation]].

On long bit arrays the XOR/AND loop takes up to n + 1 rounds when the carry ripples far: [[en/problems/add-binary|Add Binary]].
