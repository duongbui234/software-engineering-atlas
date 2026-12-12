---
title: "Tail Sampling"
description: "Deciding to keep a trace after seeing most of its spans, for example keeping every error trace and every slow trace."
tags: ["observability", "tracing", "sampling"]
type: note
region: Operations Region
lang: en
---

Tail sampling holds a trace's spans in memory for a while, then asks: is there an error, is it slow, does it fall in the base ratio? That way I keep every error trace while storing only a little more. The price is a stateful, RAM-hungry component, and every span of the same trace must reach the same instance, so a tier that routes by trace_id usually sits in front.

Read more in [[en/posts/2026-12-12-obs-sampling|Sampling and the OpenTelemetry Collector]].
