---
title: "Consumer groups and rebalancing: splitting the log across machines, resuming at the right spot"
description: "Three warehouse machines must process orders together without doing any twice, the email team must read on its own, and when a machine dies its share of work must be picked up at the right spot: this station solves it with consumer groups, rebalancing and committed offsets."
date: 2026-12-13
tags: ["kafka", "messaging", "consumer-group", "reliability"]
type: learn
level: intermediate
series: kafka
part: 4
draft: false
lang: en
sources:
  - https://kafka.apache.org/documentation/#design_consumerposition
  - https://kafka.apache.org/documentation/#semantics
  - https://kafka.apache.org/documentation/#impl_offsettracking
  - https://kafka.apache.org/documentation/#consumer_rebalance_protocol
  - https://kafka.apache.org/documentation/#basic_ops_consumer_group
  - https://kafka.apache.org/documentation/#consumerconfigs
  - https://kafka.apache.org/documentation/#upgrade
  - https://github.com/tulios/kafkajs/tree/v2.2.4/src/consumer
---

> [!tldr] Quick read
> - A [[en/concepts/consumer-group|consumer group]] is one department reading the log: within a group, each partition belongs to exactly one consumer, so at most as many consumers as partitions have work. Different groups read the same topic completely independently.
> - [[en/concepts/partition-assignment|Partition assignment]] is the sheet saying "who holds which book". The classic protocol lets the client do the split; the new protocol (KIP-848, `group.protocol=consumer`) lets the broker do it.
> - A [[en/concepts/consumer-rebalance|rebalance]] is the reassignment when a consumer joins, leaves or expires. The eager style stops the whole group; the cooperative style and the new protocol move only the partitions that need to move.
> - A [[en/concepts/committed-offset|committed offset]] is the group's bookmark, stored in the `__consumer_offsets` topic. Committing after processing is at-least-once (duplicates possible); committing before processing is at-most-once (losses possible).

> [!info] Context
> Station 4 of **the Kafka line**. The running example is **flash-sale**: a time-limited flash-sale shop where sales open at exactly 21:00 and thousands of people race for a few hundred units. Every successful order produces an "order created" event written to the `orders` topic; stock, email, fraud checks and analytics all read that same stream of events at their own pace. Kafka is not in the project's real code: this is a hypothetical design for learning. You need no knowledge of any framework or repo, only enough TypeScript to read basic code.

> [!abstract]- Quick glossary for this post (click to open)
> - **Topic, partition, offset, record**: see [[en/posts/2026-12-13-kafka-log|station 1]]. A partition is an append-only book; the offset is a line number.
> - **Key**: a string attached to a record that decides which partition it goes to. See [[en/posts/2026-12-13-kafka-producer|station 2]].
> - **Broker**: one Kafka server. The cluster in this post has 3 brokers. Copies of the log are the topic of [[en/posts/2026-12-13-kafka-replication|station 3]].
> - **Poll, fetch**: a Kafka consumer asks the broker "give me the lines from offset X" (pull); the broker doesn't push.
> - **Heartbeat**: a small message a consumer sends regularly to say "I'm still alive".
> - **Session timeout**: if no heartbeat arrives within this time, the consumer is considered dead.
> - **Epoch**: an increasing generation number, bumped every time the group's members or assignment change.
> - **kafkajs**: the Node.js Kafka library the example uses; it speaks the classic group protocol.

## Picture it first: each department keeps its own bookmarks

Back to this line's warehouse: the `orders` topic is a set of order books with three volumes, and each book only gets new lines at the end. The warehouse department has three clerks; the email department has one. Each department clips its own bookmark into every book, so how far the warehouse has read doesn't affect how far email has read.

| Everyday life | Concept |
|---|---|
| A department (warehouse, email) sends people to read the books and splits the work internally | [[en/concepts/consumer-group\|Consumer group]] |
| The shift lead's assignment sheet: book 0 to An, book 1 to Binh; each book goes to one person only | [[en/concepts/partition-assignment\|Partition assignment]] |
| Someone starts a shift, leaves early or faints, and the shift lead reassigns the books | [[en/concepts/consumer-rebalance\|Consumer rebalance]] |
| The bookmark the department clips into each book: "done up to just before this line" | [[en/concepts/committed-offset\|Committed offset]] |
| The shift lead keeps the assignment sheet and the cabinet of the department's bookmarks | Group coordinator |

```mermaid
flowchart TB
  S["Order log: 3 books<br/>(topic orders)"] --> K["Warehouse team<br/>(group kho)"]
  S --> E["Email team<br/>(group email)"]
  K --> K1["3 people, each<br/>holds exactly 1 book"]
  E --> E1["1 person reads<br/>all 3 books"]
  K1 --> B1["Warehouse's<br/>own bookmarks"]
  E1 --> B2["Email's<br/>own bookmarks"]
  B1 --> T["Shift lead keeps<br/>the bookmarks<br/>(coordinator)"]
  B2 --> T
```

Unlike the post office of [[en/series/rabbitmq|the RabbitMQ line]], nobody carries a line away here. Readers only move their own bookmark.

## The problem: three warehouse machines, an email team, and a machine that dies mid-shift

I used to think "to process faster, just run more consumers", like a [[en/concepts/work-queue|work queue]] in RabbitMQ. When I sketched it out for flash-sale, I hit four questions:

1. **Splitting work.** Three stock machines all read `orders`. How do I make sure each order is handled by one machine only, and no machine decrements stock twice for the same order?
2. **Independent reading.** The email team needs to see *every* order, including ones the warehouse already handled. Once the warehouse has read them, can email still read them?
3. **A dead machine.** Warehouse machine 1 shuts down at 21:00:05. Who takes over the part of the log it held, and from which line?
4. **Order of recording.** Should a warehouse machine write its bookmark first and then decrement stock, or decrement stock first and then write it?

## How it works

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/kafka-consumer-groups/rebalance.en.html" title="Sequence diagram: a new warehouse machine joins, partitions are reassigned, reading resumes from the committed offset" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> With the new protocol, the old machine releases only the partition that has to move, writes its bookmark before releasing it, and the new machine resumes from the committed offset instead of rereading the whole book.</span><a href="../diagrams/kafka-consumer-groups/rebalance.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Consumer groups: one partition, one owner

Every consumer declares a `group.id`. The Kafka documentation puts it briefly: each partition is consumed by **exactly one consumer within each group** at any given time. Three things follow. First, within the warehouse group each order is seen by one machine only, so nobody duplicates work (when nothing fails). Second, at most as many consumers as partitions have work: with a 3-partition topic, the fourth warehouse machine sits idle as a standby. Third, different groups share nothing: the email group gets all 3 partitions for itself.

Compared with RabbitMQ: a work queue hands out **individual messages** to whoever is free (with a small [[en/concepts/prefetch|prefetch]]) and acks each message. Kafka hands out **whole books**, so order within a partition is preserved, but one slow order holds up every order behind it in the same book. For several departments to each receive every message, RabbitMQ needs one queue per department (fanout); Kafka just needs one more group. How messages are kept differs too; see [[en/posts/2026-11-21-rabbitmq-ack-confirm|station 4 of the RabbitMQ line]].

### The group coordinator: the group's shift lead

Each group has one broker acting as its **group coordinator**, chosen by the group's name. A consumer asks any broker to find the coordinator, then sends its heartbeats, asks for its assignment and commits offsets there. The coordinator tracks who is alive, decides when to reassign, and keeps the bookmarks.

### Rebalancing: when the work gets reassigned

A reassignment happens when membership changes: a new consumer joins, a consumer leaves cleanly (closes), or a consumer **expires**: no heartbeat within the session timeout (45 seconds by default), or no call to `poll` within `max.poll.interval.ms` (5 minutes by default) because it is stuck processing. Changing the number of partitions or the subscribed topics also changes the assignment.

How the reassignment happens is where three generations differ:

| Style | Who computes the assignment | During a rebalance |
|---|---|---|
| Classic, eager (Range, RoundRobin, Sticky) | Client: the group's leader consumer | Every member releases all its partitions; the whole group waits for the split before continuing |
| Classic, cooperative (CooperativeSticky) | Client: the group's leader consumer | Only partitions that must move are released; sometimes a second short round is needed |
| New protocol KIP-848 (`group.protocol=consumer`) | The broker (`uniform` or `range` assignor) | Incremental, through heartbeats, with no group-wide synchronization barrier |

The Java client 4.4 defaults to `partition.assignment.strategy = [RangeAssignor, CooperativeStickyAssignor]`: it uses Range (eager) but is ready to upgrade to cooperative. kafkajs defaults to RoundRobin and rebalances eagerly.

### The new KIP-848 protocol: the broker computes, the split is incremental

KIP-848 was Early Access in Kafka 3.7 and has been **GA since Kafka 4.0**. On the broker side, the protocol is enabled automatically since 4.0 (controlled by the `group.version` feature). On the client side it is **not the default yet**: `group.protocol` still defaults to `classic`, and you must set it to `consumer` to use it. According to the timeline in the 4.4 documentation (KIP-1274), Kafka 5.0 is expected to switch `KafkaConsumer`'s default to `consumer`, and 6.0 to support only the new protocol on the client side.

Once enabled, the broker owns the split. The broker config `group.consumer.assignors` defaults to `uniform,range`; `uniform` comes first, so it is the default. The heartbeat interval (`group.consumer.heartbeat.interval.ms`, 5 seconds) and the session timeout (`group.consumer.session.timeout.ms`, 45 seconds) are also decided by the broker. That's why the client-side `heartbeat.interval.ms`, `session.timeout.ms` and `partition.assignment.strategy` can no longer be used. Custom client-side assignors are not supported yet.

The nice part is in Figure 1: the old machine is told, on its next heartbeat, to release only partition 2, and partition 0 keeps running. Partition 2 is handed to the new machine only after the old owner reports it has released it, so there is never a moment with two owners. A classic group can be upgraded without downtime: when the first consumer using the new protocol joins, the group is converted from `Classic` to `Consumer`, as long as the old assignor embeds no custom metadata.

### Committed offsets: the bookmark lives inside Kafka

Because of the "one partition, one owner" rule, a group's position in a partition is just **one number**: the offset of the next record to read. Recording "how far we've read" is therefore very cheap, much cheaper than a broker tracking the state of every message like a traditional queue does. As a bonus, you can rewind to an old offset and reread after finding a bug.

When a consumer commits, the coordinator writes the commit to the internal topic `__consumer_offsets`, a compacted topic (it keeps only the latest commit for each group and partition; compaction is covered in [[en/posts/2026-12-13-kafka-storage|station 6]]). The broker answers "commit succeeded" only after every replica of this topic has it. The topic has 50 partitions and a replication factor of 3 by default. When a broker has just become a coordinator, it must load its share of offsets into memory, and during that time a consumer may briefly see a "coordinator is loading" error and retry on its own.

### Commit before or after processing

This is question 4 from the problem section, and the Kafka documentation answers it with two orderings:

| Order | If the machine dies between two steps | Guarantee |
|---|---|---|
| Read → commit → process | The bookmark has already passed that line, so the next owner skips it | At-most-once: losses possible |
| Read → process → commit | The line was processed but the bookmark hasn't passed it, so the next owner redoes it | [[en/concepts/at-least-once-delivery\|At-least-once]]: duplicates possible |

By default `enable.auto.commit = true`, committing in the background every `auto.commit.interval.ms` = 5 seconds. Auto-commit only knows how far the consumer has read, not whether an order has been fully processed: if you push orders into an in-memory queue to handle later, the bookmark can get ahead of the processing. For decrementing stock, I chose to turn auto-commit off and commit after processing, then accept duplicates with an [[en/concepts/idempotent-consumer|idempotent consumer]] (decrement stock by order ID and skip orders already decremented). Exactly-once within Kafka is the topic of [[en/posts/2026-12-13-kafka-exactly-once|station 5]].

### No bookmark yet: `auto.offset.reset`

A new group, or a group whose offsets have expired or point at lines already deleted, has nowhere to start. `auto.offset.reset` decides: `latest` (the default, read only new lines), `earliest` (from the start of what the log still holds), `by_duration:<ISO8601>` (go back a span of time) or `none` (throw an error). Consumers with a valid committed offset are unaffected. In kafkajs, `fromBeginning: true` plays the role of `earliest`.

## Runnable example

You need a 3-broker Kafka 4.4.0 cluster as in [[en/posts/2026-12-13-kafka-log|station 1]] ([cluster.sh](../code/kafka-log/cluster.sh)):

```bash
bash cluster.sh main 19091 up      # brokers localhost:19092-19094
npm i kafkajs@2.2.4
node groups.ts                     # (a), (b), (c) with kafkajs
bash new-protocol.sh               # the new protocol with the official CLI
```

### Partition split, independent groups and a machine dying midway

[Download the script](../code/kafka-consumer-groups/groups.ts). It creates the 3-partition topic `kfk4-orders`, starts 1, 2, 3 and then 4 warehouse machines in the group `kfk4-kho`, and prints the assignment after each rebalance (kafkajs's `GROUP_JOIN` event). Each machine processes an order before committing. Part (c) makes the machine holding partition 0 die right after processing offset 15, before committing.

```ts
const consumer = kafka(name).consumer({ groupId: KHO, heartbeatInterval: 1000 });
consumer.on(consumer.events.GROUP_JOIN, (e) => {
  w.parts = [...(e.payload.memberAssignment[TOPIC] ?? [])].sort();
  // ...
});
await consumer.run({
  autoCommit: false,
  eachMessage: async ({ partition, message }) => {
    if (w.dead) return; // the machine is "dead": it processes nothing more
    handled.push(`${partition}:${message.offset}`); // step 1: process the order (decrement stock)
    // ...
    if (crashAt && crashAt.name === name && crashAt.partition === partition && Number(message.offset) === crashAt.offset) {
      w.dead = true; // dies at exactly the wrong moment: processed, NOT yet committed
      return;
    }
    // step 2: only after processing, write the bookmark (the offset of the next order)
    await consumer.commitOffsets([{ topic: TOPIC, partition, offset: String(Number(message.offset) + 1) }]);
    // ...
  },
});
```

Running `node content/code/kafka-consumer-groups/groups.ts`:

```text
Topic kfk4-orders: 3 partitions, group kfk4-kho adds one machine at a time
1 machine: kho-1=[0,1,2] (all 1 machines rejoined)
2 machines: kho-1=[0,2] kho-2=[1] (all 2 machines rejoined)
3 machines: kho-1=[0] kho-2=[1] kho-3=[2] (all 3 machines rejoined)
4 machines: kho-1=[0] kho-2=[1] kho-3=[2] kho-4=[] (all 4 machines rejoined)
First 30 orders: kho-1=10 kho-2=10 kho-3=10 kho-4=0
Email group reads independently: 30/30 orders; the warehouse's committed offsets are still 10,10,10
kho-1 processed up to offset 15 of partition 0, then died; committed offset at that moment = 15
After rebalance: kho-2=[0] kho-3=[1] kho-4=[2]
kho-2 takes partition 0, resumes from offset 15: 60/60 orders, 1 duplicate order (0:15)
Final committed offsets: 20,20,20
Checks: 11/11 passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

Reading it line by line: the fourth machine gets `[]`, exactly as "at most as many useful consumers as partitions" predicts. Every time a machine joins, *all* machines rejoin (the script waits until every live machine has rejoined; with kafkajs this always happens, because it is the eager style). The email group reads all 30 orders while the warehouse's bookmarks stay at 10.

Part (c) is the one worth staring at. kho-1 had committed up to 15 (meaning "resume from 15"), finished processing the order at offset 15 and died before committing 16. kho-2 takes partition 0 and starts exactly at 15, so no order is lost, but order 0:15 has its stock decremented **twice**. That is the price of at-least-once, and the reason stock decrements must be idempotent. Notice also that after the rebalance, eager RoundRobin reshuffles *every* partition (kho-3, which held 2, moves to 1), even though only one machine left. The script takes about 45 seconds on the lab machine (4 vCPUs, three brokers on one machine), mostly waiting for heartbeats and rebalances; that number does not represent production.

### The new protocol with the official CLI

kafkajs doesn't support KIP-848 yet, so [new-protocol.sh](../code/kafka-consumer-groups/new-protocol.sh) uses Kafka 4.4's console consumer with `--command-property group.protocol=consumer` (in 4.4, `--consumer-property` is deprecated). Three consumers share the group `kfk4-kho-v2`; then one machine is stopped, then the whole group is shut down and 15 more orders are sent to look at lag with `kafka-consumer-groups.sh --describe`.

```bash
# run 3 times, i = 1..3
$B/kafka-console-consumer.sh --bootstrap-server $BROKERS --topic $T --group $G --from-beginning \
  --command-property group.protocol=consumer --command-property client.id=kho-v2-$i > $TMP/c$i.out 2>&1 &
# ...
q $B/kafka-consumer-groups.sh --bootstrap-server $BROKERS --describe --group $G --members --verbose
```

```text
Topic kfk4-orders-v2: 3 partitions, 3 console consumers with group.protocol=consumer read all 30 orders
Group: kfk4-kho TYPE=Classic PROTOCOL=consumer
Group: kfk4-kho-v2 TYPE=Consumer PROTOCOL=consumer
--state: ASSIGNMENT-STRATEGY=uniform STATE=Stable #MEMBERS=3
Partition split: kho-v2-1=1 kho-v2-2=0 kho-v2-3=2
Stopped kho-v2-2 (held partition 0). After rebalance: kho-v2-1=1 kho-v2-3=0,2
Whole group stopped, 15 more orders sent. --describe:
PARTITION CURRENT-OFFSET LOG-END-OFFSET LAG
0 9 13 4
1 12 18 6
2 9 14 5
Total committed offset = 30, total lag = 15
Checks: 6/6 passed
```

`kafka-groups.sh --list` shows two kinds of group: kafkajs's `kfk4-kho` is `Classic`, `kfk4-kho-v2` is `Consumer` (the PROTOCOL column says `consumer` for both because it is the embedded protocol type, not the rebalance protocol). The broker splits with `uniform`. When kho-v2-2 stops, the other two machines **keep** their old partitions and only one picks up partition 0, very different from kafkajs's reshuffle above. Who holds which partition can differ between runs; the script only checks the structure. Lag is LOG-END-OFFSET minus CURRENT-OFFSET: 15 new orders nobody has read yet. Monitoring lag is the topic of [[en/posts/2026-12-13-kafka-operations|station 7]]. While running it, I also saw the group pass through the `Reconciling` state (members converging on the target assignment) before reaching `Stable`, so the script waits for `Stable` before reading.

## Misconceptions and common traps

### "Adding consumers always reads faster"

Only until the number of consumers equals the number of partitions. The fourth machine in the example gets `[]`. For more parallelism you need more partitions from the start (changing the partition count later shifts keys, see station 2), or share groups when you don't need ordering (station 7).

### "A commit confirms the work is done"

A commit only records a position. It means "processed" only if you commit *after* processing, and even then duplicates happen: order 0:15 in the example. Committing first trades duplicates for losses. The processing side must be idempotent.

### "A new group reads from the start of the log"

By default `auto.offset.reset = latest`: a new group only sees orders that arrive after it starts. A second trap: a group's offsets are kept for `offsets.retention.minutes` = 10080 minutes (7 days) after the group has no members left. Turn the analytics team off for more than a week and back on, and it no longer has a bookmark, falls back to `latest`, and silently skips a week of orders.

### "Set `group.protocol=consumer` and the old settings still apply"

The client-side `session.timeout.ms`, `heartbeat.interval.ms` and `partition.assignment.strategy` can no longer be used: the broker owns those values. Custom client-side assignors aren't supported yet, and clients like kafkajs still speak only the classic protocol. Processing a batch for too long still gets a consumer declared dead through `max.poll.interval.ms`, whichever protocol you use.

## Self-check questions

> [!question]- The `orders` topic has 3 partitions and the warehouse group runs 5 consumers. How many consumers have work, and how many partitions does the email group (1 consumer) get?
> Three warehouse consumers have work; two sit idle as standbys. The email group is independent, so its only consumer gets all 3 partitions.

> [!question]- Trace: a warehouse machine has committed offset 15 on partition 0, finishes processing offset 15 and dies before committing. Where does its replacement start, and which order is processed twice? What if the machine had committed before processing?
> The replacement starts at committed offset 15, so the order at offset 15 is processed twice (at-least-once). If it had committed before processing, the committed offset would already be 16 when it died, the replacement would start at 16, and order 15 would be lost (at-most-once).

> [!question]- Debug: a warehouse consumer takes about 7 minutes per batch because of a slow API call, and the group keeps rebalancing even though no machine dies. Why?
> `max.poll.interval.ms` defaults to 5 minutes. After 5 minutes without calling `poll`, the consumer is considered failed and the group reassigns its work; when it comes back, there is another rebalance. Fixes: smaller batches, faster processing, or a carefully considered higher limit.

> [!question]- Tradeoff: how do eager, cooperative and the new KIP-848 protocol differ when one machine in a 30-machine group restarts?
> Eager: all 30 machines release every partition and wait for the reassignment; the whole group stalls. Cooperative: only that machine's partitions move, possibly with one more short round. KIP-848: the broker computes the assignment and pushes it out gradually through heartbeats, with no group-wide barrier; clients must set `group.protocol=consumer` and give up custom assignors.

> [!question]- The analytics group was off for 10 days and comes back with default settings. Where does it start reading?
> Its offsets expired after 7 days without members (`offsets.retention.minutes` = 10080), so it has no committed offset and falls back to `auto.offset.reset = latest`: it skips every order from while it was off. To change that, set `earliest` or `by_duration`, or don't leave the group empty longer than the retention period.

> [!question]- Why doesn't Kafka need per-message acks like RabbitMQ, and what is the cost?
> Within a group each partition has exactly one owner, so the position is just one number per partition and commits are very cheap. The cost: the unit of work distribution is a whole partition, one slow order holds up the orders behind it in the same book, and the number of useful machines is capped by the number of partitions.

Review the order of stations on [[en/series/kafka|the Kafka line]].

## References

- [Kafka 4.4 documentation: Consumer Position](https://kafka.apache.org/documentation/#design_consumerposition) and [Message Delivery Semantics](https://kafka.apache.org/documentation/#semantics)
- [Kafka 4.4 documentation: Consumer Offset Tracking](https://kafka.apache.org/documentation/#impl_offsettracking)
- [Kafka 4.4 documentation: Consumer Rebalance Protocol](https://kafka.apache.org/documentation/#consumer_rebalance_protocol)
- [Kafka 4.4 documentation: Managing consumer groups](https://kafka.apache.org/documentation/#basic_ops_consumer_group)
- [Kafka 4.4 documentation: Consumer configs](https://kafka.apache.org/documentation/#consumerconfigs) (`group.protocol`, `enable.auto.commit`, `auto.offset.reset`, `partition.assignment.strategy`, `max.poll.interval.ms`)
- [Kafka 4.4 documentation: Upgrade notes](https://kafka.apache.org/documentation/#upgrade) (KIP-848 GA in 4.0)
- [kafkajs 2.2.4 source: consumer](https://github.com/tulios/kafkajs/tree/v2.2.4/src/consumer) (RoundRobin default, `autoCommit`, the `GROUP_JOIN` event)
