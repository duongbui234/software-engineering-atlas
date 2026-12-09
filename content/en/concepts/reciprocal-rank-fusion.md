---
title: "Reciprocal Rank Fusion"
description: "Combining ranked lists by summing shifted reciprocal ranks."
tags: ["vector-database", "hybrid-search"]
type: note
region: Database Region
lang: en
---

Each appearance adds one divided by a constant plus the item's one-based rank. An ID ranked well on several lists can beat an ID that tops one branch.

Read more in [[en/posts/2026-12-09-vector-hybrid-search|Combining Lexical and Vector Search]].
