---
title: "Telemetry Signal"
description: "One kind of data a system emits to describe its activity: logs, metrics, traces."
tags: ["observability", "opentelemetry"]
type: note
region: Operations Region
lang: en
---

A log is a record of one event, with a timestamp and context. A metric is a number measured over time and aggregated, cheap to keep for long but without per-request detail. A trace is a tree of spans recording the path of one request across many services. OpenTelemetry also has baggage to carry context along with a request, while events and profiles are still in development.

Read more in [[en/posts/2026-12-12-obs-signals|Three Signals: Logs, Metrics, Traces]].
