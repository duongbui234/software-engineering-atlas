---
title: "Bit Count Recurrence"
description: "Compute a bit count from the already-known count for a smaller pattern."
tags: [algorithms, bits]
type: note
region: Algorithms Region
lang: en
---

In [[en/problems/counting-bits|Counting Bits]], I fill the table in increasing order. For each `i > 0`, the entry at `i >> 1` is already available, so I add the lowest bit of `i`. Another formula looks up the index after [[en/concepts/clear-lowest-set-bit|clearing the lowest set bit]] and adds one.

Read more in [[en/posts/2026-12-01-neetcode-bit-manipulation|Bit Manipulation]].
