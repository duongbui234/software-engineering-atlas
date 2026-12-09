---
title: "Index Search Budget"
description: "Parameters that limit how much of an index a query searches."
tags: ["vector-database", "ann"]
type: note
region: Database Region
lang: en
---

I increase HNSW ef_search or IVFFlat probes to improve the chance of finding near rows. More search can cost more per query, so I measure latency and recall together.

Read more in [[en/posts/2026-12-09-vector-ann-indexes|How HNSW and IVFFlat Pick Candidates]].
