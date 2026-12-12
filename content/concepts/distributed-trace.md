---
title: "Distributed Trace"
description: "Cây các span chung một trace_id, ghi lại đường đi của một request qua nhiều service."
tags: ["observability", "tracing"]
type: note
region: Vùng Vận hành
---

Mình hình dung trace như mã vận đơn của một bưu kiện: mọi span sinh ra trong một request mang chung một `trace_id`, và mỗi span trỏ về span cha nên cả bộ thành một cây có đúng một gốc. Mô hình này đến từ bài báo Dapper của Google (2010) và được OpenTelemetry giữ nguyên. Nhờ cấu trúc cây, công cụ vẽ được dạng thác theo thời gian và biết đoạn nào chạy chồng lên đoạn nào, thứ mà [[concepts/correlation-id|correlation id]] trong log không cho được.

Đọc thêm trong bài [[posts/2026-12-12-obs-tracing|Distributed tracing và trace context]].
