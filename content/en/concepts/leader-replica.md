---
title: "Leader Replica"
description: "The one replica of a partition that takes every write; followers pull data from it."
tags: [kafka, messaging, reliability]
type: note
region: Messaging Region
lang: en
---

Each partition has one **leader replica** and some followers on other brokers. Every write goes to the leader; followers send Fetch requests like a consumer to pull records, and each next Fetch tells the leader how far they have copied. When the leader dies, the controller picks a replacement from the ISR (then the ELR), never a lagging replica unless `unclean.leader.election.enable` is on.

Read more in [[en/posts/2026-12-13-kafka-replication|Replicas, ISR and the high watermark]].
