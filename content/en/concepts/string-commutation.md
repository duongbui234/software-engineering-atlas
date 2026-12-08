---
title: "String Commutation"
description: "Two strings commute (s + t == t + s) if and only if both are the same root string repeated."
tags: [algorithms, string]
type: note
region: Algorithms Region
lang: en
---

Two strings **commute** when joining them both ways gives the same result: `s + t == t + s`. This holds if and only if there is a root string w such that s and t are both w repeated. The forward direction is easy: `w^a + w^b` and `w^b + w^a` are both `w^(a + b)`. The backward direction runs like the [[en/concepts/euclidean-algorithm|Euclidean algorithm]]: if `len(s) ≥ len(t)` then t is a prefix of s; writing `s = t + r` gives `r + t == t + r`, and the pair `(r, t)` is shorter but still commutes. Repeat until one string is empty; the other is the common root.

Consequence: the longest common divisor of two commuting strings is the prefix of length `gcd(len(s), len(t))`. Checking commutation costs O(m + n) for one join and one comparison.

Read more in [[en/problems/greatest-common-divisor-of-strings|Greatest Common Divisor of Strings]] and [[en/posts/2026-12-01-neetcode-arithmetic|Arithmetic]].

Source: M. Lothaire, *Combinatorics on Words* (1983), chapter 1, the section on commuting words.
