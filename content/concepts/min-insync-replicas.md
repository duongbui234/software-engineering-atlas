---
title: "Min In-Sync Replicas"
description: "Số bản tối thiểu trong ISR để một lần ghi acks=all được nhận; thiếu thì broker trả NOT_ENOUGH_REPLICAS."
tags: [kafka, messaging, reliability]
type: note
region: Vùng Messaging
---

**min.insync.replicas** là cấu hình của topic (hoặc mặc định cụm): với `acks=all`, ISR ít hơn con số này thì broker từ chối bằng `NOT_ENOUGH_REPLICAS` thay vì nhận một bản ghi chỉ nằm trên quá ít máy. Mặc định của topic là 1. Bộ ba thường dùng là RF = 3, `min.insync.replicas` = 2, `acks=all`: chịu được một broker chết mà vẫn ghi được; đặt bằng RF thì một broker chết là ngừng ghi.

Đọc thêm trong bài [[posts/2026-12-13-kafka-replication|Bản sao, ISR và high watermark]].
