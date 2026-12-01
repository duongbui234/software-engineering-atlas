---
title: "Axis-Aligned Square Counting"
description: "Để đếm hình vuông cạnh song song trục đi qua một điểm truy vấn, chỉ cần duyệt các điểm cùng cột (hoặc cùng hàng) với nó, suy ra cạnh từ khoảng cách rồi nhân số lần xuất hiện của hai góc còn lại, vì đề cho phép điểm trùng nhau."
tags: [algorithms, neetcode, matrices, counting]
type: note
region: Vùng Thuật toán
---

Mình từng nghĩ phải tìm đủ bốn góc rồi mới biết có hình vuông hay không, kiểu như thử từng góc thứ tư tiềm năng. Vì đề chỉ xét hình vuông cạnh song song trục toạ độ (axis-aligned), hễ biết một điểm `(x, y)` và một điểm cùng cột `(x, y2)` thì cạnh `d = |y2 - y|` đã cố định, và hai góc còn lại buộc phải là `(x+d, y)` và `(x+d, y2)` (hoặc `x-d`) — không cần thử, chỉ cần tra tần suất của hai điểm đó trong một bộ đếm `(x, y) → số lần`. Số hình vuông góp bởi cặp này là `đếm(x, y2) × đếm(x+d, y) × đếm(x+d, y2)`, nhân chứ không cộng, vì đề cho phép nhiều điểm trùng toạ độ và mỗi tổ hợp là một hình vuông riêng.

Đọc thêm trong bài [[posts/2026-11-28-neetcode-matrices|MISC-06]].
