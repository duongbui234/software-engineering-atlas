---
title: "Overflow Guard"
description: "Check the operands against a bound before an operation on a fixed-width number type."
tags: ["algorithms"]
type: note
region: Algorithms Region
lang: en
---

I turn “the result still fits” into a comparison on the current operands. For example, before calculating `r × 10 + digit` in Reverse Integer, compare `r` with the bounds ±214748364. At equality, also check the digit against 7 at the positive bound or −8 at the negative bound.

Read more in [[en/posts/2026-12-01-neetcode-arithmetic|Arithmetic]].
