---
title: "SLI"
description: "A number that measures the level of service, written as good events over valid events."
tags: ["observability", "slo"]
type: note
region: Operations Region
lang: en
---

An SLI (service level indicator) is a quantitative measure of one aspect of a service, such as the share of checkout requests that return something other than 5xx and finish in under 800ms. I write it as good events divided by valid events, and measure it as close to the user as I can, for example at the API gateway instead of in each pod's logs.

Read more in [[en/posts/2026-12-12-obs-slo|SLIs, SLOs and Error Budgets]].
