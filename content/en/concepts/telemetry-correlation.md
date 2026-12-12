---
title: "Telemetry Correlation"
description: "Tying together the logs, metrics and traces of the same request with trace_id, span_id, resource attributes and exemplars."
tags: ["observability", "tracing", "logging"]
type: note
region: Operations Region
lang: en
---

Every log line records the `trace_id` and `span_id` of the active span, so from a slow trace I can filter out exactly its log lines. Resource attributes such as `service.name` and the pod name are shared by all three signals. An exemplar attaches a `trace_id` to a metric point so you can jump from a chart to a trace. This is the standardized version of a [[en/concepts/correlation-id|correlation id]]: without this thread, the three stores can only be matched by timestamp.

Read more in [[en/posts/2026-12-12-obs-signals|Three Signals: Logs, Metrics, Traces]].
