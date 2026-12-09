---
title: "Why pgvector Can Return Too Few Filtered Results"
description: "Use PostgreSQL to see how an ANN query can return too few rows even when its SQL and access rules are correct."
date: 2026-12-09
tags: ["vector-database", "pgvector", "postgresql"]
type: learn
level: intermediate
series: vector-database
part: 4
draft: false
lang: en
sources:
  - https://github.com/pgvector/pgvector/blob/v0.8.2/README.md
  - https://www.postgresql.org/docs/17/using-explain.html
  - https://github.com/pgvector/pgvector/blob/v1.0.0/README.md
  - https://www.postgresql.org/docs/17/ddl-rowsecurity.html
---

> [!tldr] Quick read
> - Read the [[en/concepts/vector-query-plan|query plan]] to tell whether PostgreSQL runs exact search or uses an ANN index.
> - In the lab's HNSW plan, the [[en/concepts/metadata-filtering|filter]] drops candidates after the index reads them. An [[en/concepts/iterative-index-scan|iterative scan]] can read more when there are too few rows.
> - [[en/concepts/row-level-security|Row-level security]] controls which rows the active role can read, independently of the search budget.

> [!info] Context
> Teams A and B share the library. The query asks for three runbooks from A, but B owns all the closest vectors across the library. The lab uses PostgreSQL 17 and pgvector 0.8.2 to separate missing results from access control failures.

> [!abstract]- Quick glossary for this post (click to open)
> - The **planner** chooses how to run SQL. The **executor** runs the steps in the plan.
> - An **operator class** tells PostgreSQL which family of operators an index supports, such as `vector_l2_ops` for `<->`.
> - A **tenant** is an organization or group of records with its own access scope.

## Picture it first: The nearest cards may belong to another drawer

| Everyday life | Concept |
|---|---|
| Pick a way to search the cabinet | Query plan |
| Read nearby cards first, then drop the wrong category | Metadata filtering after ANN in the lab's plan |
| Look for more cards when the pile is short | Iterative scan |
| Hand over only the cards the visitor's pass allows | Row-level security |

```mermaid
flowchart TB
  A["Ask for three team A cards"] --> B["Get nearby cards from index"]
  B --> C["Keep authorized cards"]
  C --> D["Return up to three cards"]
```

In PostgreSQL, generating candidates and applying a visibility policy are separate jobs. A policy can correctly protect the scope even if the index misses every eligible result.

## The problem: LIMIT 3 returned no rows

With a compatible operator, order, and operator class, the planner can choose HNSW for `ORDER BY embedding <-> query LIMIT 3`. In the pgvector 0.8.2 index plan, the index provides candidates by distance and PostgreSQL drops rows that fail conditions. With a small initial budget, all candidates may belong to B. Exact search can find results because it examines every row from A. [pgvector 0.8.2, Filtering and FAQ](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#filtering), [PostgreSQL 17, Using EXPLAIN](https://www.postgresql.org/docs/17/using-explain.html)

## How it works

Read a plan tree from the bottom up. `Index Scan` supplies candidates, `Order By` is the distance ordering it serves, `Filter` removes rows, and `Limit` accepts up to three surviving rows. Depending on statistics, the planner may instead choose a metadata index and sort the remaining rows by distance. That is especially worth measuring when few rows qualify. Replacing the raw distance in ORDER BY with a score derived from it can make the vector index unavailable to the plan. [pgvector 0.8.2, Filtering and Why isn't a query using an index?](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#why-isnt-a-query-using-an-index)

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/vector-pgvector-filters/flow.en.html" title="Filtered and Authorized pgvector Queries" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> In the lab’s HNSW plan, the executor passes only candidates that satisfy policy and filtering up to LIMIT.</span><a href="../diagrams/vector-pgvector-filters/flow.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

In 0.8.2, I enable `hnsw.iterative_scan = strict_order` to scan more candidates when filtering leaves too few results. *Strict order* preserves distance order among returned rows, subject to scan and memory bounds. The search can still hit a budget limit. The lab pins 0.8.2 and explicitly sets both modes. Starting with 1.0.0, HNSW iterative scans are enabled by default. [pgvector 0.8.2, Iterative Index Scans](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md#iterative-index-scans), [pgvector 1.0.0, Upgrade Notes](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#upgrade-notes)

RLS enforces access when rows are read. The lab binds an ordinary SQL role to a policy that only allows team A. In an application, identity needs to come from an authenticated session and queries must run under a role subject to policy. PostgreSQL usually exempts the table owner, and superusers and `BYPASSRLS` roles can bypass RLS. I apply the same access rules when fetching text, searching by keyword, and serving cached results. [PostgreSQL 17, Row Security Policies](https://www.postgresql.org/docs/17/ddl-rowsecurity.html)

## Runnable example

Run these commands from the repository in a dedicated local container, then stop it. The lab rolls back its table and role. Trust mode is used inside a network-isolated container dedicated to synthetic data.

```sh
docker run -d --rm --network none --name atlas-vector-lab \
  -e POSTGRES_HOST_AUTH_METHOD=trust pgvector/pgvector:0.8.2-pg17
until docker exec atlas-vector-lab pg_isready -h 127.0.0.1 >/dev/null; do sleep 1; done
docker exec -i atlas-vector-lab psql -X -q -U postgres \
  < content/code/vector-pgvector-filters/filtered.sql
docker stop atlas-vector-lab
```

[Download the SQL script](../code/vector-pgvector-filters/filtered.sql). The fixture steers the planner toward HNSW so we can observe the behavior on a small table. This run used PostgreSQL 17.10. The excerpt below is the query in the lab.

```sql
EXPLAIN (COSTS OFF)
SELECT id FROM runbooks WHERE team = 'A' ORDER BY embedding <-> '[0,0]' LIMIT 3;
```

```text
PostgreSQL 17.10 (Debian 17.10-1.pgdg12+1) | pgvector 0.8.2
Exact: 81, 82, 83
Limit
  ->  Index Scan using runbooks_hnsw on runbooks
        Order By: (embedding <-> '[0,0]'::vector)
        Filter: (team = 'A'::text)
One ANN pass: 0
Iterative ANN scan: 81, 82, 83
```

*(Output labels translated; the files themselves print Vietnamese.)*

The script checks that the plan actually uses the index, that the iterative scan returns the expected three IDs, that the first pass is empty, and that team A's role cannot read team B.

## Misconceptions and common traps

- **“WHERE means ANN touches only the eligible subset.”** Check `EXPLAIN` to see where filtering happens. Candidate execution order is separate from SQL result semantics.
- **“Strict order makes the result exact.”** The rows can be in distance order while a close ID is still missing from the candidate set.
- **“Filtering correctly in one query covers authorization.”** Use a consistent access boundary across query paths and verify it under the application role. A test run as the owner may behave differently.

## Self-check questions

> [!question]- Why does exact search return three rows while one HNSW pass returns zero?
> The index finds nearby rows from team B. The executor filters them out, and the current budget has yet to reach team A's neighborhood.

> [!question]- Which line confirms the lab uses the ANN index?
> `Index Scan using runbooks_hnsw on runbooks` in the EXPLAIN output.

> [!question]- Does iterative scanning change who can read a record?
> It changes how the search fetches more candidates. RLS and SQL conditions still decide which rows can be returned.

> [!question]- What would I try when the filter leaves only a few rows?
> Measure fetching by metadata, then scoring exactly. Compare latency and results with ANN on the same filter.

Next I [[en/posts/2026-12-09-vector-hybrid-search|combine keyword and semantic signals]].

## References

- [pgvector 0.8.2 — README](https://github.com/pgvector/pgvector/blob/v0.8.2/README.md)
- [PostgreSQL 17 — Using EXPLAIN](https://www.postgresql.org/docs/17/using-explain.html)
- [pgvector 1.0.0 — README](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md)
- [PostgreSQL 17 — Row Security Policies](https://www.postgresql.org/docs/17/ddl-rowsecurity.html)
