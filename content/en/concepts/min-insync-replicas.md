---
title: "Min In-Sync Replicas"
description: "The minimum ISR size for an acks=all write to be accepted; below it the broker returns NOT_ENOUGH_REPLICAS."
tags: [kafka, messaging, reliability]
type: note
region: Messaging Region
lang: en
---

**min.insync.replicas** is a topic setting (or cluster default): with `acks=all`, if the ISR is smaller than this number the broker rejects the write with `NOT_ENOUGH_REPLICAS` instead of accepting a record that sits on too few machines. The topic default is 1. The usual trio is RF = 3, `min.insync.replicas` = 2, `acks=all`: one broker can die and writes still go through; setting it equal to RF means one dead broker stops all writes.

Read more in [[en/posts/2026-12-13-kafka-replication|Replicas, ISR and the high watermark]].
