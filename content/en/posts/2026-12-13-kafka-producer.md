---
title: "Producers: keys, batches, acks and the idempotent producer"
description: "At 21:00 thousands of orders per second pour into the orders topic; this station shows how the producer keeps each order's events in order, sends fast in batches, picks how long to wait for acknowledgement, and resends over a flaky network without writing duplicates."
date: 2026-12-13
tags: ["kafka", "messaging", "reliability"]
type: learn
level: intermediate
series: kafka
part: 2
draft: false
lang: en
sources:
  - https://kafka.apache.org/documentation/#theproducer
  - https://kafka.apache.org/documentation/#semantics
  - https://kafka.apache.org/documentation/#design_ha
  - https://kafka.apache.org/documentation/#producerconfigs
  - https://kafka.apache.org/documentation/#upgrade
---

> [!tldr] Quick read
> - [[en/concepts/partition-key|Partition key]]: the producer hashes the key (murmur2) and takes the remainder by the number of partitions. Same key, same partition, so every event of one order sits in one ledger, in order. Adding partitions changes the division, and an old key can move to another ledger.
> - [[en/concepts/producer-batching|Producer batching]]: the producer groups records per partition into batches and sends a batch once it reaches `batch.size` (16384 bytes) or once `linger.ms` runs out (5 ms since Kafka 4.0). Compression applies to the whole batch.
> - [[en/concepts/producer-acks|Producer acks]]: `acks=0` waits for nothing, `acks=1` waits for the leader to write, `acks=all` waits for every replica in the ISR. The default is `all`, and it works together with `min.insync.replicas` on the topic side.
> - [[en/concepts/idempotent-producer|Idempotent producer]]: the broker gives the producer a producerId, and every batch carries a sequence number per partition; a resent batch with an old number gets the old offset back and no new line is written. On by default since Kafka 3.0, but it only stops duplicates caused by retries within *one producer session*.

> [!info] Context
> Station 2 of **the Kafka line**. The running example is **flash-sale**: a flash-sale shop where the sale opens at exactly 21:00 and thousands of people race for a few hundred units. Each order produces "created", "paid" and "canceled" events written to the `orders` topic; stock, email, fraud checks and analytics all read that same event stream. Kafka is not in the project's real code: this is an assumed design for learning. You need no knowledge of any framework or repo, only enough TypeScript to read basic code.

> [!abstract]- Quick glossary for this post (click to open)
> - **Topic, partition, offset, record**: see [[en/posts/2026-12-13-kafka-log|station 1]] ([[en/concepts/kafka-topic|Kafka Topic]], [[en/concepts/kafka-partition|Partition]], [[en/concepts/record-offset|Record Offset]], [[en/concepts/kafka-record|Kafka Record]]).
> - **Producer**: the program that writes records into Kafka. See [[en/concepts/producer-va-consumer|Producer and Consumer]].
> - **Broker, leader, follower**: a broker is one Kafka server. Each partition has one main copy (the leader) that takes writes and a few replicas (followers) that copy it; [[en/posts/2026-12-13-kafka-replication|station 3]] covers this in depth.
> - **ISR (in-sync replicas)**: the replicas that are keeping up with the leader. Station 3 covers it.
> - **Hash**: a function that turns a string into a number; the same string always gives the same number. **murmur2** is a fast hash function Kafka uses for keys.
> - **Request, round-trip**: one time the client asks and waits for the broker's answer over the network.
> - **Retry**: resending a request when no answer arrives or a transient error comes back.
> - **Compression**: gzip, snappy, lz4 and zstd shrink data before it is sent.
> - **Idempotent**: doing it twice gives the same result as doing it once. See [[en/concepts/idempotency|Idempotency]].

## Picture it first: the storekeeper hands slips to the ledgers

In station 1, Kafka is the warehouse's set of ledgers: each book (partition) can only be written at its last line. This station stands on the side of the person bringing the slips, the storekeeper (the producer). The storekeeper has four decisions to make: which book this slip goes into, whether to carry one sheet or a whole stack, whose signature to wait for, and, when unsure whether a slip made it into the book, whether carrying it again risks writing it twice.

| Everyday life | Concept |
|---|---|
| The storekeeper reads the order ID on the slip to pick a book; slips for order DH-1001 always go into the same book | [[en/concepts/partition-key\|Partition Key]] |
| No running into the warehouse for every sheet: slips go into each book's tray, and a full tray or a wait longer than 5 ms means one trip | [[en/concepts/producer-batching\|Producer Batching]] |
| Choosing how long to wait before feeling safe: wait for nobody, wait for the keeper of the main copy to sign, or wait for every copy to be written | [[en/concepts/producer-acks\|Producer Acks]] |
| The storekeeper has an ID number and numbers each stack of slips per book; a keeper who sees a number already written just reads back the old line number | [[en/concepts/idempotent-producer\|Idempotent Producer]] |

```mermaid
flowchart TB
  A["Slip DH-1001<br/>paid"] --> B["Storekeeper reads<br/>the order ID (key)"]
  B --> C["Tray of book 0<br/>(batch)"]
  C --> D["Keeper of book 0<br/>writes the last line"]
  D --> E["Copies follow<br/>(acks=all waits here)"]
  E --> F["Receipt with<br/>line number (offset)"]
```

## The problem: thousands of orders a second, in order, no duplicates

At exactly 21:00, the ordering service has to push thousands of events per second into `orders`. Three requirements collide:

1. **Order per order.** If the stock service reads "canceled" before "created" for the same order, it adds and subtracts wrongly. In station 1 I saw that Kafka only keeps order *within one partition*, not across partitions.
2. **Speed.** Sending one record and waiting for the answer costs a full round-trip per record. Thousands of round-trips per second is a bottleneck.
3. **No loss, no duplicates.** The network is flaky and the producer gets no answer. Not resending may lose the record; resending, if the first attempt was in fact written, leaves two "paid" lines for the same order in the ledger.

I used to think ordering was the consumer's problem, and the producer just "fires" events. It turns out almost every important decision is made in the producer: choosing the key chooses the order, choosing `acks` chooses durability, and turning on idempotence blocks one source of duplicates right at the broker.

## How it works

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/kafka-producer/send-path.en.html" title="Sequence diagram: the producer picks a partition, batches, sends to the leader, and a resend is blocked as a duplicate" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> The key decides the ledger, the tray batches the slips, and a batch resent with the same producerId and sequence is recognized by the broker as a duplicate, so it only returns the old offset.</span><a href="../diagrams/kafka-producer/send-path.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Partition key: same key, same ledger

The producer sends straight to the broker that leads the partition, with no routing tier in between; it asks the cluster for metadata to learn where the leaders are. Choosing the partition is the client's job. With the official Java client 4.4 (no `partitioner.class` set):

| What the record has | Partition chosen |
|---|---|
| An explicit partition | exactly that partition |
| A key | hash the key: `murmur2(key)` made positive, remainder by the number of partitions |
| No key | "sticky partition": keep filling one partition until at least `batch.size` bytes have been written to it, then switch to another |

Choosing the [[en/concepts/partition-key|key]] = order ID is how each order keeps its order: every event of DH-1001 goes to the same partition, and within a partition write order is read order. Different orders still spread across partitions and run in parallel. But a hash does not promise an even spread with few keys: in the example below, four orders land in only two of three partitions.

Two easy-to-miss details. First, **kafkajs differs from Java when there is no key**: the kafkajs `DefaultPartitioner` goes round-robin record by record, not sticky; with a key it uses the same murmur2 and so picks the same partition as the Java client (the example cross-checks this). Second, **adding partitions changes the mapping**: `hash % 3` differs from `hash % 6`, so an old key can start writing to another book. Kafka does not move old lines to the new book; the order's old events stay in the old book, its new events go to the new one, and a consumer reading both books in parallel may see them out of order. To change the partition count of a keyed topic, do it when no order is half-way through, or size the partition count with room to spare up front.

```mermaid
flowchart TB
  A["key DH-1004"] --> B["murmur2 → positive h"]
  B --> C["3 partitions:<br/>h % 3 = 2"]
  B --> D["6 partitions:<br/>h % 6 = 5"]
  C ~~~ E["Old events in p2"]
  D ~~~ F["New events in p5"]
```

### Batching: batch.size, linger.ms and compression

[[en/concepts/producer-batching|Batching]] is, per the design docs, one of the big drivers of Kafka's efficiency: the producer accumulates records in memory per partition and sends a large batch in one request; the broker writes the whole batch sequentially and keeps the batch format on disk. The Java client settings (4.4 defaults):

| Setting | Default | Meaning |
|---|---|---|
| `batch.size` | 16384 bytes | upper bound on one batch for one partition; 0 disables batching |
| `linger.ms` | 5 | wait at most this many ms for the batch to fill up; changed from 0 to 5 in Kafka 4.0 |
| `compression.type` | none | none, gzip, snappy, lz4, zstd; compresses the whole batch, and bigger batches compress better |
| `buffer.memory` | 33554432 bytes | total memory waiting to be sent; when full, `send()` blocks for up to `max.block.ms` |

A batch is sent once it reaches `batch.size` or once `linger.ms` is over, whichever comes first. Why 4.0 moved the `linger.ms` default from 0 to 5: larger batches usually give similar or lower latency despite the extra wait. The broker keeps a compressed batch compressed on disk and hands it to consumers still compressed.

kafkajs has no `linger.ms`-style tray: one call to `send()` (or `sendBatch()`) with many records is one batch, split by partition and grouped by broker. To get batching with kafkajs, you batch yourself in the application.

### acks: how far to wait before a send counts as done

[[en/concepts/producer-acks|`acks`]] is the number of acknowledgements the producer requires before a request counts as complete:

| `acks` | The producer waits for | Risk |
|---|---|---|
| `0` | nothing; the record is done once it is in the socket buffer | the broker may not have it; retries have no effect; the returned offset is always -1 |
| `1` | the leader writing to its own log | if the leader dies right after answering, before any follower copies it, the record is lost |
| `all` (= `-1`) | every replica currently in the ISR | strongest: no loss as long as at least one ISR replica stays alive |

`all` is the Java client default (since Kafka 3.0, at the same time idempotence became the default), and kafkajs `send()` also defaults to `acks: -1`. One odd point: "all" means *every replica currently in the ISR*, not every assigned replica. If the ISR shrinks to just the leader, `acks=all` is a single copy. The topic setting [[en/concepts/min-insync-replicas|min.insync.replicas]] (default 1; the lab cluster sets 2) blocks that: with `acks=all`, if the ISR is smaller than this number, the broker rejects the write with `NOT_ENOUGH_REPLICAS`. [[en/posts/2026-12-13-kafka-replication|Station 3]] stops a real broker to watch it.

Something I got wrong at first: `acks` does not decide when a consumer *sees* the record. Whatever `acks` is, a consumer can only read the record once it has been copied to every replica in the ISR (station 3 calls that mark the [[en/concepts/high-watermark|high watermark]]). `acks` only decides how long the producer waits before feeling safe.

Compared with RabbitMQ: `acks` is a relative of the [[en/posts/2026-11-21-rabbitmq-ack-confirm|publisher confirm]], also a "receipt for the sender". The difference is that Kafka asks *how many copies* you want to wait for, on every request.

### Idempotent producer: resending without two lines

When the producer gets no answer, it cannot tell whether the error happened before or after the record was committed. Before Kafka 0.11 the only real choice was to resend, and that is [[en/concepts/at-least-once-delivery|at-least-once]]: duplicates are possible. Since 0.11 there is the [[en/concepts/idempotent-producer|idempotent producer]]:

1. At startup, the producer asks the broker for a **producerId** (with an epoch).
2. Each batch sent to a partition carries an increasing **sequence number**, counted separately per partition.
3. The broker remembers the last few batches of each producerId on each partition. A batch with a number it has seen: the broker appends nothing and returns the offset of the earlier write. A batch that skips a number: the broker rejects it (`OUT_OF_ORDER_SEQUENCE_NUMBER`) rather than write out of order.

The conditions that come with it: `acks=all`, `retries > 0` (default 2147483647, the real limit being `delivery.timeout.ms` = 2 minutes), and `max.in.flight.requests.per.connection ≤ 5` (default 5), because the broker keeps at most 5 recent batches per producer. Under these conditions ordering holds even with retries. Conversely, with idempotence off and several requests in flight, a batch that fails and is resent can land *after* the next batch: out of order.

`enable.idempotence` defaults to `true` since Kafka 3.0, but there is a trap: if you set a conflicting setting (say `acks=1`) without enabling idempotence explicitly, the Java client **silently turns it off**. Enable it explicitly with a conflict and the client throws a `ConfigException`. kafkajs is the opposite: `idempotent` defaults to `false`, and you turn it on yourself.

Its scope is narrower than its name. The idempotent producer only blocks duplicates caused by **retries inside one producer session**. A restarted producer asks for a new producerId, so an application that resends an old event creates a new line; an ordering service that calls `send()` twice for the same order (because the buyer clicked twice, or because an HTTP request was retried) also creates two lines with two different sequences. Duplicates from a consumer re-reading after a crash are still the job of the [[en/concepts/idempotent-consumer|idempotent consumer]], as in [[en/posts/2026-11-21-rabbitmq-delivery-guarantees|station 5 of the RabbitMQ line]]. Keeping an identity across restarts needs a `transactional.id`, the subject of [[en/posts/2026-12-13-kafka-exactly-once|station 5]].

## Runnable example

It runs on a 3-broker Kafka 4.4.0 cluster built with [cluster.sh](../code/kafka-log/cluster.sh) (station 1 explains each step):

```bash
# download Kafka 4.4.0 from https://kafka.apache.org/downloads, unpack it, set KAFKA_HOME
bash cluster.sh main 19091 up
npm i kafkajs@2.2.4
node producer-demo.ts
bash inspect-log.sh   # read the log file on the broker's disk with the official CLI
```

[Download the script](../code/kafka-producer/producer-demo.ts) and [inspect-log.sh](../code/kafka-producer/inspect-log.sh). The script deletes and recreates its `kfk2-*` topics, so you can run it as many times as you like.

### The three parts of producer-demo.ts

Part (a) sends 12 events for four orders, interleaved, with the order ID as key, then reads back from the start and checks each order. Then it grows the topic to 6 partitions and sends one more event per order. Part (b) sends 500 records two ways and counts the Produce requests that actually go out. Part (c) simulates a lost response: the first request reaches the broker and is written, but the client acts as if no answer came and resends **that exact request**, with the same producerId and sequence. Blocking the duplicate is done by the real broker; I only step in where the client receives the response.

```ts
const events = steps.flatMap((step) => ids.map((id) => ({ key: id, value: step }))); // orders interleaved
const res = await producer.send({ topic: ORDERS, messages: events }); // acks defaults to -1 (all)
// ... read back from the start, group by key, check one partition and the right order
await admin.createPartitions({ topicPartitions: [{ topic: ORDERS, count: 6 }] });

for (const m of msgs) await producer.send({ topic: BENCH, messages: [m] }); // wait for the ack of each record
await producer.send({ topic: BENCH, messages: msgs }); // one send, kafkajs groups by partition
await producer.send({ topic: BENCH, messages: msgs, compression: CompressionTypes.GZIP });

Broker.prototype.produce = async function (req: any) {
  if (replays > 0) { replays--; const lost = await realProduce.call(this, req); // attempt 1: written, response "lost"
    // ...
  }
  return realProduce.call(this, req); // attempt 2: identical resend
};
const p = kafka.producer({ idempotent, createPartitioner: Partitioners.DefaultPartitioner });
```

```text
$ node producer-demo.ts
(a) 4 orders, 12 events sent in one call, one batch per partition: p2 from offset 0, p0 from offset 0
    DH-1001 -> partition 0: da-tao@0 da-thanh-toan@2 da-giao@4
    DH-1002 -> partition 2: da-tao@0 da-thanh-toan@2 da-giao@4
    DH-1003 -> partition 0: da-tao@1 da-thanh-toan@3 da-giao@5
    DH-1004 -> partition 2: da-tao@1 da-thanh-toan@3 da-giao@5
    after growing to 6 partitions, keys that moved: DH-1004: 2 -> 5
(b) 500 records, one at a time: 500 requests, 1917 ms | whole batch: 3 requests, 14 ms
    bytes sent for the whole batch: uncompressed 30668, gzip 4541
    attempt 1: broker wrote at offset 0, response lost
(c) idempotent=false: attempt 2 got offset 1, topic has 2 records
    attempt 1: broker wrote at offset 0, response lost
(c) idempotent=true: attempt 2 got offset 0, topic has 1 records
Check: 14/14 passed
```
*(Output labels translated; the files themselves print Vietnamese.)*

The values `da-tao`, `da-thanh-toan` and `da-giao` are the event names the script writes: created, paid and delivered. Reading the result:

- **(a)** Each order sits entirely in one partition, its three events in increasing offset order, even though they were sent interleaved with other orders. Partition 1 got nothing: four keys are too few for the hash to spread evenly. After growing to 6 partitions, DH-1004 jumps from book 2 to book 5, just like the figure above.
- **(b)** One at a time costs 500 requests; the whole batch takes only 3, one per leader broker. The times come from the lab machine (4 vCPUs, three brokers on one machine, localhost network) and do not represent production; the request count is the more trustworthy number. Gzip shrinks the batch from 30668 bytes to 4541 bytes because 500 JSON records are nearly identical.
- **(c)** Plain producer: the resend is written as a second line (offset 1), and the ledger has two "paid" lines. Idempotent producer: the resend gets back **offset 0**, the offset of the first write, and the topic has only 1 record.

### Inspecting the log file on disk

`kafka-dump-log.sh` reads the broker's segment file directly and prints the header of each batch. [inspect-log.sh](../code/kafka-producer/inspect-log.sh) also sends the four keys with `kafka-console-producer` (the Java client) to compare with kafkajs:

```text
$ bash inspect-log.sh
Java client, key -> partition: DH-1001:0 DH-1002:2 DH-1003:0 DH-1004:2
  matches kafkajs (same murmur2)
kfk2-retry-plain:
  batch from offset 0: 1 records, producerId -1, epoch 0, baseSequence 0
    offset 0: key DH-2001, value da-thanh-toan
  batch from offset 1: 1 records, producerId -1, epoch 0, baseSequence 0
    offset 1: key DH-2001, value da-thanh-toan
kfk2-retry-idem:
  batch from offset 0: 1 records, producerId 6, epoch 0, baseSequence 0
    offset 0: key DH-2001, value da-thanh-toan
```

The plain producer's topic holds two identical batches; `producerId -1` means the producer has no identity, so the broker has nothing to compare. The idempotent producer's topic holds exactly one batch, with a producerId the broker assigned (the number changes every run) and sequence 0. This is evidence on disk, not a number the client reports about itself.

## Misconceptions and common traps

### "Kafka keeps every event of a topic in order"

Only within one partition. The events of an order with no key (or with a key that changes between events) can land in three different books, and a consumer reading the three in parallel sees them mixed up. The right way: pick the key by the unit whose order matters (the order ID), and keep that key for all of its events.

### "Need more capacity? Just add partitions"

For a keyed topic, adding partitions changes `hash % n`; an old key can move to a new book while its old lines stay in the old one. In the example, DH-1004 moved from 2 to 5. The right way: size the partition count with room to spare from the start, or change it on a plan, once in-flight orders are finished.

### "acks=all means all 3 replicas have written it"

"All" means every replica *currently in the ISR*. If the ISR shrinks to 1, `acks=all` still succeeds with 1 copy. The right way: pair it with `min.insync.replicas` (usually 2 with 3 replicas) so the broker rejects writes when too few replicas remain; station 3 tries it for real.

### "With the idempotent producer on, consumers don't need to worry about duplicates"

The idempotent producer only blocks duplicates from retries within one producer session. A restarted producer, an application resending old events, or a consumer reprocessing after a crash all still create duplicates on the processing side. The right way: still build an [[en/concepts/idempotent-consumer|idempotent consumer]] with an event ID generated by the event's creator; and don't set `acks=1` "for speed", because the Java client will silently turn idempotence off.

## Self-check questions

> [!question]- Why make the key the order ID rather than the buyer ID or nothing?
> The unit that must stay in order is one order: "created" must come before "paid" and "canceled". Same key, same partition; same partition, right order. With no key the Java client fills partitions batch by batch (sticky) and kafkajs goes round-robin, so one order's events spread over several partitions. A buyer-ID key also keeps order, but a buyer with many orders skews partition load more.

> [!question]- The `orders` topic has 3 partitions and operations grows it to 6 at 21:05. The stock service sees an order's "canceled" before its "created". What happened?
> `murmur2(key) % 6` differs from `% 3` for some keys, so that order's new events go to a new partition while its old events stay in the old one. The two partitions are read in parallel (possibly by two different consumers), so there is no order between them. Example in the post: DH-1004 went from 2 to 5.

> [!question]- What do you gain and lose by raising `linger.ms` from 5 to 50?
> You gain bigger batches: fewer requests, better compression, more sequential writes on the broker. You lose: at low load, a record may wait up to 50 ms before it is sent. At high load, batches usually fill `batch.size` first, so linger is rarely the limit.

> [!question]- With `acks=1`, describe a case where the producer gets "success" and the record is still lost.
> The leader writes to its own log and answers right away, then dies before any follower copies it. A follower becomes the new leader without that record. With `acks=all` and `min.insync.replicas=2`, the producer only gets success once at least two copies have it.

> [!question]- In example (c), why does the idempotent producer get offset 0 back on the second attempt?
> The resend carries the same producerId, the same epoch and the same sequence 0 for that partition. The broker recognizes the batch as one of that producer's recently written batches, so it appends nothing and returns the result of the first write: offset 0.

> [!question]- The ordering service restarts mid-way and resends its last 200 events from the database. Does the idempotent producer block the duplicates?
> No. The new producer gets a new producerId and its sequences start over, so the broker treats them as new data. You need an idempotent consumer (stable event IDs), or a producer with a `transactional.id` to keep its identity across restarts (station 5).

Review the learning order on [[en/series/kafka|the Kafka line]].

## References

- [Apache Kafka 4.4 documentation: The Producer](https://kafka.apache.org/documentation/#theproducer) (load balancing, asynchronous send)
- [Apache Kafka 4.4 documentation: Message Delivery Semantics](https://kafka.apache.org/documentation/#semantics) (idempotent producer since 0.11)
- [Apache Kafka 4.4 documentation: Replication, Availability and Durability Guarantees](https://kafka.apache.org/documentation/#design_ha) (`acks`, `min.insync.replicas`)
- [Apache Kafka 4.4 documentation: Producer Configs](https://kafka.apache.org/documentation/#producerconfigs) (`acks`, `batch.size`, `linger.ms`, `compression.type`, `enable.idempotence`, `max.in.flight.requests.per.connection`, `partitioner.class`)
- [Apache Kafka 4.4 documentation: Upgrade notes 4.0](https://kafka.apache.org/documentation/#upgrade) (`linger.ms` default 5, idempotence no longer falls back when in-flight > 5)
- kafkajs 2.2.4 source in `node_modules/kafkajs/src/producer/` (`partitioners/default`, `index.js`, `messageProducer.js`): Java-compatible murmur2 partitioner, `idempotent` defaults to `false`, `acks` defaults to `-1`
