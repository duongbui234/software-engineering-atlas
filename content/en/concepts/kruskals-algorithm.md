---
title: "Kruskal's Algorithm"
description: "Build a minimum spanning tree by taking edges in increasing weight and keeping each edge that joins two different groups of vertices."
tags: [algorithms, neetcode, graph, minimum-spanning-tree]
type: note
region: "Algorithms Region"
lang: en
---

**Kruskal** sorts every edge by increasing weight and walks through them. An edge that joins two different groups of vertices is kept, and [[en/concepts/disjoint-set-union|Union-Find]] merges the two groups. An edge whose ends are already in the same group is skipped, because it would close a cycle. After n − 1 kept edges, I have a [[en/concepts/minimum-spanning-tree|minimum spanning tree]], at O(m log m) time for the sort. Unlike Prim, which grows out of one tree, Kruskal joins many pieces at once.

Stopping as soon as two given vertices share a group, the edge just kept gives the cost of the [[en/concepts/minimax-path|minimax path]] between them. Rerunning Kruskal with one edge skipped or forced tells that edge's role when several trees share the same cost.

Read more in [[en/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree|Find Critical and Pseudo-Critical Edges (LC 1489)]], [[en/problems/path-with-minimum-effort|Path With Minimum Effort (LC 1631)]] and [[en/posts/2026-11-27-neetcode-spanning-tree-itinerary|station 6: Spanning Trees and Itineraries]].
