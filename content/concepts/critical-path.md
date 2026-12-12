---
title: "Critical Path"
description: "Chuỗi span quyết định tổng thời gian của một trace; tối ưu span nằm ngoài chuỗi này không làm request nhanh hơn."
tags: ["observability", "tracing", "performance"]
type: note
region: Vùng Vận hành
---

Mình tìm critical path bằng cách đi lùi từ lúc span gốc kết thúc, mỗi bước chọn span con kết thúc muộn nhất trước con trỏ. Span chạy song song không cộng dồn: nhánh về sau mới quyết định tổng, nên span chậm nhất chưa chắc nằm trên chuỗi này. Sau mỗi lần tối ưu phải tính lại, vì critical path có thể chuyển sang nhánh song song khác.

Đọc thêm trong bài [[posts/2026-12-12-obs-tracing|Distributed tracing và trace context]].
