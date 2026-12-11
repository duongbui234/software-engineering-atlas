---
title: "Bucket Filling"
description: "Split n items into k buckets with the same target by letting each item in turn pick a bucket with room, go deeper, and come back out at a dead end."
tags: [algorithms, neetcode, backtracking]
type: note
region: Algorithms Region
lang: en
---

**Bucket filling** is the backtracking template for splitting problems: keep k loads; item i tries each bucket where `load + item ≤ target`, recurses on item i + 1, and is taken back out on failure. Once every item is placed with no bucket over the target, every bucket is full, since the total is k · `target`. The tree has up to kⁿ leaves, so it only works together with pruning: [[en/concepts/largest-first-ordering|largest-first ordering]], [[en/concepts/empty-bucket-pruning|empty bucket pruning]] and skipping buckets with the same load. Filling one bucket at a time until it is full leads to [[en/concepts/subset-bitmask-dp|subset bitmask DP]].

I use it for [[en/problems/partition-to-k-equal-sum-subsets|Partition to K Equal Sum Subsets]] and [[en/problems/matchsticks-to-square|Matchsticks to Square]]. Read more in [[en/posts/2026-12-11-neetcode-bucket-backtracking|station 9: Backtracking with Buckets]].
