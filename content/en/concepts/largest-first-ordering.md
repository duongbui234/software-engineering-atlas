---
title: "Largest-First Ordering"
description: "Sort the items in decreasing order before backtracking over buckets, so the hardest items to place are tried near the root and dead ends show up early."
tags: [algorithms, neetcode, backtracking]
type: note
region: Algorithms Region
lang: en
---

**Largest-first ordering** does not change the answer, only the order of attempts. Large items fit in few buckets, so placing them at the top levels keeps the tree narrow from the root; small, flexible items go last and fill the gaps. Placing small items first makes the tree bushy near the top, and failures only show up deep down. On a 12-number input that cannot be split into 4 groups, sorting alone takes the node count from 447,777 down to 18,713. In JavaScript, remember to pass a comparator: the default `sort()` compares as strings.

I use it for [[en/problems/partition-to-k-equal-sum-subsets|Partition to K Equal Sum Subsets]] and [[en/problems/matchsticks-to-square|Matchsticks to Square]]. Read more in [[en/posts/2026-12-11-neetcode-bucket-backtracking|station 9: Backtracking with Buckets]].
