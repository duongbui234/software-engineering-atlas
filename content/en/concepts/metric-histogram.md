---
title: "Histogram"
description: "Counts observations in cumulative buckets so quantiles can be estimated on the server."
tags: ["observability", "metrics"]
type: note
region: Operations Region
lang: en
---

A classic histogram does not keep individual observations. It counts how many observations fall at or below each boundary in `_bucket{le}` (cumulatively), plus `_sum` and `_count`. `histogram_quantile()` interpolates linearly inside the bucket that holds the quantile, so the error can be as large as the bucket width, and the boundaries have to sit around the values you care about. The big advantage: buckets from many pods add up, so you can compute a p95 for the whole cluster.

Read more in [[en/posts/2026-12-12-obs-metrics|Counters, Gauges and Histograms]].
