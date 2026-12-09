---
title: "Load Factor"
description: "The ratio α = keys / slots of a hash table; past a threshold the table doubles its slots and rehashes every key, so each operation stays amortized O(1)."
tags: [algorithms, hashing, complexity]
type: note
region: Algorithms Region
lang: en
---

The **load factor** is α = n / m, where n is the number of keys and m the number of slots. With [[en/concepts/separate-chaining|separate chaining]], α is the average chain length; with [[en/concepts/open-addressing|open addressing]], α is the fraction of the array in use, and the number of probes shoots up as α nears 1. I used to think you could just allocate one very large table up front. It turns out you rarely know how many keys are coming, so the table has to grow by itself: when α passes the threshold, allocate a slot array twice as large and **rehash** every key, because a key's slot depends on the number of slots and cannot stay where it was.

One rehash costs O(n), but because the table doubles each time, the total copying after n puts stays under 2n, so each put still averages [[en/concepts/amortized-o1|amortized O(1)]]. Java's `HashMap` grows by default when α passes 0.75; CPython's `dict` grows at about 2/3 full. Open-addressing tables usually keep a lower threshold than chaining tables, because clustering makes probe counts rise faster than chain lengths.

Read more in [[en/posts/2026-12-09-neetcode-hash-table-design|Hash Table Design]].
