---
title: "Boundary Shrinking"
description: "Instead of marking visited cells, keep four edges — top/bottom/left/right; finishing one side shrinks that edge inward, and the walk stops once top passes bottom or left passes right."
tags: [algorithms, neetcode, matrices]
type: note
region: Algorithms Region
lang: en
---

I used to think walking a spiral needed a same-size `visited` matrix to know which cells were already covered. Four variables — `top, bottom, left, right` — are enough: finish the top row (from `left` to `right`) and `top++`; finish the right column (from the new `top` to `bottom`) and `right--`; keep cycling top/right/bottom/left, shrinking the edge just finished each time. The loop stops once `top > bottom` or `left > right` — skipping that check is why a matrix with only one row or one column gets walked twice or read past its edge.

Read more in [[en/posts/2026-11-28-neetcode-matrices|MISC-06]].
