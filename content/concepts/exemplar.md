---
title: "Exemplar"
description: "Một trace_id mẫu gắn vào một điểm metric, để đi từ đồ thị sang đúng một trace cụ thể."
tags: ["observability", "metrics", "tracing"]
type: note
region: Vùng Vận hành
---

Exemplar là một mẫu nhỏ, thường là trace_id, đính vào một điểm metric như một bucket histogram. Thấy p99 nhảy vọt, mình bấm vào exemplar để mở đúng một trace chậm thay vì đi tìm mò. Với Prometheus, exemplar đi qua định dạng OpenMetrics và phải bật lưu exemplar, và đường link chỉ có ích nếu trace đó chưa bị sampling bỏ.

Đọc thêm trong bài [[posts/2026-12-12-obs-sampling|Sampling và OpenTelemetry Collector]].
