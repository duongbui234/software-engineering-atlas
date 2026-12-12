---
title: "Trace Context Propagation"
description: "Carrying the trace_id and the calling span to the next step: through the traceparent header between services and through the async flow inside a process."
tags: ["observability", "tracing", "w3c"]
type: note
region: Operations Region
lang: en
---

Between services, the caller injects the W3C `traceparent` header in the form `version-traceid-parentid-flags` (2, 32, 16 and 2 lowercase hex characters), and the lowest bit of the flags is sampled. An all-zero trace-id or parent-id, uppercase letters, a wrong length or version `ff` make the header invalid: the receiver ignores it, starts a new trace and deletes `tracestate` (up to 32 members). Inside one process, the context follows the asynchronous flow, in Node.js through [[en/concepts/async-local-storage|AsyncLocalStorage]]; across a queue, the producer has to write the context into the message metadata.

Read more in [[en/posts/2026-12-12-obs-tracing|Distributed Tracing and Trace Context]].
