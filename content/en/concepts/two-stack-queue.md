---
title: "Two-Stack Queue"
description: "A queue built from two stacks: new elements go into inbox, and only when outbox is empty is all of inbox poured over, so every operation is amortized O(1)."
tags: [algorithms, neetcode, stack, queue, design]
type: note
region: Algorithms Region
lang: en
---

A **two-stack queue** keeps two [[en/concepts/stack|stacks]]: `inbox` takes every new element, and `outbox` holds elements in exit order, with the front of the queue on top of `outbox`. When `pop` or `peek` finds `outbox` empty, I pour all of `inbox` over; pouring reverses the order, so the earliest element ends up on top. I used to think you had to pour over and back on every operation. It turns out pouring only when `outbox` is empty is enough, and pouring while `outbox` still has elements breaks the order. Each element moves exactly once, so one `pop` can cost O(n) but n operations cost only O(n): [[en/concepts/amortized-o1|amortized O(1)]].

I use it for [[en/problems/implement-queue-using-stacks|Implement Queue using Stacks]]. Read more in [[en/posts/2026-12-11-neetcode-stack-queue-design|station 10: Stack and Queue Design]].
