---
title: "Kafka Topic"
description: "Tên của một dòng sự kiện trong Kafka; đọc không xóa, dữ liệu giữ theo retention."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Topic** là nơi các sự kiện cùng loại được ghi và lưu bền, ví dụ `orders` cho mọi đơn đã tạo. Một topic có thể có nhiều producer ghi và nhiều consumer đọc; đọc không xóa gì, dữ liệu ở lại theo retention (mặc định `retention.ms` là 7 ngày). Topic được chia thành nhiều partition để rải trên các broker.

Đọc thêm trong bài [[posts/2026-12-13-kafka-log|Log thay cho hàng đợi]].
