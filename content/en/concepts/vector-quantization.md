---
title: "Vector Quantization"
description: "Representing vectors with fewer bits, which can change rankings."
tags: ["vector-database", "ann"]
type: note
region: Database Region
lang: en
---

I can retrieve candidates from a lower-precision representation, then fetch original vectors to rescore. Rescoring only affects the retrieved IDs.

Read more in [[en/posts/2026-12-09-vector-ann-indexes|How HNSW and IVFFlat Pick Candidates]].
