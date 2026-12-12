---
title: "Label Cardinality"
description: "The number of time series a metric's labels create; unbounded labels blow up the metrics store."
tags: ["observability", "metrics", "monitoring"]
type: note
region: Operations Region
lang: en
---

Every combination of label values is its own time series, so the series count is bounded by the product of each label's number of values. I only attach labels with a small, fixed set of values, such as the normalized route (`/orders/{id}`), `status_class` and `pod`. `user_id`, email, `order_id` and raw URLs belong in logs and traces.

Read more in [[en/posts/2026-12-12-obs-what-to-measure|What to Measure: Golden Signals, RED, USE]].
