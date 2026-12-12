---
title: "High Watermark"
description: "The offset every ISR member has copied up to; consumers can read only the records below it."
tags: [kafka, messaging, reliability]
type: note
region: Messaging Region
lang: en
---

The **high watermark** is the offset right after the last record every ISR member has; records below it are committed. Consumers get only records below the high watermark, whatever `acks` the producer used, and `acks=all` replies once the high watermark passes the record. Under the strict min ISR rule, the high watermark does not advance while the ISR is smaller than `min.insync.replicas`.

Read more in [[en/posts/2026-12-13-kafka-replication|Replicas, ISR and the high watermark]].
