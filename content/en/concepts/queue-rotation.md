---
title: "Queue Rotation"
description: "A stack built from one queue: after each add, take the n − 1 elements off the front and add them back at the back, so the new element reaches the front."
tags: [algorithms, neetcode, stack, queue, design]
type: note
region: Algorithms Region
lang: en
---

**Queue rotation** keeps the invariant "the front of the queue is the top of the stack" using only queue operations. Add x at the back, then repeat n − 1 times: take the front element and add it back at the back. The whole queue turns once, x reaches the front, and the other elements keep their order. `push` costs O(n), `pop` and `top` are O(1); or the other way around, `push` in O(1) and `pop` rotates to reach the last element. Unlike a [[en/concepts/two-stack-queue|two-stack queue]], this direction has no amortized trick: passing through a queue keeps the order instead of reversing it, so one rotation leaves nothing useful for the next.

I use it for [[en/problems/implement-stack-using-queues|Implement Stack using Queues]]. Read more in [[en/posts/2026-12-11-neetcode-stack-queue-design|station 10: Stack and Queue Design]].
