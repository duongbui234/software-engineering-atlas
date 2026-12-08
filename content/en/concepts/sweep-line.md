---
title: "Sweep Line"
description: "Turn each interval into a +1 event at its start and a −1 event at its end, sort by time and scan with one counter; the counter's maximum is the largest number of overlapping intervals."
tags: [algorithms, neetcode, intervals]
type: note
region: Algorithms Region
lang: en
---

I picture a vertical line sweeping left to right along the time axis. Each time it passes a start, one more interval is open; each time it passes an end, one fewer. The order at equal times is where it goes wrong: with [[en/concepts/half-open-interval|half-open]] meeting times, a meeting ending at 10 must be subtracted before a meeting starting at 10 is added, or the room count comes out one too high. The equivalent alternative keeps a min-[[en/concepts/heap|heap]] of end times.

Read more in [[en/posts/2026-11-28-neetcode-intervals|MISC-05]].

[[en/problems/car-pooling|Car Pooling]] runs a weighted sweep (+p, −p), and because positions are small it can use a [[en/concepts/difference-array|difference array]] instead.
