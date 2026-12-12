---
title: "Consumer Group"
description: "Consumers sharing a group.id split a topic's partitions; each partition belongs to exactly one consumer in the group."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

A **consumer group** is one department reading the log: consumers with the same `group.id` split the partitions, and each partition belongs to exactly one consumer in the group at any time. So the number of consumers with work is capped by the number of partitions; extra machines sit idle as standbys. Different groups read the same topic independently, each with its own committed offsets.

Read more in [[en/posts/2026-12-13-kafka-consumer-groups|Consumer Groups and Rebalancing]].
