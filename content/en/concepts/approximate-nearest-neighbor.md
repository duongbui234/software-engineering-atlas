---
title: "Approximate Nearest Neighbor"
description: "Searching for nearby vectors while limiting the data examined."
tags: ["vector-database", "nearest-neighbor"]
type: note
region: Database Region
lang: en
---

I use ANN when I can trade some Recall@k for fewer resources or lower query latency. The search can return k rows and still miss a closer row from the exact top-k.

Read more in [[en/posts/2026-12-09-vector-exact-search|Exact Top-k as a Vector Search Baseline]].
