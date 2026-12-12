---
title: "Replicas, ISR and the high watermark: if a broker dies at 9 PM, are orders lost?"
description: "If a broker dies in the middle of a sale, are the orders already \"written successfully\" still there, and how many replicas should the producer wait for; this station answers with the leader, the ISR, the high watermark and min.insync.replicas on a real 3-broker cluster."
date: 2026-12-13
tags: ["kafka", "messaging", "distributed-systems", "reliability"]
type: learn
level: intermediate
series: kafka
part: 3
draft: false
sources:
  - https://kafka.apache.org/documentation/#replication
  - https://kafka.apache.org/documentation/#design_ha
  - https://kafka.apache.org/documentation/#eligible_leader_replicas
  - https://kafka.apache.org/documentation/#basic_ops_restarting
  - https://kafka.apache.org/documentation/#brokerconfigs
  - https://kafka.apache.org/documentation/#topicconfigs
  - https://kafka.apache.org/documentation/#producerconfigs_acks
  - https://kafka.apache.org/documentation/#upgrade
lang: en
---

> [!tldr] Quick read
> - Each partition has one [[en/concepts/leader-replica|leader replica]] that takes every write; followers on other brokers **pull** data from the leader just like a consumer.
> - [[en/concepts/in-sync-replicas|In-sync replicas (ISR)]] is the list of replicas keeping up with the leader. A replica that dies, or falls behind for longer than `replica.lag.time.max.ms` (30 seconds by default), is struck off the ISR; only ISR members can be elected leader.
> - The [[en/concepts/high-watermark|high watermark]] is the mark every ISR member has copied up to. Consumers can read only records below the mark, whatever `acks` the producer used.
> - [[en/concepts/min-insync-replicas|min.insync.replicas]] = 2 with `acks=all` and 3 replicas: one dead broker and writes still go through; two dead brokers and the producer gets a `NOT_ENOUGH_REPLICAS` error instead of silently losing orders.

> [!info] Context
> Station 3 of **the Kafka line**. The running example is **flash-sale**: sales open at exactly 9 PM, thousands of people race for a few hundred units, every successful order produces an "order created" event in the `orders` topic, and the stock, email, fraud and analytics teams all read it. Kafka is not in the project's real code; this is a hypothetical design for learning. You need no knowledge of any framework or repo, only enough TypeScript to read the basics.

> [!abstract]- Quick glossary for this post (click to open)
> - **Broker, cluster**: a broker is a Kafka server that holds data; several brokers run together as a cluster. See [[en/posts/2026-12-13-kafka-log|station 1]].
> - **Partition, offset**: an append-only ledger and the line number inside it. See [[en/concepts/kafka-partition|partition]] and [[en/concepts/record-offset|record offset]].
> - **Replication factor (RF)**: how many copies each partition has, the leader included. The line's cluster uses RF = 3.
> - **acks**: how many acknowledgements the producer waits for before treating a send as done (`0`, `1`, `all`). See [[en/concepts/producer-acks|producer acks]] at [[en/posts/2026-12-13-kafka-producer|station 2]].
> - **Controller**: the component that keeps the cluster's metadata (which partition lives where, who leads, who is in the ISR) and elects leaders. In the lab cluster every node is both a broker and a controller (KRaft, [[en/posts/2026-12-13-kafka-operations|station 7]]).
> - **Fetch**: a request saying "give me data from offset X". Consumers and followers use the same kind of request.
> - **Majority (quorum)**: more than half of the machines. See [[en/concepts/raft|Raft]].

## Picture it first: the master ledger, the copies and the pencil line

Continuing the line's picture: Kafka is a warehouse's set of ledgers. Each ledger (partition) has a **master ledger** on one clerk's desk and a few **copies** on other clerks' desks, so a fire at one desk loses no ledger.

| Everyday life | Concept |
|---|---|
| The master ledger: new lines are written only here, then the other clerks come over to copy them | [[en/concepts/leader-replica\|Leader Replica]] |
| A list on the wall with the names of the clerks who are keeping up; anyone who stops copying for 30 seconds is struck off | [[en/concepts/in-sync-replicas\|In-Sync Replicas]] |
| A pencil line under the last line every clerk on the list has copied; teams read only above the line | [[en/concepts/high-watermark\|High Watermark]] |
| Warehouse rule: the list must still have at least 2 names before a "must be safe" order is accepted | [[en/concepts/min-insync-replicas\|Min In-Sync Replicas]] |
| The master ledger's desk burns: someone **whose name is on the list** takes over the master ledger | electing a new leader |

```mermaid
flowchart TB
    A["New order, acks=all"] --> B["Does the list still<br/>have 2 names?"]
    B -->|"no"| X["Reject now:<br/>NOT_ENOUGH_REPLICAS"]
    B -->|"yes"| C["Write to the<br/>master (leader)"]
    C --> D["Listed clerks copy<br/>(followers pull)"]
    D --> E["Everyone has it:<br/>draw the line (HW)"]
    E --> F["Tell the order<br/>creator: written"]
    E --> G["Teams read<br/>up to the line"]
```

## The problem: a broker dies at 9 PM

At 9:00:30 PM, in the middle of the rush, the broker holding the master copy of one `orders` partition dies. In the second before, the producer had just received "written successfully" for a few hundred orders. Two questions:

- Are those "successful" orders still on the other brokers?
- How many replicas should the producer wait for? Waiting for one is fast but easy to lose; waiting for all three means one dead broker stops every write right when the shop is busiest.

I used to think `acks=all` meant "all 3 replicas have written it", so turning it on was enough to sleep well. It turns out "all" means every replica **currently in the ISR**, and the ISR grows and shrinks with the state of the cluster. The real answer lies in this station's four concepts and how they work together.

## How it works

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/kafka-replication/isr-hw.en.html" title="Sequence diagram: one order through the leader, the followers and the high watermark" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> The producer gets its ack only once every ISR member has pulled the order and the high watermark has passed it; when the ISR is down to one replica, acks=all is rejected at once, while acks=1 is accepted but sits above the line where consumers cannot see it.</span><a href="../diagrams/kafka-replication/isr-hw.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Leader and followers: one writer, the others pull

The unit of replication is the partition. Each partition has one [[en/concepts/leader-replica|leader]] and a few followers on different brokers; the total number of copies is the replication factor. Every write goes to the leader. The leader does not push data to followers; each follower **sends Fetch requests** like an ordinary consumer, then appends what it gets to its own log at the same offsets, in the same order.

Pulling instead of pushing has two benefits: a follower batches many records in one go, and every Fetch carries the offset it wants next. A follower asking "from offset 7" means it already has offset 6. The leader uses that to know who has copied how far, with no separate kind of acknowledgement.

### ISR: the list of replicas keeping up

The [[en/concepts/in-sync-replicas|ISR]] is the set of replicas (leader included) keeping up with the leader. A replica is removed from the ISR when:

- its broker loses its session with the controller: no heartbeat within `broker.session.timeout.ms` (9 seconds by default), or it shuts down cleanly and says so first;
- it is alive but does not fetch, or does not catch up to the end of the leader's log, within `replica.lag.time.max.ms` (30 seconds by default).

A removed replica that comes back fetches until it catches up and is then added back to the ISR. The key point: only ISR members can be elected leader when the leader dies, because only they are sure to have every acknowledged record. The ISR is saved in the cluster metadata every time it changes.

### High watermark: the line consumers may read up to

The [[en/concepts/high-watermark|high watermark]] (HW) is the offset right after the last record that **every** ISR member has. Records below the HW are called committed. Consumers get only records below the HW, whatever `acks` the producer used, so they never read an order that could vanish when the leader changes.

Since Eligible Leader Replicas arrived (below), Kafka applies a "strict min ISR" rule: the HW **does not advance** while the ISR has fewer than `min.insync.replicas` members. The example below shows exactly this: the leader has already written an order at offset 6, but the HW stays at 6 until the ISR is full again.

### acks=all and min.insync.replicas: choosing between writable and lossless

With `acks=all`, the leader holds the request until the HW passes the record, meaning every ISR member has it. But if the ISR shrinks to the leader alone, "every ISR member" is a single copy. [[en/concepts/min-insync-replicas|min.insync.replicas]] closes that gap: with `acks=all`, if the ISR is smaller than this number the broker rejects the write with `NOT_ENOUGH_REPLICAS` (or `NOT_ENOUGH_REPLICAS_AFTER_APPEND` if the ISR shrank after the record was written). This setting only matters for `acks=all`; the topic default is **1**, so you have to set it yourself.

With RF = 3, `min.insync.replicas` = 2 and `acks=all` (the line's cluster is set up this way):

| Dead brokers | ISR | Write with `acks=all` | Write with `acks=1` | Acknowledged orders |
|---|---|---|---|---|
| 0 | 3 replicas | accepted, waits for all 3 | accepted | safe |
| 1 | 2 replicas | accepted, waits for 2 | accepted | at least 1 live copy left |
| 2 | 1 replica | **rejected** | accepted, but the HW stays put | still on the live copy |
| 3 | empty | no leader | no leader | wait for a replica to return |

The third row is the whole answer to the opening question: the cluster would rather return an error so the producer knows (hold the order, retry later, tell the buyer) than accept an order that lives on a single disk. The guarantee in the Kafka documentation is: a committed record is not lost as long as at least one ISR member stays alive.

### When the whole ISR dies: unclean election and ELR

If the whole ISR dies, Kafka has two options: wait for an ISR member to come back, or make whichever replica comes back first the leader even if it is missing data. `unclean.leader.election.enable` defaults to `false` (since 0.11.0.0): it prefers not losing data over being writable right away. Turning it on brings the partition back sooner, at the cost of possibly losing acknowledged orders.

Eligible Leader Replicas (ELR, KIP-966) make the safe option less rigid. Thanks to the strict min ISR rule, a replica struck off the ISR **after the ISR has already dropped below** `min.insync.replicas` still has every record below the HW, because the HW has not moved since. The controller records such replicas in the ELR list; when it elects a leader, it picks from the ISR first, then from the ELR, and only then the last known leader. The 4.4 documentation says ELR has existed since Kafka 4.0 and is **on by default on new clusters since 4.1**; the lab cluster (created with 4.4) has `eligible.leader.replicas.version=1`. `kafka-topics.sh --describe` shows `Elr` and `LastKnownElr` columns for it.

### Compared with RabbitMQ's quorum queue

The [[en/concepts/quorum-queue|quorum queue]] at [[en/posts/2026-11-21-rabbitmq-queue-types|station 7 of the RabbitMQ line]] uses [[en/concepts/raft|Raft]]: a write counts once a **fixed majority** has copied it, 3 replicas survive 1 dead node, and losing the majority stops the queue ([[en/posts/2026-11-21-rabbitmq-cluster|station 8]] shows this on a real cluster). The ISR is not a fixed majority: it grows and shrinks with who is keeping up, and `acks=all` waits for **every** ISR member, the slowest included. In return, when two replicas have left the ISR one after the other, the partition still has a leader holding every committed record, and `min.insync.replicas` is a number you choose to decide when to stop accepting writes.

## Runnable example

The example runs on a 3-broker cluster built with [cluster.sh](../code/kafka-log/cluster.sh) as in [[en/posts/2026-12-13-kafka-log|station 1]]. It **stops two brokers** of the cluster and then starts them again, so do not run it on a cluster doing other work.

```bash
export KAFKA_HOME=$HOME/kafka_2.13-4.4.0   # Kafka 4.4.0 from kafka.apache.org/downloads
bash cluster.sh main 19091 up
npm i kafkajs@2.2.4
bash failover.sh                           # other cluster: KC_NAME=<name> KC_BASE=<base> bash failover.sh
```

[failover.sh](../code/kafka-replication/failover.sh) runs the show: it stops the broker that leads the partition, then stops the new leader, and finally starts both again (a `trap` restarts the brokers even if something fails halfway). [replicas.ts](../code/kafka-replication/replicas.ts) does the writing and reading at each step: topic `kfk3-orders` with 1 partition, RF = 3, `min.insync.replicas` = 2. [Download the script](../code/kafka-replication/replicas.ts)

```bash
trap restore EXIT # a failure halfway still restarts the stopped brokers

step setup
L1=$(step leader)
# ...
cluster stop "$L1"; STOPPED="$L1"
step one-down "$L1"
# ...
L2=$(step leader)
# ...
cluster stop "$L2"; STOPPED="$L1 $L2"
step two-down
# ...
restore
step restored
```

```ts
} else if (step === 'two-down') {
  // 3. Two brokers stopped: ISR is down to 1 < 2
  const s = load();
  const p = await waitIsr(1);
  const all = await send(['don-7'], -1, 0); // acks=all: the broker must reject it
  const one = await send(['don-8'], 1); // acks=1: only the leader writes it
  const hw = await highWatermark();
  // ...
  check(s, !all.ok && all.error === 'NOT_ENOUGH_REPLICAS', 'acks=all phải bị từ chối với NOT_ENOUGH_REPLICAS');
  check(s, one.ok && one.offset === 6, 'acks=1 được nhận, và don-7 không chiếm offset nào');
  check(s, hw === 6, 'high watermark không được tiến khi ISR < min.insync.replicas');
```

The `check` messages are Vietnamese strings the program prints on failure: "acks=all must be rejected with NOT_ENOUGH_REPLICAS", "acks=1 is accepted, and don-7 takes no offset", "the high watermark must not advance while ISR < min.insync.replicas". `highWatermark()` calls `admin.fetchTopicOffsets`, a ListOffsets request of type "latest"; the broker answers with the HW, not the end of the leader's log. The output of my last run:

```text
$ bash failover.sh
[1] Topic kfk3-orders: RF=3, min.insync.replicas=2
    leader=broker 3, ISR=[1,2,3]
    write 3 orders acks=all: ok, high watermark=3
[2] Stop broker 3 (the current leader)
    leader=broker 1, ISR=[1,2]
    write 3 orders acks=all: ok, high watermark=6
    CLI: Topic: kfk3-orders  Partition: 0  Leader: 1  Replicas: 3,1,2  Isr: 1,2  Elr:   LastKnownElr:
[3] Also stop broker 1 (the new leader)
    leader=broker 2, ISR=[2]
    write don-7 acks=all: error NOT_ENOUGH_REPLICAS
    write don-8 acks=1: leader accepted it at offset 6, high watermark still=6
[4] Start brokers 3 and 1 again
    leader=broker 2, ISR=[1,2,3], high watermark=7
    reread from the start: 7 records [don-1,don-2,don-3,don-4,don-5,don-6,don-8]
Checks: 11/11 passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

Step by step:

- **One broker dies**: leadership moves to broker 1, the ISR shrinks to `[1,2]`, which still equals `min.insync.replicas`, so `acks=all` succeeds and the HW reaches 6. The `Replicas: 3,1,2` column still lists broker 3: the *assigned* replicas do not change, only the ISR shrinks.
- **Two brokers die**: `don-7` with `acks=all` is rejected at once. `don-8` with `acks=1` is accepted at offset 6 (so `don-7` took no offset), but the HW stays at 6: consumers cannot see `don-8` yet.
- **Back up**: the two brokers catch up, the ISR is back to 3, the HW reaches 7, and the consumer reads all 6 `acks=all` orders plus `don-8`. Broker 2 is still the leader: Kafka moves leadership back to the preferred replica (first in the `Replicas` list) only when the controller checks leader balance, every 300 seconds by default.

`don-8` survived this time only because broker 2 did not die. Had broker 2 died before the other two caught up, the controller would have elected the replica in the ELR, which lacks `don-8`, and the producer would have been told "success" for an order that no longer exists. Which broker leads changes from run to run; no `check` depends on broker numbers.

To see the ELR with my own eyes, I read the cluster's metadata log (`__cluster_metadata`) on one node's disk with the official tool, filtering the partition-change records of this topic (trimmed to the data part):

```bash
$KAFKA_HOME/bin/kafka-dump-log.sh --cluster-metadata-decoder \
  --files ~/kafka-local/kc-main/data2/__cluster_metadata-0/00000000000000000000.log | grep PARTITION_CHANGE
```

```text
{"partitionId":0,"topicId":"LF9khIPcQyiiCTw97pPWMg","isr":[1,2],"leader":1}}
{"partitionId":0,"topicId":"LF9khIPcQyiiCTw97pPWMg","isr":[2],"leader":2,"eligibleLeaderReplicas":[1]}}
{"partitionId":0,"topicId":"LF9khIPcQyiiCTw97pPWMg","isr":[1,2],"eligibleLeaderReplicas":[]}}
{"partitionId":0,"topicId":"LF9khIPcQyiiCTw97pPWMg","isr":[1,2,3]}}
```

Broker 1 left the ISR when the ISR had already hit `min.insync.replicas`, so it went into the ELR; broker 3 left earlier, while the ISR still had room, so it did not. One detail of the lab cluster: every node is both broker and controller, so stopping 2 of 3 nodes also costs the controllers their majority. The broker keeps serving from the last metadata it has, but my `kafka-topics.sh --describe` hung at that point, so the script calls the CLI only while just one node is down.

## Misconceptions and common traps

### "acks=all means every replica has written it"

It means every replica **currently in the ISR**. Step 2 of the example writes with `acks=all` successfully on 2 copies even though RF = 3. Without `min.insync.replicas`, an ISR shrunk to 1 makes `acks=all` a single copy too. The fix: RF = 3, `min.insync.replicas` = 2 on the topic (or as the cluster default), `acks=all` on the producer.

### "acks=1 is faster and still safe enough, consumers only read copied orders anyway"

It is true that consumers read only below the HW, so they never read a "ghost" order. But the producer has already told the buyer "order placed" for an order that lives only on the leader; if the leader dies before a follower copies it, the order is gone and nobody gets an error. The fix: orders use `acks=all`; consider `acks=1` only for data you can afford to lose (access logs, temporary counters).

### "Set min.insync.replicas equal to RF to be extra safe"

With RF = 3 and `min.insync.replicas` = 3, a **single** dead or slow broker makes every `acks=all` write fail, including while you do maintenance on one machine. The fix: keep `min.insync.replicas` at least 1 below RF, which is 2 for RF = 3, so one broker can fail and writes still go through.

### "Stopping a broker in the lab is the same as a broker really dying"

`cluster.sh stop` sends a clean shutdown signal: the broker moves its leaderships away and leaves the ISR before it exits (controlled shutdown), so the ISR changes almost immediately. When a machine loses power, the controller has to wait out `broker.session.timeout.ms` (9 seconds) before striking the broker: during that time the partitions it leads accept no writes, and for partitions where it is a follower in the ISR each `acks=all` request waits until it is struck off. The fix: set the producer's `request.timeout.ms` and `delivery.timeout.ms` long enough to ride out a leader change, and monitor the number of under-replicated partitions ([[en/posts/2026-12-13-kafka-operations|station 7]]).

## Self-check questions

> [!question]- RF = 3, `min.insync.replicas` = 2, `acks=all`. One broker dies: can you still write? What about two?
> One broker dead: the ISR has 2, equal to the minimum, writes still succeed and each order has 2 copies. Two brokers dead: the ISR has 1 < 2, the broker rejects with `NOT_ENOUGH_REPLICAS`; the committed orders are still on the live leader, not lost.

> [!question]- How does a follower tell the leader "this is how far I have copied"?
> Through its next Fetch request: a Fetch "from offset 7" means it already has offset 6. The leader uses that to compute the high watermark and to decide whether the follower stays in the ISR.

> [!question]- The producer wrote with `acks=1` successfully at offset 6, but a new consumer cannot see it. How do you debug it?
> Compare the offset with the high watermark (`fetchTopicOffsets` or `kafka-get-offsets.sh`). If the HW is still 6, the record sits above the line: check the ISR with `kafka-topics.sh --describe`. If the ISR is smaller than `min.insync.replicas`, the HW will not move until the followers come back and catch up; that is the strict min ISR rule, not a consumer bug.

> [!question]- Why does Kafka elect a new leader only from the ISR (and the ELR), not from any live replica?
> A replica outside the ISR may be missing committed records; making it leader would erase those records even though the producer was told they were written. Only ISR members, and ELR members thanks to the frozen HW, are sure to have everything below the HW. Turning on `unclean.leader.election.enable` accepts that trade to get a leader sooner.

> [!question]- How do a 3-replica RabbitMQ quorum queue and a Kafka partition with RF = 3, `min.insync.replicas` = 2 differ when one replica is slow but not dead?
> The quorum queue needs only a majority (2 of 3), so a slow replica does not delay the confirm. In Kafka, `acks=all` waits for every ISR member, so the slow replica stretches every write until it falls behind by more than `replica.lag.time.max.ms` and is struck off the ISR. In return, Kafka needs no odd number of replicas, and you pick the point where writes stop with `min.insync.replicas`.

Review the learning order on [[en/series/kafka|the Kafka line]].

## References

- [Apache Kafka 4.4 documentation: Replication](https://kafka.apache.org/documentation/#replication) (leader, followers, ISR, "committed", unclean leader election)
- [Apache Kafka 4.4 documentation: Availability and Durability Guarantees](https://kafka.apache.org/documentation/#design_ha) (`acks`, `min.insync.replicas`)
- [Apache Kafka 4.4 documentation: Eligible Leader Replicas](https://kafka.apache.org/documentation/#eligible_leader_replicas) (KIP-966, strict min ISR, leader election order)
- [Apache Kafka 4.4 documentation: Graceful shutdown and Balancing leadership](https://kafka.apache.org/documentation/#basic_ops_restarting)
- [Apache Kafka 4.4 documentation: Broker Configs](https://kafka.apache.org/documentation/#brokerconfigs) (`replica.lag.time.max.ms`, `broker.session.timeout.ms`, `unclean.leader.election.enable`, `leader.imbalance.check.interval.seconds`) and [Topic Configs](https://kafka.apache.org/documentation/#topicconfigs) (`min.insync.replicas`)
- [Apache Kafka 4.4 documentation: Producer Configs, acks](https://kafka.apache.org/documentation/#producerconfigs_acks)
- [Apache Kafka 4.4 documentation: Upgrading](https://kafka.apache.org/documentation/#upgrade) (ELR on by default on new clusters since 4.1)
