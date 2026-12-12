---
title: "Partition"
description: "One part of a topic: an append-only log with its own order, stored on a broker."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

A **partition** is an append-only log; each topic has one or more partitions spread across brokers. Kafka guarantees that a partition is read in the order it was written, but there is no shared order across partitions. Records with the same key always go to the same partition, so events that must stay in order with each other should share a key.

Read more in [[en/posts/2026-12-13-kafka-log|A log instead of a queue]].
