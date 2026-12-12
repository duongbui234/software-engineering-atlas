---
title: "Producer Acks"
description: "The acks setting chooses how many replicas must acknowledge before the producer counts a send as done."
tags: [kafka, messaging, reliability]
type: note
region: Messaging Region
lang: en
---

**Producer acks** is the level of acknowledgement the producer demands: `acks=0` waits for nothing, `acks=1` waits for the leader to write to its own log, `acks=all` (or `-1`) waits for every replica currently in the ISR. The default is `all` since Kafka 3.0. "All" only means every replica *currently* in the ISR, so it has to be paired with `min.insync.replicas` for the broker to reject writes when too few replicas remain. `acks` does not change when consumers see a record; it only changes when the producer feels safe.

Read more in [[en/posts/2026-12-13-kafka-producer|Producers: Keys, Batches, Acks]].
