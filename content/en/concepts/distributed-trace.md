---
title: "Distributed Trace"
description: "A tree of spans sharing one trace_id that records the path of one request through several services."
tags: ["observability", "tracing"]
type: note
region: Operations Region
lang: en
---

I picture a trace as a parcel's tracking number: every span created during one request carries the same `trace_id`, and each span points to its parent, so the whole set forms a tree with exactly one root. The model comes from Google's Dapper paper (2010), and OpenTelemetry keeps it as is. Because it is a tree, a tool can draw a waterfall over time and see which pieces overlap, something a [[en/concepts/correlation-id|correlation ID]] in the logs can't give you.

Read more in [[en/posts/2026-12-12-obs-tracing|Distributed Tracing and Trace Context]].
