---
title: "SLO"
description: "A target for an SLI over a time window, unlike an SLA, which carries contractual consequences."
tags: ["observability", "slo"]
type: note
region: Operations Region
lang: en
---

An SLO (service level objective) is a target for an SLI over a window, for example 99.9% of checkout requests good over a rolling 30 days. I don't copy current performance into an SLO, I don't aim for 100%, and I keep the SLO tighter than the SLA (the contract with consequences) to leave a safety margin.

Read more in [[en/posts/2026-12-12-obs-slo|SLIs, SLOs and Error Budgets]].
