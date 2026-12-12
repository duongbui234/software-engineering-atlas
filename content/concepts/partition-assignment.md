---
title: "Partition Assignment"
description: "Tờ phân công partition nào thuộc consumer nào trong một group; client tự tính (cổ điển) hoặc broker tính (KIP-848)."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Partition assignment** là kết quả chia partition cho các thành viên của một consumer group. Ở giao thức cổ điển, một consumer leader tính bằng assignor phía client (mặc định Java client là Range, sẵn đường nâng lên CooperativeSticky; kafkajs dùng RoundRobin). Ở giao thức mới KIP-848, broker tính bằng assignor `uniform` (mặc định) hoặc `range`, và cố giữ nguyên partition của các máy còn lại.

Đọc thêm trong bài [[posts/2026-12-13-kafka-consumer-groups|Consumer group và rebalance]].
