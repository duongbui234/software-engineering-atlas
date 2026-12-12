---
title: "OpenTelemetry Collector"
description: "A program that receives, processes and forwards telemetry through pipelines of receivers, processors and exporters."
tags: ["observability", "opentelemetry"]
type: note
region: Operations Region
lang: en
---

The Collector is a relay station for telemetry: receivers take data in, processors run in sequence to transform, filter or sample it, and exporters send it on. Each pipeline belongs to one signal (traces, metrics or logs). This is where I put tail sampling, usually in two tiers: tier 1 routes by trace_id, tier 2 decides what to keep.

Read more in [[en/posts/2026-12-12-obs-sampling|Sampling and the OpenTelemetry Collector]].
