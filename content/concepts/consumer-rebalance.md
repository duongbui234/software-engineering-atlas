---
title: "Consumer Rebalance"
description: "Lần chia lại partition khi consumer vào, rời hoặc hết hạn trong một group."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Consumer rebalance** là lúc group coordinator chia lại partition vì thành viên thay đổi: consumer mới vào, consumer đóng, hoặc hết hạn (quá session timeout không có nhịp tim, quá `max.poll.interval.ms` không gọi poll). Kiểu eager bắt mọi máy nhả hết rồi mới chia; kiểu cooperative và giao thức mới KIP-848 (GA từ Kafka 4.0, bật bằng `group.protocol=consumer`) chỉ chuyển partition cần chuyển. Mình từng nghĩ rebalance chỉ xảy ra khi máy chết, hóa ra xử lý một lô quá lâu cũng gây ra nó.

Đọc thêm trong bài [[posts/2026-12-13-kafka-consumer-groups|Consumer group và rebalance]].
