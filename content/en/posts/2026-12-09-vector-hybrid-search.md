---
title: "Combining Lexical and Vector Search"
description: "Combine lexical and vector candidates with RRF, then rescore a short list against the query."
date: 2026-12-09
tags: ["vector-database", "hybrid-search", "information-retrieval"]
type: learn
level: intermediate
series: vector-database
part: 5
draft: false
lang: en
sources:
  - https://www.postgresql.org/docs/17/textsearch-controls.html
  - https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html
  - https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf
---

> [!tldr] Quick read
> - [[en/concepts/lexical-search|Lexical search]] matches terms and error codes. The dense retriever uses embeddings to find related wording.
> - [[en/concepts/hybrid-search|Hybrid search]] combines the candidate sets. [[en/concepts/reciprocal-rank-fusion|RRF]] combines ranks instead of adding raw scores on different scales.
> - A [[en/concepts/search-reranking|reranker]] scores each query and passage pair in more detail over a bounded set of candidates.

> [!info] Context
> I search the runbook library for “E42 after changing my password.” One document contains E42, another explains the login flow in different words, and a third mentions both the error and how to reset the password. The two retrieval methods can prioritize different documents.

> [!abstract]- Quick glossary for this post (click to open)
> - A **lexeme** is the word form a full-text system indexes after processing it with a language configuration.
> - **Dense retrieval** searches using encoded vectors with many coordinates.
> - A **cross-encoder** reads both the query and the passage in one scoring pass.

## Picture it first: Two ways to find the same document

| Everyday life | Concept |
|---|---|
| Look up an error code or a term in a catalog | Lexical search |
| Read the lists from both lookups | Hybrid search |
| Award points for position in each list | Reciprocal Rank Fusion |
| Read the opening of each shortlisted card carefully | Reranking |

```mermaid
flowchart TB
  A["Look up code and meaning"] --> B["Combine cards by ID"]
  B --> C["Shortlist cards to read"]
  C --> D["Reorder results"]
```

Paper cards illustrate retrieval and scoring. In the system, each branch can cut its list at a different depth. A card cut from both lists will never make it to the close reading step.

## The problem: The query has both a code and a meaning

A code like E42 may require exact matching against a code column or a tested analyzer configuration. Full-text search splits and normalizes text according to configuration, so I check how it handles product codes and the languages I serve. Dense retrieval helps find articles that describe the same problem with different words. Both branches must use the same access scope and unit of identity before fusion, such as a passage ID. [PostgreSQL 17, Text Search Controls](https://www.postgresql.org/docs/17/textsearch-controls.html), [Sentence Transformers, Retrieve & Re-Rank](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

## How it works

For each ID, I add `1 / (c + rank)` for every list containing it. `rank` starts at 1, and `c` controls how much adjacent ranks differ. A truncated list only contributes for IDs it contains. The lab uses 2 for hand calculation. The original paper used 60 in its experiments. RRF uses rank, which lets it combine cosine and full-text scores drawn from different scales. It discards the magnitude of score gaps within each branch. [Cormack et al., RRF `1](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/vector-hybrid-search/flow.en.html" title="Hybrid Search and Reranking" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Two lists with the same access scope converge into a ranking for the reranker to score in detail.</span><a href="../diagrams/vector-hybrid-search/flow.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

From the combined list, I take a subset of candidates and score each query and passage pair in detail. A cross-encoder can see both inputs at once, at the cost of running for each pair. I bound retrieval depth per branch, reranking depth, and passage length to meet the latency budget. If one branch times out, I can degrade to the remaining branch when the product allows it, keep enforcing the same access rules, and record when the fallback ran so I can measure its impact. [Sentence Transformers, Cross-Encoder](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

## Runnable example

Run `node content/code/vector-hybrid-search/fusion.ts` with Node 24. Lexical returns `E42, RESET` and dense returns `LOGIN, RESET`. RESET gets two rank-two contributions totaling `1/4 + 1/4`, while E42 and LOGIN receive `1/3` each. The lab takes the first two IDs and uses simulated pair scores to move E42 ahead. [Download the script](../code/vector-hybrid-search/fusion.ts)

```ts
function fuse(rankings: string[][], offset: number): string[] {
  const scores = new Map<string, number>()
  for (const ranking of rankings) {
    ranking.forEach((id, index) => {
      scores.set(id, (scores.get(id) ?? 0) + 1 / (offset + index + 1))
    })
  }
  return [...scores.keys()].sort((a, b) => scores.get(b)! - scores.get(a)! || a.localeCompare(b, 'en'))
}
```

```text
RRF: RESET, E42, LOGIN | Rerank: E42, RESET
```

The script also checks empty branches and a case where MISSING has the highest simulated score but is absent from the candidates.

## Misconceptions and common traps

- **“Just add cosine and full-text scores.”** The two scores have different units and distributions. To add them, I would normalize or calibrate them on evaluation data. RRF offers a rank-based option.
- **“A good reranker can retrieve any document.”** It only scores the pairs it receives. If results degrade, check whether relevant documents fell out during retrieval, after fusion, or during rescoring.
- **“Hybrid always improves quality.”** I measure by query group, including exact codes, paraphrases, and queries that mix both. The cost of both branches matters when one already meets the quality and latency goals.

## Self-check questions

> [!question]- Why does RESET come first after fusion?
> Two second-place positions contribute 1/2 together, beating the 1/3 for an item that tops just one list.

> [!question]- MISSING has the highest reranker score. Why is it absent?
> Neither branch placed it in the fused list. The reranker never received its passage.

> [!question]- Most queries are exact codes. What would be a reasonable test?
> Use a code column or tested lexical configuration as a baseline. Try hybrid on labeled queries and compare quality and cost.

> [!question]- If the dense branch times out, does the access scope change?
> No. The remaining branch must enforce the same access rules, as must content fetches after ranking.

The final station follows [[en/posts/2026-12-09-vector-production|quality, freshness, and model changes]] once the library is in production.

## References

- [PostgreSQL 17 — Text Search Controls](https://www.postgresql.org/docs/17/textsearch-controls.html)
- [Sentence Transformers — Retrieve & Re-Rank](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)
- [Reciprocal Rank Fusion (Cormack, Clarke & Büttcher, 2009)](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
