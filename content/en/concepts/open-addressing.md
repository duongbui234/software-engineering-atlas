---
title: "Open Addressing"
description: "Every key lives directly in the hash table's slot array; when a slot is taken, probe other slots in a fixed order until an empty one turns up."
tags: [algorithms, hashing]
type: note
region: Algorithms Region
lang: en
---

**Open addressing** has no chains: the table is just an array of slots, each holding at most one key. When a key hashes to slot i and that slot already holds a different key, try the next slot of a fixed **probe sequence**. Linear probing tries i + 1, i + 2, … and wraps around to the start of the array. A search follows the same sequence and stops at the key it wants, or at a slot that was **never used**: if the key were present, it would sit before that slot.

Because searches stop at an empty slot, the table must always keep some, so the [[en/concepts/load-factor|load factor]] has to stay well below 1. Linear probing makes keys bunch into runs of neighbours; by Knuth's analysis an unsuccessful search takes about ½(1 + 1/(1 − α)²) probes, which is 2.5 probes at α = 0.5 but 50.5 at α = 0.9. In exchange, the slots sit next to each other in memory, so probing is very cache-friendly. A delete cannot simply write "empty" back, because that would cut the probe path of keys further along; see [[en/concepts/tombstone-deletion|tombstone deletion]]. CPython's `dict` uses open addressing with a jumping probe sequence rather than a linear one. The alternative is [[en/concepts/separate-chaining|separate chaining]].

Read more in [[en/posts/2026-12-09-neetcode-hash-table-design|Hash Table Design]] and [[en/problems/design-hashset|Design HashSet]].
