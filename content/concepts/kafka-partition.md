---
title: "Partition"
description: "Một phần của topic: log chỉ ghi thêm, có thứ tự riêng, nằm trên broker."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Partition** là một log chỉ ghi thêm vào cuối; mỗi topic gồm một hay nhiều partition rải trên các broker. Kafka đảm bảo đọc một partition đúng thứ tự đã ghi, nhưng giữa các partition không có thứ tự chung. Record cùng key luôn vào cùng partition, nên các sự kiện cần thứ tự với nhau nên dùng chung key.

Đọc thêm trong bài [[posts/2026-12-13-kafka-log|Log thay cho hàng đợi]].
