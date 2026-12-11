---
title: "Subset Bitmask DP"
description: "Use the set of items already used, written as an n-bit bitmask, as the DP state: 2ⁿ states, each trying n items, O(n · 2ⁿ)."
tags: [algorithms, neetcode, bitmask, dp]
type: note
region: Algorithms Region
lang: en
---

**Subset bitmask DP** fits when n is small (about ≤ 20) and everything worth remembering follows from the set already used. In the k-equal-sum split, filling one bucket at a time until it is full means the load of the bucket being filled always equals the sum of the items in the mask modulo `target`, so `dp[mask]` only needs to record that load, or −1 if the mask is unreachable. From a reachable mask, add an unused item i when the load plus the item stays within `target`; the answer is `dp[2ⁿ − 1] == 0`. Unlike pruned backtracking, its running time does not depend on the input. See also [[en/concepts/bitmask|Bitmask]].

I use it for [[en/problems/partition-to-k-equal-sum-subsets|Partition to K Equal Sum Subsets]] and [[en/problems/matchsticks-to-square|Matchsticks to Square]]. Read more in [[en/posts/2026-12-11-neetcode-bucket-backtracking|station 9: Backtracking with Buckets]].
