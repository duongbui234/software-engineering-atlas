---
title: "Quadtree"
description: "A tree whose internal nodes have exactly four children, one per quadrant of a square region; uniform regions become leaves."
tags: [algorithms, tree, data-structures]
type: note
region: Algorithms Region
lang: en
---

A **quadtree** cuts a square region along its two midlines into four quadrants: top left, top right, bottom left, bottom right. A uniform region stops as a leaf; a mixed one is split again. An image with large single-colour areas therefore needs far fewer nodes than pixels. The same idea partitions space in maps and games, when you need to find the objects near a point quickly.

[[en/problems/construct-quad-tree|Construct Quad Tree]] builds one from a 0/1 grid, checking uniform regions with a 2D [[en/concepts/prefix-sum|prefix sum]] or by merging four leaves bottom-up.

Read more in [[en/posts/2026-11-26-neetcode-tree-reconstruction|station 6: Building and Serializing Trees]].
