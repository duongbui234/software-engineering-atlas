---
title: "Vector Store Selection"
description: "Choosing where to store and query vectors from workload and operational constraints."
tags: ["vector-database", "operations"]
type: note
region: Database Region
lang: en
---

I compare exact search, an index in the existing database, and a separate store on quality, latency, writes, and recovery. A separate store can isolate resources and increases the cost of keeping data and access rules consistent.

Read more in [[en/posts/2026-12-09-vector-production|Operating Vector Search as Data and Models Change]].
