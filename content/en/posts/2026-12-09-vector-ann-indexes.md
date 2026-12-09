---
title: "How HNSW and IVFFlat Pick Candidates"
description: "Follow a query through a graph and through clusters to see how search budgets change cost and candidate coverage."
date: 2026-12-09
tags: ["vector-database", "ann", "indexes"]
type: learn
level: intermediate
series: vector-database
part: 3
draft: false
lang: en
sources:
  - https://arxiv.org/pdf/1603.09320v4
  - https://github.com/pgvector/pgvector/blob/v0.8.2/README.md
  - https://github.com/facebookresearch/faiss/wiki/Faiss-indexes
  - https://arxiv.org/html/1807.05614
---

> [!tldr] Quick read
> - [[en/concepts/hnsw|HNSW]] navigates a layered graph and expands more candidates at the base layer.
> - [[en/concepts/ivfflat|IVFFlat]] picks lists by cluster center and scores the vectors within the selected lists.
> - The [[en/concepts/index-search-budget|search budget]] changes candidate coverage and query cost. [[en/concepts/vector-quantization|Quantization]] uses fewer bits for the representation and can change the ranking.

> [!info] Context
> The runbook library has an exact reference, but the operations team wants to see two ways to reduce distance computations. I simulate a small graph and two cluster lists, then use the pgvector documentation to relate those steps to real indexes.

> [!abstract]- Quick glossary for this post (click to open)
> - A **node** is a vector in the graph. An **edge** shows where the search can go next.
> - A **centroid** is a point that represents a cluster of vectors.
> - A **candidate** is an item considered for the final results.
> - [[en/concepts/ann-recall-at-k|ANN Recall@k]] measures overlap with the exact reference from the previous station.

## Picture it first: Shortcuts and filing cabinets

| Everyday life | Concept |
|---|---|
| Take main roads to a neighborhood, then follow local paths | Layered HNSW graph |
| Pick cabinets by their labels, then check the cards inside | IVFFlat |
| Open more cabinets or keep more paths to explore | Search budget |
| Check reduced copies, then read originals for selected cards | Quantization and rescoring |

```mermaid
flowchart TB
  A["Search query"] --> B["Pick a path or cabinet"]
  B --> C["Read the cards found"]
  C --> D["Rank the candidates"]
```

I can see the whole room in the analogy. An index works with the edges or centers it has recorded and the distances it computes from the query.

## The problem: Where do candidates come from?

An exact scan checks every eligible row. To do less work on each query, an index builds a structure that prioritizes promising areas. Both HNSW and IVFFlat can miss a close row because navigation can stop without ever reaching it. [HNSW, algorithms 1–4](https://arxiv.org/pdf/1603.09320v4), [pgvector 0.8.2, Indexing](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#indexing)

## How it works

**HNSW** adds vectors to the graph incrementally. Each vector gets a random highest layer. Upper layers are sparser, and the base layer holds every indexed point. A query starts at an entry point on the highest layer. On each upper layer, move to a closer neighbor until no move improves the distance, then carry the current point down a layer. At the base, explore more widely using candidates to visit and a set of the best points found so far. A worse point can lead to a better one if the budget leaves room to explore it. [HNSW, `4](https://arxiv.org/pdf/1603.09320v4)

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/vector-ann-indexes/flow.en.html" title="HNSW and IVFFlat" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> HNSW uses sparse upper layers to find a starting point, then expands candidates at the base.</span><a href="../diagrams/vector-ann-indexes/flow.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

**IVFFlat** trains cluster centers on data at build time, then assigns vectors to lists according to nearby centers. The query ranks the centers, opens some of the lists, and computes distances on their vectors. *Flat* refers to scoring the stored vectors within each list. Near a cluster boundary, the closest point can belong to the list of the second closest center. [Faiss, IVF](https://github.com/facebookresearch/faiss/wiki/Faiss-indexes), [pgvector 0.8.2, IVFFlat](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#ivfflat)

| What to adjust | HNSW in pgvector 0.8.2 | IVFFlat in pgvector 0.8.2 |
|---|---|---|
| Build structure | `m` bounds links by layer, `ef_construction` sets the build candidate budget | `lists` sets the number of lists. Build with representative data in place |
| Query work | `hnsw.ef_search` adjusts the dynamic candidate list size | `ivfflat.probes` selects the number of lists initially visited |
| Costs to measure | Build time, memory, traversal, and writes | Training and build time, uneven list sizes, and points scored |

I can use fewer bits in the index, for example with 16-bit floating point or binary codes. Lower-precision scores can change the ordering. Keeping original vectors for rescoring can fix ordering within the candidate set at the cost of more reads and computation. This step can only reorder the IDs retrieved. [pgvector 0.8.2, Half-Precision Indexing and Binary Quantization](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#half-precision-indexing)

## Runnable example

Run `node content/code/vector-ann-indexes/candidates.ts` with Node 24. The one-dimensional example uses query 10. The graph is prebuilt and only simulates expansion at the base layer. From 5, keeping one candidate takes me to 7 and drops the path through 6 to 9. Among the lists, center 6 is closer to the query than center 15, but point 11 is in list 15 and is closer to the query than point 8. [Download the script](../code/vector-ann-indexes/candidates.ts)

```ts
function searchLists(probes: number): number {
  const nearestLists = [...lists].sort((a, b) => byDistance(a.center, b.center))
  return nearestLists.slice(0, probes).flatMap(list => list.points).sort(byDistance)[0]
}
```

```text
Graph (budget 1 → 2): 7 → 9
Lists (probes 1 → 2): 8 → 11
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **“The upper layer finds the answer.”** It gives the query a better starting point. At the base, the budget determines how many promising paths the search can still explore.
- **“One probe finds the closest point from any cluster.”** One probe only reads the list for the closest center. Measure with the query distribution, especially near boundaries.
- **“Always choose HNSW.”** Data, filters, recall targets, and write rate all matter. Compare at the same recall target and include build cost and index size. [ANN-Benchmarks](https://arxiv.org/html/1807.05614)

## Self-check questions

> [!question]- Why carry the current point down to the next layer?
> The sparse layer gets the query to a nearby area. The point it found is the entry point for further search in the denser layer.

> [!question]- How do I try reading more lists while keeping the IVFFlat index?
> Increase probes at query time. Changing the number of lists rebuilds the structure.

> [!question]- Why can rescoring with original vectors still miss the answer?
> If candidate retrieval dropped that ID, the rescoring stage has no corresponding vector to score.

> [!question]- Which search reaches point 9 in the lab?
> A budget of 2 keeps both 7 and 6. Exploring through 6 reaches 9.

Next I look at [[en/posts/2026-12-09-vector-pgvector-filters|ANN alongside a WHERE clause and a read policy]].

## References

- [HNSW (Malkov & Yashunin, arXiv v4, 2018)](https://arxiv.org/pdf/1603.09320v4)
- [pgvector 0.8.2 — README](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md)
- [Faiss — Faiss indexes](https://github.com/facebookresearch/faiss/wiki/Faiss-indexes)
- [ANN-Benchmarks (Aumüller, Bernhardsson & Faithfull, 2018)](https://arxiv.org/html/1807.05614)
