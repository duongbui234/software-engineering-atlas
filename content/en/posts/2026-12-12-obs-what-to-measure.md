---
title: "What to Measure: Golden Signals, RED, USE"
description: "The team has 300 charts and still can't say whether checkout is healthy: pick metrics with the golden signals, RED and USE, then pick labels that won't blow up the metrics store."
date: 2026-12-12
tags: ["observability", "metrics", "monitoring"]
type: learn
level: intermediate
series: observability
part: 3
draft: false
lang: en
sources:
  - https://sre.google/sre-book/monitoring-distributed-systems/
  - https://grafana.com/blog/the-red-method-how-to-instrument-your-services/
  - https://www.brendangregg.com/usemethod.html
  - https://prometheus.io/docs/practices/naming/
  - https://prometheus.io/docs/practices/instrumentation/
---

> [!tldr] Quick read
> - The [[en/concepts/golden-signals|golden signals]] are four questions for any user-facing system: latency, traffic, errors, saturation. Keep the latency of successful requests and failed requests apart.
> - The [[en/concepts/red-method|RED Method]] applies to **every service**: Rate, Errors, Duration. It looks from the caller's side.
> - The [[en/concepts/use-method|USE Method]] applies to **every resource** (CPU, connection pool, queue): Utilization, Saturation, Errors. RED tells you users are suffering; USE points at the resource that is choking.
> - [[en/concepts/label-cardinality|Label cardinality]]: every combination of labels is its own time series, and the series count is bounded by the product of each label's number of values. `user_id`, email, `order_id` and raw URLs never become labels; they belong in logs and traces.

> [!info] Context
> The whole line shares one made-up example: the checkout page of a flash-sale shop. At exactly 20:00 the sale opens and thousands of people race for a few hundred units. One click on "Pay" goes through the API gateway, the checkout service, stock reservation in Redis, an external payment gateway, and finally an order write to PostgreSQL, across many pods. You need no knowledge of any framework or repo; every number in this post is simulated lab data. This post follows [[en/posts/2026-12-12-obs-metrics|station 2]], where I learned counters, gauges and histograms.

> [!abstract]- Quick glossary for this post (click to open)
> - **Time series**: a sequence of (timestamp, value) pairs for one metric with exactly one set of labels. The metrics store keeps and computes everything per sequence.
> - **Label**: a `key="value"` pair attached to a metric, such as `route="/checkout"`, that splits one metric into several series.
> - **Prometheus**: a very common system for collecting and storing metrics as time series. This post uses its naming conventions and its advice on labels.
> - **Pod**: one running copy of the backend. Many identical pods run at the same time.
> - **Connection pool**: a set of database connections opened in advance. A request borrows one and returns it when done; when none is free, it has to wait.
> - **5xx, 4xx**: groups of HTTP status codes. 5xx means a server-side error, 4xx a client-side one (bad input, not found).
> - **p95, p99**: the 95th and 99th [[en/concepts/percentile|percentile]] of latency, from station 2. A [[en/concepts/metric-histogram|histogram]] is how a metric stores the latency distribution in buckets.
> - **Run queue**: the line of threads that are ready to run but have no free CPU yet.

## Picture it first: a restaurant owner reading the books every night

| Everyday life | Concept |
|---|---|
| The four questions the owner asks every night: how long dishes take to come out, how many guests came in, how many dishes were sent back, how full the kitchen got | [[en/concepts/golden-signals\|Golden Signals]] |
| The front counter's log: how many dishes guests ordered each hour, how many were sent back, how long each took to come out | [[en/concepts/red-method\|RED Method]] |
| The head chef's log for each station: stove, oven and prep table, how long each was busy, how many tickets are waiting, what broke | [[en/concepts/use-method\|USE Method]] |
| A log kept by dish type and shift fills a few pages; a log with a separate entry for every guest by name gets as thick as a phone book | [[en/concepts/label-cardinality\|Label Cardinality]] |

The front counter stands where the guests are, so it sees when they suffer. The head chef stands in the kitchen, so they know where things are stuck. The owner needs both logs, and needs them thin enough to read in five minutes.

```mermaid
flowchart TB
  K["Guests order"] --> Q["Front counter<br/>dishes, sent back,<br/>time to serve"]
  Q --> B["Stove, oven, prep<br/>time busy, tickets<br/>waiting, breakdowns"]
  Q --> C["Owner reads<br/>four questions nightly"]
  B --> C
```

## The problem: 300 charts that can't answer one question

I used to think more charts meant more safety. The team dashboard had CPU per pod, heap, GC, goroutine count, Redis connection count, everything. Then at 20:05 someone asked "is checkout OK?" and the whole room opened ten tabs to guess. No chart said it plainly: how many people are paying, how many are getting errors, how long they wait.

The second story is worse. Someone wanted to find "which users are slow", so they added a `user_id` label to the latency metric. A few hours later the metrics store was eating many times more RAM and dashboard queries never finished. So this station has to answer three questions: what to measure, which labels to attach, and which labels take the metrics store down.

## How it works

### The four golden signals

Google's SRE book says that if you can measure only four metrics of a user-facing system, pick these four. [Google SRE Book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)

| Signal | Meaning | On the checkout page |
|---|---|---|
| Latency | Time to serve a request. Keep successful and failed requests apart | p95 of `POST /checkout` per kind of outcome |
| Traffic | Demand on the system, measured with a high-level metric | Checkout requests per second |
| Errors | Rate of failed requests: explicit (500), implicit (200 with wrong content), or by policy (slower than the promised threshold) | Share of 5xx, plus orders that returned 200 without reserving a unit |
| Saturation | How "full" the system is, looking at its most constrained resource | How many free slots the PostgreSQL connection pool has left |

Two details mattered most to me. First, a 500 that returns very fast drags the average latency down, so lumping them together is fooling yourself; the book also stresses that a slow error is even worse than a fast one. Second, many systems slow down well before they reach 100% capacity, and rising latency is often the early sign of saturation. The book suggests watching p99 over a short window, about one minute, to see it early; saturation also covers predictions, such as "the disk will be full in 4 hours".

### RED for every service

Tom Wilkie came up with RED in 2015 as a microservice-oriented way to monitor: for **every service**, measure Rate (requests per second), Errors (how many of those requests fail) and Duration (how long they take). Since every service gets the same three charts, the on-call person can read the dashboard for code they didn't write. He sees the golden signals as basically RED plus saturation. [Grafana, The RED Method](https://grafana.com/blog/the-red-method-how-to-instrument-your-services/)

Prometheus's instrumentation guide says the same for online-serving systems: count queries, errors and latency, and add the number of in-progress requests if useful. It advises counting a request when it finishes, so the count lines up with errors and latency, and measuring on both the client and the server side. The client side matters for the external payment gateway: I can't install metrics on their machines, so the checkout service measures RED for every call it makes out. RED fits request-driven services best; for batch jobs "requests per second" means less, and that is my own observation, not the original article's. [Prometheus, Instrumentation](https://prometheus.io/docs/practices/instrumentation/)

### USE for every resource

Brendan Gregg sums up USE in one sentence: for every resource, check utilization, saturation and errors. A resource is a physical component such as a CPU, a disk or a network card, but it can also be a software resource with a limit, such as a thread pool, a mutex or file descriptors. [Brendan Gregg, The USE Method](https://www.brendangregg.com/usemethod.html)

| Resource | Utilization | Saturation | Errors |
|---|---|---|---|
| Pod CPU | Percent of time the CPU is busy | Run queue length | (rare at the application level) |
| PostgreSQL connection pool | Connections borrowed out of the total | Requests waiting for a connection | Timeouts while waiting for a connection |
| Email queue (RabbitMQ) | Share of time consumers are busy | Messages waiting, see [[en/concepts/queue-metrics\|queue metrics]] | Messages sent to the dead letter queue |
| Redis stock reservation | Memory against `maxmemory`, see [[en/concepts/cache-metrics\|cache metrics]] | Clients waiting, keys evicted | Rejected connections, failed commands |

Gregg gives a few reading rules that I find very practical. 100% utilization is usually a bottleneck, but above 70% can already be a problem, because an average over a long interval hides short bursts at 100%. Any non-zero saturation is suspicious. Check errors first, since they are the quickest and easiest to interpret.

### RED and USE complement each other

I used to think I had to pick one of the two. It turns out they are two views of the same system: RED stands where the user is, USE stands where the machine is. At 20:00, checkout's RED shows p95 rising and 503 errors appearing; the connection pool's USE shows 99% of connections busy and hundreds of requests waiting. One answers "is something wrong", the other answers "where".

<figure class="figure-map" style="--ar: 1 / 1">
<div class="frame"><iframe data-archify="../../diagrams/obs-what-to-measure/red-use.en.html" title="Services get RED, resources get USE" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Along the path of one checkout, services carry RED at the request edge while resources carry USE, and only a few labels with a small set of values are allowed.</span><a href="../diagrams/obs-what-to-measure/red-use.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

When I meet a new component, I go down this ladder:

```mermaid
flowchart TB
  Q1["Does it take requests<br/>and answer them?"] -- yes --> R["Measure RED<br/>rate, errors, duration"]
  Q1 -- no --> Q2["Does it have capacity<br/>that can run out?"]
  Q2 -- yes --> U["Measure USE<br/>busy, waiting, errors"]
  R --> L["Few label values,<br/>bounded set?"]
  U --> L
  L -- yes --> OK["Make it a label"]
  L -- no --> LOG["Keep it in logs, traces"]
```

### Label cardinality: which labels take the store down

Prometheus says it plainly: every unique combination of label keys and values is a new time series, and you should not use labels with many values such as user IDs, email addresses or any unbounded set. Each series costs RAM, CPU, disk and network. Their advice: most metrics need no labels, a metric's cardinality should stay below 10, and once it could pass 100, look for another approach. [Prometheus, Metric and label naming](https://prometheus.io/docs/practices/naming/), [Prometheus, Instrumentation](https://prometheus.io/docs/practices/instrumentation/)

A metric's series count is bounded by the product of each label's number of values. For the lab's `http_requests_total`:

| Label | Values in the lab |
|---|---|
| `route` (normalized) | 3 |
| `status_class` (2xx, 4xx, 5xx) | 3 |
| `pod` | 3 |
| `user_id` | about 5,000 |
| Raw URL (`/orders/48213`) | almost one value per request |

The first three labels give at most 3 × 3 × 3 = 27 series (`method` adds nothing, because each route has only one method). Add `user_id` and the bound jumps to 135,000. For a latency histogram, each label set is multiplied again by the number of buckets plus `_sum` and `_count`. That is why I normalize routes into templates (`/orders/{id}`), group status codes into `status_class` when I don't need each code, and name metrics in base units, such as `http_request_duration_seconds`.

The question "which users are slow" can still be answered, just not with metrics. Per-request detail (user, order, full URL) lives in structured logs with a [[en/concepts/correlation-id|correlation id]] from [[en/posts/2026-12-12-obs-signals|station 1]], and in traces from [[en/posts/2026-12-12-obs-tracing|station 4]]. Metrics answer "how many, fast or slow"; logs and traces answer "who, which request".

## Runnable example

Run `node content/code/obs-what-to-measure/series.ts`. The script generates 30,000 simulated requests over 60 seconds around 20:00 with a seeded PRNG: 18,000 product views, 6,000 order views and 6,000 checkouts, with most checkouts packed into the first 10 seconds. Each checkout borrows one of 20 PostgreSQL connections; waiting longer than 250 ms returns a 503. The script computes RED per route and USE for the pool, then counts time series under two labeling choices. [Download the script](../code/obs-what-to-measure/series.ts)

```ts
// Normalize a raw URL into a route template: /orders/48213 -> /orders/{id}
function normalize(url: string): string {
  return url.replace(/\/\d+(?=\/|$)/g, '/{id}')
}

const good = countSeries((r) => [normalize(r.rawUrl), r.method, statusClass(r.status), r.pod])
const bad = countSeries((r) => [r.rawUrl, r.method, statusClass(r.status), r.pod, r.userId])
```

```text
RED per route (60-second window):
  GET /products/{id}   300 req/s | errors 0.4% | p95 success 57 ms | p95 errors 57 ms
  POST /checkout       100 req/s | errors 11.2% | p95 success 339 ms | p95 errors 255 ms
  GET /orders/{id}     100 req/s | errors 0.3% | p95 success 57 ms | p95 errors 57 ms
USE for the PostgreSQL pool (20 connections):
  Utilization 23% over the minute, 99% in the first 10 seconds
  Saturation: 4356 requests had to wait, 16.5 requests waiting on average over the minute
  Errors: 669 connection wait timeouts (250 ms)
Time series in http_requests_total:
  {route, method, status_class, pod}: 27
  plus user_id and raw URL:           29219
  latency histogram with 10 bounds, good labels: 27 × 13 = 351
Checks: 5/5 passed
```
*(Output labels translated; the files themselves print Vietnamese.)*

I read the output in three steps. RED shows checkout is in trouble: 11.2% errors and a p95 of 339 ms for successful requests. Failed requests are "faster" (255 ms) because they give up at the 250 ms mark; lumped together, p95 would look nicer than reality. USE points at the bottleneck: the pool is only 23% busy over the whole minute, but 99% busy in the first 10 seconds, exactly what Gregg warns about long averages. The script also asserts that checkout's 669 errors match the 669 connection wait timeouts. Finally, adding `user_id` and the raw URL turns 27 series into 29,219, almost one series per request.

## Misconceptions and common traps

- **"More charts means a clearer view."** 300 charts can't answer "are users OK?" without RED. Start every service with three RED charts and one saturation metric; detailed charts are for when you already know where to dig.
- **"A pool that is only 23% busy has plenty of room."** A per-minute average hides a 10-second burst when the pool is 99% busy. Watch saturation (work that has to wait) over short windows, because non-zero saturation is the sign that users have started queueing.
- **"One latency histogram for every request is enough."** Failed requests usually take very different times from successful ones, and mixing them hides both. Split latency by `status_class`, as the SRE book advises.
- **"Add `user_id` as a label to find the users who got errors."** Each user becomes a new series, multiplied by every other label and every bucket. Keep labels with a small, fixed set of values; look up individual users in logs and traces with a correlation id.

## Self-check questions

> [!question]- Checkout's p95 rose from 120 ms to 900 ms, the error rate is still 0.2%, and pod CPU is only 30%. What do you look at next?
> RED has already said something is wrong, so walk USE along the request's path: requests waiting for a connection in the PostgreSQL pool, whether Redis has clients waiting, and the client-side RED for calls to the payment gateway. Low CPU does not rule out another resource choking.

> [!question]- A histogram has `route` (40 values), full status code (15 values), `pod` (30 values) and 12 bucket bounds. What is the upper bound on series, and how do you shrink it?
> 40 × 15 × 30 = 18,000 label sets, each with 13 `_bucket` series (12 bounds plus `+Inf`) plus `_sum` and `_count`, so 15 series: 270,000. Switching the full code to `status_class` (about 5 values) gives 90,000; dropping `pod` from the histogram when you only need a per-route view gives 3,000.

> [!question]- Why can a 500 that returns very fast make the latency chart look falsely "good"?
> Fast failed requests pull down the average and the percentiles of the combined set while real users are getting errors. Keep success and failure latency apart, and watch the error rate alongside.

> [!question]- A consumer that sends confirmation emails reads messages from RabbitMQ. Do you measure it with RED or USE?
> Both. The queue is a resource: waiting messages are saturation, so measure it with USE. Processing each message is like a request: messages per second, failed messages and processing time are three RED-style metrics.

> [!question]- Product wants to know whether VIP customers are slower. What label do you add?
> A `tier` label with a few fixed values (regular, VIP) multiplies the series count only a few times and answers the question. If you want to know *which* VIP customer was slow, look in logs or traces; don't add `user_id` to the metric.

Review the learning order on [[en/series/observability|the Observability line]].

## References

- [Google SRE Book: Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [Grafana Labs: The RED Method, how to instrument your services](https://grafana.com/blog/the-red-method-how-to-instrument-your-services/)
- [Brendan Gregg: The USE Method](https://www.brendangregg.com/usemethod.html)
- [Prometheus: Metric and label naming](https://prometheus.io/docs/practices/naming/)
- [Prometheus: Instrumentation](https://prometheus.io/docs/practices/instrumentation/)
