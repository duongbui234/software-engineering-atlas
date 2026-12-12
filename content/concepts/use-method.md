---
title: "USE Method"
description: "Với mỗi tài nguyên, kiểm tra Utilization, Saturation và Errors."
tags: ["observability", "metrics", "monitoring"]
type: note
region: Vùng Vận hành
---

USE của Brendan Gregg áp cho từng tài nguyên: CPU, đĩa, nhưng cũng là pool kết nối, thread pool hay hàng đợi. Utilization là phần thời gian tài nguyên bận, saturation là phần việc phải xếp hàng chờ, errors là số lần hỏng như timeout lấy kết nối. Mình dùng USE để tìm chỗ nghẹt sau khi [[concepts/red-method|RED]] báo service có chuyện.

Đọc thêm trong bài [[posts/2026-12-12-obs-what-to-measure|Đo cái gì: golden signals, RED, USE]].
