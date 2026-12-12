---
title: "Partition Count"
description: "The number of partitions in a topic: the parallelism ceiling of a consumer group and the scope of ordering; it can only grow, and growing it moves keys."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

The **partition count** sets how many consumers in one group can work at once, because each partition has only one reader. Kafka cannot reduce the partition count; increasing it changes `hash(key) % partitions`, so the same key may move to another partition and per-key ordering breaks at that moment. Each partition also costs a segment directory on every replica and a metadata entry, so I pick enough headroom once instead of picking a huge number.

Read more in [[en/posts/2026-12-13-kafka-operations|KRaft, share groups and operations]].
