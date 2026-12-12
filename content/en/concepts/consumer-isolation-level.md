---
title: "Consumer Isolation Level"
description: "The Kafka consumer's isolation.level setting: read_committed sees only committed transactions, read_uncommitted also sees aborted records."
tags: [kafka, messaging, transactions]
type: note
region: Messaging Region
lang: en
---

With `isolation.level=read_committed`, the consumer returns only records of committed transactions (and records outside any transaction), and stops at the last stable offset: the first record of a still-open transaction holds back everything after it. `read_uncommitted` sees everything, aborted records included. The Kafka 4.4 Java consumer defaults to `read_uncommitted`; kafkajs defaults to `read_committed`. This is a Kafka setting, not a database isolation level.

Read more in [[en/posts/2026-12-13-kafka-exactly-once|Exactly-Once in Kafka]].
