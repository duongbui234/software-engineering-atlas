---
title: "Vector Normalization"
description: "Scaling vectors to a standard length."
tags: ["vector-database", "embeddings"]
type: note
region: Database Region
lang: en
---

I divide each coordinate by the L2 norm to get a unit vector. If both vectors are unit vectors, L2 squared equals 2 minus twice the cosine. A zero vector cannot be normalized by this division.

Read more in [[en/posts/2026-12-09-vector-embeddings|Vector Databases Start with Similarity]].
