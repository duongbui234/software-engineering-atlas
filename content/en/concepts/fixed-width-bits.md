---
title: "Fixed-Width Bits"
description: "Keep a fixed number of bit positions and choose a signed or unsigned interpretation."
tags: [algorithms, bits]
type: note
region: Algorithms Region
lang: en
---

A 32-bit word has exactly 32 positions. I need its leading zeros when moving positions, as in [[en/problems/reverse-bits|Reverse Bits]]. The pattern `0x80000000` stays the same under either interpretation. It reads as 2³¹ unsigned and −2³¹ in signed two’s complement.

Read more in [[en/posts/2026-12-01-neetcode-bit-manipulation|Bit Manipulation]].

In [[en/problems/minimum-array-end|Minimum Array End]] the answer exceeds 32 bits, so JavaScript bitwise operators on `number` truncate it; use `BigInt`.
