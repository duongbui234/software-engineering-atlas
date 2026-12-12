---
title: "Consumer Group"
description: "Một nhóm consumer chung group.id chia nhau partition của topic; mỗi partition chỉ thuộc một consumer trong nhóm."
tags: [kafka, messaging]
type: note
region: Vùng Messaging
---

**Consumer group** là một bộ phận đọc sổ: các consumer chung `group.id` chia nhau partition, mỗi partition chỉ thuộc đúng một consumer trong group tại một thời điểm. Vì vậy số consumer có việc tối đa bằng số partition, máy dư ngồi chờ làm dự phòng. Group khác nhau đọc cùng topic độc lập, mỗi group giữ committed offset riêng.

Đọc thêm trong bài [[posts/2026-12-13-kafka-consumer-groups|Consumer group và rebalance]].
