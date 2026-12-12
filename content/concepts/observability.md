---
title: "Observability"
description: "Khả năng hỏi một câu mới về hệ thống chỉ từ dữ liệu nó phát ra, kể cả câu chưa ai định trước."
tags: ["observability", "monitoring"]
type: note
region: Vùng Vận hành
---

Monitoring theo dõi những hỏng hóc mình đã biết trước: ngưỡng, dashboard, cảnh báo. Observability là khi gặp chuyện lạ ("unknown unknowns"), mình vẫn hỏi được "những request chậm có gì chung?" trên log, metric và trace đã có, mà không phải thêm code đo đạc rồi deploy lại. Điều kiện là tín hiệu có đủ trường và nối được với nhau bằng `trace_id` và thuộc tính resource chung.

Đọc thêm trong bài [[posts/2026-12-12-obs-signals|Ba tín hiệu: log, metric, trace]].
