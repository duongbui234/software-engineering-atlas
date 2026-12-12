---
title: "Three Signals: Logs, Metrics, Traces"
description: "The average-latency dashboard is still green and the probe still returns 200, yet buyers keep waiting: tie logs, metrics and traces together with trace_id so you can ask a question you never planned for."
date: 2026-12-12
tags: ["observability", "monitoring", "tracing", "opentelemetry"]
type: learn
level: beginner
series: observability
part: 1
draft: false
lang: en
sources:
  - https://opentelemetry.io/docs/concepts/observability-primer/
  - https://opentelemetry.io/docs/concepts/signals/
  - https://sre.google/sre-book/monitoring-distributed-systems/
  - https://opentelemetry.io/docs/specs/otel/logs/data-model/
  - https://www.w3.org/TR/trace-context/
  - https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/
  - https://opentelemetry.io/docs/concepts/resources/
  - https://opentelemetry.io/docs/specs/otel/metrics/data-model/
---

> [!tldr] Quick read
> - [[en/concepts/observability|Observability]] is the ability to ask a **new** question about a system using only the data it emits, including questions nobody thought of when the dashboards were built. Monitoring watches for failures you already know about.
> - There are three main [[en/concepts/telemetry-signal|telemetry signals]]: a **log** records one event, a **metric** is a number measured over time and aggregated, and a **trace** is the path of one request across many services.
> - [[en/concepts/black-box-monitoring|Black-box monitoring]] tests the system from the outside like a user does; it only sees the path it tests. White-box monitoring reads the numbers from inside.
> - [[en/concepts/telemetry-correlation|Telemetry correlation]] ties the signals together with `trace_id`/`span_id` in logs, shared resource attributes such as `service.name`, and exemplars. The three signals are not three independent pillars: the value lies in jumping from one to another.

> [!info] Context
> The running example on this line is the checkout page of a flash-sale shop that I built myself to learn, not anyone's real code. At exactly 20:00 the sale opens and thousands of people race for a few hundred units. One click on "Pay" goes through the API gateway, the checkout service (which runs on several pods), a stock reservation in Redis, a call to an external payment gateway, and finally an order saved in PostgreSQL. You need no knowledge of any framework or repo; every number in this post is simulated lab data.

> [!abstract]- Quick glossary for this post (click to open)
> - **Pod**: one running copy of the backend. Checkout has three identical pods, and the load balancer decides which one gets a request.
> - **Dashboard**: the screen of charts the on-call engineer looks at every day. **Probe**: a program that calls the system every few seconds and turns red when it does not get the expected answer.
> - **p50, p95, p99**: the thresholds that 50%, 95% and 99% of requests are at or below. A p99 of 6 seconds means roughly 1 request in 100 waits 6 seconds or more. [[en/posts/2026-12-12-obs-metrics|Station 2]] covers [[en/concepts/percentile|percentiles]] in depth.
> - **Span**: one piece of work in a trace, with a name, a start time, a duration and a parent span. **Trace**: the tree of spans of one request.
> - **OpenTelemetry (OTel)**: an open set of standards and libraries for emitting logs, metrics and traces with one data model.
> - **`traceparent`**: the HTTP header from the W3C Trace Context standard that carries the `trace_id` from one service to the next.
> - **Resource**: information about where a signal comes from (service name, pod, host), attached to every log, metric and span from that source.

## Picture it first: following a patient through a hospital

In [[en/posts/2026-11-24-flash-sale-logging|PRJ-02]] I used medical records as the picture for logs. This station widens it to the whole ward: besides the medical record there is a bedside monitor and a sheet that tracks the patient's journey through departments.

| Everyday life | Concept |
|---|---|
| A doctor reads the existing records to answer a question nobody asked before, "why do only patients in room 3 get a fever at night?", without examining everyone again | [[en/concepts/observability\|Observability]] |
| The medical record logs each event: time, department, what was done, the result | [[en/concepts/telemetry-signal\|Telemetry Signal]]: log |
| The monitor plots heart rate and blood pressure over time, with no note of who did what | [[en/concepts/telemetry-signal\|Telemetry Signal]]: metric |
| The journey sheet: ER at 20:01, X-ray at 20:03, waiting for internal medicine from 20:04 to 20:40 | [[en/concepts/telemetry-signal\|Telemetry Signal]]: trace |
| A nurse at the door takes a temperature and asks "how do you feel?", without looking inside | [[en/concepts/black-box-monitoring\|Black-box Monitoring]] |
| The record number printed on the wristband, which appears on the medical record, the monitor and the journey sheet | [[en/concepts/telemetry-correlation\|Telemetry Correlation]] |

```mermaid
flowchart TB
    A["Patient feels unwell"] --> B["External check:<br/>temperature normal"]
    B --> C["Monitor: an episode<br/>of rapid heartbeat"]
    C --> D["Journey sheet:<br/>which department then?"]
    D --> E["Record by number:<br/>what did they do?"]
    E --> F["Find the cause"]
```

Without the record number, all three sources are still complete, but the doctor has to guess which line of the record matches which episode of rapid heartbeat. Software systems are the same.

## The problem: green dashboard, green probe, buyers still waiting

At 20:05, five minutes into the sale, the support channel gets a few messages: "I click Pay and the button just keeps spinning." I open the dashboard: average checkout latency is about 200 ms, under the 300 ms threshold, still green. An external probe calls `GET /health` every 10 seconds and gets `200` every time. Everything I set up in advance to watch says "fine".

I used to think dashboards plus alerts were enough. It turns out a dashboard only answers the questions I thought of beforehand: "is the average above 300 ms?", "is `/health` alive?". The question I need now is a new one: "what do the slow requests have in common? The same pod? The same step? The same payment gateway?". OTel calls this kind of problem "unknown unknowns": problems you don't know you don't know, so you cannot build a chart for them ahead of time. [OTel, Observability primer](https://opentelemetry.io/docs/concepts/observability-primer/)

According to Google's SRE book, monitoring means collecting, aggregating and displaying real-time numbers about a system. Observability does not replace monitoring: it is what lets me keep digging when monitoring fires (or stays silent) without adding measurement code and redeploying. OTel says a system is properly instrumented when the people debugging it already have the information they need without adding more instrumentation. [SRE book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)

## How it works

### Three signals, three kinds of question

OTel calls what a system emits to describe its activity a **signal**. The three signals I use every day are traces, metrics and logs. Each one is good at a different kind of question and costs something different. [OTel, Signals](https://opentelemetry.io/docs/concepts/signals/)

| Signal | What it is | Good at answering | Tradeoff |
|---|---|---|---|
| Log | A record of one event, with a timestamp and context | "What happened to this request?" | One line per event, large volume |
| Metric | A number measured over time, aggregated (counts, sums, distributions) | "How many? Is it worse than 5 minutes ago?" | Cheap to keep long and to alert on, but loses per-request detail |
| Trace | The span tree of one request across many services | "Which hop is this request slow in?" | Very detailed, so it usually has to be sampled ([[en/posts/2026-12-12-obs-sampling\|station 5]]) |

The point I keep forgetting: metrics are aggregated. When I add up 2000 durations to get an average, the `trace_id` of each request disappears. Metrics tell me **that** something is wrong; logs and traces tell me **what and where**. A milestone often cited for traces is Google's Dapper paper (2010), which describes the tracing system used for their production systems and credits sampling plus instrumenting only a few shared libraries as the key to keeping its cost low enough. [Dapper](https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/) Beyond these three signals, OTel also has baggage (key-value context that travels with a request and is shared across signals), while events and profiles (resource usage measured at the level of lines of code) are still in development.

### Not three standalone pillars

People often say "the three pillars of observability". I find the word "pillar" easy to misread: build three separate stores, one team per store, and call it done. During an incident, the on-call engineer sees a bad p99 in the metric store, switches to the log store, and can only filter by time range, among tens of thousands of lines in the same second. The OTel primer notes that logs on their own often lack context and become far more useful once tied to a trace and a span. The value comes from the threads that connect the three stores.

### What ties them together

- **`trace_id` and `span_id` in logs.** The OTel log data model has `TraceId` and `SpanId` fields for logs produced while handling a request, next to `Timestamp`, `Body`, `Attributes` and `Resource`. This is the standardized version of the [[en/concepts/correlation-id|correlation id]] from PRJ-02, and it still needs [[en/concepts/structured-logging|structured logging]] so you can filter by field. [OTel, Logs data model](https://opentelemetry.io/docs/specs/otel/logs/data-model/)
- **`traceparent` between services.** The W3C Trace Context standard defines a header of the form `00-<trace-id 32 hex>-<parent-id 16 hex>-<flags>`, so the gateway, checkout and every later hop record the same `trace_id`. [[en/posts/2026-12-12-obs-tracing|Station 4]] goes deep on this. [W3C Trace Context](https://www.w3.org/TR/trace-context/)
- **Shared resource attributes.** `service.name`, the pod name and the namespace are attached once at startup and then travel with every span, metric and log from that source. When latency rises, I can narrow it down to the exact pod. Forget to set `service.name` and the SDK records `unknown_service`. [OTel, Resources](https://opentelemetry.io/docs/concepts/resources/)
- **Exemplars.** A metric point can carry a few sample values with a `trace_id`, so you can jump from a slow histogram bucket straight to a specific trace. [[en/posts/2026-12-12-obs-sampling|Station 5]] explains them in detail. [OTel, Metrics data model](https://opentelemetry.io/docs/specs/otel/metrics/data-model/)

<figure class="figure-map" style="--ar: 1 / 1">
<div class="frame"><iframe data-archify="../../diagrams/obs-signals/signals.en.html" title="One Checkout Click Emits Three Signals" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Every hop emits logs, metrics and spans carrying the same trace_id, so the on-call engineer can go from a bad p99 to a slow trace and then to the exact log lines.</span><a href="../diagrams/obs-signals/signals.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Black-box and white-box

The SRE book splits monitoring in two. **White-box** monitoring reads numbers from inside: metrics, logs, internal statistics endpoints. It can see problems that are about to happen and failures hidden by retries, so it is the main tool for debugging. **Black-box** monitoring tests the behavior visible from outside, from the user's point of view. It only fires when the system is actually failing, which makes it good for paging someone, but it is nearly blind to problems that have not happened yet. [SRE book](https://sre.google/sre-book/monitoring-distributed-systems/)

My `/health` probe is black-box, but it only tests the "process is alive" path. It reserves no stock and never calls the payment gateway, so it stays green throughout the incident. A black-box check is only as good as the path it walks; to catch this incident, the probe has to simulate a real checkout, for example with a test account and a sandbox payment gateway.

Put together, the investigation at 20:05 looks like this:

```mermaid
flowchart TB
    A["Buyer reports:<br/>button keeps spinning"] --> B["Metric: average fine,<br/>p99 about 6 seconds"]
    B --> C["Exemplar, or find the<br/>slowest trace 20:00–20:05"]
    C --> D["Trace: the gateway call<br/>takes almost all the time"]
    D --> E["Logs filtered by trace_id:<br/>pod checkout-c"]
    E --> F["New question: are all<br/>slow requests on c?"]
```

The last step is where observability differs from monitoring: no chart exists for "are all slow requests on pod c?", but the data already has the fields to answer it.

## Runnable example

The `checkout.ts` lab simulates 2000 clicks on "Pay" spread evenly over three pods, using a seeded PRNG so every run gives the same numbers. Pod `checkout-c` has a broken connection to the payment gateway: each of its requests has a 6% chance of hanging for 4 to 8 seconds. With seed 42 that is 44 of the 2000 requests, about 2.2% of the total. Every step emits a log line with a `trace_id`, and every request emits a trace and updates the metric. [Download the script](../code/obs-signals/checkout.ts)

```ts
function checkout(i: number): void {
  const pod = PODS[i % PODS.length]
  const traceId = hex(32)
  const rootId = hex(16)
  const spans: Span[] = []
  let total = between(2, 6) // time spent at the API gateway before reaching the pod
  for (const step of STEPS) {
    const ms = stepDuration(pod, step)
    const spanId = hex(16)
    spans.push({ trace_id: traceId, span_id: spanId, parent_id: rootId, name: step, pod, duration_ms: ms })
    logStore.push({ trace_id: traceId, span_id: spanId, "service.name": "checkout", pod, step, duration_ms: ms, msg: "xong bước" })
    total += ms
  }
  spans.unshift({ trace_id: traceId, span_id: rootId, parent_id: null, name: "POST /checkout", pod, duration_ms: total })
  traceStore.set(traceId, spans)
  metricStore.requests += 1
  metricStore.durations.push(total)
}
```

Run `node content/code/obs-signals/checkout.ts` (Node 22.18 or later strips types natively):

```text
Simulated lab: 2000 clicks on "Pay" across 3 pods (seed 42)
Dashboard: average latency 207 ms (threshold 300 ms) → green
External probe: 10/10 GET /health calls returned 200
Metric: p50 = 83 ms, p95 = 106 ms, p99 = 6089 ms
Slowest trace: 3c13ccee… total 7710 ms
Logs filtered by that trace_id: 3 lines, pod=checkout-c, step goi-cong-thanh-toan = 7689 ms
5 slowest traces: 5/5 on checkout-c, 5/5 slow at step goi-cong-thanh-toan
Checks: 4/4 passed
```
*(Output labels translated; the files themselves print Vietnamese.)*

The first two lines are what the dashboard and the probe see: both green. The p99 line is the metric saying "something is wrong", but it does not know which request. The next three lines are where the signals get tied together: take the `trace_id` of the slowest trace, filter the log store, and all five slowest traces point to the same pod and the same step (`goi-cong-thanh-toan`, "call the payment gateway"). Notice that p95 is still only 106 ms: the broken part is under 5% of traffic, so only p99 reveals it.

The lab simplifies a few things: I scan the trace store to find the slowest trace, whereas a real system usually uses an exemplar or searches traces by duration; the three stores are just arrays in memory.

## Misconceptions and common traps

- **"Having logs, metrics and traces means having observability."** With three disconnected stores you still have to guess by timestamp during an incident. Put `trace_id`/`span_id` into every log line, set the same `service.name` and pod attributes on all three signals, and turn on exemplars if your backend supports them.
- **"A green average latency means users are fine."** An average blends fast and slow requests; the SRE book's example is a 100 ms average that can still contain 5-second requests. Track the distribution with histograms and percentiles, as in [[en/posts/2026-12-12-obs-metrics|station 2]].
- **"An external probe returning 200 means the system is up."** A probe only proves that the path it walks is alive. Make the probe walk the journey that matters (a test checkout) and don't let `/health` be your only black-box signal.
- **"Observability is just a new name for monitoring."** Monitoring answers questions decided in advance and pages someone when a threshold is crossed. Observability is the ability to ask new questions of the data you already have. I need both: alerts to know something is wrong, and data with enough fields, tied together, to find out what.

## Self-check questions

> [!question]- The lab shows a 207 ms average, yet one request waited 7.7 seconds. Why are both numbers true?
> The 44 very slow requests are diluted by nearly 2000 requests of about 80 ms. They pull the average up a little, but it stays under the 300 ms threshold. Only the distribution (p99, a histogram) shows the slow tail.

> [!question]- You have the `trace_id` of a slow span at the payment gateway call. How do you find out which pod that request ran on?
> Read the span's resource attributes (pod name, `service.name`), or filter the log store by `trace_id` and look at the `pod` field. If the logs have no `trace_id`, all that's left is filtering by time and guessing.

> [!question]- An aggregated metric has no `trace_id`. From a bad p99 bar, what ways are there to reach a specific trace?
> Use an exemplar that attaches a `trace_id` to the metric point. Without exemplars, search traces by time range, `service.name` and a duration above some threshold.

> [!question]- Why not write everything as logs and compute metrics from the logs, to keep things simple?
> You can, but one log line per request costs storage and query time and is hard to keep for long. Pre-aggregated metrics are cheap to keep for months and to alert on every few seconds. I use metrics to learn that something is wrong, and logs and traces to dig in.

> [!question]- To make a black-box probe catch the 20:05 incident, what should it test? What is the tradeoff?
> A full checkout with a test account, through a sandbox payment gateway, measuring the duration too. The tradeoff: test data has to stay separate from real orders, it may reserve real stock, and the sandbox may not be slow in the same way as the real gateway.

Review the learning order on [[en/series/observability|the Observability line]].

## References

- [OpenTelemetry, Observability primer](https://opentelemetry.io/docs/concepts/observability-primer/)
- [OpenTelemetry, Signals](https://opentelemetry.io/docs/concepts/signals/)
- [OpenTelemetry, Resources](https://opentelemetry.io/docs/concepts/resources/)
- [OpenTelemetry, Logs data model](https://opentelemetry.io/docs/specs/otel/logs/data-model/)
- [OpenTelemetry, Metrics data model (Exemplars)](https://opentelemetry.io/docs/specs/otel/metrics/data-model/)
- [Google SRE book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [W3C Trace Context (Recommendation, 2021)](https://www.w3.org/TR/trace-context/)
- [Google, Dapper: a large-scale distributed systems tracing infrastructure (2010)](https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/)
