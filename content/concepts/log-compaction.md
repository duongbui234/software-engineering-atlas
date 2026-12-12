---
title: "Log Compaction"
description: "Kafka chép gọn các segment cũ, chỉ giữ bản cuối của mỗi key; offset không đổi."
tags: [kafka, messaging, storage]
type: note
region: Vùng Messaging
---

**Log compaction** (`cleanup.policy=compact`) giao cho log cleaner chép lại các segment đã đóng, bỏ những bản ghi đã có bản mới hơn cùng key, nên partition luôn giữ ít nhất trạng thái cuối của mỗi key. Thứ tự và offset không đổi, nên log gọn lại có khoảng trống. Bản ghi value `null` (tombstone) xóa một key và tự bị dọn sau `delete.retention.ms` (mặc định 1 ngày). Topic compact bắt buộc có key.

Đọc thêm trong bài [[posts/2026-12-13-kafka-storage|Segment, retention và compaction]].
