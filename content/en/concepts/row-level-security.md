---
title: "Row-Level Security"
description: "A database policy restricting access row by row."
tags: ["vector-database", "pgvector"]
type: note
region: Database Region
lang: en
---

In PostgreSQL I test under the application role because the owner is normally exempt and BYPASSRLS roles can bypass policy. RLS governs row access, while the index supplies candidates to the executor.

Read more in [[en/posts/2026-12-09-vector-pgvector-filters|Why pgvector Can Return Too Few Filtered Results]].
