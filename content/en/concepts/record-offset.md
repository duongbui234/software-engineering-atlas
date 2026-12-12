---
title: "Record Offset"
description: "The position of a record within one partition, starting at 0 and increasing."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

An **offset** is a 64-bit integer that numbers the records in a partition, starting at 0 and increasing in write order. It is unique only within that partition, so pointing at one record takes the topic, the partition and the offset. A consumer group's read position in each partition is also just one offset: the next record to read.

Read more in [[en/posts/2026-12-13-kafka-log|A log instead of a queue]].
