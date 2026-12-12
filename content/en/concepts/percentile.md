---
title: "Percentile"
description: "The threshold at or below which a given share of measurements falls, such as p95."
tags: ["observability", "metrics"]
type: note
region: Operations Region
lang: en
---

p95 is the threshold at or below which roughly 95% of measurements fall. Unlike the mean, a percentile shows the slow tail that users actually hit. But percentiles can't be added or averaged: a cluster-wide p95 has to come from the combined distribution, for example by summing every pod's histogram buckets before computing it.

Read more in [[en/posts/2026-12-12-obs-metrics|Counters, Gauges and Histograms]].
