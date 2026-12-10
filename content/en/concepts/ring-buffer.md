---
title: "Ring Buffer"
description: "A queue on a fixed array of k slots: elements stay put, the front index wraps around with the remainder operator, and every operation is O(1)."
tags: [algorithms, neetcode, queue, design]
type: note
region: Algorithms Region
lang: en
---

A **ring buffer** (circular buffer) treats the slot after the last one as slot 0. I remember `head` (the slot of the front) and `count` (how many elements): adding writes to slot `(head + count) % k`, removing sets `head = (head + 1) % k`, and the rear sits in slot `(head + count − 1) % k`. No element ever moves, so every operation is O(1) worst case. The classic trap: remembering only `head` and `tail` gives an empty queue and a full one the same `head == tail`; you need `count`, one slot left empty, or a flag. Rust's `VecDeque` is a growable ring buffer.

I use it for [[en/problems/design-circular-queue|Design Circular Queue]]. Read more in [[en/posts/2026-12-11-neetcode-stack-queue-design|station 10: Stack and Queue Design]].
