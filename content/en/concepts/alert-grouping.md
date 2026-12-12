---
title: "Alert Grouping"
description: "Bundle alerts of the same kind into one notification so on-call is not buried."
tags: ["observability", "alerting", "alertmanager"]
type: note
region: Operations Region
lang: en
---

When 40 pods all report high CPU, Alertmanager groups them by the labels in `group_by` (for example `alertname` and `service`) into one notification instead of 40. It works alongside three other mechanisms: deduplication drops repeated sends, inhibition mutes secondary alerts while a root alert is firing, and a silence mutes alerts by matcher for a while. The shared goal is that each incident reaches on-call as one clear signal.

Read more in [[en/posts/2026-12-12-obs-alerting|Alerts, Runbooks and Postmortems]].
