---
title: "In-Sync Replicas"
description: "Tập bản sao đang theo kịp leader; chỉ chúng được tính khi acks=all và được bầu làm leader."
tags: [kafka, messaging, reliability]
type: note
region: Vùng Messaging
---

**ISR** là các bản sao (kể cả leader) đang theo kịp leader. Một bản bị gạch khi broker của nó mất phiên với controller (`broker.session.timeout.ms`, mặc định 9 giây) hoặc không đuổi kịp cuối log trong `replica.lag.time.max.ms` (mặc định 30 giây); kéo kịp lại thì được thêm vào. `acks=all` chờ mọi bản trong ISR, không phải mọi bản sao được gán, và ISR không phải một đa số cố định như Raft.

Đọc thêm trong bài [[posts/2026-12-13-kafka-replication|Bản sao, ISR và high watermark]].
