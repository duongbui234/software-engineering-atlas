---
title: "Retention Policy"
description: "Luật xóa dữ liệu cũ của topic Kafka theo thời gian hoặc kích thước, xóa nguyên từng segment."
tags: [kafka, messaging, storage]
type: note
region: Vùng Messaging
---

**Retention policy** với `cleanup.policy=delete` (mặc định) xóa một segment đã đóng khi bản ghi mới nhất trong đó quá `retention.ms` (mặc định 7 ngày) hoặc khi partition vượt `retention.bytes` (mặc định không giới hạn, tính mỗi partition). Vì xóa theo cả tập và tập đang mở không bị xóa, bản ghi thường sống lâu hơn con số retention. Đọc không xóa gì: consumer chậm hơn retention sẽ mất phần chưa đọc.

Đọc thêm trong bài [[posts/2026-12-13-kafka-storage|Segment, retention và compaction]].
