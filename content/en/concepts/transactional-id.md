---
title: "Transactional ID"
description: "A producer's fixed name across every restart, so the new instance aborts the unfinished transaction and fences off an old instance that is still alive."
tags: [kafka, messaging, transactions]
type: note
region: Messaging Region
lang: en
---

`transactional.id` is the name I give to a **role** (say "billing service no. 0"), not to a process. Every time a producer initializes with that name, the coordinator bumps the epoch and aborts the previous instance's unfinished transaction; an old instance that is still alive (a zombie) and writes again is rejected by the broker for its old epoch. Setting it also implies idempotence. Changing the name on every start throws all of that protection away.

Read more in [[en/posts/2026-12-13-kafka-exactly-once|Exactly-Once in Kafka]].
