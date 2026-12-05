---
title: "Transitive Closure"
description: "A table of which vertex can reach which through any chain of edges, built once so that every \"does u lead to v\" question takes O(1)."
tags: [algorithms, graph]
type: note
region: Algorithms Region
lang: en
---

The **transitive closure** of a directed graph is the "can reach" relation: `u` is related to `v` when a chain of arrows of any length leads from `u` to `v`. Stored as an `n × n` table, every question becomes a single lookup.

I know two ways to build the table. Floyd–Warshall lets each vertex in turn act as a relay, costs O(n³) and works even when the graph has cycles. On a [[en/concepts/directed-acyclic-graph|DAG]], the second way walks in [[en/concepts/topological-sort|topological order]] and has each vertex inherit the set of the vertex before it. That costs O(e·n), or O(e·n/64) when each set is a [[en/concepts/bitmask|bitset]]. A common trap: putting the relay loop `k` inside instead of outermost.

Read more on the [[en/problems/course-schedule-iv|Course Schedule IV]] page and in [[en/posts/2026-11-26-neetcode-topological-sort|station 3: Topological Sort]].
