---
title: "Tree Center"
description: "The one or two vertices in the middle of a tree's diameter; rooting the tree there gives the smallest height."
tags: [algorithms, graph, tree]
type: note
region: Algorithms Region
lang: en
---

The **center of a tree** is the vertex whose farthest distance to any other vertex is smallest. Rooting the tree there makes it as short as possible. A tree always has one center or two adjacent centers: the middle vertex (or two middle vertices) of a diameter, and the smallest height is ⌈d/2⌉ where `d` is the number of edges on the diameter.

There are two ways to find it in O(n). The first peels leaves layer by layer until 1 or 2 vertices remain, which is Kahn's algorithm from [[en/concepts/topological-sort|topological sort]] with "degree 1" in place of "in-degree 0". The second runs two [[en/concepts/breadth-first-search|BFS]] passes to find a diameter and takes its middle. A common trap: stopping when the leaf layer has ≤ 2 vertices instead of when ≤ 2 vertices remain.

Read more on the [[en/problems/minimum-height-trees|Minimum Height Trees]] page and in [[en/posts/2026-11-26-neetcode-topological-sort|station 3: Topological Sort]].
