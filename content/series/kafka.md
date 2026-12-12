---
title: Tuyến Kafka
description: Kafka cho người đã đi tuyến RabbitMQ, từ "vì sao lại là một cuốn sổ chứ không phải hàng đợi" tới vận hành cụm, gom thành 7 ga; mọi ví dụ chạy trên một cụm Kafka 4.4 ba broker thật.
series: kafka
code: KFK
region: Vùng Messaging
draft: false
stations:
  - name: Log thay cho hàng đợi
    concepts: [Kafka Topic, Partition, Record Offset, Kafka Record]
  - name: "Producer: key, batch, acks"
    concepts: [Partition Key, Producer Batching, Producer Acks, Idempotent Producer]
  - name: Bản sao, ISR và high watermark
    concepts: [Leader Replica, In-Sync Replicas, High Watermark, Min In-Sync Replicas]
  - name: Consumer group và rebalance
    concepts: [Consumer Group, Partition Assignment, Consumer Rebalance, Committed Offset]
  - name: Exactly-once trong Kafka
    concepts: [Kafka Transaction, Transactional ID, Consumer Isolation Level, Consume-Transform-Produce]
  - name: Segment, retention và compaction
    concepts: [Log Segment, Retention Policy, Log Compaction, Tiered Storage]
  - name: KRaft, share group và vận hành
    concepts: [KRaft, Share Group, Consumer Lag, Partition Count]
---

## Nếu bạn mới bắt đầu

Bạn không cần biết Kafka để đi tuyến này, nhưng nên đọc trước [[posts/2026-11-21-rabbitmq-why-queues|ga 1 của tuyến RabbitMQ]] để biết vì sao hệ thống cần một broker đứng giữa. Ví dụ xuyên suốt vẫn là **flash-sale**: đúng 21:00 mở bán, mỗi đơn đặt thành công sinh một sự kiện "đơn đã tạo", và bốn bộ phận (kho, email, chống gian lận, thống kê) cùng đọc dòng sự kiện đó theo nhịp riêng. Kafka không có trong code thật của dự án: đây là thiết kế giả định để học.

Cả tuyến dùng chung một hình ảnh: **Kafka là bộ sổ ghi chép của nhà kho**. Mỗi quyển sổ chỉ được viết thêm vào dòng cuối, mỗi dòng có số thứ tự, mỗi bộ phận đọc kẹp một tờ đánh dấu trang riêng, sổ được chép ra nhiều bản để cháy một quyển không mất. Bưu điện của tuyến RabbitMQ giao thư xong là thư biến mất; dòng trong sổ thì ở lại cho ai cũng đọc được.

## Vì sao xếp theo thứ tự này

- **Ga 1–2** dựng từ vựng và phía ghi: topic, partition, offset, record, rồi producer chọn partition theo key, gom lô, chờ xác nhận và chống ghi trùng khi gửi lại.
- **Ga 3–5** là chuyện "không mất, không trùng": bản sao và ISR giữ cho đơn đã xác nhận sống qua lúc broker chết, consumer group chia việc và đọc tiếp đúng chỗ, transaction đưa exactly-once vào phạm vi đọc-ghi trong Kafka.
- **Ga 6–7** đi vào hạ tầng: sổ được cắt thành segment, xóa theo hạn hay chép gọn theo key, rồi vận hành cụm (KRaft, lag, số partition) và share group, kiểu hàng đợi mới của Kafka.

Không thể hiểu high watermark nếu chưa biết offset; không thể hiểu exactly-once nếu chưa biết producer idempotent và committed offset. Mỗi ga chỉ dùng từ vựng của các ga trước.

## Chạy lại các ví dụ

Mọi output trong tuyến là output thật của một cụm **Kafka 4.4.0** ba node (KRaft, mỗi node vừa là broker vừa là controller) chạy trên một máy lab 4 vCPU. Script [cluster.sh](../code/kafka-log/cluster.sh) dựng cụm đó từ bản Kafka tải ở trang Apache, chỉ cần Java 17 trở lên. Code TypeScript dùng thư viện `kafkajs` 2.2.4; phần nào kafkajs không làm được (giao thức rebalance mới, share group, đọc file log trên đĩa) thì dùng CLI chính thức đi kèm Kafka. Số đo thời gian là của máy lab, không đại diện cho production.

## Phiên bản và nguồn

Tuyến viết theo **Kafka 4.4.0** (bản mới nhất lúc viết, tháng 12/2026). Nhiều bài trên mạng đã cũ: ZooKeeper bị gỡ hẳn từ 4.0, giao thức rebalance mới (KIP-848) đã thay cách chia partition, share group (KIP-932) chạy được trong production từ 4.2. Nguồn chính là tài liệu chính thức tại [kafka.apache.org/documentation](https://kafka.apache.org/documentation/), ghi chú nâng cấp của từng bản và các KIP liên quan. Mọi giải thích, ví dụ và sơ đồ là tự viết.
