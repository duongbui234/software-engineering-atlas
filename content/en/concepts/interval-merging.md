---
title: "Interval Merging"
description: "Sort intervals by start, keep one interval being merged and stretch its end with max while the next one overlaps; at a gap, close it."
tags: [algorithms, neetcode, intervals]
type: note
region: Algorithms Region
lang: en
---

After [[en/concepts/sort-then-scan|sorting then scanning]] by start, every interval that overlaps the one being merged comes right after it, so I compare against just one interval. On overlap, `end = max(end, next.end)`; it has to be `max` because the next interval may sit entirely inside, as with `[1, 10]` then `[2, 3]`. Without overlap the current interval is finished: I emit it and start a new one. Inserting an interval into an already sorted list uses the same step, just without re-sorting.

Read more in [[en/posts/2026-11-28-neetcode-intervals|MISC-05]].
