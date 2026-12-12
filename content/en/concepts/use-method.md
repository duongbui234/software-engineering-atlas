---
title: "USE Method"
description: "For every resource, check Utilization, Saturation and Errors."
tags: ["observability", "metrics", "monitoring"]
type: note
region: Operations Region
lang: en
---

Brendan Gregg's USE applies to each resource: CPUs and disks, but also a connection pool, a thread pool or a queue. Utilization is the share of time the resource is busy, saturation is the work that has to queue, and errors count failures such as timeouts while acquiring a connection. I use USE to find the bottleneck once [[en/concepts/red-method|RED]] says a service is in trouble.

Read more in [[en/posts/2026-12-12-obs-what-to-measure|What to Measure: Golden Signals, RED, USE]].
