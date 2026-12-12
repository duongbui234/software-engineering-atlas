---
title: "Kafka Topic"
description: "The name of an event stream in Kafka; reading deletes nothing, data is kept by retention."
tags: [kafka, messaging]
type: note
region: Messaging Region
lang: en
---

A **topic** is where events of one kind are written and durably stored, for example `orders` for every order created. A topic can have many producers writing and many consumers reading; reading deletes nothing, and data stays according to retention (`retention.ms` defaults to 7 days). A topic is split into partitions so it can be spread across brokers.

Read more in [[en/posts/2026-12-13-kafka-log|A log instead of a queue]].
