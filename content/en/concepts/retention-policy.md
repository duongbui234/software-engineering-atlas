---
title: "Retention Policy"
description: "The rule that deletes old data from a Kafka topic by time or size, one whole segment at a time."
tags: [kafka, messaging, storage]
type: note
region: Messaging Region
lang: en
---

A **retention policy** with `cleanup.policy=delete` (the default) deletes a closed segment once the newest record in it is older than `retention.ms` (7 days by default) or once the partition grows past `retention.bytes` (no limit by default, counted per partition). Because it deletes whole segments and never the open one, records usually live longer than the retention number. Reading deletes nothing: a consumer slower than retention loses what it has not read yet.

Read more in [[en/posts/2026-12-13-kafka-storage|Segments, retention and compaction]].
