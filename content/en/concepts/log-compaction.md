---
title: "Log Compaction"
description: "Kafka recopies old segments and keeps only the last record for each key; offsets never change."
tags: [kafka, messaging, storage]
type: note
region: Messaging Region
lang: en
---

**Log compaction** (`cleanup.policy=compact`) has the log cleaner recopy closed segments and drop records that have a newer record with the same key, so the partition always keeps at least the latest state of each key. Order and offsets stay the same, so a compacted log has gaps. A record with a `null` value (a tombstone) deletes a key and is itself removed after `delete.retention.ms` (1 day by default). A compacted topic requires keys.

Read more in [[en/posts/2026-12-13-kafka-storage|Segments, retention and compaction]].
