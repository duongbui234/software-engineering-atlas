---
title: "Golden Signals"
description: "Four questions for any user-facing system: latency, traffic, errors, saturation."
tags: ["observability", "metrics", "monitoring"]
type: note
region: Operations Region
lang: en
---

Google's SRE book picks these four signals if you can only measure four things: latency, traffic, errors and saturation. Two details stuck with me: keep the latency of successful and failed requests apart, and saturation is how "full" the most constrained resource is, which often shows up first as rising latency.

Read more in [[en/posts/2026-12-12-obs-what-to-measure|What to Measure: Golden Signals, RED, USE]].
