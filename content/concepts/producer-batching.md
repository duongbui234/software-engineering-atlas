---
title: "Producer Batching"
description: "Producer Kafka gom bản ghi theo từng partition thành lô, gửi một request cho cả lô để đổi chút độ trễ lấy thông lượng."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Producer batching** là việc producer tích bản ghi trong bộ nhớ theo từng partition rồi gửi cả lô trong một request. Lô đi khi đủ `batch.size` (mặc định 16384 byte) hoặc khi đã chờ hết `linger.ms` (mặc định 5 ms từ Kafka 4.0, trước đó là 0). Nén (`compression.type`, mặc định none) áp lên cả lô, broker giữ nguyên lô nén trên đĩa. kafkajs không có `linger.ms`: một lần gọi `send()` với nhiều bản ghi là một lô.

Đọc thêm trong bài [[posts/2026-12-13-kafka-producer|Producer: key, batch, acks]].
