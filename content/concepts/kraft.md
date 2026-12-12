---
title: "KRaft"
description: "Cách Kafka tự giữ metadata của cụm trong log __cluster_metadata bằng một quorum controller chạy Raft, thay cho ZooKeeper."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**KRaft** (KIP-500) đưa metadata của cụm (topic, partition, leader, ISR, cấu hình động) vào một log riêng `__cluster_metadata`. Các **controller** giữ log đó bằng giao thức Raft: một controller active, các controller còn lại dự phòng và bỏ phiếu, nên 3 controller chịu được 1 cái chết, 5 chịu được 2. Mỗi node chạy vai `broker`, `controller` hoặc cả hai (combined, chỉ hợp môi trường dev). Từ Kafka 4.0 ZooKeeper bị gỡ hẳn, KRaft là cách duy nhất.

Đọc thêm trong bài [[posts/2026-12-13-kafka-operations|KRaft, share group và vận hành]].
