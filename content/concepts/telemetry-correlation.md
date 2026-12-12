---
title: "Telemetry Correlation"
description: "Nối log, metric và trace của cùng một request bằng trace_id, span_id, thuộc tính resource và exemplar."
tags: ["observability", "tracing", "logging"]
type: note
region: Vùng Vận hành
---

Mỗi dòng log ghi `trace_id` và `span_id` của span đang chạy, nên từ một trace chậm mình lọc ra đúng các dòng log của nó. Thuộc tính resource như `service.name` và tên pod gắn chung cho cả ba tín hiệu. Exemplar gắn `trace_id` vào một điểm metric để nhảy từ biểu đồ sang trace. Đây là bản chuẩn hóa của [[concepts/correlation-id|correlation id]]: thiếu sợi chỉ này, ba kho chỉ còn khớp được với nhau theo giờ.

Đọc thêm trong bài [[posts/2026-12-12-obs-signals|Ba tín hiệu: log, metric, trace]].
