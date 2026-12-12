---
title: "Kafka Record"
description: "One event in Kafka: key, value, headers and timestamp."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

A **record** (also called an event or a message) has a key (used to pick the partition, may be empty), a value (a sequence of bytes Kafka does not look into), headers (extra name-value pairs) and a timestamp (by default, when the producer created the record). Records are always written in batches (record batches), even a batch of one record.

Read more in [[en/posts/2026-12-13-kafka-log|A log instead of a queue]].
