---
title: "Partition Key"
description: "A Kafka record's key decides which partition it goes to; same key, same partition, so order is preserved."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

A **partition key** is the key I attach to a record so the producer can pick a ledger: the Java client hashes the key with murmur2, makes it positive and takes the remainder by the number of partitions. The same key always goes to the same partition, so every event of one order stays in order. Without a key the Java client fills partitions batch by batch (sticky), and kafkajs goes round-robin. Adding partitions changes the division, so an old key can move to another ledger while its old lines stay in the old one.

Read more in [[en/posts/2026-12-13-kafka-producer|Producers: Keys, Batches, Acks]].
