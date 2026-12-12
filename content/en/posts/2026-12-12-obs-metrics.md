---
title: "Counters, Gauges and Histograms: How Metrics Are Stored"
description: "Understand how counters, gauges and histograms are stored and queried, so you don't misread rate when a pod restarts and don't average the p95 of several pods."
date: 2026-12-12
tags: ["observability", "metrics", "prometheus"]
type: learn
level: intermediate
series: observability
part: 2
draft: false
lang: en
sources:
  - https://prometheus.io/docs/concepts/metric_types/
  - https://prometheus.io/docs/practices/histograms/
  - https://prometheus.io/docs/prometheus/latest/querying/functions/
  - https://prometheus.io/docs/practices/naming/
  - https://sre.google/sre-book/monitoring-distributed-systems/
  - https://opentelemetry.io/docs/specs/otel/metrics/data-model/
---

> [!tldr] Quick read
> - A [[en/concepts/metric-counter|counter]] only goes up and resets to 0 when the process restarts. Its raw value is almost useless, so I read it through `rate()`: the average per-second increase, with resets already handled.
> - A [[en/concepts/metric-gauge|gauge]] is a number that moves up and down freely, like requests in flight or queue length. Never use a counter for something that can go down.
> - A classic [[en/concepts/metric-histogram|histogram]] does not keep individual observations: it counts how many land in each `_bucket{le}` (cumulatively), plus `_sum` and `_count`. `histogram_quantile()` interpolates inside a bucket, so badly placed buckets produce numbers that are far off.
> - A [[en/concepts/percentile|percentile]] can't be added or averaged. For a cluster-wide p95, sum the buckets of every pod first, then compute the quantile.

> [!info] Context
> The running example of this line is the checkout page of a self-built flash-sale shop: at exactly 20:00 the sale opens and thousands of people race for a few hundred units. One click on "Pay" goes through the API gateway, the checkout service, a stock reservation in Redis, an external payment gateway, and finally an order saved in PostgreSQL, and the backend runs as several pods. You need no knowledge of any framework or repo. Every number in this post comes from a simulated lab with a fixed seed. The metric model here is the one used by Prometheus and OpenMetrics. OpenTelemetry has matching types under different names, which I cover at the end of How it works.

> [!abstract]- Quick glossary for this post (click to open)
> - **Metric**: a named number measured repeatedly over time. Each combination of name and labels is its own **time series**.
> - **Label**: a key-value pair attached to a metric, such as `pod="pod-c"`, used to filter and aggregate.
> - **Prometheus**: a system that collects and stores metrics. It visits each pod on a schedule to collect the numbers, which is called a **scrape**, through the `/metrics` path.
> - **Client library**: a library running inside the application process that keeps the counters in RAM and prints them at `/metrics`.
> - **PromQL**: the Prometheus query language. `rate()`, `sum()` and `histogram_quantile()` are its functions.
> - **Pod**: one running copy of the backend. A pod can be restarted at any moment.
> - **p95**: the threshold at or below which roughly 95% of measurements fall. The 0.95 quantile and the 95th percentile mean the same thing.

## Picture it first: electricity, fuel and the checkout counter

At [[en/posts/2026-12-12-obs-signals|station 1]] I separated the three signals: logs, metrics and traces. This station opens up the metrics box. I picture a shop with an electricity meter, a delivery van and a busy checkout counter.

| Everyday life | Concept |
|---|---|
| The electricity meter only runs forward. To know this month's usage, subtract the first reading from the last. A new meter starts at 0 | Counter |
| The fuel gauge goes up when you fill the tank and down when you drive. You only read the current value | Gauge |
| The cashier has a few boxes: "waited under 1 minute", "under 3 minutes", "under 10 minutes". After each customer, a marble goes into the matching box | Histogram |
| The sentence "95% of customers wait no more than 4 minutes" | Percentile |

```mermaid
flowchart TB
  A["A customer pays<br/>(one request)"]
  A --> B["Meter ticks up 1<br/>(counter)"]
  B --> C["Drop a marble in<br/>the box for that wait<br/>(histogram)"]
  C --> D["End of shift: count<br/>marbles per box"]
  D --> E["Estimate: 95% of<br/>customers wait ≤ X<br/>(percentile)"]
```

The picture also shows where information gets lost. A box only remembers how many marbles it holds, not how long each customer waited. If every box is wide, "95% of customers wait no more than X" is only a rough estimate.

## The problem: the average p95 of 3 pods

I used to think metrics were "logs with numbers": each request writes a line with its duration, and you compute whatever you like later. It turns out Prometheus never sees individual requests. A pod only keeps a few running totals in RAM, and every 15 seconds Prometheus comes by to collect them. Between two visits, every detail has already been folded in.

The first consequence I ran into: a dashboard had a "checkout p95" panel that averaged the p95 of three pods. In the lab, two pods are fast (about 135 ms) and one is much slower (657 ms). The average comes out at 310 ms, which looks fine. But the real p95 of all requests combined is 519 ms, because the slowest 5% all come from the slow pod. The question of this station: how are metrics actually stored, and why is that 310 ms meaningless?

## How it works

**A counter only goes up.** A counter tracks things that accumulate: requests, errors, bytes sent. According to the Prometheus docs, it only increases or resets to 0 when the process restarts, and it must not be used for a value that can go down. A raw value like `checkout_requests_total = 18342` tells you almost nothing. What I need is a speed, so I read it with `rate(checkout_requests_total[5m])`: the average per-second increase over 5 minutes. `rate()` detects resets (a value that drops) on its own and extrapolates to both ends of the window. When combining pods, the docs say **rate first, then sum**: `sum(rate(...))`. If you add up the pods' counters first, a pod restart only makes the total dip, and nothing can tell it was a reset. [Prometheus, metric types](https://prometheus.io/docs/concepts/metric_types/), [Prometheus, functions](https://prometheus.io/docs/prometheus/latest/querying/functions/)

**A gauge moves up and down.** A gauge is a snapshot of right now: requests in flight, open database connections, queue length (like RabbitMQ's [[en/concepts/queue-metrics|Queue Metrics]]). You read a gauge's value, `avg_over_time` or `max_over_time`, not `rate()`. Feed a gauge to `rate()` and every drop is mistaken for a reset.

**A classic histogram is a set of cumulative buckets.** Each call to `observe(0.42)` makes the library increment the bucket holding 0.42 seconds, add 0.42 to the sum, and increment the count. At `/metrics` it prints three groups of series: `_bucket{le="..."}` is the number of observations less than or equal to `le` (hence cumulative: each bucket contains the ones before it), `_sum` is the total of all values, and `_count` is the number of observations, exactly equal to the `le="+Inf"` bucket. All three are counters, so they are also read through `rate()`. `rate(_sum) / rate(_count)` gives the average latency. [Prometheus, histograms](https://prometheus.io/docs/practices/histograms/)

The quantile is computed on the Prometheus side at query time:

```text
histogram_quantile(0.95, sum by (le) (rate(checkout_duration_seconds_bucket[5m])))
```

`sum by (le)` adds up the buckets with the same boundary across all pods and keeps `le`. Then `histogram_quantile` finds the bucket holding the 95% rank and **interpolates linearly** inside it, which assumes observations are spread evenly between the two boundaries. The lowest bucket is assumed to start at 0. If the quantile falls into the `+Inf` bucket, the function returns the upper bound of the second-highest bucket, because it has no idea how far the last bucket stretches.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/obs-metrics/pipeline.en.html" title="One number from code to dashboard" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> The pod only keeps running totals; the rate, the sum across pods and the quantile are all computed by Prometheus at query time.</span><a href="../diagrams/obs-metrics/pipeline.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

**Wrong buckets, far-off estimates.** A classic histogram's error is bounded by the width of the bucket holding the quantile. The Prometheus docs have an example that I reproduce in the lab: latencies cluster around 320 ms, the nearest bucket is 300–450 ms, and `histogram_quantile(0.95, ...)` returns about 443 ms. The service is only slightly over its 300 ms SLO, yet the dashboard reports it as almost half again slower. The fix is to put a few boundaries around the values you care about, especially right at the SLO threshold (`le="0.3"`). Changing boundaries later is painful, because each `le` is its own time series. How series multiply with labels is the subject of [[en/concepts/label-cardinality|Label Cardinality]] at [[en/posts/2026-12-12-obs-what-to-measure|station 3]].

**Summaries and native histograms.** A summary computes quantiles inside the process over a sliding window and prints `{quantile="0.95"}`. Since each pod has already computed its quantile, the Prometheus docs say averaging them yields statistically nonsensical values, and summaries can't be aggregated across instances. Histograms can, because buckets add up. The current docs recommend: if you can, choose **native histograms**, which generate narrow buckets automatically, need no boundary configuration, and are more accurate and generally more efficient than classic histograms. Classic histograms come second, and summaries only when you don't need to aggregate.

**Percentiles and the tail.** Google's SRE book warns that the mean hides the tail: a service averaging 100 ms at 1,000 requests per second can still have 1% of requests taking 5 seconds. It recommends counting requests in latency buckets spaced exponentially (roughly a factor of 3 per step) so you see the whole distribution. Percentiles don't add up either: the p95 of A plus the p95 of B is not the p95 of anything. [Google SRE book, ch. 6](https://sre.google/sre-book/monitoring-distributed-systems/)

| Type | How the value changes | Read with | Example name |
|---|---|---|---|
| Counter | Only goes up, resets on restart | `rate()`, `increase()` | `checkout_requests_total` |
| Gauge | Up and down | value, `max_over_time` | `checkout_inflight_requests` |
| Histogram | Each bucket is a counter | `histogram_quantile` over `sum by (le)` | `checkout_duration_seconds` |
| Summary | Precomputed quantiles | per instance, no aggregation | `..._seconds{quantile="0.95"}` |

**Naming.** Prometheus recommends base units: seconds instead of milliseconds, bytes instead of megabytes, with the unit as a suffix (`_seconds`, `_bytes`). Counters also get a `_total` suffix, placed after the unit: `process_cpu_seconds_total`. [Prometheus, naming](https://prometheus.io/docs/practices/naming/)

**On the OpenTelemetry side.** The OTel data model has Sum (with a monotonic flag and a temporality), Gauge, Histogram and ExponentialHistogram. A cumulative monotonic Sum corresponds to a Prometheus counter, Histogram corresponds to a histogram, and Summary is kept only for compatibility. A delta Sum has to be converted to cumulative before it goes into Prometheus. [OTel metrics data model](https://opentelemetry.io/docs/specs/otel/metrics/data-model/)

## Runnable example

Run `node content/code/obs-metrics/buckets.ts` (Node 22 or later). The script implements a counter that resets partway through, a gauge, and a histogram with buckets `[0.05, 0.1, 0.25, 0.5, 1, 2.5, +Inf]` seconds, then generates 2,000 simulated latencies per pod (pod-c is the slow one). [Download the script](../code/obs-metrics/buckets.ts)

```ts
function simpleRate(samples: Sample[]): number {
  let increase = 0
  for (let i = 1; i < samples.length; i++) {
    const diff = samples[i].v - samples[i - 1].v
    increase += diff >= 0 ? diff : samples[i].v
  }
  return increase / (samples[samples.length - 1].t - samples[0].t)
}

function histogramQuantile(q: number, bounds: number[], cum: number[]): number {
  const total = cum[cum.length - 1]
  const rank = q * total
  const b = cum.findIndex((c) => c >= rank)
  if (b === bounds.length - 1) return bounds[bounds.length - 2] // falls into +Inf
  const lower = b === 0 ? 0 : bounds[b - 1]
  const prev = b === 0 ? 0 : cum[b - 1]
  return lower + (bounds[b] - lower) * ((rank - prev) / (cum[b] - prev))
}
```

```text
Counter: simple rate 9.50 req/s, last minus first -3.83 req/s
In-flight gauge 5 → 12 → 3 → 8: rate reads 0.33/s, actual change 0.07/s
p95 per pod: 134 ms, 139 ms, 657 ms
Average of the three p95s: 310 ms
True pooled p95 (sorting 6000 samples): 519 ms
Sum buckets, then histogram_quantile: 569 ms
Around 320 ms: true p95 324 ms, bucket 300–450 gives 443 ms, fine buckets give 324 ms
Checks: 5/5 passed
```
*(Output labels translated; the files themselves print Vietnamese.)*

Line by line. The pod receives a steady 10 requests per second, dies at second 66 and comes back. Subtracting the first value from the last gives a negative speed, while `simpleRate` gives 9.5, not 10: the 60 requests between the scrape at second 60 and the crash were never collected, so they are simply gone. My function doesn't extrapolate the way the real `rate()` does, but it handles resets the same way. The gauge line shows `rate()` on a gauge reading the drop 12 → 3 as a reset. The three p95 lines answer the opening question: the average is 310 ms, the true pooled value is 519 ms, and summing buckets before computing gives 569 ms, off but still inside the 0.5–1 second bucket that holds the right answer. The last line reproduces the 443 ms example from Prometheus, and adding two boundaries at 0.325 and 0.35 is enough to bring it back to 324 ms.

## Misconceptions and common traps

- **"Averaging the pods' p95 gives the overall p95."** Each p95 has already thrown away the distribution beneath it, so the pieces can't be put back together. The lab gives 310 ms against a true 519 ms. The right way: `histogram_quantile(0.95, sum by (le) (rate(..._bucket[5m])))`, or look at p95 per pod to find the slow one, but don't mix the two jobs.
- **"A counter dropping to 0 means lost data."** Dropping to 0 just means the process restarted, and `rate()` has already accounted for it. What is really lost is the increase between the last scrape and the moment the process died. To know whether a pod restarted, look at its restart count, not at the raw counter.
- **"A histogram gives an exact p95."** It only gives an estimate, with an error up to the bucket width. When a p95 graph sits flat exactly on a boundary such as 2.5 seconds, the quantile has most likely fallen into the `+Inf` bucket. Put boundaries around the SLO, or use native histograms if your library supports them.
- **"Use a counter for open connections and call dec when one closes."** A counter has no way down. Something that can go down is a gauge, and it is named without `_total` so whoever reads the PromQL doesn't wrap `rate()` around it.

## Self-check questions

> [!question]- The raw graph of `checkout_requests_total` on pod-b drops to 0 at 20:03. Were requests lost? Which query should you use?
> A counter resets to 0 when the process restarts. Use `sum(rate(checkout_requests_total[5m]))`: rate per pod first, sum afterward, and the reset is adjusted automatically. Only the increase after the last scrape before the pod died is lost.

> [!question]- During an incident, the p95 panel sits at exactly 2.5 seconds for 10 minutes. Why, and how do you find the real latency?
> The largest finite bucket is `le="2.5"`. When more than 5% of requests exceed 2.5 seconds, the quantile falls into the `+Inf` bucket and the function returns the upper bound of the second-highest bucket. Look at the ratio of `rate(_bucket{le="+Inf"}) - rate(_bucket{le="2.5"})` to `rate(_count)`, and add a larger bucket if needed.

> [!question]- The SLO is "95% of requests under 300 ms". Which boundary does the histogram need, and how do you compute the success ratio?
> It needs exactly `le="0.3"`. The success ratio is `sum(rate(..._bucket{le="0.3"}[5m])) / sum(rate(..._count[5m]))`. Without a 0.3 boundary you have to interpolate, and the number is only an estimate.

> [!question]- Tradeoff: what is the harm in adding lots of buckets just to be safe?
> Each boundary is its own time series, multiplied by every label combination, so storage and query costs grow. Place boundaries densely around the thresholds that matter and sparsely elsewhere, or switch to native histograms.

> [!question]- The previous team used a `{quantile="0.95"}` summary on 3 pods. Can you combine it into a cluster-wide p95?
> No. A summary computes quantiles inside each process; averaging or adding those quantiles doesn't give an overall quantile. To aggregate, you have to switch to a histogram.

Review the learning order on [[en/series/observability|the Observability line]].

## References

- [Prometheus, Metric types](https://prometheus.io/docs/concepts/metric_types/)
- [Prometheus, Histograms and summaries](https://prometheus.io/docs/practices/histograms/)
- [Prometheus, Query functions](https://prometheus.io/docs/prometheus/latest/querying/functions/)
- [Prometheus, Metric and label naming](https://prometheus.io/docs/practices/naming/)
- [Google SRE book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [OpenTelemetry, Metrics data model](https://opentelemetry.io/docs/specs/otel/metrics/data-model/)
