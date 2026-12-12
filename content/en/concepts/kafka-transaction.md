---
title: "Kafka Transaction"
description: "Wraps several writes to several partitions and the consumer's offset commit into one unit: they take effect together or are dropped together."
tags: [kafka, messaging, transactions]
type: note
region: Messaging Region
lang: en
---

In Kafka only the producer is **transactional**: it writes records to the target partitions and sends the consumer's offset along (sendOffsets), then tells the transaction coordinator to commit or abort. The coordinator records the outcome in `__transaction_state` and writes a COMMIT or ABORT marker (a control record that takes one offset) at the end of every partition touched. No line is deleted: records of an aborted transaction stay in the log, and only `read_committed` consumers skip them.

Read more in [[en/posts/2026-12-13-kafka-exactly-once|Exactly-Once in Kafka]].
