---
title: "KRaft, share groups and operations: who keeps the ledger, how far behind, how many partitions"
description: "Running Kafka for real at flash-sale means answering four questions: who keeps the cluster's metadata, how far behind the email team is, how many partitions are enough, and whether queue-style work (one email per order) needs to go back to RabbitMQ."
date: 2026-12-13
tags: ["kafka", "messaging", "operations", "distributed-systems"]
type: learn
level: advanced
series: kafka
part: 7
draft: false
lang: en
sources:
  - https://kafka.apache.org/documentation/#kraft
  - https://kafka.apache.org/documentation/#upgrade
  - https://kafka.apache.org/documentation/#basic_ops_consumer_lag
  - https://kafka.apache.org/documentation/#basic_ops_modify_topic
  - https://kafka.apache.org/documentation/#monitoring
  - https://kafka.apache.org/documentation/#design_consumerposition
  - https://cwiki.apache.org/confluence/x/4hA0Dw
  - https://cwiki.apache.org/confluence/x/fApJFg
---

> [!tldr] Quick read
> - [[en/concepts/kraft|KRaft]]: the cluster's metadata (which topics, which partitions, where the leaders are) lives in a dedicated log, `__cluster_metadata`, kept by 3 or 5 **controllers** with the Raft protocol. ZooKeeper was removed for good in Kafka 4.0.
> - [[en/concepts/consumer-lag|Consumer lag]] = log end offset − committed offset, computed **per partition**. A single lag number tells you nothing; its trend does.
> - The [[en/concepts/partition-count|partition count]] is the parallelism ceiling of a consumer group, and it can only **go up**. Raising it moves keys, so choose it up front.
> - [[en/concepts/share-group|Share groups]] (Queues for Kafka, production-ready since 4.2): several consumers read **one** partition together, ack each record, have deliveries counted, and since 4.4 get a DLQ.
> - Kafka can now do queue-style work, but RabbitMQ is still stronger at routing and scheduling. The table at the end compares them line by line.

> [!info] Context
> Station 7, the last station of **the Kafka line**. The running example is **flash-sale**: a time-limited discount shop where sales open at exactly 21:00 and thousands of people race for a few hundred units. Every successful order produces an "order created" event in the `orders` topic; the stock, email, fraud and analytics teams all read that stream at their own pace. Kafka is **not** in the project's real code: this is a hypothetical design for learning. You need no knowledge of any framework or repo, only enough to read basic shell and TypeScript.

> [!abstract]- Quick glossary for this post (click to open)
> - **Topic, partition, offset, record**: see [[en/posts/2026-12-13-kafka-log|station 1]]. **Keys and how a partition is chosen**: [[en/posts/2026-12-13-kafka-producer|station 2]]. **Leader replica, ISR**: [[en/posts/2026-12-13-kafka-replication|station 3]]. **Consumer group, committed offset, rebalance**: [[en/posts/2026-12-13-kafka-consumer-groups|station 4]].
> - **Metadata**: data *about* the cluster rather than user data: the list of brokers, topics, partition counts, which replica is leader, who is in the ISR, dynamic configs.
> - **Controller**: the role that manages metadata and makes decisions (electing partition leaders, recording which brokers are alive). **Broker**: the role that stores data and serves producers and consumers. One Kafka process can hold one role or both.
> - **Quorum, majority**: a group of machines that vote; a decision takes effect when more than half agree. See [[en/concepts/raft|Raft]].
> - **Epoch**: a leader's term number, which goes up with every election. Anyone holding an older epoch is ignored.
> - **Log end offset**: the offset of the *next* line to be written in a partition, which is the number of lines written if the partition starts at 0.
> - **Feature version** (`kafka-features.sh`): a cluster-wide, version-based switch such as `share.version=2`. Upgrading the software is not enough; the feature level must be raised too.
> - **DLQ (dead-letter queue)**: where records that never process successfully end up, like the dead-letter slot at [[en/posts/2026-11-21-rabbitmq-dlx-retry|station 6 of the RabbitMQ line]].

## Picture it first: the warehouse's head office

The whole line treats Kafka as a warehouse's set of record books: each book (partition) only gets new lines at the end, and each team keeps its own bookmark. This station goes one floor up, to the **head office**, which keeps a ledger saying "which books the warehouse has, which shelf they are on, who holds the original".

| Everyday life | Concept |
|---|---|
| The office ledger is copied by three managers; one is on duty, and a change counts only when a majority agrees | [[en/concepts/kraft\|KRaft]] |
| The distance from a team's bookmark to the last line of the book | [[en/concepts/consumer-lag\|Consumer lag]] |
| How many books a subject has: each book has only one reader per team; you can add books but never tear some out | [[en/concepts/partition-count\|Partition count]] |
| The email team splits the lines of one book: each person clips an "in progress" note on the line they take and crosses it out when done | [[en/concepts/share-group\|Share group]] |

```mermaid
flowchart TB
    subgraph QL["Head office (KRaft)"]
      direction TB
      Q1["Manager on duty (leader)<br/>2 standbys copy the ledger"]
    end
    subgraph KE["Shelf for topic orders"]
      direction TB
      S0["Books 0, 1, 2<br/>(partitions)"] --> M["Lag: last line<br/>minus bookmark"]
    end
    subgraph DOC["Two kinds of reading team"]
      direction TB
      CG["Stock: one book<br/>per person"] ~~~ SG["Email: many people<br/>share one book"]
    end
    KE ~~~ DOC
    Q1 -->|"records: which book<br/>on which shelf"| S0
```

## The problem: who answers these questions in production

The six earlier stations taught me how to write, copy and read the books. Once I imagined flash-sale running Kafka for real, I hit four questions no station had answered:

1. **Who keeps the metadata?** At [[en/posts/2026-12-13-kafka-replication|station 3]], when the broker holding a leader dies, "the cluster elects a new leader". Who does the electing, and where is "who is leader" stored so it is never lost?
2. **How far behind is the email team?** Right now the email team is a consumer group, as at station 4. At 21:00 thousands of orders arrive within minutes. I need a number that says "this many orders have no email yet", and to know when that number is worth worrying about.
3. **How many partitions are enough?** 3 or 30? And how do I fix a wrong choice?
4. **What about queue-style work?** Sending email is "one email per order, no ordering needed, retry a few times on failure". I used to think that work had to go back to RabbitMQ. It turns out Kafka 4.2 has share groups for exactly this kind of work.

## How it works

<figure class="figure-map" style="--ar: 1 / 1">
<div class="frame"><iframe data-archify="../../diagrams/kafka-operations/ops-map.en.html" title="Architecture diagram: a KRaft controller quorum keeps the metadata, three brokers, and a consumer group and a share group reading the orders topic" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> The controller quorum keeps the cluster ledger and the brokers keep the data; on the same topic, a consumer group gives each partition to one person while a share group lets many people share a partition.</span><a href="../diagrams/kafka-operations/ops-map.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### KRaft: the cluster ledger is a log

Before Kafka 4.0, metadata lived in a separate system, ZooKeeper. [[en/concepts/kraft|KRaft]] (proposal KIP-500) brings the metadata into Kafka itself: every change (creating a topic, changing a leader, changing the ISR, dynamic configs) is **appended** to a special partition, `__cluster_metadata`. That fits the line's picture: the office ledger also only grows at the end, and every broker replays that ledger to learn the cluster's state.

- **Roles.** `process.roles` takes `broker`, `controller` or both (**combined**). The line's lab cluster runs combined to keep things small; the docs say combined mode only suits development, because the controller is not isolated and cannot be rolled or scaled separately. In production, put controllers on their own machines.
- **Quorum.** The controllers use the Raft protocol: one controller is **active** (the leader), the others are **hot standbys** that copy the metadata log and vote. To survive N failed controllers you need 2N + 1: 3 survive 1, 5 survive 2. This is the same [[en/concepts/raft|Raft]] majority rule that [[en/posts/2026-11-21-rabbitmq-queue-types|station 7 of the RabbitMQ line]] met in quorum queues.
- **Brokers stay tied to the controller by heartbeat.** A broker sends heartbeats regularly; if none arrives within `broker.session.timeout.ms`, the controller considers that broker offline and elects new leaders for the partitions it held. That is the "who elects" of question 1.
- **ZooKeeper is gone.** Since 4.0 only KRaft remains. An old ZooKeeper cluster must move to KRaft through the 3.9 bridge release before going to 4.x.
- **Dynamic quorum.** With `kraft.version=1` (since Kafka 4.1 there is an upgrade path for old static clusters to reach it), configuration uses `controller.quorum.bootstrap.servers` instead of the fixed `controller.quorum.voters` list, and controllers are added or removed with `kafka-metadata-quorum.sh add-controller` / `remove-controller` without rebuilding the cluster.

I used to think "a dead controller means a dead cluster". It turns out a dead controller only **loses one vote**: the other two elect a new leader, and the data keeps flowing through the brokers. The docs only say a majority of controllers must be alive for the cluster to stay available; lose the majority and there is no leader controller left to write metadata (create topics, elect new partition leaders).

### Consumer lag: how far the bookmark is from the last line

At [[en/posts/2026-12-13-kafka-consumer-groups|station 4]], each consumer group keeps a [[en/concepts/committed-offset|committed offset]] for each partition. The [[en/concepts/consumer-lag|consumer lag]] of a partition is:

```text
lag = log end offset − committed offset
```

The Kafka docs explain why this number is cheap: a group's position in a partition is just **one integer**, not per-message state as in a queue-style broker. Measuring lag is cheap for the same reason.

Three ways to read lag:

| Way | Where | Notes |
|---|---|---|
| `kafka-consumer-groups.sh --describe --group <g>` | Official CLI | `CURRENT-OFFSET`, `LOG-END-OFFSET`, `LAG` columns per partition |
| Admin API (`listConsumerGroupOffsets` in Java, `fetchOffsets` in kafkajs) | My own code | Fetch the committed offset and subtract it from each partition's end offset |
| Metric `records-lag-max` | Published by the **consumer**, not the broker | When the consumer dies this metric goes quiet too, so you also need a broker-side measurement |

Two things I learned while thinking about alerts:

- **Records or time.** A lag of 5000 records at 21:00 might be only 20 seconds, while a lag of 50 at 3 a.m. might be a consumer that has been stuck for half an hour. Lag in time (how long the oldest unprocessed record has been waiting) is closer to what buyers feel. The CLI only gives record counts; to get time you have to read the timestamp of the record at the committed offset, as the script below does.
- **Alert on the trend.** The sale **will** make lag jump and then drain. An alert on "lag > 1000" fires every evening. What matters is lag that **keeps rising** for many minutes, or one partition whose lag stands still while the others drop (that partition's consumer is stuck). Lag is the saturation signal among the [[en/concepts/golden-signals|golden signals]]: the amount of work waiting in line. If "email sent within 5 minutes" becomes an SLO, lag in time is the SLI and alerts should follow [[en/concepts/burn-rate|burn rate]] as on the Observability line. In RabbitMQ, [[en/concepts/queue-metrics|queue metrics]] (`messages_ready`) play this part.

### Partition count: choose once, live with it a long time

The [[en/concepts/partition-count|partition count]] of a topic decides several things at once:

| What | Why |
|---|---|
| Parallelism ceiling of a consumer group | Each partition is read by only one consumer in the group ([[en/posts/2026-12-13-kafka-consumer-groups\|station 4]]). With 3 partitions, a 4th consumer sits idle |
| Scope of ordering | Order is kept only **within** a partition, so every event of the same order must share a key ([[en/posts/2026-12-13-kafka-producer\|station 2]]) |
| Cannot shrink | The docs say it plainly: Kafka does not support reducing a topic's partition count |
| Growing moves keys | The partition is chosen by `hash(key) % partitions`; change the divisor and the same key may land on another partition, and Kafka does not move old data. That key's ordering breaks right at the moment of growth |
| It has a cost | Each partition is a segment directory on **every** replica, an entry in the metadata, and a leader to re-elect when a broker dies; each partition must also fit on a single machine |

The docs also mention a trap when growing partitions: consumers set to `auto.offset.reset=latest` can miss records written to a new partition before they discover it, and they recommend `by_duration` instead. How I choose for flash-sale: estimate the most stock consumers I need running in parallel at peak, add headroom for a few years, and choose once. If I really have to grow later, I treat it as a planned migration, not a casual `--alter`.

### Share groups: many people sharing one book

A [[en/concepts/share-group|share group]] (KIP-932, "Queues for Kafka") is a second kind of group that lives next to consumer groups. The main differences, per the design docs:

- A partition can be assigned to **several** consumers, and there may be **more** consumers than partitions.
- Records are **acknowledged individually** (the implementation is still optimized for batches).
- Delivery attempts are **counted**, so a poison record is dropped automatically after some number of tries.

The mechanism is a **time-limited lock** (acquisition lock). When a consumer gets a record, the broker locks it for that consumer, 30 seconds by default (`share.record.lock.duration.ms`). While holding the lock, the consumer can accept (done), release (give it back for another try), reject (unprocessable, stop delivering it), renew (extend), or do nothing and let the lock expire. Each delivery adds 1 to the delivery count; at `share.delivery.count.limit` (5 by default, minimum 2) the record is archived and not delivered again. The broker also caps the number of locked records per partition (`share.partition.max.record.locks`, 2000 by default).

```mermaid
flowchart TB
    A["Available"] --> B["Locked for one consumer<br/>(delivery count + 1)"]
    B -->|"accept"| C["Done, crossed out"]
    B -->|"not accepted"| D["Consumer rejects?"]
    D -->|"yes"| G["Archived, no more tries<br/>(to the DLQ if set)"]
    D -->|"no: release<br/>or lock expires"| E["Delivery limit<br/>reached?"]
    E -->|"yes"| G
    E -->|"not yet"| F["Available again,<br/>waits for next try"]
```

The price is **ordering**. KIP-932 only promises that records in **one batch** come back in increasing offset order; across batches and redeliveries there is no promise. So share groups suit work where each record stands alone (an email for one order), not work that needs per-key ordering (decrementing stock per product).

Version milestones, which I checked in the 4.4 `upgrade.md`:

| Release | Share groups |
|---|---|
| 4.1 | Preview, enabled with `share.version=1` |
| 4.2 | Production-ready |
| 4.4 | DLQ for share groups (KIP-1191), needs `share.version=2` |

A cluster freshly formatted with 4.4 already has `share.version=2`; a cluster upgraded from an older release keeps the old level until you run `kafka-features.sh upgrade`. Two things to remember when turning it on: `share.auto.offset.reset` defaults to `latest` (a new group only sees records that arrive later), and share groups need the internal topic `__share_group_state` with 3 replicas, so a cluster with fewer than 3 brokers must lower that setting. The DLQ has its own rules: the DLQ topic name must start with the prefix `dlq.` (changeable with `errors.deadletterqueue.topic.name.prefix`), a DLQ topic you create yourself must set `errors.deadletterqueue.group.enable=true`, and by default the DLQ only holds metadata about the source record (topic, partition, offset, delivery count); to copy the content as well, turn on `errors.deadletterqueue.copy.record.enable`.

## Runnable example

The script runs on a 3-node cluster (each node is both broker and controller) built with [cluster.sh](../code/kafka-log/cluster.sh) from [[en/posts/2026-12-13-kafka-log|station 1]]. **Part 1 really stops a node** and then restarts it, so run it only on a test cluster.

```bash
# Kafka 4.4.0 from https://kafka.apache.org/downloads, unpacked into ~/kafka_2.13-4.4.0
bash cluster.sh main 19091 up
npm i kafkajs@2.2.4
bash ops-demo.sh          # calls node lag.ts itself in part 2
```

[Download ops-demo.sh](../code/kafka-operations/ops-demo.sh) · [Download lag.ts](../code/kafka-operations/lag.ts). Times in the output come from a lab machine (4 vCPUs, three brokers on one machine) and do not represent production.

### Part 1: stop the leader controller

The script reads `LeaderId` from `kafka-metadata-quorum.sh describe --status`, prints the `describe --replication` table, stops exactly that node with `cluster.sh stop`, waits for another node to report a new leader and then creates a topic. The `restore` function restarts the stopped node, and `trap restore EXIT` calls it even if the script stops halfway.

```text
== 1. KRaft: who keeps the cluster's metadata
  NodeId LogEndOffset Lag Status
  1 3813 0 Leader
  2 3813 0 Follower
  3 3813 0 Follower
leader controller: node 1 (epoch 4). Stopping node 1...
new leader: node 2 (epoch 5)
create topic while node 1 is down: Created topic kfk7-after-failover.
node 1 restarted, metadata lag = 0
```

*(Output labels translated; the files themselves print Vietnamese.)*

`LogEndOffset` here is the offset of the metadata log `__cluster_metadata` itself: all three controllers are at 3813 with lag 0. Stop node 1 (the leader), node 2 takes over with epoch 5, and the cluster, down to 2/3 controllers, can still create a topic, which means it can still write metadata. Node 1 comes back, catches up on the log and becomes a follower. In the previous run node 2 was leader and node 1 took over: who leads is up to the election, and the script assumes nothing.

### Part 2: deliberate lag and the partition count

`lag.ts` writes 1000 orders to `kfk7-orders` (3 partitions), lets the email team process exactly the first 100 records of each partition and then "hang", and measures lag with the admin API:

```ts
const consumer = kafka.consumer({ groupId: GROUP });
// ... eachMessage only notes offset 99 (100 records done) and the timestamp of offset 100 (the oldest waiting record)
await consumer.commitOffsets([0, 1, 2].map((p) => ({ topic: TOPIC, partition: p, offset: String(DONE_PER_PARTITION) })));

const ends = await admin.fetchTopicOffsets(TOPIC);                     // log end offset (high)
const [committed] = await admin.fetchOffsets({ groupId: GROUP, topics: [TOPIC] });
const lag = Number(high) - cur;                                        // per partition
```

```text
== 2. Consumer lag and the partition count
  partition 0: log end 370, committed 100, lag 270 records, oldest waiting record 5.2 s
  partition 1: log end 320, committed 100, lag 220 records, oldest waiting record 5.2 s
  partition 2: log end 310, committed 100, lag 210 records, oldest waiting record 5.2 s
  total log end 1000, total lag 700
  Checks: 5/5 passed
  TOPIC        PARTITION CURRENT-OFFSET LOG-END-OFFSET LAG
  kfk7-orders  0         100            370            270
  kfk7-orders  1         100            320            220
  kfk7-orders  2         100            310            210
shrink 3 → 2 partitions: The topic kfk7-orders currently has 3 partition(s); 2 would not be an increase.
```

The admin API and `kafka-consumer-groups.sh` give the same numbers, total 700 = 1000 − 3 × 100. The three partitions differ (370, 320, 310) because keys do not spread evenly: lag must be read per partition, since a total can hide one stuck partition. The "oldest waiting record 5.2 s" line is lag in time; it is small because the orders were written only seconds earlier. The last line is the broker refusing to shrink the partition count.

### Part 3: a share group on one partition

The script raises `share.version` to 2 if the cluster is not there yet (on the first run I deliberately lowered my test cluster to level 1 to go through this branch and saw `share.version was upgraded to 2.`), creates the topic `kfk7-emails` with **one** partition, sets the group configs and runs two `kafka-console-share-consumer.sh` in the same group. This is the new design for the email team, replacing the consumer group from part 2:

```bash
q $K/bin/kafka-configs.sh --bootstrap-server $B --alter --entity-type groups --entity-name $G \
  --add-config share.auto.offset.reset=earliest,share.delivery.count.limit=2,errors.deadletterqueue.topic.name=$DLQ >/dev/null
for c in 1 2; do timeout 35 $SC --command-property share.acquire.mode=record_limit --command-property max.poll.records=1 > $OUT/c$c.txt 2>/dev/null & done
```

```text
== 3. Share group: two consumers reading ONE partition
share.version is at level 2
  member heEBLgvdRUufsIUf7RMd0Q → kfk7-emails:0
  member iGOzTeaVTROjobPJPH4aqw → kfk7-emails:0
consumer 1 got 21 records, consumer 2 got 19, 40 distinct offsets; a few lines from consumer 1:
  Offset:1	Delivery:1	email-don-2
  Offset:3	Delivery:1	email-don-4
  Offset:4	Delivery:1	email-don-5
  release: Offset:40	Delivery:1	email-loi
  release: Offset:40	Delivery:2	email-loi
  DLQ: offset:40 delivery.count:2 message:Offset delivery count exceeded the threshold.
Checks: 8/8 passed
```

Both members are assigned the **same** `kfk7-emails:0`, and the 40 records of that partition are split between them with no offset repeated. A consumer group cannot do this: with one partition, the second consumer just waits. I set `max.poll.records=1` and `record_limit` so each fetch locks only one record, which makes the alternation easy to see; with the defaults one consumer may lock a whole batch. Then the script writes `email-loi` and runs a third consumer with the `--release` flag (it gives back every record it gets): the record is released twice (Delivery 1, then 2), hits the limit of 2 and lands in `dlq.kfk7-emails` with the reason "delivery count exceeded". The DLQ name does not follow the line's `kfk7-` prefix because the broker requires the `dlq.` prefix.

## Misconceptions and common traps

### "Kafka needs ZooKeeper"

True for Kafka 3.x and earlier. Since 4.0 ZooKeeper is gone; metadata lives in `__cluster_metadata`, kept by the controller quorum. Many tutorials and old docker-compose files still start ZooKeeper; on 4.x they do not run.

### "Alert when lag crosses a threshold"

A fixed threshold fires every evening at 21:00 and stays silent when a consumer hangs during a quiet hour. Watch lag per partition, as waiting time, and as a trend: rising steadily, or one partition standing still while the others drop. Do not rely only on consumer-side metrics: when the consumer dies, its metrics vanish too.

### "Add partitions later if needed"

You can, but keys move to other partitions, per-key ordering breaks at the moment of change, old data does not move with them, and `latest` consumers may miss records on the new partitions. You cannot shrink back. Choose enough headroom up front; but also do not choose hundreds "just in case", because each partition costs a directory, metadata and a leader election when a broker dies.

### "A share group is a faster consumer group"

A share group trades ordering for finer-grained work sharing. Work that needs per-key ordering (decrementing stock per product, updating an order's status) still uses a consumer group. And remember that `share.auto.offset.reset` defaults to `latest`: a group created after the data is already there will not see the old records.

## Kafka or RabbitMQ

After two lines, I put it into one table, using only what came up on [[en/series/rabbitmq|the RabbitMQ line]] and on this line:

| | RabbitMQ | Kafka |
|---|---|---|
| After reading | A queue deletes the message; a stream keeps it ([[en/posts/2026-11-21-rabbitmq-queue-types\|MQ station 7]]) | The book keeps it per retention; reread by offset ([[en/posts/2026-12-13-kafka-storage\|station 6]]) |
| Routing | An exchange picks queues by routing key or headers ([[en/posts/2026-11-21-rabbitmq-exchanges\|MQ station 3]]) | The producer picks the topic, the key picks the partition ([[en/posts/2026-12-13-kafka-producer\|station 2]]) |
| Acks and delivery counts | Per-message ack; quorum queues have a delivery limit | Consumer group: one offset per partition; share group: per-record ack, deliveries counted |
| Dead letters | DLX, delayed retry, scheduled delivery ([[en/posts/2026-11-21-rabbitmq-dlx-retry\|MQ station 6]]) | DLQ for share groups since 4.4; consumer groups build their own |
| Ordering and parallelism | Single active consumer, or split queues by key | Order within a partition; parallelism up to the partition count |
| Replication | Quorum queues and streams use Raft | ISR and high watermark ([[en/posts/2026-12-13-kafka-replication\|station 3]]); metadata via Raft (KRaft) |

For the hypothetical flash-sale: the "order created" stream that many teams read at their own pace is Kafka's home ground; sending one email per order can now be done with a share group on that same topic, without running another broker. If you need delayed retries, scheduled delivery or label-based routing, RabbitMQ is still the right tool.

## Self-check questions

> [!question]- A cluster has 3 controllers. What happens if two of them die at the same time?
> One of three is left, which is not a majority, so no leader controller can be elected and nobody can write metadata: no topic creation, no new partition leaders. The docs state that a majority of controllers must be alive to stay available. To survive 2 controllers dying at once you need 5 (2N + 1).

> [!question]- `kafka-consumer-groups.sh --describe` for the email team shows LAG 0, 0, 4800 on three partitions, and 4800 has not changed for 10 minutes. What do you suspect and what do you check next?
> Two partitions are keeping up and the third is standing still: the consumer holding that partition is hung, or stuck forever on a bad record. Check that partition's CONSUMER-ID column, that consumer's logs, and whether its committed offset moves. A total lag of 4800 hides that only one partition is broken.

> [!question]- Topic `orders` has 6 partitions and the stock team runs 10 consumers in one consumer group. How many consumers have work? What would give all 10 work, and at what cost?
> 6 have work and 4 wait. Raising it to 10 or more partitions gives all 10 work, but keys move (per-product ordering breaks at the switch), you cannot shrink back, and `latest` consumers may miss records on the new partitions. If the work needs no ordering, a share group lets 10 people share the 6 partitions without changing the topic.

> [!question]- Why does sending email fit a share group while decrementing stock does not?
> Each email stands alone: order does not matter, and on failure you retry a few times and then send it to the DLQ. Decrementing stock needs every event for the same product in order, and a share group promises no order across batches or redeliveries.

> [!question]- You create a new share group for a topic that already has 10,000 records and start a consumer, but nothing arrives. What went wrong?
> `share.auto.offset.reset` defaults to `latest`: a new group starts at the end of the book. Set it to `earliest` for the group with `kafka-configs.sh --entity-type groups`, or reset offsets with `kafka-share-groups.sh --reset-offsets --to-earliest`.

Review the order of study on [[en/series/kafka|the Kafka line]].

## References

- [Apache Kafka 4.4: KRaft](https://kafka.apache.org/documentation/#kraft) (roles, quorum, dynamic quorum, `kafka-metadata-quorum.sh`) and the KRaft vs ZooKeeper section
- [Apache Kafka 4.4: Upgrade notes](https://kafka.apache.org/documentation/#upgrade) (ZooKeeper removed in 4.0, share groups in 4.1, 4.2, 4.4)
- [Apache Kafka 4.4: Checking consumer position](https://kafka.apache.org/documentation/#basic_ops_consumer_lag), [Modifying topics](https://kafka.apache.org/documentation/#basic_ops_modify_topic), share group and DLQ management in Basic Kafka Operations
- [Apache Kafka 4.4: Monitoring](https://kafka.apache.org/documentation/#monitoring) (`records-lag-max`)
- [Apache Kafka 4.4: Consumer Position](https://kafka.apache.org/documentation/#design_consumerposition) and The Share Consumer section in Design; Group Configs (`share.*`, `errors.deadletterqueue.*`)
- [KIP-932: Queues for Kafka](https://cwiki.apache.org/confluence/x/4hA0Dw)
- [KIP-1191: Dead-letter queues for share groups](https://cwiki.apache.org/confluence/x/fApJFg)
