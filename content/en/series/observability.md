---
title: "The Observability Line"
description: "Follow one checkout click at sale time from logs, metrics and traces through sampling and SLOs to alerts and postmortems."
series: observability
code: OBS
region: Operations Region
draft: false
lang: en
stations:
  - name: "Three Signals: Logs, Metrics, Traces"
    concepts: ["Observability", "Telemetry Signal", "Black-box Monitoring", "Telemetry Correlation"]
  - name: "Counters, Gauges and Histograms"
    concepts: ["Counter", "Gauge", "Histogram", "Percentile"]
  - name: "What to Measure: Golden Signals, RED, USE"
    concepts: ["Golden Signals", "RED Method", "USE Method", "Label Cardinality"]
  - name: "Distributed Tracing and Trace Context"
    concepts: ["Distributed Trace", "Span", "Trace Context Propagation", "Critical Path"]
  - name: "Sampling and the OpenTelemetry Collector"
    concepts: ["Head Sampling", "Tail Sampling", "OpenTelemetry Collector", "Exemplar"]
  - name: "SLIs, SLOs and Error Budgets"
    concepts: ["SLI", "SLO", "Error Budget", "Burn Rate"]
  - name: "Alerts, Runbooks and Postmortems"
    concepts: ["Symptom-based Alerting", "Alert Grouping", "Runbook", "Blameless Postmortem"]
---

## If you are just starting

The line follows one hypothetical example: the checkout page of a flash-sale shop. The sale opens at 20:00 sharp and thousands of people press "Checkout" at once. You need no knowledge of any framework or repo. Every station has a TypeScript script that runs on Node 22 or later, with seeded simulated data, so a rerun gives the same result. If you have not read about logs yet, start with [[en/posts/2026-11-24-flash-sale-logging|PRJ-02, the flash-sale logging system]]: this line picks up where that post stops.

## Why this order

- **OBS-01.** [[en/posts/2026-12-12-obs-signals|Three Signals: Logs, Metrics, Traces]]. The average dashboard stays green while buyers keep waiting. Link the three signals with a trace_id to answer a question nobody planned for.
- **OBS-02.** [[en/posts/2026-12-12-obs-metrics|Counters, Gauges and Histograms]]. See how metrics are stored and queried, why rate survives a pod restart, and why you never average p95s.
- **OBS-03.** [[en/posts/2026-12-12-obs-what-to-measure|What to Measure: Golden Signals, RED, USE]]. Pick the indicators for services and for resources, then keep the label count small enough that the metric store does not blow up.
- **OBS-04.** [[en/posts/2026-12-12-obs-tracing|Distributed Tracing and Trace Context]]. Stitch spans into one trace through the `traceparent` header and find the critical path.
- **OBS-05.** [[en/posts/2026-12-12-obs-sampling|Sampling and the OpenTelemetry Collector]]. Decide which traces to keep at the start or at the end of the pipeline, and jump from a chart to a trace with exemplars.
- **OBS-06.** [[en/posts/2026-12-12-obs-slo|SLIs, SLOs and Error Budgets]]. Turn "it must always work" into a measurable target and an error budget that product and operations share.
- **OBS-07.** [[en/posts/2026-12-12-obs-alerting|Alerts, Runbooks and Postmortems]]. Page on symptoms and burn rate, group notifications, then learn from incidents without blaming people.

## Versions and sources

The labs are plain TypeScript with no external libraries, run on Node 22.23. Metric mechanics follow the [Prometheus docs](https://prometheus.io/docs/concepts/metric_types/), trace headers follow [W3C Trace Context](https://www.w3.org/TR/trace-context/), sampling and the Collector follow the [OpenTelemetry docs](https://opentelemetry.io/docs/concepts/sampling/), and SLOs and alerting follow the [SRE book](https://sre.google/sre-book/service-level-objectives/) and the [SRE workbook](https://sre.google/workbook/alerting-on-slos/). The YAML configs in the posts are illustrations and do not run as is.
