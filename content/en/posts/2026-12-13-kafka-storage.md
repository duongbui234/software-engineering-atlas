---
title: "Segments, retention and compaction: how Kafka keeps its logbook from filling the disk"
description: "Kafka's log only grows, so sooner or later it fills the disk; this station looks at how a partition is cut into segments and then deleted by age, compacted by key or moved to a remote store, on the disk of a real broker."
date: 2026-12-13
tags: ["kafka", "messaging", "storage"]
type: learn
level: intermediate
series: kafka
part: 6
draft: false
lang: en
sources:
  - https://kafka.apache.org/documentation/#persistence
  - https://kafka.apache.org/documentation/#maximizingefficiency
  - https://kafka.apache.org/documentation/#log
  - https://kafka.apache.org/documentation/#compaction
  - https://kafka.apache.org/documentation/#topicconfigs
  - https://kafka.apache.org/documentation/#tiered_storage
  - https://kafka.apache.org/documentation/#upgrade
  - https://cwiki.apache.org/confluence/display/KAFKA/KIP-405%3A+Kafka+Tiered+Storage
---

> [!tldr] Quick read
> - [[en/concepts/log-segment|Log segment]]: on disk, a partition is a directory of file sets (`.log`, `.index`, `.timeindex`), each named after its first offset. Only the last one (the active segment) takes appends; it is never deleted or compacted.
> - The default [[en/concepts/retention-policy|retention policy]] is `cleanup.policy=delete`: it deletes **a whole segment** once the newest record in it is older than `retention.ms` (7 days by default) or the partition grows past `retention.bytes` (no limit by default). Because it deletes whole segments, data usually lives longer than the retention number.
> - [[en/concepts/log-compaction|Log compaction]] (`cleanup.policy=compact`): a background thread recopies old segments and keeps only the last record of each key. A record with a null value (a tombstone) deletes a key. Offsets do not change, so the compacted log has gaps.
> - [[en/concepts/tiered-storage|Tiered storage]] (KIP-405): old segments are shipped to a remote store such as S3, and the broker disk keeps only the `local.retention.*` part. Kafka only provides the interface; to use it you have to install a `RemoteStorageManager` plugin.

> [!info] Context
> Station 6 of **the Kafka line**. The running example is **flash-sale**: at exactly 21:00 the sale opens, thousands of people race for a few hundred units, every successful order produces an "order created" event in the `orders` topic, and several departments (stock, email, fraud checks, stats) read that same stream of events. Kafka is not in the project's real code: this is a hypothetical design for learning. You need no knowledge of any framework or repo, only basic TypeScript and a few lines of shell.

> [!abstract]- Quick glossary for this post (click to open)
> - **Topic, partition, offset, record**: see [[en/posts/2026-12-13-kafka-log|station 1]]. A record's **key**: see [[en/concepts/partition-key|partition key]] in station 2.
> - **Batch**: a group of records a producer sends together, see [[en/concepts/producer-batching|producer batching]].
> - **Replica, leader**: the copies of a partition on several brokers, see [[en/posts/2026-12-13-kafka-replication|station 3]].
> - **Committed offset**: a consumer group's bookmark, see [[en/concepts/committed-offset|committed offset]] in station 4.
> - **Page cache**: the free RAM the operating system uses as a cache for files. Writing to a file really means writing here first.
> - **fsync**: the call that forces the operating system to write data from the page cache all the way to disk.
> - **sendfile (zero-copy)**: a Linux system call that sends data from the page cache straight to a network socket, without copying it through the application's memory.
> - **Object storage**: cheap file storage reached over the network, such as Amazon S3. The Kafka docs give S3 and HDFS as examples of a remote store.
> - **Plugin**: an external library (a `.jar` file) the broker loads at startup by the class name in its configuration.

## Picture it first: a logbook bound into volumes

The whole line treats Kafka as a warehouse's set of logbooks: each logbook (partition) can only be written at its last line. A logbook written forever gets too thick to hold, so the warehouse binds it into thin **volumes**: the volume being written sits on the desk, a full volume gets bound, and its cover says "starts at line 1170". Only bound volumes can be taken away and dealt with.

| Everyday life | Concept |
|---|---|
| The logbook is bound into several volumes; only the one on the desk is written, and each cover shows its first line number | [[en/concepts/log-segment\|Log Segment]] |
| The warehouse rule: once a volume's newest line is more than 7 days old, destroy the whole volume | [[en/concepts/retention-policy\|Retention Policy]] |
| The "latest order status" logbook: a clerk recopies old volumes and keeps only the last line of each order number; line numbers stay the same, so the copy skips numbers | [[en/concepts/log-compaction\|Log Compaction]] |
| Old volumes are trucked to an archive outside the city; the warehouse shelf keeps only the latest few | [[en/concepts/tiered-storage\|Tiered Storage]] |

```mermaid
flowchart TB
  W["Order writer"] --> A["Volume being written<br/>(active segment)"]
  A -->|"full or too old"| C["Bound volume<br/>(old segment)"]
  C -->|"if tiered is on"| R["Copy to remote store"]
  C --> P["Cleanup chosen by<br/>cleanup.policy"]
  P -->|"delete"| D["Destroy the whole<br/>volume when expired"]
  P -->|"compact"| K["Recopy, keep the<br/>last line per key"]
```

Compared with RabbitMQ (the post office): a letter in a mail slot is delivered and then gone, so "when do we delete it" answers itself. In a logbook, a line that has been read stays there for the other departments, so cleaning up the logbook needs its own rules.

## The problem: an append-only logbook, so who cleans it up?

I used to think Kafka worked like the queue in [[en/posts/2026-11-21-rabbitmq-ack-confirm|station 4 of the RabbitMQ line]]: once a consumer reads a message, it is deleted. It turns out reading deletes nothing. After the email department reads an "order created" event, the stats department can still read it again, and that is exactly why a log was chosen. The price is three questions a queue never has to answer:

- **Writing forever fills the disk.** Suppose each event is 1 KB and a day has 2 million events: 2 GB a day, times 3 replicas is 6 GB, and after a year more than 2 TB for a single topic. There has to be a rule for deleting old data.
- **A "latest order status" topic.** When the order lookup service restarts, it has to reload the current status of every order. Deleting by age also throws away the status of old orders that never change again; keeping everything makes the topic grow with every update, even though all it needs is the last line for each order.
- **Keeping a year of history for reconciliation on small broker disks.** SSDs attached to brokers are expensive, and old data is rarely read.

## How it works

<figure class="figure-map" style="--ar: 1 / 1">
<div class="frame"><iframe data-archify="../../diagrams/kafka-storage/storage.en.html" title="Architecture diagram: one partition on disk with closed segments, the active segment and three ways to clean up" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Every write touches only the volume being written; retention, the cleaner and the remote store only work on closed volumes.</span><a href="../diagrams/kafka-storage/storage.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### A partition is a directory of segments

If the `orders` topic has 3 partitions, every broker holding a replica has three directories `orders-0`, `orders-1`, `orders-2` under `log.dirs`. Each directory holds [[en/concepts/log-segment|segments]], and each segment is a set of files with the same name: the first offset in that volume, written out to 20 digits:

| File | What it holds |
|---|---|
| `00000000000000001170.log` | record batches, in exactly the format the producer sends and the consumer receives |
| `.index` | offset → byte position in `.log`; sparse, about one entry every 4 KB (`index.interval.bytes`) |
| `.timeindex` | time → offset, to find "records from 20:00 on" |
| `.snapshot` | the state of the [[en/concepts/idempotent-producer|idempotent producer]] (station 2) when the volume was closed |

The producer only appends to the last volume, called the **active segment**. It is closed and a new one opened when it reaches `segment.bytes` (1 GiB by default, at least 1 MiB since Kafka 4.0) or when it is `segment.ms` old (7 days by default). To read offset 1200, the broker binary-searches the list of volume names to find volume `1170`, looks up `.index` to jump close to the right byte, and then reads sequentially. The most important rule: **the active segment is never deleted or compacted**; all cleanup touches only closed volumes.

### Why writing to disk is still fast

I used to think "disks are slow, so a fast broker must keep messages in RAM". Kafka's design docs say the opposite, for three reasons:

- **Sequential writes.** The docs quote a measurement on an array of six 7200 rpm SATA drives: about 600 MB/s for sequential writes and only about 100 KB/s for random writes, a gap of more than 6000 times. A log only appends, so it is always in the good case, and [[en/concepts/producer-batching|batching]] from station 2 turns many small writes into a few large ones.
- **Relying on the page cache.** The broker writes to files and lets the operating system keep the data in the page cache, instead of building its own cache on the JVM heap. That cache does not cost double the memory for Java objects, does not slow down GC, and stays warm when the broker restarts. By default Kafka does **not fsync** each write (`flush.messages` and `flush.ms` are unset) and recommends relying on replicas for durability. That is a big difference from the [[en/concepts/write-ahead-log|write-ahead log]] in Postgres, where COMMIT waits for fsync.
- **Zero-copy.** The usual way to send a file over the network copies the data 4 times across 2 system calls (disk → page cache → application memory → socket → network card). Because the producer, the broker and the consumer share one batch format, the broker changes nothing and uses `sendfile` to push data straight from the page cache to the network card. When consumers keep up with the end of the log, the disks see almost no reads at all. Note: with TLS turned on, Kafka does not use `sendfile`.

### Retention: destroy whole volumes when they expire

The default [[en/concepts/retention-policy|retention policy]] is `cleanup.policy=delete`, with two measures:

| Topic config | Default | Meaning |
|---|---|---|
| `retention.ms` | 604800000 (7 days) | a volume whose largest timestamp is past the limit is deleted; `-1` means no limit |
| `retention.bytes` | -1 (off) | when a partition is bigger than this, delete the oldest volume until it fits; counted **per partition** |

With both turned on, a volume is deleted when it meets either one. The broker checks every `log.retention.check.interval.ms` (5 minutes by default), renames the volume to `.deleted`, then deletes the files after `file.delete.delay.ms` (1 minute by default). Because deletion works on whole volumes, the first record of a volume lives until the **newest** record of that volume expires. A topic that is written steadily but lightly rarely fills its open volume to 1 GiB, so the volume only closes when it is `segment.ms` 7 days old, and with `retention.ms` at 1 day the first record of that volume can live about 8 days.

Retention is also a deadline for consumers: the docs call `retention.ms` "an SLA on how soon consumers must read their data". When a consumer lags past retention, its committed offset points into a deleted volume, and it has to jump according to `auto.offset.reset` ([[en/posts/2026-12-13-kafka-consumer-groups|station 4]]). Since Kafka 4.2, an empty `cleanup.policy` means keep forever. A RabbitMQ [[en/concepts/stream|stream]] ([[en/posts/2026-11-21-rabbitmq-queue-types|station 7 of the RabbitMQ line]]) works the same way: `x-max-age` or `x-max-length-bytes`, deleting whole segments.

### Log compaction: recopy and keep the last line per key

For the `order-status` topic (the key is the order number), I set `cleanup.policy=compact`. [[en/concepts/log-compaction|Log compaction]] guarantees that the partition always keeps **at least the last record** of each key, so the lookup service only has to read from the beginning to get the current state back.

The work is done by the **log cleaner**: a pool of background threads on the broker (`log.cleaner.threads`, 1 by default). The part of the log already cleaned is called the *tail*, and the uncleaned part from there to the end is the *head* (the "dirty" part). Each round, the cleaner:

1. picks the log with the largest ratio of head to total, as long as it exceeds `min.cleanable.dirty.ratio` (0.5 by default);
2. builds a compact hash table from each key to that key's last offset in the head (24 bytes per entry);
3. recopies the closed volumes from the start, dropping any record that has a newer record with the same key, and swaps the new volumes in right away (it only needs room for one extra volume, not a whole log).

When there is nothing to clean, the cleaner sleeps for `log.cleaner.backoff.ms` (15 seconds by default). `min.compaction.lag.ms` (0 by default) keeps new records from being cleaned for a while; `max.compaction.lag.ms` (unlimited by default) forces a clean even when the dirty ratio is not reached.

Four guarantees to remember: order never changes (records are only removed, never reordered); **offsets never change** (a cleaned offset is still a valid position, and reading from it returns the next remaining record); a consumer that keeps up with the head sees every record; a consumer reading from the start sees at least the final state of every key.

A **tombstone** is a record with a key and a `null` value. It deletes all older records for that key, while the tombstone itself is kept for another `delete.retention.ms` (1 day by default) before it is cleaned, so consumers have time to see "this order was deleted". A compacted topic requires keys: the broker rejects a record without one. Kafka itself uses compaction for the internal `__consumer_offsets` topic, which stores the committed offsets from station 4. The two policies combine: `cleanup.policy=compact,delete` compacts and still deletes expired volumes, which fits "the status of orders from the last 30 days".

### Tiered storage: old volumes go to a remote store

[[en/concepts/tiered-storage|Tiered storage]] (KIP-405) splits storage into two tiers: the local tier is the broker disk as before, and the remote tier is an external store such as S3 or HDFS. Closed volumes are copied to the remote store; the broker disk only keeps data according to `local.retention.ms` / `local.retention.bytes` (`-2` by default, meaning the same as `retention.*`), while `retention.ms` / `retention.bytes` apply to all the data, the remote part included. A year of history could be `local.retention.ms` of 1 day and `retention.ms` of 365 days. Consumers change nothing: when they read an old offset, the broker fetches that volume from the remote store.

The part I almost got wrong: **Kafka does not ship a way to talk to S3**. `RemoteStorageManager` is only an interface; the broker has to set `remote.log.storage.system.enable=true` and point `remote.log.storage.manager.class.name` / `class.path` at a plugin installed separately. For the metadata (`RemoteLogMetadataManager`) there is a default implementation that stores it in an internal topic. Each topic opts in with `remote.storage.enable=true`. The 4.4 docs list the limitations: no support for compacted topics, and tiered storage must be turned off on every topic before it is turned off on the broker.

On its status: the feature arrived in Kafka 3.6 as early access and was announced production-ready in 3.9; the 4.4 docs link to the "Tiered Storage GA" release notes. The 4.x releases are still refining it. Release 4.3 added `follower.fetch.last.tiered.offset.enable` (KIP-1023, a new follower skips re-fetching data already in the remote store) and `remote.log.metadata.topic.min.isr` with a default of 2 (KIP-1235); 4.3.2 fixed a critical bug where size-based retention could delete data still within retention after a leader change. Release 4.4 added `remote.copy.lag.ms` / `remote.copy.lag.bytes` (KIP-1241) to delay uploading volumes, and moved plugins to `node.id` (KIP-1232). The line's lab cluster has no plugin, so this part stops at the explanation.

## Runnable example

It uses the 3-broker cluster from [[en/posts/2026-12-13-kafka-log|station 1]] ([cluster.sh](../code/kafka-log/cluster.sh)):

```bash
# Kafka 4.4.0 from https://kafka.apache.org/downloads, unpack it and set KAFKA_HOME
bash cluster.sh main 19091 up
npm i kafkajs@2.2.4
bash segments.sh
node compaction.ts
```

### (a) One partition becomes several segments

[Download the script](../code/kafka-storage/segments.sh). The script creates `kfk6-orders-log` with a 1 MiB `segment.bytes` (the smallest allowed), writes 4000 events of about 900 bytes with `kafka-console-producer.sh`, asks the broker for its data directory with `kafka-log-dirs.sh`, then uses `kafka-dump-log.sh` to read the second volume:

```bash
  if $B/kafka-topics.sh --bootstrap-server $BROKERS --create --topic $TOPIC --partitions 1 --replication-factor 3 \
       --config segment.bytes=1048576 2>&1 | q | grep -q 'Created topic'; then break; fi
# ...
DIRS=$($B/kafka-log-dirs.sh --bootstrap-server $BROKERS --describe --topic-list $TOPIC 2>&1 | q | grep '^{')
DATA=$(echo "$DIRS" | grep -o '"logDir":"[^"]*"' | head -1 | cut -d'"' -f4)
# ...
$B/kafka-dump-log.sh --files "$SECOND" 2>&1 | q | grep '^baseOffset' | head -3 \
  | sed -E 's/^(baseOffset: [0-9]+ lastOffset: [0-9]+ count: [0-9]+).* position: ([0-9]+).* size: ([0-9]+).*/  \1 position: \2 size: \3/'
```

```text
Partition directory: kfk6-orders-log-0
  00000000000000000000  .log 1039541  .index      512  .timeindex      528 bytes
  00000000000000001170  .log 1041755  .index      512  .timeindex      264 bytes
  00000000000000002340  .log 1041755  .index      512  .timeindex      240 bytes
  00000000000000003510  .log  436338  .index 10485760  .timeindex 10485756 bytes
kafka-log-dirs.sh reports the partition at 3559389 bytes on each broker
Segments: 4, open (active) segment: 00000000000000003510.log
kafka-dump-log.sh, first 3 batches of the second segment:
  baseOffset: 1170 lastOffset: 1187 count: 18 position: 0 size: 16027
  baseOffset: 1188 lastOffset: 1205 count: 18 position: 16027 size: 16027
  baseOffset: 1206 lastOffset: 1223 count: 18 position: 32054 size: 16027
Next offset (log end offset): 4000
Checks: 5/5 passed
```
*(Output labels translated; the files themselves print Vietnamese.)*

The first three volumes are full at about 1 MiB, and each name is exactly its first offset (`1170` is the first batch of the second volume). The open volume `3510` has a 10 MiB `.index`: the broker preallocates room for the index (`segment.index.bytes`, 10 MiB by default) and only shrinks it when the volume is closed. The sparse index is easy to see: 512 bytes is 64 entries of 8 bytes, roughly one entry per 16 KB batch.

### (b) Compaction on the order status topic

[Download the script](../code/kafka-storage/compaction.ts). The `kfk6-order-status` topic has one partition and gets 5 rounds of writes 1.5 seconds apart (longer than the 1-second `segment.ms`, so each round opens a new volume), including a tombstone for order `DH-1002`. The last round sits in the open volume, so it is never cleaned:

```ts
      configEntries: [
        { name: 'cleanup.policy', value: 'compact' },        // keep the last record per key instead of deleting by age
        { name: 'segment.ms', value: '1000' },               // the open segment lives only 1 second (lab), so it soon becomes an old segment
        { name: 'min.cleanable.dirty.ratio', value: '0.01' }, // default 0.5; the lab lowers it so the cleaner runs right away
        { name: 'min.compaction.lag.ms', value: '15000' },   // records younger than 15 seconds are not cleaned yet
      ] }] });
// ...
  [['DH-1001', 'da-giao'], ['DH-1002', null]],   // null = tombstone: order DH-1002 is removed from the status table
  [['DH-1004', 'da-tao']],                        // the last round sits in the open segment and is never cleaned
// ...
const err = await p2.send({ topic: TOPIC, messages: [{ value: 'khong-co-key' }] }).then(() => null, (e) => e);
```

```text
Before cleaning: 11 records
  0:DH-1001=da-tao 1:DH-1002=da-tao 2:DH-1003=da-tao 3:DH-1001=da-thanh-toan 4:DH-1002=da-thanh-toan 5:DH-1003=da-thanh-toan
  6:DH-1001=dang-dong-goi 7:DH-1002=da-huy 8:DH-1001=da-giao 9:DH-1002=null 10:DH-1004=da-tao
After the cleaner ran (waited about 20 seconds): 4 records
  5:DH-1003=da-thanh-toan 8:DH-1001=da-giao 9:DH-1002=null 10:DH-1004=da-tao
Writing a record with no key: INVALID_RECORD
Next offset is still 11: a new record will get offset 11, gaps are not filled
Checks: 8/8 passed
```

The status values are Vietnamese strings the program writes: `da-tao` (created), `da-thanh-toan` (paid), `dang-dong-goi` (packing), `da-giao` (delivered), `da-huy` (cancelled). Each order number keeps exactly its last line, the `DH-1002` tombstone is still at offset 9, and the offsets jump from 5 to 8. The 20 to 30 seconds of waiting on the lab machine (one 4-vCPU machine running all three brokers) come from the 15-second `min.compaction.lag.ms` plus the cleaner's 15-second sleep; the number does not represent production.

A direct look at the disk after cleaning (the path is node 1's `log.dirs` in the lab):

```text
$ ls -l .../kfk6-order-status-0 | grep '\.log'
      190 00000000000000000000.log
      121 00000000000000000000.log.deleted
      142 00000000000000000003.log.deleted
      108 00000000000000000006.log.deleted
       96 00000000000000000008.log.deleted
       81 00000000000000000010.log
$ kafka-dump-log.sh --files .../00000000000000000000.log --print-data-log
baseOffset: 3 lastOffset: 5 count: 1 ... deleteHorizonMs: OptionalLong.empty ...
| offset: 5 ... key: DH-1003 payload: da-thanh-toan
baseOffset: 8 lastOffset: 9 count: 2 ... deleteHorizonMs: OptionalLong[1797185303615] ...
| offset: 8 ... key: DH-1001 payload: da-giao
| offset: 9 ... keySize: 7 valueSize: -1 ... key: DH-1002
Non-consecutive offsets in .../00000000000000000000.log
  -1 is followed by 5
  5 is followed by 8
```

The four old volumes (starting at 0, 3, 6 and 8) were recopied into a single 190-byte volume named `0`; the four old volumes stay there under `.deleted` names for only about a minute (`file.delete.delay.ms`) and then disappear. The batch keeps `baseOffset: 3 lastOffset: 5` but now has `count: 1`. The batch holding the tombstone carries `deleteHorizonMs`: the point after which the tombstone may be cleaned, equal to the cleaning time plus the 1-day `delete.retention.ms`.

## Misconceptions and common traps

### "Kafka deletes a message once a consumer has read it"

Reading deletes nothing. Only retention or compaction delete, and neither cares whether anyone has read the data. A consumer slower than retention loses the data it has not read; the broker does not hold it back for it.

### "`retention.ms` of 1 day means a record disappears exactly after 1 day"

Deletion works on whole volumes, the open volume is never deleted, the broker only checks every 5 minutes, and it waits another minute before deleting the files. A record can live several days past the limit. If you need data to be gone on time (personal data, for example), do not rely on the retention number; account for `segment.ms` too, or keep that data out of the log.

### "A compacted topic always has exactly one record per key"

Only the cleaned tail is compact. The head and the open volume are still full of duplicates, and the cleaner only runs once the dirty ratio passes the threshold. A consumer reloading state has to cope with several records for the same key, letting the later one overwrite the earlier one, like an [[en/concepts/idempotent-consumer|idempotent consumer]].

### "A tombstone deletes a key immediately and forever"

A tombstone only marks the key; the older records disappear in the next cleaning round, and the tombstone itself is cleaned after `delete.retention.ms`. A consumer rebuilding its table from the start that is more than a day behind can see an old record for the key but miss the tombstone, and keep an order that was deleted.

### "Tiered storage is one config line away"

Kafka only has the interface. Without a `RemoteStorageManager` plugin the broker has nowhere to ship volumes, and compacted topics cannot use tiered storage at all.

## Self-check questions

> [!question]- A topic keeps the default `segment.bytes` of 1 GiB and `segment.ms` of 7 days, sets `retention.ms` to 1 day, and only receives 100 MB a day. How long does its first record live?
> About 8 days. The open volume would need 10 days to fill 1 GiB, so it only closes when it is 7 days old. At that point its newest record was just written, so it takes another day for that record to expire, plus up to 5 minutes for the check and 1 minute to delete the files.

> [!question]- After the cleaning in example (b), a consumer starts reading at offset 6. What does it get?
> Offsets 6 and 7 were cleaned but are still valid positions. Reading from 6 returns the next remaining record: offset 8 (`DH-1001=da-giao`), then 9 and 10.

> [!question]- You set `retention.bytes` to 10 GB on a topic with 12 partitions and a replication factor of 3. Why does the cluster still use about 360 GB for that topic?
> `retention.bytes` applies to each partition, not to the whole topic: 12 × 10 GB = 120 GB for one copy, times 3 replicas is 360 GB. Add each partition's open volume on top, because it is never deleted.

> [!question]- What do you gain and lose by lowering `min.cleanable.dirty.ratio` from 0.5 to 0.1?
> The log is more compact (at most about 10% duplicates instead of 50%), but the cleaner runs more often, cleans less each round, and costs more I/O and CPU on the broker.

> [!question]- The order lookup service rebuilds its table from a compacted topic and still sees order `DH-1002`, even though a tombstone was written last week. What do you suspect first?
> First: does the service's code treat a `null` value as "delete the key", or does it just skip empty records? If it does, the second suspect is that the service read slowly or was down for longer than `delete.retention.ms` (1 day): it had loaded the old record for `DH-1002`, then the tombstone was cleaned before it got there, so its table never learned the order was deleted. Rebuilding the table from the start, reading the whole log within a day, would leave no `DH-1002`.

> [!question]- What do you need to keep the `orders` topic for a year on small broker disks with tiered storage?
> The broker sets `remote.log.storage.system.enable` and installs a `RemoteStorageManager` plugin for the remote store; the topic sets `remote.storage.enable=true`, a short `local.retention.ms` (1 day, say) and a `retention.ms` of a year. The topic must use `delete`, not `compact`.

Review the learning order on [[en/series/kafka|the Kafka line]].

## References

- [Kafka Documentation: Persistence](https://kafka.apache.org/documentation/#persistence) and [Efficiency](https://kafka.apache.org/documentation/#maximizingefficiency) (sequential writes, page cache, sendfile)
- [Kafka Documentation: Log](https://kafka.apache.org/documentation/#log) (segments, reading by offset, deleting by segment)
- [Kafka Documentation: Log Compaction](https://kafka.apache.org/documentation/#compaction)
- [Kafka Documentation: Topic Configs](https://kafka.apache.org/documentation/#topicconfigs) (defaults for `segment.*`, `retention.*`, `cleanup.policy`, `delete.retention.ms`)
- [Kafka Documentation: Tiered Storage](https://kafka.apache.org/documentation/#tiered_storage) and [KIP-405: Kafka Tiered Storage](https://cwiki.apache.org/confluence/display/KAFKA/KIP-405%3A+Kafka+Tiered+Storage)
- [Kafka Documentation: Upgrading](https://kafka.apache.org/documentation/#upgrade) (changes from 4.0 to 4.4)
