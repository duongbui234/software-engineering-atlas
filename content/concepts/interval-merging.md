---
title: "Interval Merging"
description: "Sắp các khoảng theo điểm đầu, giữ một khoảng đang gộp và kéo điểm cuối của nó bằng max khi khoảng kế tiếp giao; gặp chỗ hở thì chốt nó lại."
tags: [algorithms, neetcode, intervals]
type: note
region: Vùng Thuật toán
---

Sau khi [[concepts/sort-then-scan|sắp rồi quét]] theo điểm đầu, mọi khoảng giao với khoảng đang gộp đều nằm liền ngay sau nó, nên mình chỉ so với một khoảng. Giao thì `end = max(end, next.end)`; phải dùng `max` vì khoảng kế tiếp có thể nằm gọn bên trong, như `[1, 10]` rồi `[2, 3]`. Không giao thì khoảng đang gộp đã xong, mình đưa nó vào kết quả và bắt đầu khoảng mới. Chèn một khoảng vào danh sách đã sắp cũng dùng đúng phép này, chỉ khác là không cần sắp lại.

Đọc thêm trong bài [[posts/2026-11-28-neetcode-intervals|MISC-05]].
