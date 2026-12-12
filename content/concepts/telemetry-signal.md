---
title: "Telemetry Signal"
description: "Một loại dữ liệu hệ thống phát ra để mô tả hoạt động của nó: log, metric, trace."
tags: ["observability", "opentelemetry"]
type: note
region: Vùng Vận hành
---

Log là bản ghi một sự kiện, có mốc thời gian và ngữ cảnh. Metric là con số đo theo thời gian và đã gộp lại, rẻ để lưu lâu nhưng mất chi tiết từng request. Trace là cây span ghi đường đi của một request qua nhiều service. OpenTelemetry còn có baggage để mang ngữ cảnh theo request, còn events và profiles vẫn đang được phát triển.

Đọc thêm trong bài [[posts/2026-12-12-obs-signals|Ba tín hiệu: log, metric, trace]].
