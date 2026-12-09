---
title: "Embedding Freshness"
description: "Time from a source change to its effect on retrieval."
tags: ["vector-database", "operations"]
type: note
region: Database Region
lang: en
---

I attach a revision to each edit or deletion to compare with the source. On a worker retry, old revisions are rejected even when the latest record is a tombstone.

Read more in [[en/posts/2026-12-09-vector-production|Operating Vector Search as Data and Models Change]].
