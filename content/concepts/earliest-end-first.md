---
title: "Earliest End First"
description: "Để giữ được nhiều khoảng rời nhau nhất, sắp theo điểm cuối và nhận mỗi khoảng bắt đầu sau điểm cuối của khoảng vừa nhận."
tags: [algorithms, neetcode, intervals]
type: note
region: Vùng Thuật toán
---

Khoảng kết thúc sớm nhất để lại nhiều chỗ trống nhất cho phần còn lại. Lập luận đổi chỗ: lấy một lời giải tốt nhất bất kỳ, thay khoảng đầu tiên của nó bằng khoảng kết thúc sớm nhất; khoảng mới kết thúc không muộn hơn nên không đụng các khoảng sau, số khoảng giữ nguyên. Lặp lại cho phần còn lại thì ra đúng lời giải [[concepts/greedy-choice|tham lam]]. Sắp theo điểm đầu hay giữ khoảng ngắn nhất đều có phản ví dụ, ví dụ `[1, 10]` bắt đầu sớm nhất nhưng chặn cả `[2, 3]` lẫn `[4, 5]`.

Đọc thêm trong bài [[posts/2026-11-28-neetcode-intervals|MISC-05]].
