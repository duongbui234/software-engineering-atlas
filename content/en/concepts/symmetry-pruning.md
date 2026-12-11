---
title: "Symmetry Pruning"
description: "When a mirror or rotation turns solutions into solutions, search only part of the space and infer the rest."
tags: [algorithms, neetcode, backtracking]
type: note
region: Algorithms Region
lang: en
---

If a transformation (a mirror, a rotation) always turns a solution into a solution and pairs them one to one, I only need to count half and double it. The easy mistake is the solutions that **coincide with their own image**: they have no partner, so they must be counted once on their own. In the n-queens problem, mirroring across the vertical axis pairs a first-row queen in column c with column n − 1 − c; when n is odd, the middle column mirrors onto itself. Using all 8 symmetries of the board does not divide evenly by 8, because some solutions coincide with their own rotation.

Read more on the [[en/problems/n-queens-ii|N-Queens II]] page and in the [[en/posts/2026-11-28-neetcode-permutations-search|MISC-02]] post.

Empty buckets are identical, so when splitting items into buckets only the first empty bucket is tried: [[en/concepts/empty-bucket-pruning|Empty Bucket Pruning]], in [[en/posts/2026-12-11-neetcode-bucket-backtracking|station 9: Backtracking with Buckets]].
