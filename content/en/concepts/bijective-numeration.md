---
title: "Bijective Numeration"
description: "A number system with no zero digit: digits run from 1 to k, so splitting a number means subtracting 1 before every remainder."
tags: [algorithms, math]
type: note
region: Algorithms Region
lang: en
---

**A number system with no zero digit** (bijective base-k) writes every positive number with digits from 1 to k instead of 0 to k − 1. Excel column names are base 26 of this kind: A is 1, Z is 26, and after Z comes AA. Every positive number has exactly one spelling, and every spelling maps to exactly one number, so there is no such thing as a "leading zero" as in the usual systems.

To split a number into digits, write `n = k·q + d` with d in 1..k. `n % k` does not give d, because it gives 0 when d = k. Subtract 1 first: `n − 1 = k·q + (d − 1)`, so `(n − 1) % k` is `d − 1` and `(n − 1) / k` is q. The reverse direction keeps the familiar form: read left to right, `n = n·k + d`. There are k^L strings of length exactly L, so every shorter string comes before every string of length L.

Read more in [[en/problems/excel-sheet-column-title|Excel Sheet Column Title]] and [[en/posts/2026-12-01-neetcode-arithmetic|Arithmetic]].

Source: [Wikipedia: Bijective numeration](https://en.wikipedia.org/wiki/Bijective_numeration).
