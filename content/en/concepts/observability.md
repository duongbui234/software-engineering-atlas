---
title: "Observability"
description: "The ability to ask a new question about a system using only the data it emits, including questions nobody planned for."
tags: ["observability", "monitoring"]
type: note
region: Operations Region
lang: en
---

Monitoring watches for failures I already know about: thresholds, dashboards, alerts. Observability means that when something strange happens ("unknown unknowns"), I can still ask "what do the slow requests have in common?" of the logs, metrics and traces I already have, without adding measurement code and redeploying. The precondition is signals with enough fields, tied together by `trace_id` and shared resource attributes.

Read more in [[en/posts/2026-12-12-obs-signals|Three Signals: Logs, Metrics, Traces]].
