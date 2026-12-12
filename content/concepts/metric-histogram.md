---
title: "Histogram"
description: "Đếm phép đo theo các ngăn cộng dồn, để ước lượng quantile ở phía server."
tags: ["observability", "metrics"]
type: note
region: Vùng Vận hành
---

Histogram cổ điển không giữ từng phép đo. Nó đếm số phép đo nhỏ hơn hoặc bằng mỗi ranh giới trong `_bucket{le}` (cộng dồn), cùng `_sum` và `_count`. `histogram_quantile()` nội suy tuyến tính trong ngăn chứa quantile, nên sai số tới bằng độ rộng ngăn và ranh giới phải đặt quanh giá trị mình quan tâm. Ưu điểm lớn: ngăn của nhiều pod cộng được với nhau, nên tính được p95 của cả cụm.

Đọc thêm trong bài [[posts/2026-12-12-obs-metrics|Counter, gauge và histogram]].
