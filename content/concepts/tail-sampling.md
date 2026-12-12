---
title: "Tail Sampling"
description: "Quyết giữ trace sau khi đã thấy gần hết các span của nó, ví dụ giữ mọi trace lỗi và trace chậm."
tags: ["observability", "tracing", "sampling"]
type: note
region: Vùng Vận hành
---

Tail sampling giữ các span của một trace trong bộ nhớ một lúc, rồi mới xét: có lỗi không, có chậm không, có trúng tỉ lệ nền không. Nhờ vậy mình giữ được mọi trace lỗi mà chỉ lưu thêm một ít. Cái giá là một thành phần có trạng thái, tốn RAM, và mọi span của cùng một trace phải về cùng một instance, nên thường cần một tầng định tuyến theo trace_id đứng trước.

Đọc thêm trong bài [[posts/2026-12-12-obs-sampling|Sampling và OpenTelemetry Collector]].
