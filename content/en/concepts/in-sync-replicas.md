---
title: "In-Sync Replicas"
description: "The set of replicas keeping up with the leader; only they count for acks=all and can be elected leader."
tags: [kafka, messaging, reliability]
type: note
region: Messaging Region
lang: en
---

The **ISR** is the set of replicas (leader included) keeping up with the leader. A replica is dropped when its broker loses its session with the controller (`broker.session.timeout.ms`, 9 seconds by default) or fails to catch up to the end of the log within `replica.lag.time.max.ms` (30 seconds by default); it rejoins once it catches up. `acks=all` waits for every ISR member, not every assigned replica, and the ISR is not a fixed majority like Raft.

Read more in [[en/posts/2026-12-13-kafka-replication|Replicas, ISR and the high watermark]].
