---
title: "Earliest End First"
description: "To keep the most pairwise disjoint intervals, sort by end and accept each interval that starts after the end of the last accepted one."
tags: [algorithms, neetcode, intervals]
type: note
region: Algorithms Region
lang: en
---

The interval that ends first leaves the most room for the rest. Exchange argument: take any optimal solution and swap its first interval for the one that ends earliest; the new one ends no later, so it clashes with none of the later ones and the count stays the same. Repeating this on the rest yields exactly the [[en/concepts/greedy-choice|greedy]] solution. Sorting by start or keeping the shortest interval both have counter-examples, for instance `[1, 10]` starts first but blocks both `[2, 3]` and `[4, 5]`.

Read more in [[en/posts/2026-11-28-neetcode-intervals|MISC-05]].
