---
title: "IVFFlat"
description: "An ANN index that scores vectors in lists selected by cluster center."
tags: ["vector-database", "ann"]
type: note
region: Database Region
lang: en
---

The index learns centers and assigns vectors to lists when built. At query time, probes adjust how many lists the index visits. The closest point can lie in an unopened list.

Read more in [[en/posts/2026-12-09-vector-ann-indexes|How HNSW and IVFFlat Pick Candidates]].
