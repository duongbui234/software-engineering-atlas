---
title: "Consumer Lag"
description: "The distance between the end of a partition and the position a consumer group has committed: log end offset minus committed offset."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

The **consumer lag** of a partition is the log end offset minus the group's committed offset, measured with `kafka-consumer-groups.sh --describe` or the admin API. I read it per partition (a total can hide one stuck partition), as the waiting time of the oldest unprocessed record, and as a trend: lag jumping at sale time is normal; lag that keeps growing, or stands still on one partition, is the worrying kind.

Read more in [[en/posts/2026-12-13-kafka-operations|KRaft, share groups and operations]].
