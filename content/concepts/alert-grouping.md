---
title: "Alert Grouping"
description: "Gộp các cảnh báo cùng loại thành một thông báo để người trực không bị nhấn chìm."
tags: ["observability", "alerting", "alertmanager"]
type: note
region: Vùng Vận hành
---

Khi 40 pod cùng báo CPU cao, Alertmanager gộp chúng theo các nhãn trong `group_by` (ví dụ `alertname` và `service`) thành một thông báo thay vì 40. Nó đi cùng ba cơ chế khác: khử trùng bản gửi lặp, inhibition chặn cảnh báo phụ khi cảnh báo gốc đang kêu, và silence tắt tạm theo matcher. Mục tiêu chung là mỗi sự cố đến tay người trực thành một tín hiệu rõ.

Đọc thêm trong bài [[posts/2026-12-12-obs-alerting|Cảnh báo, runbook và postmortem]].
