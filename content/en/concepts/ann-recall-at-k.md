---
title: "ANN Recall@k"
description: "The fraction of exact IDs that appear in ANN results."
tags: ["vector-database", "nearest-neighbor"]
type: note
region: Database Region
lang: en
---

I compare two sets of up to k IDs on the same snapshot, metric, and filter. I divide overlap by the exact result count. I report queries with an empty exact set separately.

Read more in [[en/posts/2026-12-09-vector-exact-search|Exact Top-k as a Vector Search Baseline]].
