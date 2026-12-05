---
title: "Four-Square Theorem"
description: "Every natural number is a sum of at most four perfect squares; the numbers that need exactly four have the form 4ᵃ(8b + 7)."
tags: [algorithms, math, neetcode]
type: note
region: Algorithms Region
lang: en
---

Lagrange proved in 1770 that every natural number is a sum of four perfect squares, zero allowed. Legendre added that a number is a sum of three squares exactly when it is not of the form `4ᵃ(8b + 7)`. Together they turn "how few perfect squares" into a few checks: 1, then 4, then 2, and otherwise 3.

I use it in [[en/problems/perfect-squares|Perfect Squares]], part of [[en/posts/2026-11-27-neetcode-knapsack|DP-03]].
