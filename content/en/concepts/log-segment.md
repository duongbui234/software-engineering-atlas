---
title: "Log Segment"
description: "One set of files of a Kafka partition, named after its first offset; only the last one takes new writes."
tags: [kafka, messaging, storage]
type: note
region: Messaging Region
lang: en
---

A **log segment** is one volume of the logbook: on disk, each partition is a directory of `.log` files (record batches), `.index` files (offset → byte position) and `.timeindex` files (time → offset), each set named after its first offset. Only the last one (the active segment) is appended to; it is closed when it reaches `segment.bytes` (1 GiB by default) or `segment.ms` (7 days by default). Retention, compaction and tiered storage all work one whole segment at a time and never touch the open one.

Read more in [[en/posts/2026-12-13-kafka-storage|Segments, retention and compaction]].
