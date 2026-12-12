---
title: "Tiered Storage"
description: "Kafka đẩy segment cũ lên kho xa như S3, đĩa broker chỉ giữ phần gần đây."
tags: [kafka, messaging, storage]
type: note
region: Vùng Messaging
---

**Tiered storage** (KIP-405) chia lưu trữ làm hai tầng: đĩa broker giữ dữ liệu theo `local.retention.ms` / `local.retention.bytes`, còn segment đã đóng được chép lên kho xa và giữ theo `retention.*`. Consumer đọc offset cũ thì broker lấy từ kho xa. Kafka chỉ cung cấp interface `RemoteStorageManager`: phải cài một plugin cho kho cụ thể. Không dùng được cho topic compact.

Đọc thêm trong bài [[posts/2026-12-13-kafka-storage|Segment, retention và compaction]].
