---
title: "Kafka Transaction"
description: "Gói nhiều lần ghi vào nhiều partition và việc chốt offset của consumer thành một đơn vị: cùng có hiệu lực hoặc cùng bị bỏ."
tags: [kafka, messaging, transactions]
type: note
region: Vùng Messaging
---

Trong Kafka chỉ producer có **transaction**: nó ghi bản ghi vào các partition đích và gửi kèm offset của consumer (sendOffsets), rồi báo transaction coordinator commit hoặc abort. Coordinator ghi kết quả vào `__transaction_state` và ghi một marker COMMIT hoặc ABORT (control record, chiếm một offset) vào cuối mọi partition đã chạm. Không dòng nào bị xóa: bản ghi của transaction abort vẫn nằm trong log, chỉ consumer `read_committed` bỏ qua nó.

Đọc thêm trong bài [[posts/2026-12-13-kafka-exactly-once|Exactly-once trong Kafka]].
