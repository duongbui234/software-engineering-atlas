---
title: "Bloom Filter Rebuild"
description: "Rebuild a Bloom filter from the currently held keys to clear old marks."
tags: [caching, data-structures]
type: note
region: Cache Region
lang: en
---

With a regular [[en/concepts/bloom-filter|Bloom filter]], I can build a new array from the held keys to clear marks from released keys. If writes continue, take a consistent snapshot, replay changes, and coordinate the switch with writes. Both arrays can be in RAM during a side-by-side rebuild.

Read more in [[en/posts/2026-12-02-bloom-filter-username|Checking availability for 500 million usernames]].
