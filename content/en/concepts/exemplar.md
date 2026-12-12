---
title: "Exemplar"
description: "A sample trace_id attached to a metric point, so you can go from a graph to one specific trace."
tags: ["observability", "metrics", "tracing"]
type: note
region: Operations Region
lang: en
---

An exemplar is a small sample, usually a trace_id, attached to a metric point such as a histogram bucket. When p99 jumps, I click the exemplar to open one slow trace instead of searching blindly. With Prometheus, exemplars travel in the OpenMetrics format and exemplar storage must be enabled, and the link only helps if sampling has not dropped that trace.

Read more in [[en/posts/2026-12-12-obs-sampling|Sampling and the OpenTelemetry Collector]].
