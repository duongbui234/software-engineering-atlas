---
title: "Runbook"
description: "A short page tied to one alert: symptom, checks, mitigation, who to notify."
tags: ["observability", "incident-response"]
type: note
region: Operations Region
lang: en
---

A runbook is a short document whose link sits right in the alert's annotations. It says what the symptom looks like, what to check first, which mitigation step is safe (rollback, shifting traffic to a backup path) and who needs to know. I see the runbook as what lets on-call act correctly at midnight before anyone knows the root cause.

Read more in [[en/posts/2026-12-12-obs-alerting|Alerts, Runbooks and Postmortems]].
