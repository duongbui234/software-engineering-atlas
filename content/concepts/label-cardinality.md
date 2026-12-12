---
title: "Label Cardinality"
description: "Số time series mà các nhãn của một metric sinh ra; nhãn không giới hạn làm nổ kho metric."
tags: ["observability", "metrics", "monitoring"]
type: note
region: Vùng Vận hành
---

Mỗi tổ hợp giá trị nhãn là một time series riêng, nên số series có cận trên là tích số giá trị của các nhãn. Mình chỉ gắn nhãn có tập giá trị nhỏ và cố định như route đã chuẩn hóa (`/orders/{id}`), `status_class`, `pod`. `user_id`, email, `order_id` hay URL thô thuộc về log và trace.

Đọc thêm trong bài [[posts/2026-12-12-obs-what-to-measure|Đo cái gì: golden signals, RED, USE]].
