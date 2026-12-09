---
title: "Vector Query Plan"
description: "An execution tree showing how a vector query retrieves, filters, and limits candidates."
tags: ["vector-database", "pgvector"]
type: note
region: Database Region
lang: en
---

I read EXPLAIN to see whether PostgreSQL uses a vector index or scores exactly. The operator, operator class, order, and LIMIT affect whether the planner can choose the index.

Read more in [[en/posts/2026-12-09-vector-pgvector-filters|Why pgvector Can Return Too Few Filtered Results]].
