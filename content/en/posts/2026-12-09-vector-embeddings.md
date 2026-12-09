---
title: "Vector Databases Start with Similarity"
description: "Use a fictional runbook library to see how embeddings represent queries and how L2, cosine, and dot product change results."
date: 2026-12-09
tags: ["vector-database", "embeddings", "similarity"]
type: learn
level: beginner
series: vector-database
part: 1
draft: false
lang: en
sources:
  - https://arxiv.org/abs/2004.04906
  - https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html
  - https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances
---

> [!tldr] Quick read
> - A [[en/concepts/vector-database|vector database]] stores vectors with IDs and metadata so it can find documents close to a query.
> - An [[en/concepts/embedding|embedding]] is an array of numbers produced by a model. The query and document need to share a representation space.
> - [[en/concepts/vector-distance|L2, cosine, and dot product]] can pick three different winners. [[en/concepts/vector-normalization|Normalizing]] to unit length makes the three rankings equivalent under the right conditions.

> [!info] Context
> I use a fictional runbook library, a collection of guides for handling incidents. When I type “sign in again after changing my password,” I want to find “session expiry after updating credentials.” The example uses a few hand-picked arrays and assumes you can read an array of numbers.

> [!abstract]- Quick glossary for this post (click to open)
> - An **encoder** turns an input into a fixed-length array of numbers.
> - **Metadata** accompanies a document, such as its owning team or version.
> - A **norm** is a vector's length. I use Euclidean length here.

## Picture it first: Placing cards in a reference room

| Everyday life | Concept |
|---|---|
| A cabinet stores cards, original material, and labels | Vector database or database with vector support |
| Place cards on a map using consistent rules | Embedding |
| Measure a straight line or compare directions from the origin | L2 or cosine |
| Resize each arrow to the same length | L2 normalization |

```mermaid
flowchart TB
  A["Search query"] --> B["Place it on the map"]
  B --> C["Compare with cards"]
  C --> D["Take nearby cards"]
```

The two-dimensional map lets me see angles and lengths. In a real model, a coordinate is usually useful in combination with other coordinates, and proximity depends on the model's training data and objective.

## The problem: The same idea can use different words

Substring search needs shared wording, while the two phrases above may have little vocabulary in common. I feed the query and each document passage into encoders. The outputs are vectors learned to score related pairs closely under a retrieval objective. In Dense Passage Retrieval, for example, the question encoder and passage encoder are trained together so the dot product favors relevant passages. [Dense Passage Retrieval, `3](https://arxiv.org/abs/2004.04906)

## How it works

On writes, I split each document into retrievable passages, encode each passage, and store its ID, vector, model version, and filterable metadata. The system can keep the text alongside the vector or reference the source. On reads, I use a query configuration compatible with the indexed configuration and then score the vectors. A valid comparison needs the same dimensionality, a shared representation space, and compatible preprocessing. Two models can both produce 768 numbers and place the same sentence in different directions. [Sentence Transformers, asymmetric semantic search](https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)

| Calculation | Ranking order | Signal preserved |
|---|---|---|
| L2, square root of the sum of squared coordinate differences | Lower first | Distance between the two points |
| Dot product, sum of pairwise coordinate products | Higher first | Alignment weighted by vector lengths |
| Cosine, dot product divided by both norms | Higher first | Directional alignment |

When both vectors have norm 1, their dot product equals cosine and L2² equals `2 - 2 × cosine`. The three metrics therefore give the same mathematical ranking on unit vectors, subject to tie handling and numerical error. Cosine requires nonzero norms. Normalization also removes the magnitude signal if a model uses it in its score. [Faiss, MetricType and distances](https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances)

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/vector-embeddings/flow.en.html" title="Embeddings and Similarity" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Compare query and document vectors in the same space under the chosen metric.</span><a href="../diagrams/vector-embeddings/flow.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

## Runnable example

Run `node content/code/vector-embeddings/metrics.ts` with Node 24. The query is `[1, 0]`. A `[4, 0]` points in the same direction, B `[1, 1]` is the closest point, and C `[8, 4]` has the largest dot product. [Download the script](../code/vector-embeddings/metrics.ts)

```ts
const candidates = [
  { id: 'A', ...metrics([1, 0], [4, 0]) },
  { id: 'B', ...metrics([1, 0], [1, 1]) },
  { id: 'C', ...metrics([1, 0], [8, 4]) },
]
const byL2 = [...candidates].sort((a, b) => a.l2 - b.l2)[0].id
const byCosine = [...candidates].sort((a, b) => b.cosine - a.cosine)[0].id
const byDot = [...candidates].sort((a, b) => b.dot - a.dot)[0].id
```

```text
L2: B | cosine: A | dot product: C
```

The script also checks a zero vector, mismatched dimensions, an infinite coordinate, and the formula for two unit vectors.

## Misconceptions and common traps

- **“Any models with the same dimensions can share an index.”** Dimensionality lets the arithmetic run. I store the encoder version with the vector so queries go to the right collection.
- **“A cosine of 0.9 means a 90% chance the result is right.”** Cosine describes the angle. To set a threshold for a particular task, I check the scores on relevant labeled queries.
- **“Switching the metric just changes the scale.”** The fixture picks a different winner with each metric. If my trained model relies on dot product, I evaluate the effect before discarding norms.

## Self-check questions

> [!question]- What does storage need in addition to the vector?
> An ID to identify the result, metadata to filter it, and a way to retrieve the passage or its source.

> [!question]- Why does cosine choose A while L2 chooses B in the lab?
> A points in the same direction as the query. B is one unit away from the query, while A is three units away.

> [!question]- When does switching between L2 and cosine preserve the ranking?
> When the query and document vectors are all normalized to unit length, with the same rule for ties.

> [!question]- When should the system reject a zero vector?
> At the write or query boundary when the configuration uses cosine. A zero norm makes the division undefined.

Next I use the chosen metric to build an [[en/posts/2026-12-09-vector-exact-search|exact baseline and measure Recall@k]].

## References

- [Dense Passage Retrieval (Karpukhin et al., 2020)](https://arxiv.org/abs/2004.04906)
- [Sentence Transformers — Semantic Search](https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)
- [Faiss — MetricType and distances](https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances)
