---
title: "Symptom-based Alerting"
description: "Page on-call only when users are affected; causes belong on a dashboard."
tags: ["observability", "alerting"]
type: note
region: Operations Region
lang: en
---

I page on-call based on what users see, such as the rate of failed checkouts or an error budget burning fast, not on the CPU or connection pool of each pod. Those causes are still measured, but they live on a dashboard to answer "why" while debugging. Every page must be urgent, actionable and need human judgment; anything that can wait until morning becomes a ticket, and anything robotic gets automated.

Read more in [[en/posts/2026-12-12-obs-alerting|Alerts, Runbooks and Postmortems]].
