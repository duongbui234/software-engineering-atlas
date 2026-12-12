---
title: "Percentile"
description: "Ngưỡng mà một tỉ lệ phép đo cho trước nằm tại hoặc dưới nó, như p95."
tags: ["observability", "metrics"]
type: note
region: Vùng Vận hành
---

p95 là ngưỡng mà khoảng 95% số phép đo nằm tại hoặc dưới nó. Khác với trung bình, percentile cho thấy cái đuôi chậm mà người dùng thật sự gặp. Nhưng percentile không cộng và không lấy trung bình được: p95 của cả cụm phải tính từ phân bố gộp, ví dụ cộng bucket histogram của mọi pod rồi mới tính.

Đọc thêm trong bài [[posts/2026-12-12-obs-metrics|Counter, gauge và histogram]].
