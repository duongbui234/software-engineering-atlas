---
title: "OpenTelemetry Collector"
description: "Chương trình nhận, xử lý và chuyển tiếp telemetry qua các pipeline receivers, processors, exporters."
tags: ["observability", "opentelemetry"]
type: note
region: Vùng Vận hành
---

Collector là trạm trung chuyển telemetry: receivers nhận dữ liệu, processors chạy nối tiếp để biến đổi, lọc hoặc sampling, exporters gửi đi. Mỗi pipeline gắn với một tín hiệu (traces, metrics hoặc logs). Mình đặt tail sampling ở đây, thường chạy hai tầng: tầng 1 định tuyến theo trace_id, tầng 2 quyết giữ hay bỏ.

Đọc thêm trong bài [[posts/2026-12-12-obs-sampling|Sampling và OpenTelemetry Collector]].
