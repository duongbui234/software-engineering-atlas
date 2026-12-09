---
title: "The Vector Database Line"
description: "Follow a runbook query from embeddings and exact search through ANN, access control, hybrid retrieval, and operations."
series: vector-database
code: VEC
region: Database Region
draft: false
lang: en
stations:
  - name: "Embeddings and Similarity"
    concepts: ["Vector Database", "Embedding", "Vector Distance", "Vector Normalization"]
  - name: "Exact Top-k and Recall@k"
    concepts: ["Exact Vector Search", "Top-k", "Approximate Nearest Neighbor", "ANN Recall@k"]
  - name: "HNSW and IVFFlat"
    concepts: ["HNSW", "IVFFlat", "Index Search Budget", "Vector Quantization"]
  - name: "Filtered and Authorized pgvector Queries"
    concepts: ["Metadata Filtering", "Iterative Index Scan", "Vector Query Plan", "Row-Level Security"]
  - name: "Hybrid Search and Reranking"
    concepts: ["Lexical Search", "Hybrid Search", "Reciprocal Rank Fusion", "Search Reranking"]
  - name: "Measurement and Production Operations"
    concepts: ["Retrieval Evaluation", "Embedding Freshness", "Embedding Model Migration", "Vector Store Selection"]
---

## If you are just starting

Start with an array of numbers and a fictional runbook library. The first three stations only need Node 24. Station 4 runs a local PostgreSQL query in Docker. By the final station, you can trace an authenticated query to its results and explain how to compare or replace its retrieval path.

## Why this order

- **VEC-01.** [[en/posts/2026-12-09-vector-embeddings|Embeddings and Similarity]]. Use a fictional runbook library to see how embeddings represent queries and how L2, cosine, and dot product change results.
- **VEC-02.** [[en/posts/2026-12-09-vector-exact-search|Exact Top-k and Recall@k]]. Score all eligible rows to build an exact reference, then measure the rows approximate search misses.
- **VEC-03.** [[en/posts/2026-12-09-vector-ann-indexes|HNSW and IVFFlat]]. Follow a query through a graph and through clusters to see how search budgets change cost and candidate coverage.
- **VEC-04.** [[en/posts/2026-12-09-vector-pgvector-filters|Filtered and Authorized pgvector Queries]]. Use PostgreSQL to see how an ANN query can return too few rows even when its SQL and access rules are correct.
- **VEC-05.** [[en/posts/2026-12-09-vector-hybrid-search|Hybrid Search and Reranking]]. Combine lexical and vector candidates with RRF, then rescore a short list against the query.
- **VEC-06.** [[en/posts/2026-12-09-vector-production|Measurement and Production Operations]]. Evaluate retrieval, keep embedding revisions current, and change models with a rollback path ready.

## Versions and sources

The SQL lab pins PostgreSQL 17 and pgvector 0.8.2. It verifies result IDs and the plan on a synthetic fixture. For mechanisms and evaluation, see [the HNSW paper](https://arxiv.org/pdf/1603.09320v4), [ANN-Benchmarks](https://arxiv.org/html/1807.05614), and [the pgvector documentation](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md).
