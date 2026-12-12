---
title: "High Watermark"
description: "Offset mà mọi bản trong ISR đã chép tới; consumer chỉ đọc được bản ghi nằm dưới nó."
tags: [kafka, messaging, reliability]
type: note
region: Vùng Messaging
---

**High watermark** là offset kế tiếp sau bản ghi cuối mà mọi bản trong ISR đã có; bản ghi dưới nó là đã commit. Consumer chỉ nhận bản ghi dưới high watermark, dù producer dùng `acks` gì, và `acks=all` trả lời khi high watermark vượt qua bản ghi. Theo luật strict min ISR, high watermark không tiến khi ISR ít hơn `min.insync.replicas`.

Đọc thêm trong bài [[posts/2026-12-13-kafka-replication|Bản sao, ISR và high watermark]].
