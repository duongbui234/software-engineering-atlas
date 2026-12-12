---
title: "Partition Assignment"
description: "The sheet saying which partition belongs to which consumer in a group; computed by the client (classic) or by the broker (KIP-848)."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

**Partition assignment** is the result of splitting partitions among the members of a consumer group. In the classic protocol, a leader consumer computes it with a client-side assignor (the Java client defaults to Range with a path to CooperativeSticky; kafkajs uses RoundRobin). In the new KIP-848 protocol, the broker computes it with the `uniform` (default) or `range` assignor and tries to keep the remaining machines' partitions where they are.

Read more in [[en/posts/2026-12-13-kafka-consumer-groups|Consumer Groups and Rebalancing]].
