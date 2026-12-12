---
title: "Gauge"
description: "A metric that moves up and down freely; you read its current value."
tags: ["observability", "metrics"]
type: note
region: Operations Region
lang: en
---

A gauge is a snapshot of a number that can rise or fall: requests in flight, open connections, queue length. I read its value, or `max_over_time` and `avg_over_time`, and never wrap it in `rate()`, because `rate()` treats every drop as a reset.

Read more in [[en/posts/2026-12-12-obs-metrics|Counters, Gauges and Histograms]].
