---
title: "Exactly-Once in Kafka: Transactions, transactional.id and read_committed"
description: "A billing service reads one topic, writes to another and then commits its offset; this station shows why dying halfway creates duplicates, and how a Kafka transaction wraps all three steps into one so a rerun produces no duplicates, within Kafka."
date: 2026-12-13
tags: ["kafka", "messaging", "transactions", "reliability"]
type: learn
level: advanced
series: kafka
part: 5
draft: false
lang: en
sources:
  - https://kafka.apache.org/documentation/#semantics
  - https://kafka.apache.org/documentation/#usingtransactions
  - https://kafka.apache.org/documentation/#transaction_protocol
  - https://kafka.apache.org/documentation/#consumerconfigs_isolation.level
  - https://kafka.apache.org/documentation/#producerconfigs_transactional.id
  - https://kafka.apache.org/documentation/#messageformat
  - https://kafka.apache.org/documentation/#protocol_error_codes
---

> [!tldr] Quick read
> - A [[en/concepts/kafka-transaction|Kafka transaction]] wraps several writes to several partitions **plus** the consumer's offset commit into one unit: they take effect together or are dropped together. The outcome takes effect through a COMMIT or ABORT **marker** line written at the end of each partition.
> - A [[en/concepts/transactional-id|transactional ID]] is a producer's fixed name across every restart. Each initialization bumps the epoch by one, the old instance's unfinished transaction is aborted, and an old instance that is still alive (a zombie) is fenced off.
> - The [[en/concepts/consumer-isolation-level|consumer isolation level]] decides who sees what: `read_committed` sees only committed transactions and stops at the last stable offset (LSO); `read_uncommitted` also sees aborted records. The Java consumer defaults to `read_uncommitted`.
> - [[en/concepts/consume-transform-produce|Consume-transform-produce]] is the read, process, write loop inside Kafka, with the offset sent along in the transaction. Exactly-once only holds **within Kafka**: email, a payment gateway or an outside database still need an [[en/concepts/idempotent-consumer|idempotent consumer]] or an [[en/concepts/transactional-outbox|outbox]].

> [!info] Context
> Station 5 of **the Kafka line**. The running example is **flash-sale**: a limited-time discount shop that opens at exactly 21:00, where thousands of people race for a few hundred units. Every successful order produces an "order created" event in the `orders` topic, and several departments read that stream at their own pace. This station follows the **billing service**: it reads "order created" and writes "order charged" to another topic. Kafka is not in the project's real code; this is a hypothetical design for learning. You need no knowledge of any framework or repo, just enough TypeScript to read basic code.

> [!abstract]- Quick glossary for this post (click to open)
> - **Topic, partition, offset, record**: see [[en/posts/2026-12-13-kafka-log|station 1]].
> - **Idempotent producer, producer id, sequence number**: the broker gives the producer an id and numbers each record so a resend does not create a duplicate. See [[en/concepts/idempotent-producer|Idempotent Producer]] at [[en/posts/2026-12-13-kafka-producer|station 2]].
> - **High watermark**: the offset every in-sync replica already has; consumers read only up to it. See [[en/concepts/high-watermark|High Watermark]] at [[en/posts/2026-12-13-kafka-replication|station 3]].
> - **Consumer group, committed offset, rebalance**: see [[en/posts/2026-12-13-kafka-consumer-groups|station 4]].
> - **Coordinator**: a broker assigned to keep the books for some shared job. Station 4 has the group coordinator; this station has the transaction coordinator.
> - **Internal topic**: a topic Kafka creates to store its own state, with a name starting with `__` (`__consumer_offsets`, `__transaction_state`).
> - **Epoch**: a generation number that goes up on every re-initialization; whoever carries the smaller number is the old instance.
> - **Zombie**: an instance of a service that is believed dead (hung for a long time, lost its network) but is actually still running and may write again.
> - **Side effect**: work that reaches outside Kafka, such as sending an email or charging a card.

## Picture it first: the approval stamp at the end of the ledger

It is still the warehouse's set of ledgers. The billing clerk reads slips in the **orders-created ledger**, copies the result into the **charged-orders ledger**, then moves their own **bookmark** in the orders-created ledger. Three jobs in three places. This warehouse has one more rule: every line written during a "round" is a **draft** line until the **storekeeper** stamps APPROVED or VOID at the end of every ledger that was written.

| Everyday life | Concept |
|---|---|
| One round: write drafts in several ledgers and move the bookmark, then the keeper puts one APPROVED or VOID stamp on the whole round | [[en/concepts/kafka-transaction\|Kafka Transaction]] |
| A shift badge with a fixed name, "billing no. 0"; every time the shift starts, the keeper writes a new round number, and anyone holding an old number is sent away | [[en/concepts/transactional-id\|Transactional ID]] |
| A careful reader reads only lines with an APPROVED stamp and stops at the first draft line without a stamp; a careless reader reads drafts and VOID lines too | [[en/concepts/consumer-isolation-level\|Consumer Isolation Level]] |
| Read a slip in one ledger, copy the result into another, move the bookmark, all in one round | [[en/concepts/consume-transform-produce\|Consume-Transform-Produce]] |

```mermaid
flowchart TB
    A["Read 3 slips in the<br/>orders-created ledger"] --> B["Draft 3 lines in<br/>the charged ledger"]
    B --> C["Draft: move the<br/>bookmark to line 3"]
    C --> D["Keeper stamps APPROVED<br/>at the end of both"]
    D --> E["The careful reader<br/>now sees 3 lines"]
    C -.->|"dies before<br/>the stamp"| F["Next shift shows badge,<br/>keeper stamps VOID"]
    F --> G["Read again from<br/>the old bookmark"]
```

The key point of this picture: the keeper never erases a line. A VOID draft line stays in the ledger; the careful reader just skips it.

## The problem: dying between three steps

The billing service does three steps for each batch of orders: read from `orders`, write "order charged" to the `charged` topic, then commit the offset so the next read continues from there. At [[en/posts/2026-12-13-kafka-consumer-groups|station 4]], I committed the offset after processing. But let the process die in the middle:

- **`charged` is written, the process dies before committing the offset.** The restarted instance reads again from the old offset and writes a second time. Reconciliation finds an order charged twice.
- **The offset is committed first, the process dies before writing.** The next read starts from the new offset, and that order is never charged. Lost.

The idempotent producer from station 2 does not save us: it prevents duplicates when *the same producer* resends *the same batch*. The restarted instance makes a new send with new data, so the broker sees new records.

At [[en/posts/2026-11-21-rabbitmq-delivery-guarantees|station 5 of the RabbitMQ line]], I concluded there is no real [[en/concepts/exactly-once-delivery|exactly-once]]: processing and the ack live in two different systems, and no transaction spans both. I used to think Kafka advertising exactly-once was "overselling". It turns out Kafka's answer sits exactly there: when **the input, the output and the offset all live in Kafka**, they are three writes to logs of the same cluster, and one transaction *can* span all three. The Kafka docs say it plainly: the consumer's position is stored as a record in an internal topic, so it can be written in the same transaction as the output topics.

The boundary is just as clear. If the "processing" step sends a confirmation email, calls the payment gateway or writes to Postgres, that work lives outside Kafka and aborting the transaction cannot take it back. The docs say exactly-once to other destination systems "generally requires cooperation with such systems". For flash-sale, that part is still an [[en/concepts/idempotent-consumer|idempotent consumer]] with a "processed" table, or a [[en/concepts/transactional-outbox|transactional outbox]] on the sending side.

## How it works

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/kafka-exactly-once/txn.en.html" title="Sequence diagram: one transaction that reads, writes and commits the offset" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> The three output orders and the input offset are written as drafts; only when the coordinator writes a COMMIT marker at the end of both logs do read_committed consumers see the orders and does the group get its new offset.</span><a href="../diagrams/kafka-exactly-once/txn.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Transactions: drafts and markers

The Kafka docs stress one thing that surprised me: in Kafka, **only the producer is transactional**. The consumer takes no part; the producer updates the consumer's position on its behalf (what the docs call the "committed offset", and admit is a confusing name). The steps in the diagram:

| Step | Who does it | Written where |
|---|---|---|
| Initialize | the producer asks the **transaction coordinator** | `__transaction_state`: producer id, epoch |
| Write data | producer | target partition, records flagged transactional |
| Send the offset along (sendOffsets) | producer | `__consumer_offsets`, not yet in effect |
| Commit or abort | the producer tells the coordinator | `__transaction_state` records the outcome |
| Write markers | coordinator | one COMMIT or ABORT line at the end of **every** partition touched |

The coordinator is a broker that keeps the books for a set of transactional IDs, and those books are the internal topic `__transaction_state`. On the lab cluster, that topic has 50 partitions, 3 replicas and `min.insync.replicas=2`, matching the defaults in the broker configuration docs (`transaction.state.log.num.partitions` = 50, `replication.factor` = 3, `min.isr` = 2).

A marker is a **control record**: Kafka's record format reserves type 0 for ABORT and type 1 for COMMIT, and states that control records are not returned to applications. It still takes an offset. So after a transaction of 2 records, the next offset goes up by 3, not 2. The example below measures exactly that.

If the producer neither commits nor aborts, the coordinator aborts on its own after `transaction.timeout.ms` (60,000 ms by default in the Java producer, and kafkajs also defaults to 60,000; the broker caps it with `transaction.max.timeout.ms`, 15 minutes by default).

### Transactional ID, epoch and zombie fencing

`transactional.id` is a name I choose, and it **stays the same across every restart** of the same role. The docs say it lets the client "guarantee that transactions using the same TransactionalId have been completed prior to starting any new transactions", and that a restarted application causes the previous instance's in-flight transaction to abort. Setting `transactional.id` also implies idempotence.

The fencing lives in the **epoch**. Every time a producer initializes with that id (InitProducerId), the coordinator bumps the epoch. The broker rejects any record carrying an older epoch. This matters because "dead" often only means "did not answer for long enough": an instance hangs for 30 seconds on GC or a lost network, gets replaced by a new one, then wakes up and keeps writing. If the old instance used a different id, nobody stops it. With the same id, it gets an epoch error and cannot write anything more.

Since Kafka 4.0, the broker also has **transaction protocol version 2** (KIP-890, feature flag `transaction.version=2`, enabled automatically once the upgrade to 4.0 is finalized). With 4.0 and newer producer clients, the epoch goes up on **every** transaction, so duplicates from the previous transaction cannot slip into the next one. My lab cluster has `transaction.version` = 2, but kafkajs 2.2.4 speaks the old protocol: the log below shows three consecutive transactions of the same producer carrying the same epoch.

### Isolation level and the last stable offset

The reading side chooses with `isolation.level`:

| | `read_uncommitted` | `read_committed` |
|---|---|---|
| Records outside any transaction | seen | seen |
| Committed transaction | seen | seen |
| Aborted transaction | **seen** | skipped |
| Open transaction | seen | waits, stops at the LSO |
| Default | Java consumer (Kafka 4.4) | kafkajs consumer |

The **last stable offset (LSO)** is the read boundary of `read_committed`: the configuration docs describe it as "one less than the offset of the first open transaction". When you ask for the latest offset under `read_committed`, the broker returns the offset of that first open record itself (just as the high watermark is the *next* offset), so in the lab I read 6, exactly the offset of `o-1`. Because a consumer always returns records in offset order, a long-open transaction holds back **every** record after it, even unrelated ones. A `read_committed` consumer cannot read up to the high watermark while a transaction is in flight.

### Consume-transform-produce

Putting the three pieces together, the Kafka docs list three conditions for the read-process-write loop:

1. The consumer group makes sure each partition is processed by only one consumer ([[en/concepts/partition-assignment|partition assignment]] at station 4).
2. The producer uses a transaction so that all output records **and** the consumer's offsets are written atomically.
3. Use one producer per consumer, so transactions line up cleanly with rebalancing.

Two more settings: the consumer sets `isolation.level=read_committed` and turns off auto-commit (`enable.auto.commit=false`), because the transaction now commits the offset. On abort, the application must move its read position back to the committed offset itself (the docs suggest the simplest way is to throw away the old producer and consumer and create new ones, so the group reads the committed offset again).

## Runnable example

It runs on a 3-broker cluster built with [cluster.sh](../code/kafka-log/cluster.sh) (set up at [[en/posts/2026-12-13-kafka-log|station 1]]):

```bash
# download Kafka 4.4.0 from https://kafka.apache.org/downloads, unpack it, set KAFKA_HOME
bash cluster.sh main 19091 up
npm i kafkajs@2.2.4
node eos.ts
bash txn-state.sh
```

[Download the script](../code/kafka-exactly-once/eos.ts): it creates three single-partition topics with 3 replicas each, then runs three parts. Part (a): one transaction commits, one aborts, one stays open; two consumers read with two different isolation levels.

```ts
const t2 = await p.transaction();
await t2.send({ topic: DEMO, messages: [{ value: 'a-1' }, { value: 'a-2' }] });
await t2.abort();
const t3 = await p.transaction();
await t3.send({ topic: DEMO, messages: [{ value: 'o-1' }] }); // not committed, not aborted
const committedView = await readAll(DEMO, false);
const uncommittedView = await readAll(DEMO, true);
const [{ high: lso }] = await admin.fetchTopicOffsets(DEMO); // kafkajs asks for offsets under read_committed: returns the LSO
```

Part (b): two producers with the same `transactionalId`. Part (c) is the billing service: each batch is one transaction holding the charged orders and the read offset. Run 1 "dies" after writing 3 orders, neither committing nor aborting; run 2 starts with the same id.

```ts
eachBatch: async ({ batch }) => {
  const msgs = crashAfter === null ? batch.messages : batch.messages.slice(0, crashAfter);
  const tx = await producer.transaction();
  for (const m of msgs) {
    const order = JSON.parse(String(m.value));
    await tx.send({ topic: CHARGED, messages: [{ key: m.key, value: JSON.stringify({ ...order, da_tinh: true }) }] });
  }
  const next = String(Number(msgs[msgs.length - 1].offset) + 1);
  await tx.sendOffsets({ consumerGroupId: GROUP, topics: [{ topic: ORDERS, partitions: [{ partition: 0, offset: next }] }] });
  // ...
  if (crashAfter !== null) { stop = true; return; } // "dies" before commit: the transaction is left open
  await tx.commit();
```

```text
$ node eos.ts
(a) t3 open. read_committed sees: c-1 c-2 | LSO = 6
(a) read_uncommitted sees: c-1 c-2 a-1 a-2 o-1
(a) t3 committed. read_committed sees: c-1 c-2 o-1 | next offset = 8
(b) old producer send again -> KafkaJSProtocolError INVALID_PRODUCER_EPOCH
(b) read_committed sees: moi-1
(c) run 1: wrote 3 charged orders, then died before commit
(c) run 2: read again from the committed offset, processed 6 orders and committed
(c) read_committed on kfk5-charged: D-1 D-2 D-3 D-4 D-5 D-6
(c) read_uncommitted sees 9 records, committed offset of kfk5-billing = 6
Checks: 10/10 passed
```
*(Output labels translated; the files themselves print Vietnamese.)*

Line by line:

- **(a)** While t3 is open, `read_committed` stops at LSO = 6, exactly the offset of `o-1`; it does not see the aborted `a-1`, `a-2`. `read_uncommitted` sees all five. Once t3 commits, `o-1` appears, and the next offset is 8: 5 records plus 3 markers.
- **(b)** A new producer with the same id initializes, and the old producer's unfinished transaction is aborted. When the old producer writes again, the broker returns error code 47 `INVALID_PRODUCER_EPOCH` ("produce with an old epoch"). Kafka's error code table also has code 90 `PRODUCER_FENCED` for exactly this situation in newer protocol versions; I only ran kafkajs, so I only saw code 47.
- **(c)** Run 1 wrote 3 orders and sent offset 3 along, but did not commit. Run 2 reuses `kfk5-billing-0`: the coordinator aborts the unfinished transaction, offset 3 never took effect, so the group reads again from 0 and processes all 6 orders. The target holds exactly 6 orders with no duplicate under `read_committed`, even though the actual log has 9 records.

[txn-state.sh](../code/kafka-exactly-once/txn-state.sh) uses the official `kafka-transactions.sh` and `kafka-dump-log.sh` to look inside. The producer ids and epochs go up on every rerun; this is the fourth run on my cluster:

```text
$ bash txn-state.sh
== The coordinator's books (__transaction_state)
kfk5-tx-a       coordinator=3 producerId=1001 epoch=3 state=CompleteCommit
kfk5-tx-fence   coordinator=3 producerId=1002 epoch=8 state=CompleteCommit
kfk5-billing-0  coordinator=1 producerId=2009 epoch=8 state=CompleteCommit
== Log of partition kfk5-demo-0 (offset, epoch, content)
   0  epoch 3  c-1
   1  epoch 3  c-2
   2  epoch 3  [marker COMMIT]
   3  epoch 3  a-1
   4  epoch 3  a-2
   5  epoch 3  [marker ABORT]
   6  epoch 3  o-1
   7  epoch 3  [marker COMMIT]
   8  epoch 6  cu-1
   9  epoch 7  [marker ABORT]
  10  epoch 8  moi-1
  11  epoch 8  [marker COMMIT]
```

Offsets 8 to 11 retell part (b): the old producer wrote `cu-1` with epoch 6; the new producer initialized, the coordinator bumped to 7 to write the ABORT marker over the old transaction, then handed epoch 8 to the new producer. From then on, every write with epoch 6 is rejected. The `a-1`, `a-2` lines are still in the ledger, just followed by an ABORT marker. The first three transactions share epoch 3 because kafkajs uses the old protocol.

## Misconceptions and common traps

### "Kafka is exactly-once, so I don't need to worry about duplicates"

Only true when the input, the output and the offset all live in Kafka. Send a "payment received" email inside the loop, and a transaction that aborts and reruns still sends two emails. Side effects that leave Kafka need an idempotency key, a "processed" table in the target database, or an outbox, just like on the RabbitMQ line.

### "Turning on transactions in the producer is enough"

The Java consumer defaults to `read_uncommitted`, so a department reading `charged` still sees the 3 orders of the aborted transaction (exactly the count of 9 in part c). Every downstream consumer must set `read_committed`. kafkajs, on the other hand, defaults to `read_committed`: same word "consumer", two libraries, two defaults.

### Using a random transactional.id on every start

I was going to use `billing-${uuid}` to avoid clashes. Then the new instance cannot fence the zombie, and the old instance's unfinished transaction hangs until `transaction.timeout.ms` runs out, freezing the LSO for a whole minute. The id must belong to the **role** (billing service no. 0), not to the process.

### Long-open transactions

A long transaction makes every `read_committed` consumer of that partition wait, even for records from other producers. Keep transactions short (a batch of a few hundred records), and watch for hanging transactions with `kafka-transactions.sh find-hanging`.

## Self-check questions

> [!question]- The billing service writes 3 orders to `charged` and dies before committing. The rerun uses a different `transactional.id`. What happens to those 3 records and to read_committed consumers?
> Nobody aborts the old transaction until the coordinator aborts it on its own after `transaction.timeout.ms` (60 seconds by default). Meanwhile the partition's LSO is stuck at its first record, so read_committed consumers wait, even for new orders the new instance writes after it. In the end the 3 records are marked ABORT and skipped, but the system stalled for a whole minute.

> [!question]- After a transaction writes 2 records and commits, how much does the next offset go up? Why?
> By 3. The COMMIT marker is a control record; it takes an offset in the log even though it is never returned to applications.

> [!question]- Why is the idempotent producer from station 2 not enough to prevent duplicates when the service restarts?
> Idempotence prevents duplicates when the same producer session resends the same batch (by producer id and sequence). The restarted instance reads the old orders again and makes a new send; the broker cannot know that work was already done. The read offset has to be in the same transaction as the written data.

> [!question]- An analytics department reads `charged` with `read_uncommitted` to be faster. How does its count go wrong?
> It counts records from aborted transactions (9 instead of 6 in the example) and records from open transactions that may still abort. In exchange it never waits on the LSO. If the numbers must match real money, it has to use read_committed.

> [!question]- The processing step calls the payment gateway to charge a card. What does a Kafka transaction help with, and what not?
> It helps: the "charged" order and the offset are still written atomically, so Kafka holds no duplicate. It does not help: the payment gateway call already happened, aborting cannot undo it, and the rerun will call it again. You need an idempotency key sent to the payment gateway (the order id, for example) or a "processed" table outside Kafka.

Review the order of stations on [[en/series/kafka|the Kafka line]].

## References

- [Kafka 4.4 docs: Message Delivery Semantics](https://kafka.apache.org/documentation/#semantics) and [Using Transactions](https://kafka.apache.org/documentation/#usingtransactions)
- [Kafka 4.4 docs: Transaction Protocol](https://kafka.apache.org/documentation/#transaction_protocol) (protocol version 2, KIP-890)
- [Kafka 4.4 docs: `isolation.level`](https://kafka.apache.org/documentation/#consumerconfigs_isolation.level) and [`transactional.id`](https://kafka.apache.org/documentation/#producerconfigs_transactional.id)
- [Kafka 4.4 docs: Message Format](https://kafka.apache.org/documentation/#messageformat) (control batch, COMMIT/ABORT markers)
- [Kafka 4.4 docs: Protocol Error Codes](https://kafka.apache.org/documentation/#protocol_error_codes) (`INVALID_PRODUCER_EPOCH`, `PRODUCER_FENCED`)
