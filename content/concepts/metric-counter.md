---
title: "Counter"
description: "Metric chỉ tăng, về 0 khi process khởi động lại, đọc bằng rate()."
tags: ["observability", "metrics"]
type: note
region: Vùng Vận hành
---

Counter đếm những thứ cộng dồn như số request hay số lỗi: nó chỉ tăng, và về 0 khi process khởi động lại. Mình không đọc giá trị thô mà dùng `rate()`, tốc độ tăng trung bình mỗi giây đã tự xử lý lần reset, và khi gộp nhiều pod thì rate trước rồi mới sum. Thứ gì có thể giảm thì không phải counter. Tên counter kết thúc bằng `_total`.

Đọc thêm trong bài [[posts/2026-12-12-obs-metrics|Counter, gauge và histogram]].
