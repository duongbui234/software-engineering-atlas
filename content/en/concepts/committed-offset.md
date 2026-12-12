---
title: "Committed Offset"
description: "A group's bookmark in each partition: the offset of the next record to read, stored in __consumer_offsets."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

A **committed offset** is the position a consumer group records for each partition: the offset of the *next* record to read. The coordinator stores it in the compacted topic `__consumer_offsets`; whoever gets the partition after a rebalance resumes from there. Committing after processing gives [[en/concepts/at-least-once-delivery|at-least-once]] (duplicates possible), committing before gives at-most-once (losses possible). A group without a committed offset follows `auto.offset.reset` (`latest` by default).

Read more in [[en/posts/2026-12-13-kafka-consumer-groups|Consumer Groups and Rebalancing]].
