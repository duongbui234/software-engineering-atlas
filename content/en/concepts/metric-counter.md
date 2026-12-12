---
title: "Counter"
description: "A metric that only goes up, resets to 0 when the process restarts, and is read with rate()."
tags: ["observability", "metrics"]
type: note
region: Operations Region
lang: en
---

A counter tracks things that accumulate, like requests or errors: it only goes up, and it resets to 0 when the process restarts. I don't read the raw value; I use `rate()`, the average per-second increase with resets already handled, and when combining pods I take the rate first and sum afterward. Anything that can go down is not a counter. Counter names end in `_total`.

Read more in [[en/posts/2026-12-12-obs-metrics|Counters, Gauges and Histograms]].
