---
title: "Vertical Scanning"
description: "Stack the strings as rows and read column by column from the left, stopping at the first column where a string has run out or holds a different character."
tags: [algorithms, neetcode, strings]
type: note
region: Algorithms Region
lang: en
---

**Vertical scanning** finds the longest common prefix by comparing character c of every string with the first string before moving to column c + 1. It stops at the first mismatch, or when the shortest string runs out, so it makes at most n × (length of the shortest string) comparisons, that is O(S) where S is the total number of characters, with no extra memory. Its edge over [[en/concepts/horizontal-scanning|horizontal scanning]] is that the mismatch is read early: 1000 strings of length 1000 whose last string differs at the first character cost 999 comparisons instead of 998,001.

I use it for [[en/problems/longest-common-prefix|Longest Common Prefix]]. Read more in [[en/posts/2026-12-11-neetcode-array-string-scans|station 11: Array and String Scans]].
