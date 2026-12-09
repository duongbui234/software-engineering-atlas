---
title: "Exact Top-k as a Vector Search Baseline"
description: "Score all eligible rows to build an exact reference, then measure the rows approximate search misses."
date: 2026-12-09
tags: ["vector-database", "nearest-neighbor", "evaluation"]
type: learn
level: beginner
series: vector-database
part: 2
draft: false
lang: en
sources:
  - https://faiss.ai/cpp_api/struct/structfaiss_1_1IndexFlat.html
  - https://arxiv.org/html/1807.05614
  - https://github.com/pgvector/pgvector/blob/v0.8.2/README.md
---

> [!tldr] Quick read
> - [[en/concepts/exact-vector-search|Exact search]] scores every eligible row and takes the [[en/concepts/top-k|top-k]] under the chosen metric.
> - [[en/concepts/approximate-nearest-neighbor|ANN]] limits the amount of data it examines to reduce query cost. It can return k results and still miss a closer row.
> - [[en/concepts/ann-recall-at-k|ANN Recall@k]] measures ID overlap with exact search on the same snapshot and filter.

> [!info] Context
> The runbook library holds documents from teams A and B. I need the two nearest results for team A, then I compare a faster search with the reference. Each vector has one dimension in this lab so you can compute the distance by hand.

> [!abstract]- Quick glossary for this post (click to open)
> - A **snapshot** is the set of row versions visible to the query at measurement time.
> - A **tie-break** sets the order when two distances are equal.
> - The [[en/concepts/vector-distance|metric]] is the scoring rule from the previous station.

## Picture it first: Finding two cards in my drawer

| Everyday life | Concept |
|---|---|
| Look at every card I can access | Exact search |
| Take the two closest cards | Top-k |
| Look in the most promising drawers | ANN |
| Compare card IDs against the reference | ANN Recall@k |

```mermaid
flowchart TB
  A["Open team A's drawer"] --> B["Check every eligible card"]
  B --> C["Record the closest two"]
  C --> D["Compare with the fast pass"]
```

The drawers illustrate a candidate limit. An index may follow graph edges or choose clusters by their centers.

## The problem: I need to know what the faster search skipped

To evaluate a new read path, I hold the model, metric, snapshot, access scope, and filter constant. If one run sees fresher data or can read more documents, the difference may come from the corpus. Exact search here is a reference for proximity. Whether a document helps the user needs its own relevance labels. [Faiss IndexFlat](https://faiss.ai/cpp_api/struct/structfaiss_1_1IndexFlat.html), [ANN-Benchmarks](https://arxiv.org/html/1807.05614)

## How it works

For `N` eligible rows and `d` dimensions, a direct scoring pass takes `O(Nd)` coordinate operations. The lab also sorts all `N` scores, costing another `O(N log N)`. When I only need top-k and `k` is small, a heap capped at `k` items can replace the worst score without sorting everything. Every eligible row still needs a score in this scan, whichever method keeps the top-k. [Faiss IndexFlat](https://faiss.ai/cpp_api/struct/structfaiss_1_1IndexFlat.html)

I define `E` as up to `k` exact IDs and `A` as up to `k` ANN IDs. Per-query recall is `|E ∩ A| / |E|`. If `E` has two rows with `k=5`, returning both gives recall 1. I track empty `E` separately so it cannot mask misses on other queries. If distances tie at the cutoff, an ID tie-break needs to be consistent. An evaluation that accepts any item tied at the cutoff distance is also valid when it documents and applies that rule consistently. [ANN-Benchmarks, distance-threshold definition](https://arxiv.org/html/1807.05614)

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/vector-exact-search/flow.en.html" title="Exact Top-k and Recall@k" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> The exact reference supports comparison when both runs use the same eligible data.</span><a href="../diagrams/vector-exact-search/flow.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

## Runnable example

Run `node content/code/vector-exact-search/recall.ts` with Node 24. The query is point 0. Row 3 is also at 0 but belongs to team B. Rows 2 and 4 both have distance 2, and the lower ID comes first. The lab supplies ANN output to exercise the measurement. [Download the script](../code/vector-exact-search/recall.ts)

```ts
function recallAtK(exact: number[], returned: number[]): number | null {
  if (exact.length === 0) return null
  const returnedIds = new Set(returned)
  return exact.filter(id => returnedIds.has(id)).length / exact.length
}
```

```text
Exact: [2,4] | ANN: [2,1] | Recall@2: 0.5
```

The simulated search returns two rows but overlaps only on ID 2. The script also checks a set smaller than k, a duplicate ID in the output, and an empty filter.

## Misconceptions and common traps

- **“An ANN index returned k rows, so it found the true top-k.”** The count tells me the search found enough candidates to return. Comparing IDs with exact search shows which neighbors it missed.
- **“If recall falls, increase the ANN budget.”** I first check the metric, snapshot, and access scope. A scope mismatch invalidates the comparison.
- **“Vectors need ANN from the start.”** If a tenant or metadata condition leaves only a few rows, a metadata index followed by exact scoring can meet the latency goal. Decide using a representative workload. [pgvector 0.8.2, Filtering](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#filtering)

## Self-check questions

> [!question]- If k is 5 and exact search finds two rows, what is recall when ANN returns one of them?
> 1/2. The denominator is the number of IDs exact search can return.

> [!question]- Which row must both lab searches exclude?
> Row 3 belongs to team B. Including it in the exact reference changes the scope of the comparison.

> [!question]- What should I do about a tie at the k boundary?
> Set a tie-break or accept all candidates at the cutoff distance. Record the rule before comparing.

> [!question]- A filter leaves 20 rows. When would I keep exact search?
> When reading and scoring those 20 rows meets the workload's latency and resource goals, exact search also preserves the true ranking.

At the next station, I open up [[en/posts/2026-12-09-vector-ann-indexes|HNSW and IVFFlat]] to see how the two indexes pick candidates.

## References

- [Faiss — IndexFlat](https://faiss.ai/cpp_api/struct/structfaiss_1_1IndexFlat.html)
- [ANN-Benchmarks (Aumüller, Bernhardsson & Faithfull, 2018)](https://arxiv.org/html/1807.05614)
- [pgvector 0.8.2 — README](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md)
