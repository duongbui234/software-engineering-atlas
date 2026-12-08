---
title: "Difference Array"
description: "Mảng chỉ ghi chỗ thay đổi: cộng v vào cả đoạn [l, r) bằng hai phép ghi diff[l] += v, diff[r] −= v, rồi cộng dồn một lần để ra giá trị ở từng vị trí."
tags: [algorithms, neetcode, prefix-sum]
type: note
region: Vùng Thuật toán
---

Mình từng nghĩ muốn cộng v vào cả một đoạn thì phải đi từng ô của đoạn đó. Hóa ra chỉ cần ghi **chỗ thay đổi**: `diff[l] += v` ở đầu đoạn và `diff[r] −= v` ngay sau cuối đoạn (đoạn nửa mở `[l, r)`). Sau khi ghi hết mọi đoạn, cộng dồn `diff` từ trái sang một lần thì ra giá trị ở từng vị trí, vì phần `+v` và `−v` bù nhau từ `r` trở đi. Mảng hiệu là chiều ngược của [[concepts/prefix-sum|Prefix Sum]]: tổng tiền tố của mảng hiệu là mảng gốc. Chi phí là O(số đoạn + độ dài mảng), nên nó hợp khi vị trí nhỏ và dày. Khi vị trí lớn hoặc thưa (tới 10⁹), dùng [[concepts/sweep-line|Sweep Line]] trên các sự kiện đã sắp thay thế.

Đọc thêm trong bài [[problems/car-pooling|Car Pooling]], thuộc [[posts/2026-11-28-neetcode-intervals|ga MISC-05]].
