---
title: "Frequency Stacks"
description: "One stack per frequency f, holding elements in the order they reached frequency f; popping from the highest stack gives the most frequent element, and on a tie the one closest to the top."
tags: [algorithms, neetcode, stack, design]
type: note
region: Algorithms Region
lang: en
---

**Frequency stacks** use `freq[x]` (how many times x currently appears) and `groups[f]` (a stack of elements in the order they reached frequency f). `push(x)` raises `freq[x]` to f and puts x on `groups[f]`, so an element pushed three times is in three stacks. `pop()` takes the top of `groups[maxFreq]` and decrements `freq`; if that stack is now empty, `maxFreq` drops by exactly 1. I used to think you had to remove the element from the lower stacks. It turns out the copies in lower stacks are exactly the right information for later pops, so every operation is O(1). Unlike the [[en/concepts/frequency-buckets|Frequency Buckets]] of LFU Cache, no element ever moves between stacks here.

I use it for [[en/problems/maximum-frequency-stack|Maximum Frequency Stack]]. Read more in [[en/posts/2026-12-11-neetcode-stack-queue-design|station 10: Stack and Queue Design]].
