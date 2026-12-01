---
title: "Digit-Square Cycle"
description: "Detect a cycle in repeated sums of squared digits."
tags: ["algorithms"]
type: note
region: Algorithms Region
lang: en
---

Each number determines its successor through the sum of its squared digits. A positive 32-bit integer reaches a value of at most 810 after one step, so the sequence stays within a finite range and eventually repeats. I can record seen values or look for a collision between walkers that advance one and two steps per round. A meeting at 1 means success because 1 maps to itself.

Read more in [[en/posts/2026-12-01-neetcode-arithmetic|Arithmetic]].
