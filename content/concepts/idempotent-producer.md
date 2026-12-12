---
title: "Idempotent Producer"
description: "Producer có producerId và sequence theo partition, để broker loại lô trùng khi producer gửi lại."
tags: [kafka, messaging, reliability]
type: note
region: Vùng Messaging
---

**Idempotent producer** xin broker một producerId và đánh sequence number tăng dần cho từng lô trên từng partition. Lô gửi lại có sequence đã ghi thì broker trả offset cũ, không ghi thêm; lô nhảy cóc số bị từ chối. Cần `acks=all`, `retries > 0` và `max.in.flight.requests.per.connection ≤ 5`; Java client bật mặc định từ Kafka 3.0, kafkajs thì phải tự bật. Nó chỉ chống trùng do retry trong một phiên producer, không thay được [[concepts/idempotent-consumer|Idempotent Consumer]].

Đọc thêm trong bài [[posts/2026-12-13-kafka-producer|Producer: key, batch, acks]].
