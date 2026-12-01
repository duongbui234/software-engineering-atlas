---
title: "Binary Exponentiation"
description: "Tính lũy thừa bằng cách bình phương cơ số và chia đôi số mũ."
tags: ["algorithms"]
type: note
region: Vùng Thuật toán
---

Mình bình phương cơ số mỗi khi đi sang bit kế tiếp, nên lần lượt có `x`, `x^2`, `x^4`, `x^8`. Bit 1 chọn một khối để nhân vào kết quả, ví dụ `x^13 = x^8 × x^4 × x`. Mỗi lượt chia đôi số mũ còn lại, nên số lượt tăng theo logarit.

Đọc thêm trong bài [[posts/2026-12-01-neetcode-arithmetic|Số học]].
