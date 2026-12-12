---
title: "Sampling and the OpenTelemetry Collector: Which Traces to Keep, and Where to Decide"
description: "Sale hour produces millions of spans a minute: keeping them all is expensive and keeping a random 5% loses almost every error trace, so what do you keep, and where in the telemetry path do you decide?"
date: 2026-12-12
tags: ["observability", "tracing", "opentelemetry", "sampling"]
type: learn
level: advanced
series: observability
part: 5
draft: false
lang: en
sources:
  - https://opentelemetry.io/docs/concepts/sampling/
  - https://opentelemetry.io/docs/specs/otel/trace/sdk/
  - https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md
  - https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/loadbalancingexporter/README.md
  - https://opentelemetry.io/docs/collector/architecture/
  - https://prometheus.github.io/client_python/instrumenting/exemplars
---

> [!tldr] Quick read
> - Sampling keeps only part of the traces to cut cost, while the kept part still represents the dropped part, as long as the question is about common behavior.
> - [[en/concepts/head-sampling|Head sampling]] decides right at the root span, based only on the trace_id. It is cheap and consistent across services, but it cannot tell whether the trace will fail.
> - [[en/concepts/tail-sampling|Tail sampling]] waits until it has seen most of the trace, then decides: keep every error trace, every slow trace, plus a base ratio. The price is memory, and every span of a trace has to land in the same place.
> - The [[en/concepts/opentelemetry-collector|OpenTelemetry Collector]] is where tail sampling lives: receivers → processors → exporters, assembled into pipelines per signal, usually run in two tiers.
> - An [[en/concepts/exemplar|exemplar]] attaches a sample trace_id to a metric point, so you can jump from a p99 graph to one specific slow trace. It only helps if that trace survives sampling.

> [!info] Context
> The running example is the checkout page of a hypothetical flash-sale shop: at exactly 20:00 the sale opens and thousands of people race for a few hundred units. One click on "Pay" goes through the API gateway, the checkout service, a stock reservation in Redis, an external payment gateway, and finally an order saved in PostgreSQL, across many pods. You need no knowledge of any framework or repo; every number in this post is simulated lab data.

> [!abstract]- Quick glossary for this post (click to open)
> - **Trace, span**: a trace is the whole journey of one request; a span is one piece of work inside it (calling Redis, calling the payment gateway). See [[en/posts/2026-12-12-obs-tracing|station 4]].
> - **trace_id**: a 128-bit ID (32 hex characters) shared by every span of a trace.
> - **traceparent**: the W3C header that carries the trace_id, the parent span and the `sampled` flag to the next service ([[en/concepts/trace-context-propagation|trace context propagation]]).
> - **OTLP**: the OpenTelemetry protocol for sending spans, metrics and logs.
> - **Pod**: one running copy of the backend; many identical pods run side by side.
> - **p99, histogram bucket**: p99 is the threshold that 99% of requests come in under; a histogram counts requests per latency range (bucket). See [[en/posts/2026-12-12-obs-metrics|station 2]].
> - **Hash**: a function that turns a string into a fixed number; the same string always gives the same number.
> - **Seeded PRNG**: a pseudo-random number generator; the same seed gives the same sequence, so the lab reproduces its results exactly.

## Picture it first: security cameras in a supermarket

A supermarket has a camera at every checkout lane, but nobody can store a year of footage from every camera. There are two ways to save space, and they differ in when the decision is made.

| Everyday life | Concept |
|---|---|
| At the start of each shift, draw lots: 5% of shifts get recorded, decided before anyone knows what will happen | Head Sampling |
| Buffer everything, and at the end of the shift keep the theft clips, the clips of customers waiting too long, and a few random ones | Tail Sampling |
| The control room collects tapes from every lane, filters them and sends them to the archive | OpenTelemetry Collector |
| The stats log says "peak-hour wait: 12 minutes", with the tape number of one typical shift | Exemplar |

```mermaid
flowchart TB
  Q["Lane cameras<br/>buffer the shift"] --> P["Control room<br/>gathers each shift"]
  P --> D["Incident, or a<br/>long customer wait?"]
  D -- yes --> K["Keep the whole clip"]
  D -- no --> R["Draw 5%"]
  R -- picked --> K
  R -- missed --> X["Erase the tape"]
  K --> S["Stats log notes<br/>a typical tape number"]
```

The analogy breaks at one important point: in the supermarket, a shift is one tape. A trace is cut into many spans, produced on many pods, reaching the control room by many different routes. Most of what makes tail sampling hard lives right there.

## The problem: keeping everything is expensive, keeping a random share loses what you need

I used to think sampling was just "keep 5% to save money." The OpenTelemetry docs say that is half right: in a high-volume system, a small sample, even 1% or less, represents the rest well. But "represents" here means common behavior: average latency, the shape of a normal request. [OpenTelemetry, Sampling](https://opentelemetry.io/docs/concepts/sampling/)

What I need at 20:03 is the rare stuff: a few dozen failed payments among tens of thousands of clicks. If errors are 0.5% and I keep a random 5%, each error trace has a 1-in-20 chance of surviving. The real question of this station: what do we keep, and who has enough information to decide?

## How it works

**Head sampling: decide at the door.** The root span at the gateway decides the moment the request arrives, when nobody knows yet whether it will fail or be slow. The most common form is consistent ratio sampling: the decision is purely a function of the trace_id, so anyone holding the same trace_id reaches the same result. In the SDK spec, the classic sampler for this is `TraceIdRatioBased`, and it ignores the parent's flag; to make child services follow their parent, wrap it in `ParentBased`. `ParentBased` picks a sampler by situation: with no parent it uses the root sampler, with a sampled parent it keeps by default, with an unsampled parent it drops by default. That flag travels in the `traceparent` header covered at [[en/posts/2026-12-12-obs-tracing|station 4]]. [OTel Trace SDK, Sampling](https://opentelemetry.io/docs/specs/otel/trace/sdk/)

One detail surprised me: the spec states that the exact algorithm of `TraceIdRatioBased` was never specified, so SDKs in different languages may give different results. The spec is phasing it out in favor of `ProbabilitySampler`, which compares 56 random bits of the trace_id with a threshold and records that threshold in `tracestate` (the `th` key). The lab below models exactly this idea: take the lowest 56 bits of the trace_id as R, and keep when R ≥ threshold T.

**Tail sampling: decide after seeing most of the trace.** A downstream component holds every span of a trace in memory for a while, then applies its policies. In the Collector, the tail sampling processor waits `decision_wait` (30s by default) and holds up to `num_traces` traces (50000 by default); when it is full, by default it evicts the oldest trace. Each policy casts a vote: a "drop" vote discards the trace outright, otherwise a "sample" vote keeps it, and anything else is not kept. [Tail sampling processor README](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md)

| Policy | Keeps the trace when | Policy type in the Collector |
|---|---|---|
| Errors | A span has status ERROR | `status_code` |
| Slow | Earliest span start to latest span end exceeds the threshold | `latency` |
| Base | The trace_id hash falls in the 5% | `probabilistic` |

```yaml
# illustration only, not meant to run as is: processor in the second collector tier
processors:
  tail_sampling:
    decision_wait: 30s
    num_traces: 50000
    policies:
      - { name: giu-loi, type: status_code, status_code: { status_codes: [ERROR] } }
      - { name: giu-cham, type: latency, latency: { threshold_ms: 1500 } }
      - { name: nen-5, type: probabilistic, probabilistic: { sampling_percentage: 5 } }
```

The price sits in one sentence of the README: all spans of a trace MUST reach the same collector instance. The error span is produced on a checkout pod, the root span on a gateway pod; if they land on two different instances, no instance sees the whole trace. The recommended setup is two tiers: tier 1 runs the load-balancing exporter, which hashes the trace_id to pick an instance in tier 2; tier 2 runs tail sampling. For spans, the default routing key is exactly `traceID`. When the list of tier-2 instances changes (scaling up or down), about R/N of the routes move, so in-flight traces can get split during that window. [Load-balancing exporter README](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/loadbalancingexporter/README.md)

```yaml
# illustration only, not meant to run as is: exporter in the first collector tier
exporters:
  load_balancing:
    routing_key: traceID
    protocol:
      otlp:
        timeout: 1s
    resolver:
      dns:
        hostname: tang2-collector.observability.svc.cluster.local
```

**What the Collector is.** It is a program that receives telemetry, processes it, and exports it. Each pipeline has receivers (take data in, usually by listening on a network port), processors that run in sequence (transform, filter, sample) and exporters (send it on); each pipeline belongs to one signal: traces, metrics or logs. One receiver can feed several pipelines, and every exporter at the end of a pipeline gets its own copy of the data. If two pipelines reference the same processor configuration, each pipeline gets its own instance with its own state. [Collector architecture](https://opentelemetry.io/docs/collector/architecture/)

<figure class="figure-map" style="--ar: 4 / 3">
<div class="frame"><iframe data-archify="../../diagrams/obs-sampling/pipeline.en.html" title="Head in the pods, tail in the second collector tier" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Tier 1 hashes the trace_id so every span of a trace reaches the same tail filter; the metric branch carries exemplars that point into the trace store.</span><a href="../diagrams/obs-sampling/pipeline.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

**Combining head and tail.** Very large services can head-sample first to keep only a small share, then tail-sample later, mainly to protect the pipeline from overload. In exchange, any error trace that head sampling dropped at the pod is never seen by the tail. Head sampling here is a safety valve, not a quality filter. [OpenTelemetry, Sampling](https://opentelemetry.io/docs/concepts/sampling/)

**Counting again after sampling.** With an even 5% head sample, each kept trace stands for about 20 traces. With tail sampling, the kept set is deliberately skewed toward errors and slow requests, so you cannot scale it up. Counts (error rate, request volume) should come from metrics, which are measured on every request before any sampling happens.

**Exemplars: a bridge from metrics to traces.** A latency histogram tells you p99 jumped to 2.3 seconds, but not which request. An exemplar is a small sample, usually a trace_id, attached to a metric point such as a histogram bucket. In the Prometheus Python client, exemplars can be attached to counters and histograms, are only rendered in the OpenMetrics format, and Prometheus needs `--enable-feature=exemplar-storage` to store them. [prometheus_client, Exemplars](https://prometheus.github.io/client_python/instrumenting/exemplars)

```text
checkout_duration_seconds_bucket{le="2.5"} 1834 # {trace_id="4bf92f3577b34da6a3ce929d0e0e4736"} 2.31
```

The exemplar is attached while the request is running, while tail sampling decides about 30 seconds later. If that trace gets dropped, the link from the graph leads nowhere.

## Runnable example

The lab simulates 20000 checkouts (about 0.5% errors, 1% slow), 5 spans each. It compares a 5% head sample with tail sampling (errors + slow + a 5% base), checks that two services deciding head sampling on their own still agree, then splits the spans across two collectors in two ways. Run `node content/code/obs-sampling/keep-rate.ts` with Node 22 or later. [Download the script](../code/obs-sampling/keep-rate.ts)

```ts
// Consistent head sampling: take the lowest 56 bits of trace_id as R, keep when R >= threshold T.
// Every service computes the same result from trace_id alone, without asking anyone.
function headKeep(traceId: string, ratio: number): boolean {
  const r = BigInt('0x' + traceId.slice(-14))
  const threshold = BigInt(Math.round((1 - ratio) * 2 ** 56))
  return r >= threshold
}
```

```text
Simulated: 20000 traces, 107 errors, 204 slow (> 1500 ms)
Head 5%: kept 1007 traces (5035 spans), errors 6/107, slow 9/204
Tail: kept 1303 traces (6515 spans), errors 107/107, slow 204/204
Error count estimated from head: 6 × 20 = 120 (actual: 107)
Gateway and checkout decide the same: yes (20000 traces)
2 collectors, spans split at random: error traces kept whole 8/107, slow traces kept whole 188/204
2 collectors, split by hash(trace_id): error traces kept whole 107/107, slow traces kept whole 204/204
Checks: 5/5 passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

Reading the result: head keeps about 5% as expected, but only 6/107 error traces. Tail costs about 30% more storage and keeps every error and slow trace whole. The error count estimated from the head sample is off, 120 against 107, because 6 samples are too few to scale up. When spans land at random on two collectors, the error span sits on one side only; the other side sees nothing unusual and drops its half. Slow traces break less often (188/204) because the gateway's root span lasts the whole request, so whichever side holds the root span sees the slowness. Splitting by hash(trace_id) matches a single collector exactly.

## Misconceptions and common traps

- **"Keeping a random 5% represents everything."** A small sample represents common behavior well, but a 0.5% event is left with a handful of samples, not enough to debug or to count. Keep error and slow traces on purpose with tail sampling, and read rates from metrics.
- **"Just add the tail sampling processor to a collector cluster behind an ordinary load balancer."** An ordinary load balancer splits by connection or request, not by trace_id, so a trace's spans scatter across instances like the random split in the lab. You need a tier 1 that routes by trace_id, and you have to accept a few split traces while tier 2 scales.
- **"If every service sets its own 5% ratio sampler, traces will be consistent."** The spec says the `TraceIdRatioBased` algorithm was never specified, so two SDKs in different languages can decide differently and traces come out broken. Put the ratio sampler at the root and have child services use `ParentBased` to follow the parent's flag.
- **"Error traces in the store divided by all traces in the store gives the error rate."** After tail sampling, the store deliberately holds every error but only 5% of normal requests. In the lab, 107/1303 gives about 8.2%, while the true rate is 107/20000, about 0.5%. Count with a counter metric.

## Self-check questions

> [!question]- An error trace in the store has only the gateway's span and is missing the payment-gateway span. What do you suspect first?
> That the trace's spans were split across several tail sampling instances (no tier routing by trace_id, or tier 2 just scaled). Next, spans arriving later than `decision_wait`, or the trace being evicted after exceeding `num_traces`. Check the count of dropped traces and the routing_key setting in tier 1.

> [!question]- Why shouldn't the checkout service draw its own lots when it receives a request from the gateway?
> Because if it decides differently from its parent, the trace loses its middle or its beginning. With `ParentBased`, checkout reads the `sampled` flag in `traceparent` and follows it; only the root span uses the ratio sampler.

> [!question]- A system runs 10% head sampling in the pods and tail sampling in the collector. Where can error traces get lost?
> In the pods: 90% of traces are dropped by head sampling before the tail ever sees them, error traces included. Head sampling there only guards against overload; if every error must be kept, the pods have to send everything and the cost goes into the tail tier.

> [!question]- The dashboard computes an 8% error rate from the trace store, while the metrics say 0.5%. Which do you trust?
> The metrics. After tail sampling, the trace store is deliberately skewed toward errors; metrics count every request before sampling.

> [!question]- You click an exemplar on the p99 graph and the trace store says it cannot find the trace. What are the possibilities?
> Tail sampling dropped that trace (the exemplar was attached before the decision existed), or it has passed the trace store's retention. With tail sampling, let a latency policy keep the over-threshold traces that exemplars tend to point at.

> [!question]- The tail tier reports dropping traces because memory is full. Raise `num_traces` or lower `decision_wait`?
> Both can reduce dropped traces, and the README says both increase memory use. Lowering `decision_wait` has its own cost: traces longer than the wait get decided before all their spans arrive. Sometimes the right move is adding tier-2 instances.

Review the learning order on [[en/series/observability|the Observability line]].

## References

- [OpenTelemetry: Sampling](https://opentelemetry.io/docs/concepts/sampling/)
- [OpenTelemetry Specification: Tracing SDK, Sampling](https://opentelemetry.io/docs/specs/otel/trace/sdk/)
- [Tail sampling processor README (opentelemetry-collector-contrib)](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md)
- [Load-balancing exporter README (opentelemetry-collector-contrib)](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/loadbalancingexporter/README.md)
- [OpenTelemetry Collector: Architecture](https://opentelemetry.io/docs/collector/architecture/)
- [Prometheus Python client: Exemplars](https://prometheus.github.io/client_python/instrumenting/exemplars)
