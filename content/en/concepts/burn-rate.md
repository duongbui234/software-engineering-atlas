---
title: "Burn Rate"
description: "How fast the error budget is spent compared with the plan: the observed error rate divided by 1 − SLO."
tags: ["observability", "slo"]
type: note
region: Operations Region
lang: en
---

Burn rate is the observed error rate divided by 1 − SLO. A burn rate of 1 spends exactly the whole budget by the end of the window, and the budget consumed equals burn rate times the measurement window divided by the SLO period: 14.4 for 1 hour is 2% of a 30-day budget. I use it as the basis for alerts at station 7.

Read more in [[en/posts/2026-12-12-obs-slo|SLIs, SLOs and Error Budgets]].
