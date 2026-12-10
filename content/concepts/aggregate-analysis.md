---
title: "Aggregate Analysis"
description: "Đếm tổng số bước của cả thuật toán thay vì nhân số vòng lặp với số bước tệ nhất của mỗi vòng."
tags: ["algorithms", "complexity"]
type: note
region: Vùng Thuật toán
---

**Phân tích gộp** hỏi "cả thuật toán làm tổng cộng bao nhiêu bước?" thay vì "vòng ngoài n lần, mỗi lần vòng trong tệ nhất n bước". Khi mỗi phần tử chỉ có thể bị xử lý một số lần cố định trên **toàn bộ** thuật toán, tổng công là O(n) dù code có vòng lặp lồng nhau. Đây cũng là cách chứng minh [[concepts/amortized-o1|Amortized O(1)]]: tổng chi phí của n thao tác chia cho n.

Đọc thêm trong bài [[problems/longest-consecutive-sequence|Longest Consecutive Sequence]].

Giãn bảng băm gấp đôi ở tải 0,75 chuyển tổng cộng dưới 2n nút: [[problems/design-hashmap|Design HashMap]].

Đếm theo phần tử chứ không theo thao tác, hàng đợi hai ngăn xếp tốn tối đa 4n thao tác ngăn xếp cho n thao tác: [[posts/2026-12-11-neetcode-stack-queue-design|ga 10: Thiết kế stack và queue]].
