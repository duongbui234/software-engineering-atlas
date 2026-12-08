---
title: "XOR Cancellation"
description: "XOR các giá trị bằng nhau theo cặp để mỗi cặp triệt thành 0."
tags: [algorithms, bits]
type: note
region: Vùng Thuật toán
---

Mình dùng ba tính chất của XOR: giao hoán, kết hợp, và `x ^ x = 0`. Mỗi giá trị xuất hiện chẵn lần đóng góp 0, mỗi giá trị xuất hiện lẻ lần đóng góp một bản sao. Nếu chỉ có một giá trị xuất hiện lẻ lần thì một biến XOR đủ giữ đáp án, như trong [[problems/single-number|Single Number]].

Đọc thêm trong bài [[posts/2026-12-01-neetcode-bit-manipulation|Thao tác bit]].

Khi cần cộng XOR của mọi tập con, đếm theo từng bit thay vì liệt kê: xem [[problems/sum-of-all-subset-xor-totals|Sum of All Subset XOR Totals]].
