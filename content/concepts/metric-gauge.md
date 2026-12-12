---
title: "Gauge"
description: "Metric lên xuống tự do, đọc giá trị hiện tại."
tags: ["observability", "metrics"]
type: note
region: Vùng Vận hành
---

Gauge là ảnh chụp lúc này của một con số có thể tăng hoặc giảm: số request đang xử lý, số kết nối đang mở, độ dài hàng đợi. Mình đọc giá trị của nó, hoặc `max_over_time`, `avg_over_time`, chứ không bọc trong `rate()`, vì `rate()` hiểu mỗi lần giảm là một lần reset.

Đọc thêm trong bài [[posts/2026-12-12-obs-metrics|Counter, gauge và histogram]].
