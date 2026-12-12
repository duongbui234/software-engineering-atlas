---
title: "Record Offset"
description: "Số thứ tự của record trong một partition, bắt đầu từ 0 và tăng dần."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Offset** là số nguyên 64 bit đánh số record trong một partition, bắt đầu từ 0 và tăng theo thứ tự ghi. Nó chỉ duy nhất trong partition đó, nên muốn chỉ một record phải có đủ topic, partition và offset. Vị trí đọc của một consumer group trong mỗi partition cũng chỉ là một offset: record kế tiếp cần đọc.

Đọc thêm trong bài [[posts/2026-12-13-kafka-log|Log thay cho hàng đợi]].
