---
title: "Weighted Union-Find"
description: "A DSU that stores a number on each parent pointer, so it knows how two members of a group relate, not only that they share a group."
tags: [algorithms, neetcode, graph, union-find]
type: note
region: Algorithms Region
lang: en
---

Weighted union-find is a [[en/concepts/disjoint-set-union|DSU]] whose parent pointers each carry a number, for example `ratio[x] = x / parent[x]`. During [[en/concepts/path-compression|path compression]], I must combine the numbers along the path (multiply ratios, or add offsets) so `x` stays correct once it points straight at the root. Two members with the same root compare through that shared root: `c / d = (c / root) / (d / root)`.

Example in [[en/problems/evaluate-division|Evaluate Division]], part of [[en/posts/2026-11-27-neetcode-union-find|the Union-Find station]].
