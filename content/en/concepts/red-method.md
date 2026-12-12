---
title: "RED Method"
description: "For every service, measure the Rate, Errors and Duration of its requests."
tags: ["observability", "metrics", "monitoring"]
type: note
region: Operations Region
lang: en
---

Tom Wilkie came up with RED: for every service, measure requests per second (Rate), how many of them fail (Errors) and how long they take (Duration). I use it for request-driven services, seen from the caller's side, so every service gets the same three charts and the on-call person can read a dashboard for code they didn't write.

Read more in [[en/posts/2026-12-12-obs-what-to-measure|What to Measure: Golden Signals, RED, USE]].
