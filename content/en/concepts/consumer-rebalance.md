---
title: "Consumer Rebalance"
description: "Reassigning partitions when a consumer joins, leaves or expires in a group."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

A **consumer rebalance** is when the group coordinator reassigns partitions because membership changed: a new consumer joins, a consumer closes, or one expires (no heartbeat within the session timeout, no poll within `max.poll.interval.ms`). The eager style makes every machine release everything before the split; the cooperative style and the new KIP-848 protocol (GA since Kafka 4.0, enabled with `group.protocol=consumer`) move only the partitions that need to move. I used to think rebalances happen only when a machine dies; it turns out processing a batch for too long triggers one too.

Read more in [[en/posts/2026-12-13-kafka-consumer-groups|Consumer Groups and Rebalancing]].
