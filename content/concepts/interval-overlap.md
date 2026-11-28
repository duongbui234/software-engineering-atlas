---
title: "Interval Overlap"
description: "Hai khoảng đóng [a, b] và [c, d] giao nhau khi và chỉ khi a ≤ d và c ≤ b; sau khi sắp theo điểm đầu, chỉ còn phải kiểm một vế."
tags: [algorithms, neetcode, intervals]
type: note
region: Vùng Thuật toán
---

Hai khoảng không giao nhau chỉ khi một khoảng nằm hẳn bên trái khoảng kia: `b < c` hoặc `d < a`. Phủ định lại thì được điều kiện giao nhau `a ≤ d` và `c ≤ b`. Khi đã sắp theo điểm đầu nên `a ≤ c`, vế `a ≤ d` luôn đúng, và mình chỉ cần hỏi `c ≤ b`: khoảng mới có bắt đầu trước khi khoảng đang giữ kết thúc không. Dấu `≤` hay `<` phụ thuộc quy ước: với khoảng đóng thì `[1, 4]` và `[4, 5]` chạm nhau là giao, còn với [[concepts/half-open-interval|khoảng nửa mở]] như giờ họp thì không.

Đọc thêm trong bài [[posts/2026-11-28-neetcode-intervals|MISC-05]].
