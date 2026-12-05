---
title: "Out-degree"
description: "The number of edges leaving a vertex of a directed graph; together with in-degree it answers questions like who trusts whom and who depends on whom."
tags: [algorithms, graph]
type: note
region: Algorithms Region
lang: en
---

A vertex's **out-degree** is the number of arrows leaving it. If `[a, b]` means "a trusts b", a's out-degree is the number of people a trusts. It is the partner of [[en/concepts/in-degree|in-degree]]: one pass over the edge list counts both, in O(V + E).

A vertex with out-degree 0 is a dead end: once you reach it, you cannot go any further. The judge in [[en/problems/find-the-town-judge|Find the Town Judge]] is the vertex with out-degree 0 and in-degree n − 1. When no edge repeats, that condition folds into a single number: in-degree − out-degree = n − 1.

Read more in [[en/posts/2026-11-26-neetcode-topological-sort|station 3: Topological Sort]].
