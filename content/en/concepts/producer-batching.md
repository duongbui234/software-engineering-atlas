---
title: "Producer Batching"
description: "A Kafka producer groups records per partition into batches and sends one request per batch, trading a little latency for throughput."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

**Producer batching** is the producer accumulating records in memory per partition and sending the whole batch in one request. A batch goes out once it reaches `batch.size` (16384 bytes by default) or once it has waited `linger.ms` (5 ms by default since Kafka 4.0, 0 before that). Compression (`compression.type`, none by default) applies to the whole batch, and the broker keeps the compressed batch as is on disk. kafkajs has no `linger.ms`: one call to `send()` with many records is one batch.

Read more in [[en/posts/2026-12-13-kafka-producer|Producers: Keys, Batches, Acks]].
