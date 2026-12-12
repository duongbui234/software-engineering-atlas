---
title: "Span"
description: "One piece of work in a trace: name, start and end time, parent span, attributes, events, links, status and kind."
tags: ["observability", "tracing"]
type: note
region: Operations Region
lang: en
---

A span is one scan at one post office: what the work is, when it started and ended, which span is its parent, plus attributes and timestamped events. The status defaults to `Unset`, meaning it finished without error; `Error` reports a failure; `Ok` is an explicit statement from the developer. The kind gives the role: `Server` receives a call, `Client` calls out and waits, `Internal` runs inside the process, `Producer` and `Consumer` are the two ends of a queue. A link connects a span to another span with a causal relationship that is not parent-child.

Read more in [[en/posts/2026-12-12-obs-tracing|Distributed Tracing and Trace Context]].
