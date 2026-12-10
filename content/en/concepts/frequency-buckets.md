---
title: "Frequency Buckets"
description: "Group items with the same frequency into their own bucket, so the least used item always sits in the lowest bucket."
tags: [algorithms, data-structures, caching]
type: note
region: Algorithms Region
lang: en
---

**Frequency buckets** keep many items ordered by use count without re-sorting. Each frequency f has a [[en/concepts/doubly-linked-list|doubly linked list]] holding every item with frequency f. A `minFreq` variable remembers the lowest non-empty bucket. Using an item unlinks it from bucket f and pushes it to the front of bucket f + 1, both in O(1). Within a bucket, front to back is newest to oldest, so on a frequency tie the item at the back is the least recently used one.

I use it for [[en/problems/lfu-cache|LFU Cache]], which must evict the least used key in O(1). See also [[en/concepts/lru-va-lfu|LRU and LFU]].

Read more in [[en/posts/2026-11-24-neetcode-advanced-linked-list|station 2: Advanced Linked Lists]].

A variant that never moves elements between buckets: [[en/concepts/frequency-stacks|Frequency Stacks]], in [[en/posts/2026-12-11-neetcode-stack-queue-design|station 10: Stack and Queue Design]].
