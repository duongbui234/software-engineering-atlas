---
title: "Share Group"
description: "Kafka's group type for queue-style work: several consumers read the same partition, ack each record and have deliveries counted."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

A **share group** (KIP-932, Queues for Kafka; production-ready since 4.2) lets several consumers share one partition, even when there are more consumers than partitions. The broker locks each record for one consumer for a while (30 seconds by default); the consumer accepts, releases, rejects or renews it. Every delivery is counted; at `share.delivery.count.limit` (5 by default) the record is dropped, and since 4.4 (`share.version=2`) it can go to a DLQ. The price is ordering, which holds only within one batch, so I use it for work where each record stands alone, like sending one email per order.

Read more in [[en/posts/2026-12-13-kafka-operations|KRaft, share groups and operations]].
