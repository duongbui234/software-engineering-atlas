---
title: "Counting Bloom Filter"
description: "Replace bits with counters so a deleted key can be removed from the counts."
tags: [caching, data-structures]
type: note
region: Cache Region
lang: en
---

A **counting Bloom filter** replaces each bit with a counter. Adding a key increments its counters, and deleting a previously added key decrements them. A positive counter may still represent another key. Packed four-bit counters take four times the space of a bit array with the same number of positions and need overflow and duplicate-event handling.

Read more in [[en/posts/2026-12-02-bloom-filter-username|Checking availability for 500 million usernames]].
