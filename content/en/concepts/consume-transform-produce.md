---
title: "Consume-Transform-Produce"
description: "The loop that reads from a topic, processes, and writes to another topic, with the read offset committed in the same transaction as the output records."
tags: [kafka, messaging, transactions]
type: note
region: Messaging Region
lang: en
---

I read a batch from the input topic, write the results to the output topic and send the read offset along in **the same transaction**, with auto-commit off and the consumer reading `read_committed`. Wherever it dies, the rerun reads from the committed offset and creates no duplicates in the output. This exactly-once only holds within Kafka: email, a payment gateway or an outside database still need an idempotent consumer or an outbox.

Read more in [[en/posts/2026-12-13-kafka-exactly-once|Exactly-Once in Kafka]].
