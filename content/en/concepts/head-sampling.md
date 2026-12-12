---
title: "Head Sampling"
description: "Deciding to keep or drop a trace at the root span, before anyone knows how the trace turns out."
tags: ["observability", "tracing", "sampling"]
type: note
region: Operations Region
lang: en
---

I think of head sampling as a draw at the door: the root span decides whether the whole trace is kept, usually by a ratio computed from the trace_id, so any service holding the same trace_id reaches the same decision. Child services follow the parent's `sampled` flag in `traceparent` (ParentBased). It is cheap and simple, but it cannot guarantee that error traces are kept, because nobody knows yet whether the request will fail.

Read more in [[en/posts/2026-12-12-obs-sampling|Sampling and the OpenTelemetry Collector]].
