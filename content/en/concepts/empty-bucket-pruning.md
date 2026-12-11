---
title: "Empty Bucket Pruning"
description: "Empty buckets are identical, so an item only needs to try the first empty bucket; if it fails there, it fails in every other empty bucket."
tags: [algorithms, neetcode, backtracking]
type: note
region: Algorithms Region
lang: en
---

**Empty bucket pruning** is a form of [[en/concepts/symmetry-pruning|symmetry pruning]]. Putting item x into empty bucket 1 or empty bucket 2 gives two subtrees that differ only in bucket names, so once x has failed in an empty bucket the loop simply `break`s. As a result the non-empty buckets always sit together at the front of the array, and every bucket after the first empty one is empty too. More generally: when two buckets carry the same load, only the first one is tried. On a 12-number input that cannot be split into 4 groups, it takes the node count from 18,713 down to 782.

I use it for [[en/problems/partition-to-k-equal-sum-subsets|Partition to K Equal Sum Subsets]] and [[en/problems/matchsticks-to-square|Matchsticks to Square]]. Read more in [[en/posts/2026-12-11-neetcode-bucket-backtracking|station 9: Backtracking with Buckets]].
