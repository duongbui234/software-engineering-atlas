---
title: "Search Reranking"
description: "Rescoring a candidate set to improve its ordering."
tags: ["vector-database", "hybrid-search"]
type: note
region: Database Region
lang: en
---

I can use a cross-encoder to read the query and passage together. Cost grows with the pairs scored, and this step cannot recover IDs dropped during retrieval.

Read more in [[en/posts/2026-12-09-vector-hybrid-search|Combining Lexical and Vector Search]].
