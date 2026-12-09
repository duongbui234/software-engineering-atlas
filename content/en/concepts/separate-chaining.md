---
title: "Separate Chaining"
description: "Each slot of a hash table holds a chain of key-value pairs, so two keys that land in the same slot only make the chain longer instead of overwriting each other."
tags: [algorithms, hashing]
type: note
region: Algorithms Region
lang: en
---

I used to think each slot of a hash table could hold only one key, so a [[en/concepts/hash-collision|collision]] was a bug to avoid at all costs. With **separate chaining**, each slot is the head of a linked list. To put a key: hash it to a slot, walk that chain looking for the key, overwrite the value if it is there, otherwise insert a node at the front of the chain. Get and remove also walk exactly one chain. Removing just links the node before to the node after; it leaves no trace.

The average chain length equals the [[en/concepts/load-factor|load factor]] α = n / m (n keys, m slots), so each operation costs O(1 + α) when the hash spreads keys evenly. A poor hash piles many keys into a few slots, the chains grow, and operations degrade to O(n). Java's `HashMap` chains, and turns a chain into a red-black tree once it reaches 8 nodes (in a table of at least 64 slots) to cap the damage. The alternative is [[en/concepts/open-addressing|open addressing]].

Read more in [[en/posts/2026-12-09-neetcode-hash-table-design|Hash Table Design]] and [[en/problems/design-hashmap|Design HashMap]].
