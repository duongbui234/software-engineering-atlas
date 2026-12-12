---
title: "Head Sampling"
description: "Quyết giữ hay bỏ một trace ngay ở span gốc, trước khi biết trace đó ra sao."
tags: ["observability", "tracing", "sampling"]
type: note
region: Vùng Vận hành
---

Mình hiểu head sampling là bốc thăm ở cửa vào: span gốc quyết định giữ hay bỏ cả trace, thường theo một tỉ lệ tính từ trace_id, nên service nào cầm cùng trace_id cũng ra cùng kết quả. Các service con theo cờ `sampled` trong `traceparent` của cha (ParentBased). Nó rẻ và đơn giản, nhưng không thể đảm bảo giữ được trace lỗi, vì lúc quyết chưa ai biết request sẽ lỗi.

Đọc thêm trong bài [[posts/2026-12-12-obs-sampling|Sampling và OpenTelemetry Collector]].
