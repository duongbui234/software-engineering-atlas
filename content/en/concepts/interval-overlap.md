---
title: "Interval Overlap"
description: "Two closed intervals [a, b] and [c, d] overlap if and only if a ≤ d and c ≤ b; after sorting by start, only one side needs checking."
tags: [algorithms, neetcode, intervals]
type: note
region: Algorithms Region
lang: en
---

Two intervals are disjoint only when one lies entirely to the left of the other: `b < c` or `d < a`. Negating that gives the overlap condition `a ≤ d` and `c ≤ b`. Once sorted by start so that `a ≤ c`, the side `a ≤ d` always holds, and the only question is `c ≤ b`: does the new interval start before the one I hold ends? Whether it is `≤` or `<` depends on the convention: closed intervals `[1, 4]` and `[4, 5]` touch and overlap, while [[en/concepts/half-open-interval|half-open intervals]] such as meeting times do not.

Read more in [[en/posts/2026-11-28-neetcode-intervals|MISC-05]].
