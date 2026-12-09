---
title: "Top-k"
description: "Returning up to k items from the top of a ranking."
tags: ["vector-database", "nearest-neighbor"]
type: note
region: Database Region
lang: en
---

I take k results by increasing distance or decreasing similarity. If fewer than k items qualify, return the available items. For ties, a rule such as increasing ID makes a measurement reproducible.

Read more in [[en/posts/2026-12-09-vector-exact-search|Exact Top-k as a Vector Search Baseline]].
