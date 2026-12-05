---
title: "Tree DP"
description: "Dynamic programming on a tree: each node returns a small state upward, built from its children's states in post-order."
tags: [algorithms, tree, dynamic-programming]
type: note
region: Algorithms Region
lang: en
---

Tree DP keeps a state at each node instead of at each cell of an array. Every node returns a small tuple to its parent, often a pair such as "best if this node is taken" and "best if this node is skipped". The parent combines its children's states in O(1), so the whole tree costs O(n) in [[en/concepts/post-order-traversal|post-order]].

I used to think [[en/concepts/memoization|memoization]] was needed to reach O(n). When a node's state depends only on its children, returning the whole state upward is enough: no subtree is computed twice, and no hash table is needed.

Read more on the [[en/problems/house-robber-iii|House Robber III]] page and in the post [[en/posts/2026-11-25-neetcode-tree-recursion|station 3: Tree Recursion]].
