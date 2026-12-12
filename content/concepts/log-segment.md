---
title: "Log Segment"
description: "Một tập file của partition Kafka, tên là offset đầu tiên; chỉ tập cuối được ghi thêm."
tags: [kafka, messaging, storage]
type: note
region: Vùng Messaging
---

**Log segment** là một tập của quyển sổ: trên đĩa, mỗi partition là một thư mục gồm nhiều bộ file `.log` (các batch bản ghi), `.index` (offset → vị trí byte) và `.timeindex` (thời điểm → offset), tên mỗi bộ là offset đầu tiên của nó. Chỉ tập cuối (active segment) được ghi nối; nó được đóng khi đạt `segment.bytes` (mặc định 1 GiB) hoặc `segment.ms` (mặc định 7 ngày). Retention, compaction và tiered storage đều làm việc theo cả tập và không bao giờ chạm tập đang mở.

Đọc thêm trong bài [[posts/2026-12-13-kafka-storage|Segment, retention và compaction]].
