---
title: "Operating Vector Search as Data and Models Change"
description: "Evaluate retrieval, keep embedding revisions current, and change models with a rollback path ready."
date: 2026-12-09
tags: ["vector-database", "operations", "migrations"]
type: learn
level: advanced
series: vector-database
part: 6
draft: false
lang: en
sources:
  - https://arxiv.org/html/1807.05614
  - https://arxiv.org/abs/2104.08663
  - https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html
  - https://www.postgresql.org/docs/17/sql-insert.html
  - https://github.com/pgvector/pgvector/blob/v0.8.2/README.md
---

> [!tldr] Quick read
> - [[en/concepts/retrieval-evaluation|Retrieval evaluation]] separates exact-neighbor overlap from labeled usefulness, then reads those metrics alongside latency.
> - [[en/concepts/embedding-freshness|Embedding freshness]] needs revisions and deletion handling so late events cannot resurrect old data.
> - An [[en/concepts/embedding-model-migration|embedding model migration]] switches the encoder and index as one configuration. [[en/concepts/vector-store-selection|Vector store selection]] depends on workload and operational capacity.

> [!info] Context
> The runbook library receives edits every day. I want to change the model while preserving read access, seeing updates on time, and keeping a rollback path if search quality drops. The lab reproduces a worker receiving an old event after the document was deleted.

> [!abstract]- Quick glossary for this post (click to open)
> - A **revision** is a version number that increases for each source ID.
> - A **tombstone** is a deletion record that retains a revision long enough to block older writes.
> - A **backfill** walks existing data to build the new version. A **shadow query** runs the new path in parallel for comparison before serving its results.
> - **p95** is the threshold at or below which roughly 95% of measurements fall in the chosen window.

## Picture it first: Replacing the catalog while the library stays open

| Everyday life | Concept |
|---|---|
| Have a librarian label helpful cards and time the search | Retrieval evaluation |
| Number edits and leave a marker when withdrawing a card | Embedding freshness |
| Compare old and new catalogs before switching desks | Embedding model migration |
| Share a desk or open a separate room | Vector store selection |

```mermaid
flowchart TB
  A["Build the new catalog"]
  A --> B["Update both catalogs"]
  B --> C["Compare the same queries"]
  C --> D["Switch if checks pass"]
```

A paper catalog suggests a single person in charge. A real pipeline has multiple workers that can see an event more than once or see events out of order.

## The problem: A near match can still be out of date

I start by measuring three different things. **ANN recall** compares with exact search on the same scope, metric, model, and snapshot. **Relevance** needs labels from users or assessors, for example whether a document that fixes the incident appears near the top. **Freshness** measures time from a source edit or deletion to its effect on retrieval. I record p95, the number of short result sets among queries with at least k eligible rows, errors, and latency for encoding, retrieval, and reranking. I break those down by tenant cohort, filter selectivity, and query type. I test normal write traffic and backfills. [ANN-Benchmarks](https://arxiv.org/html/1807.05614), [BEIR](https://arxiv.org/abs/2104.08663)

## How it works

I treat source text and its revision as authoritative, and the embedding as derived data. If changes to the source and work for the worker are written separately, one write can succeed while the other fails. A transactional outbox records the source change and its event in one transaction, then a worker retries delivery as needed. Because events can repeat or arrive late, updates keyed by `(chunk_id, model_version)` only accept a revision newer than the stored one. The guard and write must be atomic, such as a condition in `ON CONFLICT DO UPDATE ... WHERE`. [AWS, Transactional Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html), [PostgreSQL 17, INSERT](https://www.postgresql.org/docs/17/sql-insert.html)

The worker writes a tombstone for a deletion and keeps it through the replay window, or checks the source revision before writing. A deletion needs to reach both active indexes. If access is revoked before a secondary index catches up, the serving path must enforce current permissions before delivering the document. I track backlog, the age of the oldest event, error rate, and revision reconciliation by ID to detect missed updates.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/vector-production/flow.en.html" title="Measurement and Production Operations" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Shadow measurements and revision reconciliation precede switching the versioned encoder and index.</span><a href="../diagrams/vector-production/flow.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

| Step | Condition for moving on |
|---|---|
| Build the new index | Record model, chunking, dimensions, and metric, then start catching up with updates and deletes |
| Run in shadow | Compare the same queries and permissions. Measure labeled quality, p95, and freshness on both paths |
| Roll out in batches | Switch the encoder and compatible vector set in one configuration, and monitor agreed thresholds |
| Close the rollback window | Confirm the old index stayed current for rollback, then clean up under the retention policy |

If source and retrieval already live in PostgreSQL, I try exact search with filters or pgvector to keep one system to operate. When index costs, write traffic, or query resources compete with transactions, I measure resource isolation or a separate vector store. With a separate store, I also evaluate access boundaries, replication lag, rebuild time, backup and restore, and data reconciliation. For identifiers or a small corpus, exact lookup or lexical search is still a baseline in the evaluation. [pgvector 0.8.2, Why use pgvector? and Monitoring](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#monitoring)

## Runnable example

Run `node content/code/vector-production/revisions.ts` with Node 24. The new index holds revision 2 while the source has deleted the document at revision 3. The worker sees the deletion and then receives the old write again. The lab uses two `Map` instances to check the invariant within one process. [Download the script](../code/vector-production/revisions.ts)

```ts
function apply(store: Map<string, Revision>, id: string, event: Revision): void {
  const previous = store.get(id)
  if (!previous || event.revision > previous.revision) {
    store.set(id, event)
  }
}
```

```text
Pending sync: runbook → 0 | Deleted at revision 3
```

*(Output labels translated; the files themselves print Vietnamese.)*

The script also tests redelivery of a deletion and a new ID that has yet to reach its destination. The fixture checks only revision and deletion status. A deployment still needs quality and coverage checks on the actual pipeline.

## Misconceptions and common traps

- **“High ANN recall means users found the right result.”** Exact search can rank a less helpful passage first. Use separate relevance labels to tell whether the error lies with the model, filter, or ANN.
- **“The vector count matches, so we're ready to switch.”** The count can match even when some IDs are stale or incorrectly deleted. Check revisions and tombstones, then measure real queries.
- **“Rollback is just an endpoint switch.”** The query encoder must match the old index's space, and the old data must stay current while rollback remains available.

## Self-check questions

> [!question]- Recall is high but E42 queries get worse. Where would I look first?
> Compare relevance for code queries and check lexical coverage and the candidates before reranking. Vector exact search is a separate baseline.

> [!question]- Why does a late revision 2 fail to resurrect the document?
> Revision 3 records the deletion. The write guard only accepts revisions above the stored one.

> [!question]- Both models produce vectors with the same dimensions. Can I switch the query encoder first?
> Switch the query encoder and index together in one configuration. Matching dimensions do not establish a shared space.

> [!question]- What could change my choice of vector store?
> For example, ANN meets quality targets but index builds take resources from transactions. Measure resource isolation along with access and synchronization costs before separating the store.

Review the sequence on the [[en/series/vector-database|Vector Database line]].

## References

- [ANN-Benchmarks (Aumüller, Bernhardsson & Faithfull, 2018)](https://arxiv.org/html/1807.05614)
- [BEIR (Thakur et al., 2021)](https://arxiv.org/abs/2104.08663)
- [AWS Prescriptive Guidance — Transactional Outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)
- [PostgreSQL 17 — INSERT](https://www.postgresql.org/docs/17/sql-insert.html)
- [pgvector 0.8.2 — README](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md)
