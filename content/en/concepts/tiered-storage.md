---
title: "Tiered Storage"
description: "Kafka moves old segments to a remote store such as S3, so broker disks keep only recent data."
tags: [kafka, messaging, storage]
type: note
region: Messaging Region
lang: en
---

**Tiered storage** (KIP-405) splits storage into two tiers: broker disks keep data according to `local.retention.ms` / `local.retention.bytes`, while closed segments are copied to a remote store and kept according to `retention.*`. When a consumer reads an old offset, the broker fetches it from the remote store. Kafka only provides the `RemoteStorageManager` interface: you have to install a plugin for a specific store. It does not work for compacted topics.

Read more in [[en/posts/2026-12-13-kafka-storage|Segments, retention and compaction]].
