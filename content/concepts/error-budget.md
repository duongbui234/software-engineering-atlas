---
title: "Error Budget"
description: "Phần lỗi được phép, bằng 1 − SLO, dùng để quyết định khi nào ra bản và khi nào dừng."
tags: ["observability", "slo"]
type: note
region: Vùng Vận hành
---

Error budget bằng 1 − SLO: với 99,9% trong 30 ngày là 0,1% số request, hay khoảng 43,2 phút hỏng toàn phần nếu traffic đều. Product và SRE dùng chung con số này: còn budget thì ra bản, sắp cạn thì chậm lại, cạn thì dừng ra bản và dồn sức vào độ tin cậy theo error budget policy.

Đọc thêm trong bài [[posts/2026-12-12-obs-slo|SLI, SLO và error budget]].
