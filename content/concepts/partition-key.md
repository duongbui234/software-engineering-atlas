---
title: "Partition Key"
description: "Key của bản ghi Kafka quyết định nó vào partition nào; cùng key thì cùng partition, nên giữ được thứ tự."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Partition key** là key mình gắn vào bản ghi để producer chọn quyển sổ: Java client băm key bằng murmur2, đổi thành số dương rồi chia lấy dư cho số partition. Cùng key thì luôn vào cùng partition, nên mọi sự kiện của một đơn giữ đúng thứ tự. Không có key thì Java client dồn theo lô (sticky), kafkajs chia vòng tròn. Thêm partition làm đổi phép chia, key cũ có thể sang quyển khác trong khi dòng cũ ở lại quyển cũ.

Đọc thêm trong bài [[posts/2026-12-13-kafka-producer|Producer: key, batch, acks]].
