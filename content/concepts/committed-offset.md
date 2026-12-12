---
title: "Committed Offset"
description: "Tờ đánh dấu trang của một group ở mỗi partition: offset của bản ghi kế tiếp cần đọc, lưu trong __consumer_offsets."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Committed offset** là vị trí một consumer group ghi lại cho mỗi partition: offset của bản ghi *kế tiếp* cần đọc. Coordinator lưu nó vào topic compacted `__consumer_offsets`; consumer nhận partition sau rebalance đọc tiếp từ đó. Commit sau khi xử lý là [[concepts/at-least-once-delivery|at-least-once]] (có thể trùng), commit trước là at-most-once (có thể mất). Group không có committed offset thì đi theo `auto.offset.reset` (mặc định `latest`).

Đọc thêm trong bài [[posts/2026-12-13-kafka-consumer-groups|Consumer group và rebalance]].
