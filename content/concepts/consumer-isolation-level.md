---
title: "Consumer Isolation Level"
description: "Cấu hình isolation.level của consumer Kafka: read_committed chỉ thấy transaction đã commit, read_uncommitted thấy cả bản ghi đã abort."
tags: [kafka, messaging, transactions]
type: note
region: Vùng Messaging
---

Với `isolation.level=read_committed`, consumer chỉ trả bản ghi của transaction đã commit (và bản ghi không thuộc transaction nào), và dừng ở last stable offset: bản ghi đầu tiên của một transaction còn mở giữ lại mọi thứ phía sau nó. `read_uncommitted` thấy tất cả, kể cả bản ghi đã abort. Consumer Java của Kafka 4.4 mặc định `read_uncommitted`; kafkajs mặc định `read_committed`. Đây là cấu hình của Kafka, khác với mức isolation của database.

Đọc thêm trong bài [[posts/2026-12-13-kafka-exactly-once|Exactly-once trong Kafka]].
