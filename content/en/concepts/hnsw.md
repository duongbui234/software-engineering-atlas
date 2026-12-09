---
title: "HNSW"
description: "An ANN index that navigates a layered graph."
tags: ["vector-database", "ann"]
type: note
region: Database Region
lang: en
---

The sparse layers route the query to a nearby area, then the base layer explores more candidates. The base-layer budget can stop the search before it finds a row from the exact top-k.

Read more in [[en/posts/2026-12-09-vector-ann-indexes|How HNSW and IVFFlat Pick Candidates]].
