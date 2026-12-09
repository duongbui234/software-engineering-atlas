---
title: "Reversal Rotation"
description: "Rotate an array right by k steps with three in-place reversals: reverse the whole array, reverse the first k elements, reverse the rest."
tags: [algorithms, arrays]
type: note
region: Algorithms Region
lang: en
---

Rotating `[1,2,3,4,5,6,7]` right by 3 gives `[5,6,7,1,2,3,4]`: the tail B = `[5,6,7]` moves to the front and the head A = `[1,2,3,4]` moves behind it. **Rotation by reversal** rests on one identity: reversing the whole sequence AB gives `rev(B) rev(A)`, and reversing each block on its own turns it back the right way round, which yields BA. That is three reversals with each element swapped about twice, so O(n) time and O(1) extra memory, unlike copying into a new array (O(n) memory) or rotating one step at a time (O(n·k)).

Two traps: take `k %= n` first, because rotating by n changes nothing and `k > n` sends indices past the end; and the direction decides which reversal comes first. To rotate left by k, reverse the blocks `[0, k)` and `[k, n)` first and the whole array last. The same idea reverses the order of words in a sentence: reverse the whole sentence, then reverse each word back.

Read more in [[en/posts/2026-12-09-neetcode-in-place-sorting|Sorting and In-place Rearrangement]] and [[en/problems/rotate-array|Rotate Array]].
