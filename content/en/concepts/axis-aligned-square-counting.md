---
title: "Axis-Aligned Square Counting"
description: "To count axis-aligned squares through a query point, only scan points sharing its column (or row); the side length is forced by the distance, so count the other two corners' occurrence frequency and multiply, since the problem allows duplicate points."
tags: [algorithms, neetcode, matrices, counting]
type: note
region: Algorithms Region
lang: en
---

I used to think this needed finding all four corners before knowing whether a square exists, as if testing each potential fourth corner one at a time. Since the problem only counts axis-aligned squares, knowing one point `(x, y)` and another point sharing its column `(x, y2)` already fixes the side length `d = |y2 - y|`, and the other two corners are forced to be `(x+d, y)` and `(x+d, y2)` (or `x-d`) — nothing to try, just look up those two points' frequency in a `(x, y) → count` map. The number of squares this pair contributes is `count(x, y2) × count(x+d, y) × count(x+d, y2)`, multiplied rather than added, since the problem allows several points at the same coordinate and every combination is its own square.

Read more in [[en/posts/2026-11-28-neetcode-matrices|MISC-06]].
