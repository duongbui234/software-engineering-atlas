---
title: "RED Method"
description: "Với mỗi service, đo Rate, Errors và Duration của request."
tags: ["observability", "metrics", "monitoring"]
type: note
region: Vùng Vận hành
---

RED do Tom Wilkie đặt ra: với mỗi service, đo số request mỗi giây (Rate), số request thất bại (Errors) và thời gian xử lý (Duration). Mình dùng nó cho service hướng request, nhìn từ phía người gọi, nên mọi service có cùng ba biểu đồ và người trực đọc được dashboard của code mình không viết.

Đọc thêm trong bài [[posts/2026-12-12-obs-what-to-measure|Đo cái gì: golden signals, RED, USE]].
