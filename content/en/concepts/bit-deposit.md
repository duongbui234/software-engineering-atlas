---
title: "Bit Deposit"
description: "Spread the bits of a counter into the columns a mask leaves free, from the low end up, to list in order every number that contains the mask."
tags: [algorithms, bits]
type: note
region: Algorithms Region
lang: en
---

Numbers that "contain x" (every set bit of x is also set) differ only in the columns where x has 0. Treat those columns as a separate counter: writing k into them in binary, from the lowest free column up, gives the k-th smallest number containing x (counting from 0). The deposit walks the columns, and at each free one it takes the lowest bit of k and shifts k right. x86 processors have a `PDEP` instruction that does exactly this on 64 bits. Stepping also works: when `cur` contains x, the next one is `(cur + 1) | x`, but reaching the k-th one takes k steps.

Read more in [[en/problems/minimum-array-end|Minimum Array End]].
