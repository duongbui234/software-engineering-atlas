---
title: "Black-box Monitoring"
description: "Testing the system from the outside, from the user's point of view, instead of reading numbers from inside."
tags: ["observability", "monitoring"]
type: note
region: Operations Region
lang: en
---

A probe calls an endpoint every few seconds and alerts when the answer is wrong or too slow. It only fires when users are actually affected, which makes it good for paging the on-call engineer, but it is nearly blind to problems that are about to happen. White-box monitoring reads metrics and logs from inside instead. A common trap: a `/health` probe tests only the fastest path, so it stays green while the payment step hangs.

Read more in [[en/posts/2026-12-12-obs-signals|Three Signals: Logs, Metrics, Traces]].
