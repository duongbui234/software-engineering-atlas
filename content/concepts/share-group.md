---
title: "Share Group"
description: "Kiểu group cho việc kiểu hàng đợi trong Kafka: nhiều consumer cùng đọc một partition, ack từng bản ghi, đếm số lần giao."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Share group** (KIP-932, Queues for Kafka; production-ready từ 4.2) cho nhiều consumer chung một partition, kể cả khi số consumer nhiều hơn số partition. Broker khóa tạm từng bản ghi cho một consumer (mặc định 30 giây); consumer accept, release, reject hoặc gia hạn. Mỗi lần giao được đếm, chạm `share.delivery.count.limit` (mặc định 5) thì bản ghi bị loại, và từ 4.4 (`share.version=2`) có thể vào DLQ. Đổi lại, thứ tự chỉ được giữ trong một lô, nên mình dùng nó cho việc đứng một mình như gửi email từng đơn.

Đọc thêm trong bài [[posts/2026-12-13-kafka-operations|KRaft, share group và vận hành]].
