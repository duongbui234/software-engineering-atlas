---
title: "Symptom-based Alerting"
description: "Chỉ gọi người trực khi người dùng đang bị ảnh hưởng; nguyên nhân để trên dashboard."
tags: ["observability", "alerting"]
type: note
region: Vùng Vận hành
---

Mình đặt cảnh báo gọi người trực theo thứ người dùng thấy, như tỉ lệ lần thanh toán lỗi hay error budget đang cháy nhanh, chứ không theo CPU hay pool kết nối của từng pod. Những nguyên nhân đó vẫn được đo, nhưng nằm trên dashboard để trả lời câu hỏi "vì sao" khi debug. Mỗi lần gọi phải khẩn cấp, hành động được và cần phán đoán của người; việc đợi được tới sáng thành ticket, việc máy móc thì tự động hóa.

Đọc thêm trong bài [[posts/2026-12-12-obs-alerting|Cảnh báo, runbook và postmortem]].
