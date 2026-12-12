---
title: "Tuyến Observability"
description: "Theo một lần bấm thanh toán giờ mở bán từ log, metric và trace qua sampling, SLO tới cảnh báo và postmortem."
series: observability
code: OBS
region: Vùng Vận hành
draft: false
stations:
  - name: "Ba tín hiệu: log, metric, trace"
    concepts: ["Observability", "Telemetry Signal", "Black-box Monitoring", "Telemetry Correlation"]
  - name: "Counter, gauge và histogram"
    concepts: ["Counter", "Gauge", "Histogram", "Percentile"]
  - name: "Đo cái gì: golden signals, RED, USE"
    concepts: ["Golden Signals", "RED Method", "USE Method", "Label Cardinality"]
  - name: "Distributed tracing và trace context"
    concepts: ["Distributed Trace", "Span", "Trace Context Propagation", "Critical Path"]
  - name: "Sampling và OpenTelemetry Collector"
    concepts: ["Head Sampling", "Tail Sampling", "OpenTelemetry Collector", "Exemplar"]
  - name: "SLI, SLO và error budget"
    concepts: ["SLI", "SLO", "Error Budget", "Burn Rate"]
  - name: "Cảnh báo, runbook và postmortem"
    concepts: ["Symptom-based Alerting", "Alert Grouping", "Runbook", "Blameless Postmortem"]
---

## Nếu bạn mới bắt đầu

Tuyến đi theo một ví dụ giả định: trang thanh toán của một shop flash-sale, đúng 20:00 mở bán và hàng nghìn người cùng bấm "Thanh toán". Bạn không cần biết framework hay repo nào. Mỗi ga có một script TypeScript chạy bằng Node 22 trở lên, dữ liệu giả lập có seed nên chạy lại vẫn ra cùng kết quả. Nếu chưa đọc về log, hãy xem trước [[posts/2026-11-24-flash-sale-logging|PRJ-02, hệ thống log của flash-sale]]: tuyến này bắt đầu từ chỗ bài đó dừng.

## Vì sao xếp theo thứ tự này

- **OBS-01.** [[posts/2026-12-12-obs-signals|Ba tín hiệu: log, metric, trace]]. Dashboard trung bình vẫn xanh mà người mua vẫn chờ. Nối ba tín hiệu bằng trace_id để hỏi được câu chưa từng định trước.
- **OBS-02.** [[posts/2026-12-12-obs-metrics|Counter, gauge và histogram]]. Xem metric được lưu và truy vấn thế nào, vì sao rate chịu được pod khởi động lại và vì sao không lấy trung bình p95.
- **OBS-03.** [[posts/2026-12-12-obs-what-to-measure|Đo cái gì: golden signals, RED, USE]]. Chọn chỉ số cho service và cho tài nguyên, rồi giữ số nhãn đủ nhỏ để kho metric không nổ.
- **OBS-04.** [[posts/2026-12-12-obs-tracing|Distributed tracing và trace context]]. Ghép các span qua header `traceparent` thành một trace và tìm critical path.
- **OBS-05.** [[posts/2026-12-12-obs-sampling|Sampling và OpenTelemetry Collector]]. Quyết giữ trace nào ở đầu hay ở cuối đường gửi, và nhảy từ đồ thị sang trace bằng exemplar.
- **OBS-06.** [[posts/2026-12-12-obs-slo|SLI, SLO và error budget]]. Biến "phải luôn chạy" thành mục tiêu đo được và một ngân sách lỗi chung giữa sản phẩm và vận hành.
- **OBS-07.** [[posts/2026-12-12-obs-alerting|Cảnh báo, runbook và postmortem]]. Gọi người trực theo triệu chứng và burn rate, gom thông báo, rồi học từ sự cố mà không quy lỗi cho người.

## Phiên bản và nguồn

Lab là TypeScript thuần, không dùng thư viện ngoài, chạy trên Node 22.23. Cơ chế metric theo [tài liệu Prometheus](https://prometheus.io/docs/concepts/metric_types/), header trace theo [W3C Trace Context](https://www.w3.org/TR/trace-context/), sampling và Collector theo [tài liệu OpenTelemetry](https://opentelemetry.io/docs/concepts/sampling/), SLO và cảnh báo theo [SRE book](https://sre.google/sre-book/service-level-objectives/) và [SRE workbook](https://sre.google/workbook/alerting-on-slos/). Các cấu hình YAML trong bài là minh họa, không chạy trực tiếp.
