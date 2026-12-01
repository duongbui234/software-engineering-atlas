---
title: "Bloom Filter False Positive"
description: "A name that was never added can still point only to bits already set."
tags: [caching, data-structures]
type: note
region: Cache Region
lang: en
---

When other names have set every position for a candidate, a [[en/concepts/bloom-filter|Bloom filter]] returns “possibly present.” If the candidate was never added, that is a **false positive**. The rate applies to names never added. The API still reads the DB to confirm.

Read more in [[en/posts/2026-12-02-bloom-filter-username|Checking availability for 500 million usernames]].
