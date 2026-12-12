---
title: "Critical Path"
description: "The chain of spans that sets a trace's total duration; optimizing a span outside it doesn't make the request faster."
tags: ["observability", "tracing", "performance"]
type: note
region: Operations Region
lang: en
---

I find the critical path by walking backward from the moment the root span ends, at each step picking the child span that ends latest before the cursor. Parallel spans don't add up: the branch that finishes last sets the total, so the slowest span is not necessarily on this chain. After every optimization you have to compute it again, because the critical path can move to another parallel branch.

Read more in [[en/posts/2026-12-12-obs-tracing|Distributed Tracing and Trace Context]].
