---
title: The Kafka Line
description: Kafka for readers who have walked the RabbitMQ line, from "why a ledger and not a queue" to running a cluster, in 7 stations; every example runs on a real three-broker Kafka 4.4 cluster.
series: kafka
code: KFK
region: Messaging Region
draft: false
lang: en
stations:
  - name: A Log Instead of a Queue
    concepts: [Kafka Topic, Partition, Record Offset, Kafka Record]
  - name: "Producers: Keys, Batches, Acks"
    concepts: [Partition Key, Producer Batching, Producer Acks, Idempotent Producer]
  - name: Replicas, ISR and the High Watermark
    concepts: [Leader Replica, In-Sync Replicas, High Watermark, Min In-Sync Replicas]
  - name: Consumer Groups and Rebalancing
    concepts: [Consumer Group, Partition Assignment, Consumer Rebalance, Committed Offset]
  - name: Exactly-Once in Kafka
    concepts: [Kafka Transaction, Transactional ID, Consumer Isolation Level, Consume-Transform-Produce]
  - name: Segments, Retention and Compaction
    concepts: [Log Segment, Retention Policy, Log Compaction, Tiered Storage]
  - name: KRaft, Share Groups and Operations
    concepts: [KRaft, Share Group, Consumer Lag, Partition Count]
---

## If you are just starting

You don't need to know Kafka to walk this line, but it helps to read [[en/posts/2026-11-21-rabbitmq-why-queues|station 1 of the RabbitMQ line]] first, to see why a system needs a broker in the middle. The running example is still **flash-sale**: sales open at 21:00 sharp, every successful order produces an "order created" event, and four teams (stock, email, fraud checks, analytics) read that stream of events, each at its own pace. Kafka is not in the project's real code: this is an imagined design for learning.

The whole line shares one picture: **Kafka is a warehouse's set of ledgers**. Each ledger only takes new lines at the end, each line has a number, each reading team keeps its own bookmark, and every ledger is copied so that losing one copy loses nothing. The post office of the RabbitMQ line delivers a letter and the letter is gone; a line in the ledger stays for anyone to read.

## Why this order

- **Stations 1–2** build the vocabulary and the write side: topic, partition, offset, record, then how a producer picks a partition by key, batches records, waits for acknowledgement and avoids duplicates when it resends.
- **Stations 3–5** are about "no loss, no duplicates": replicas and the ISR keep acknowledged orders alive when a broker dies, consumer groups share the work and resume at the right place, and transactions bring exactly-once to reads and writes inside Kafka.
- **Stations 6–7** go into the infrastructure: ledgers are cut into segments, expired by age or compacted by key, then the cluster is run in production (KRaft, lag, partition count) alongside share groups, Kafka's new queue-style consumption.

You can't understand the high watermark without offsets, and you can't understand exactly-once without the idempotent producer and committed offsets. Each station only uses vocabulary from the stations before it.

## Running the examples yourself

Every output on this line is real output from a three-node **Kafka 4.4.0** cluster (KRaft, each node both broker and controller) running on one 4-vCPU lab machine. The [cluster.sh](../code/kafka-log/cluster.sh) script builds that cluster from the Kafka download on the Apache site and needs only Java 17 or newer. The TypeScript code uses the `kafkajs` 2.2.4 library; whatever kafkajs can't do (the new rebalance protocol, share groups, reading log files on disk) uses the official CLI that ships with Kafka. Timings come from the lab machine and do not represent production.

## Versions and sources

The line follows **Kafka 4.4.0** (the latest release at the time of writing, December 2026). Many articles online are out of date: ZooKeeper was removed entirely in 4.0, the new rebalance protocol (KIP-848) changed how partitions are assigned, and share groups (KIP-932) have been production-ready since 4.2. The main sources are the official documentation at [kafka.apache.org/documentation](https://kafka.apache.org/documentation/), the upgrade notes for each release and the relevant KIPs. Every explanation, example and diagram is our own.
