---
title: "Idempotent Producer"
description: "A producer with a producerId and per-partition sequence numbers, so the broker can drop duplicate batches when the producer resends."
tags: [kafka, messaging, reliability]
type: note
region: Messaging Region
lang: en
---

An **idempotent producer** gets a producerId from the broker and gives every batch an increasing sequence number per partition. A resent batch whose sequence was already written gets the old offset back and nothing new is appended; a batch that skips a number is rejected. It needs `acks=all`, `retries > 0` and `max.in.flight.requests.per.connection ≤ 5`; the Java client turns it on by default since Kafka 3.0, while in kafkajs you turn it on yourself. It only stops duplicates from retries within one producer session and does not replace an [[en/concepts/idempotent-consumer|Idempotent Consumer]].

Read more in [[en/posts/2026-12-13-kafka-producer|Producers: Keys, Batches, Acks]].
