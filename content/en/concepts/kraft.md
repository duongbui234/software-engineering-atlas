---
title: "KRaft"
description: "How Kafka keeps its own cluster metadata in the __cluster_metadata log with a controller quorum running Raft, instead of ZooKeeper."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

**KRaft** (KIP-500) moves cluster metadata (topics, partitions, leaders, ISR, dynamic configs) into a dedicated log, `__cluster_metadata`. The **controllers** keep that log with the Raft protocol: one controller is active, the others stand by and vote, so 3 controllers survive 1 failure and 5 survive 2. Each node runs as `broker`, `controller` or both (combined, fine only for development). ZooKeeper was removed for good in Kafka 4.0, so KRaft is the only way.

Read more in [[en/posts/2026-12-13-kafka-operations|KRaft, share groups and operations]].
