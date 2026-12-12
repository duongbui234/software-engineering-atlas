---
title: "Kafka Record"
description: "Một sự kiện trong Kafka: key, value, headers và timestamp."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Record** (còn gọi là event hay message) gồm key (dùng chọn partition, có thể rỗng), value (dãy byte, Kafka không đọc nội dung), headers (các cặp tên, giá trị phụ) và timestamp (mặc định là lúc producer tạo record). Record luôn được ghi theo lô (record batch), kể cả lô một record.

Đọc thêm trong bài [[posts/2026-12-13-kafka-log|Log thay cho hàng đợi]].
