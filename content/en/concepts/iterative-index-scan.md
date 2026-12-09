---
title: "Iterative Index Scan"
description: "Reading more index candidates when the initial pass leaves too few eligible rows."
tags: ["vector-database", "pgvector"]
type: note
region: Database Region
lang: en
---

When a filter drops many candidates, pgvector can continue within work and memory limits. Results still come from ANN, including under strict ordering.

Read more in [[en/posts/2026-12-09-vector-pgvector-filters|Why pgvector Can Return Too Few Filtered Results]].
