---
title: "Embedding Model Migration"
description: "Moving to a new embedding space with validation and rollback."
tags: ["vector-database", "operations"]
type: note
region: Database Region
lang: en
---

I build a new index, compare queries, and switch the encoder and index as one configuration. During the rollback window the old index needs to keep up with updates and deletions.

Read more in [[en/posts/2026-12-09-vector-production|Operating Vector Search as Data and Models Change]].
