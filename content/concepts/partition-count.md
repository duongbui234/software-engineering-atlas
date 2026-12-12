---
title: "Partition Count"
description: "Số partition của một topic: trần song song của consumer group, phạm vi của thứ tự, chỉ tăng được và tăng thì key đổi chỗ."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Số partition** quyết định tối đa bao nhiêu consumer trong một group cùng làm việc, vì mỗi partition chỉ một người đọc. Kafka không cho giảm số partition; tăng thì `hash(key) % số partition` đổi, cùng key có thể sang partition khác và thứ tự theo key đứt ở thời điểm đó. Mỗi partition còn tốn thư mục segment trên mọi bản sao và một mục metadata, nên mình chọn đủ dư một lần thay vì chọn thật nhiều.

Đọc thêm trong bài [[posts/2026-12-13-kafka-operations|KRaft, share group và vận hành]].
