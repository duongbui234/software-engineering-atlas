---
title: "Digit Decomposition"
description: "Split a decimal integer using quotient and remainder to process one digit at a time."
tags: ["algorithms"]
type: note
region: Algorithms Region
lang: en
---

I take the last digit as the remainder modulo 10, then drop that digit with a quotient truncated toward zero. Starting with 274, one step extracts 4 and leaves 27. To retain the sign as in Reverse Integer, use a remainder with the same sign as the current number, while preserving `n = 10 × quotient + digit`.

Read more in [[en/posts/2026-12-01-neetcode-arithmetic|Arithmetic]].

Base 26 with no zero digit: [[en/problems/excel-sheet-column-title|Excel Sheet Column Title]].
