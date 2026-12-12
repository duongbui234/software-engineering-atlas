---
title: "Black-box Monitoring"
description: "Thử hệ thống từ bên ngoài, đúng góc nhìn người dùng, thay vì đọc số liệu bên trong."
tags: ["observability", "monitoring"]
type: note
region: Vùng Vận hành
---

Một probe gọi thử endpoint mỗi vài giây và báo khi câu trả lời sai hoặc quá chậm. Nó chỉ kêu khi người dùng đang bị ảnh hưởng thật, nên hợp để gọi người trực, nhưng gần như mù với vấn đề sắp tới. White-box thì đọc metric, log từ bên trong. Bẫy hay gặp: probe `/health` chỉ thử con đường nhanh nhất, nên vẫn xanh khi bước thanh toán treo.

Đọc thêm trong bài [[posts/2026-12-12-obs-signals|Ba tín hiệu: log, metric, trace]].
