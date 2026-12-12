---
title: "Error Budget"
description: "The share of failures you are allowed, equal to 1 − SLO, used to decide when to ship and when to stop."
tags: ["observability", "slo"]
type: note
region: Operations Region
lang: en
---

The error budget is 1 − SLO: for 99.9% over 30 days it is 0.1% of requests, or about 43.2 minutes of total outage if traffic is even. Product and SRE share this number: with budget left, ship; when it runs low, slow down; when it is gone, stop releases and put the effort into reliability, as the error budget policy says.

Read more in [[en/posts/2026-12-12-obs-slo|SLIs, SLOs and Error Budgets]].
