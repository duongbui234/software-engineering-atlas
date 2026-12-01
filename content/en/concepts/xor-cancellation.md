---
title: "XOR Cancellation"
description: "XOR matching values in pairs so each pair cancels to zero."
tags: [algorithms, bits]
type: note
region: Algorithms Region
lang: en
---

I use three properties of XOR: it is commutative, it is associative, and `x ^ x = 0`. Each value with an even count contributes zero, and each value with an odd count contributes one copy. If only one value has an odd count, a running XOR holds the answer, as in [[en/problems/single-number|Single Number]].

Read more in [[en/posts/2026-12-01-neetcode-bit-manipulation|Bit Manipulation]].
