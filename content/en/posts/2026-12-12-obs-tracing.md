---
title: "Distributed Tracing and Trace Context: Stitching the Pieces of One Checkout Together"
description: "A checkout passes through six hops, from the gateway to the database, and takes 1.8 seconds while every service thinks it is fine: stitch the pieces into one trace with traceparent, then find the critical path to see which part really keeps the user waiting."
date: 2026-12-12
tags: ["observability", "tracing", "opentelemetry"]
type: learn
level: intermediate
series: observability
part: 4
draft: false
sources:
  - https://www.w3.org/TR/trace-context/
  - https://opentelemetry.io/docs/concepts/signals/traces/
  - https://opentelemetry.io/docs/concepts/context-propagation/
  - https://opentelemetry.io/docs/languages/js/context/
  - https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/
lang: en
---

> [!tldr] Quick read
> - A [[en/concepts/distributed-trace|distributed trace]] is a tree of [[en/concepts/span|spans]] that share one `trace_id`. Each span is a piece of work with a start time, an end time, a parent span, attributes, a status and a kind.
> - [[en/concepts/trace-context-propagation|Trace context propagation]] carries the `trace_id` and the calling span to the next service; the common standard is the W3C `traceparent` header. If the header is malformed, the receiver ignores it and starts a new trace.
> - The [[en/concepts/critical-path|critical path]] is the chain of spans that sets the total duration. Parallel spans don't add up, so optimizing a span outside that chain makes the request no faster at all.
> - In the lab, the slowest leaf span (promotions, 590 ms) is not on the critical path. The real culprit is the stock reservation that had to retry.

> [!info] Context
> The running example on this line is the checkout page of a hypothetical flash-sale shop: at exactly 20:00 the sale opens and thousands of people race for a few hundred units. One click on "Pay" goes through the API gateway, the checkout service, stock reservation in Redis, the promotion service, an external payment provider, and finally saves the order to PostgreSQL. You need no knowledge of any framework or repo; every number in this post is simulated lab data.

> [!abstract]- Quick glossary for this post (click to open)
> - **Service**: a program that runs on its own and talks to other programs over the network. A **pod** is one running copy of that service.
> - **Gateway**: the shared front door that takes requests from the browser and passes them to the services behind it.
> - **Redis**: an in-memory database, here holding the number of units left. **PostgreSQL**: the database that stores orders.
> - **Header**: a line of information sent with an HTTP request, in the form `name: value`.
> - **Hex**: base 16, written with the digits 0–9 and a–f. 32 hex characters are 16 bytes.
> - **OpenTelemetry (OTel)**: an open-source set of standards and libraries for producing logs, metrics and traces. The three signals are recapped at [[en/posts/2026-12-12-obs-signals|station 1]].
> - **Correlation ID**: an ID attached to a request at the front door so its logs can be looked up; see [[en/concepts/correlation-id|its own note]].
> - **Timeout, retry, backoff**: a deadline for a call, trying again after an error, and the wait before the next try. See [[en/posts/2026-11-18-api-reliability|the API reliability post]].

## Picture it first: a parcel through several post offices

I picture one checkout as a parcel going through several post offices. The parcel has a **tracking number**, and at every office a clerk scans it on arrival and on departure. When an office hands the parcel on, it attaches a **transfer slip** with the tracking number and the name of the office that sent it. At the sorting hub, the inspection and the labeling happen at the same time; the parcel moves on only when both are done.

| Everyday life | Concept |
|---|---|
| The tracking number: look it up once and see the whole journey | Distributed trace (`trace_id`) |
| One scan at one office: arrival, departure, notes, incidents | Span |
| The transfer slip with the tracking number and the sending office | Trace context propagation (`traceparent`) |
| The chain of legs that sets the delivery time: the last job to finish at each wait | Critical path |

```mermaid
flowchart TB
  A["Sender hands over parcel<br/>tracking no. VN123"]
  A --> B["District office scans<br/>in 08:00, out 08:20"]
  B --> C["Transfer slip<br/>VN123, from district"]
  C --> D["Sorting hub<br/>inspection and labeling<br/>at the same time"]
  D --> E["Wait for the last job<br/>then move on"]
  E --> F["Delivered<br/>VN123 shows the route"]
```

The analogy falls short in one place: a parcel is one object, while a request can split into several calls that run in parallel. The critical path section below deals with exactly that.

## The problem: where do the 1.8 seconds go

In the lab, one click on "Pay" takes 1800 ms. When I ask each service, every one of them thinks it is fine. The gateway records 1800 ms but says "I only forward". Checkout records 1720 ms, mostly waiting on others. Stock reservation logs "try 1 timed out, try 2 succeeded", nothing alarming. Promotions answers in 590 ms, under its 1-second threshold. The payment provider takes 550 ms, saving the order 430 ms.

Those numbers add up to far more than 1800 ms, which means some of the work overlaps. I need three things: to know which pieces belong to the same click, to know which piece called which, and to know which part really keeps the user waiting. The [[en/concepts/correlation-id|correlation ID]] from [[en/posts/2026-11-24-flash-sale-logging|PRJ-02]] only covers the first, and only for logs: it carries no parent-child relationship and no start and end time for each piece.

## How it works

### A trace is a tree of spans sharing one trace_id

Google's Dapper paper (2010) lays out this idea clearly: a trace is a tree of spans. Each span has a span ID and the ID of its parent span; a span with no parent is the root; every span in a trace shares one trace ID. OpenTelemetry keeps the same model: the root span marks the start and end of the whole operation, and child spans attach to it through `parent_id`.

I used to think a "trace" was just a longer log line. It turns out it is a **structure**: thanks to the parent-child tree, a tool can draw a waterfall, one horizontal bar per span along the time axis, and work out which pieces overlap.

### What a span carries

| Field | Meaning |
|---|---|
| Name | what the span does, e.g. `POST /checkout`, `INSERT orders` |
| Start, end | two timestamps; their difference is the duration |
| Span context | the shared `trace_id` and the span's own `span_id` |
| Parent | the parent span's `span_id`, empty for the root |
| Attributes | key-value pairs describing the span, e.g. `http.route` |
| Events | timestamped points inside the span, e.g. "retry started" |
| Links | point to another span with a causal relationship that is not parent-child |
| Status | `Unset`, `Error` or `Ok` |
| Kind | `Server`, `Client`, `Internal`, `Producer`, `Consumer` |

The two fields people misread most are status and kind. **Unset** is the default and means the work finished without error. **Error** means something failed, for example a server returned 500. **Ok** means the developer explicitly marked the span as error-free so nobody reads it another way; it is usually unnecessary, since Unset already covers success. As for kind: `Server` receives a remote call, `Client` calls out and waits for the result (HTTP, a database), `Internal` is work inside one process. `Producer` creates a job that will be processed later, such as pushing a message onto a queue, and `Consumer` is the side that processes that job, which may start long after the producer has finished.

### traceparent: the transfer slip that travels with the request

For the next service to attach its span to the right tree, the previous service has to send along the `trace_id` and the ID of the calling span. That is trace context propagation. The sender "injects" the context into a header, the receiver "extracts" it and creates a child span. OpenTelemetry's default propagator uses the headers of the W3C Trace Context standard:

```text
traceparent: 00-202e3f9ff4630225c1cb403f5e286bdc-68930cb84363c53e-01
             │  │                                │                └ flags (2 hex)
             │  │                                └ parent-id (16 hex)
             │  └ trace-id (32 hex)
             └ version (2 hex)
```

The rules I had to check myself when writing a parser to the standard:

- Every hex character is lowercase. Uppercase makes the header invalid.
- A `trace-id` of all zeros or a `parent-id` of all zeros is invalid. Version `ff` is invalid too.
- For a version higher than `00`, still try to read the first four fields using the `00` layout, and assume nothing about unknown fields.
- In `flags`, the lowest bit is **sampled**: the caller may have recorded trace data. The other bits are reserved and must be 0.
- The second header, `tracestate`, carries vendor-specific data, up to 32 members. If `traceparent` can't be parsed, `tracestate` must not be parsed either: the receiver starts a new trace and deletes `tracestate`.

The OpenTelemetry docs add a security point: context from an untrusted source (a browser, a partner) can be forged to pollute trace data, and context sent outward can leak internal IDs. So the gateway is where you decide whether to continue an outside `traceparent` or always start a new trace.

**Inside one process**, the context doesn't travel in a header; it follows the asynchronous flow. Dapper attaches the context to thread-local storage and makes every callback keep the context of the code that created it. In Node.js, OpenTelemetry does this with a context manager built on `async_hooks` or [[en/concepts/async-local-storage|AsyncLocalStorage]], the same mechanism PRJ-02 uses to hold the correlation ID.

**Across a queue**, the sending side creates a span of kind `Producer` and puts the context into the message metadata; the processing side extracts it and creates a span of kind `Consumer`. When a message is processed much later, or a consumer batches many messages into one run, a span can't have several parents. That is when you use a **span link**: the consumer's span points to the spans that created the messages instead of taking one of them as its parent.

### Critical path: the part that really keeps the user waiting

The critical path is the chain of spans where making any one of them faster lowers the total. To find it: stand at the moment the root span ends, walk backward, and at each step pick the child span that ends latest but still before the "cursor", then move the cursor to where that span started. Any stretch with no child span counts toward the parent span itself.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/obs-tracing/trace.en.html" title="One checkout becomes one trace" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Every call forwards traceparent with the same trace_id; the stock branch finishes after promotions, so it, not promotions, is on the critical path.</span><a href="../diagrams/obs-tracing/trace.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

The table below is the lab trace, with times in ms from the moment the gateway received the request. **Self time** is the part of a span's duration during which none of its child spans is running.

| Span | Kind, status | Runs (ms) | Self time | Share of critical path |
|---|---|---|---|---|
| gateway `POST /checkout` | Server, Unset | 0–1800 | 80 | 80 |
| checkout `POST /checkout` | Server, Unset | 40–1760 | 120 | 160 |
| stock reservation #1 (Redis) | Client, Error | 60–360 | 300 | 300 |
| stock reservation #2 (Redis) | Client, Unset | 400–680 | 280 | 280 |
| promotions | Client, Unset | 60–650 | 590 | 0 |
| payment provider | Client, Unset | 700–1250 | 550 | 550 |
| save order (PostgreSQL) | Client, Unset | 1270–1700 | 430 | 430 |

The last column adds up to exactly 1800 ms. The self time column adds up to 2350 ms, because promotions runs on top of the stock branch. One detail made me stop: checkout has only 120 ms of self time but contributes 160 ms to the critical path. The 40 ms difference is checkout waiting out the backoff between the two stock tries; when computing self time, promotions "covers" that stretch, but on the critical path the user is still waiting on checkout.

## Runnable example

Run `node content/code/obs-tracing/critical-path.ts` (Node 22 or later). The script generates a `traceparent` with a seeded PRNG, has the receiver read one valid header and five malformed ones, builds the trace from the table above, computes self time and the critical path, then tries two optimizations. The `parseTraceparent` function in the file checks exactly the rules listed above; the snippet below is the critical path part. [Download the script](../code/obs-tracing/critical-path.ts)

```ts
// Walk back from where the span ends: pick the child that ends latest but still before the "cursor".
function criticalPath(spans: Span[], span: Span, out = new Map<string, number>()): Map<string, number> {
  out.set(span.label, out.get(span.label) ?? 0)
  let cursor = span.end
  const kids = childrenOf(spans, span)
  for (;;) {
    const next = kids.filter((c) => c.end <= cursor && c.start >= span.start).sort((a, b) => b.end - a.end)[0]
    if (!next) break
    out.set(span.label, out.get(span.label)! + (cursor - next.end)) // stretch the span does itself
    criticalPath(spans, next, out)
    cursor = next.start
  }
  out.set(span.label, out.get(span.label)! + (cursor - span.start))
  return out
}
```

```text
traceparent sent by gateway: 00-202e3f9ff4630225c1cb403f5e286bdc-68930cb84363c53e-01 (sampled: yes)
checkout receives: same trace_id, parent span = 68930cb84363c53e, tracestate kept
Bad headers ignored: 5/5, each time a new trace is started and tracestate deleted
Trace: 7 spans, total 1800 ms; sum of per-span self time = 2350 ms
Critical path (ms): gateway 80 > checkout 160 > stock reservation #1 300 > stock reservation #2 280 > payment provider 550 > save order 430
Slowest leaf span: promotions 590 ms, on critical path: no
Promotions down to 100 ms: total 1800 ms
Stock reservation without retry: total 1770 ms (promotions joins the critical path)
Fix both: total 1460 ms
Check: 8/8 passed
```
*(Output labels translated; the files themselves print Vietnamese.)*

The last three lines are my favorite lesson. Cutting promotions from 590 to 100 ms changes nothing. Removing the stock retry makes the stock branch finish at 340 ms, but checkout still waits for promotions until 650 ms, so the total drops by only 30 ms: the critical path has moved to the promotions branch. Only fixing both gets to 1460 ms. The lab uses fixed timestamps and leaves out the server-side span of promotions to keep the tree small; a real trace usually has a Client span on the caller and a Server span on the receiver for every call.

## Misconceptions and common traps

- **"With a correlation ID, I don't need a trace ID."** A correlation ID groups the logs of one request, but it doesn't say which piece called which or how long each piece took. The right way: keep both, and write `trace_id` and `span_id` into every log line so you can jump from a log to its trace, as PRJ-02 suggested.
- **"The slowest span is the one to optimize."** A span running in parallel with a branch that finishes later doesn't make the user wait a single extra second. The right way: compute the critical path first, optimize a span on it, then compute again, because the critical path can move to another branch, as the lab shows.
- **"Continue any traceparent you receive."** A header with uppercase letters, all-zero IDs or version `ff` is invalid, and a header from a browser can be forged. The right way: validate against the standard, start a new trace and drop `tracestate` when the header is malformed; at the gateway, decide explicitly whether to trust context from outside.
- **"Context flows through the queue by itself."** In-process context follows the async flow, but a message sitting in a queue carries nothing unless the producer writes it. The right way: the producer puts the context into the message metadata; a consumer that processes late or in batches uses span links instead of forcing a single parent.

## Self-check questions

> [!question]- Checkout receives `traceparent: 00-202E3F9FF4630225C1CB403F5E286BDC-68930cb84363c53e-01`. What should it do?
> The trace-id has uppercase letters, so the header is invalid. Checkout ignores the header, starts a new trace with a new trace-id, and doesn't parse the accompanying `tracestate`. The result is a trace broken in two, so this bug is worth hunting down on the sending side.

> [!question]- The promotions span takes 590 ms, the longest of the leaf spans. Why does cutting it to 100 ms not make the request faster?
> It runs in parallel with the stock branch, and checkout moves on only when both are done. The stock branch finishes at 680 ms, later than promotions (650 ms), so promotions is not on the critical path.

> [!question]- In the lab, removing the stock retry saves only 30 ms. How could you predict that from the trace?
> Look at the next parallel branch: once the stock branch finishes at 340 ms, the promotions branch (ending at 650 ms) becomes the one that finishes last. The most you can gain is the gap between the two branches, 680 − 650 = 30 ms.

> [!question]- A worker batches 50 messages from a queue and writes them once. What should the parent of that write's span be?
> Don't pick one of the 50 producer spans as the parent. The worker's span can be the root of a new trace (or a child of the worker loop's span), with 50 span links pointing to the spans that created the messages.

> [!question]- Tradeoff: should the gateway continue the browser's `traceparent` or always start a new trace?
> Continuing lets you see the browser-side work in the same trace. The cost is that anyone can forge the header to inject data into traces or probe internal IDs. One middle ground is to continue only from clients you control, and otherwise start a new trace and record the outside ID in an attribute or a link.

Review the learning order on [[en/series/observability|the Observability line]].

## References

- [W3C, Trace Context](https://www.w3.org/TR/trace-context/)
- [OpenTelemetry, Traces](https://opentelemetry.io/docs/concepts/signals/traces/)
- [OpenTelemetry, Context propagation](https://opentelemetry.io/docs/concepts/context-propagation/)
- [OpenTelemetry, Context in JavaScript](https://opentelemetry.io/docs/languages/js/context/)
- [Sigelman et al., Dapper, a Large-Scale Distributed Systems Tracing Infrastructure (Google, 2010)](https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/)
