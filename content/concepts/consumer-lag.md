---
title: "Consumer Lag"
description: "Khoảng cách giữa dòng cuối của partition và chỗ consumer group đã commit: log end offset trừ committed offset."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Consumer lag** của một partition là log end offset trừ committed offset của group, đo bằng `kafka-consumer-groups.sh --describe` hoặc admin API. Mình xem nó theo từng partition (tổng có thể giấu một partition đang tắc), theo thời gian chờ của bản ghi cũ nhất, và theo xu hướng: lag vọt lên lúc mở bán là bình thường, lag tăng mãi hoặc đứng yên ở một partition mới đáng lo.

Đọc thêm trong bài [[posts/2026-12-13-kafka-operations|KRaft, share group và vận hành]].
