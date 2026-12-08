---
title: "Bit Contribution"
description: "Đếm riêng từng bit: hỏi bit b góp vào tổng bao nhiêu lần, nhân với 2ᵇ, rồi cộng các bit lại."
tags: [algorithms, bits]
type: note
region: Vùng Thuật toán
---

Khi đề hỏi tổng của một phép trên bit (XOR, OR, AND) qua rất nhiều nhóm phần tử, liệt kê từng nhóm thường tốn 2ⁿ bước. **Đếm đóng góp theo bit** đổi câu hỏi: các bit không ảnh hưởng nhau, nên với mỗi bit b, chỉ cần đếm có bao nhiêu nhóm có bit b trong kết quả, rồi cộng `số nhóm · 2ᵇ`. Với tổng XOR của mọi tập con, bit nào có mặt trong mảng thì bật ở đúng một nửa số tập con, nên đáp án là `OR · 2ⁿ⁻¹`. Cách đếm này đúng vì XOR, OR và AND tính từng cột bit riêng rẽ; nó không áp dụng thẳng cho phép cộng, nơi có số nhớ tràn sang cột bên.

Đọc thêm trong bài [[problems/sum-of-all-subset-xor-totals|Sum of All Subset XOR Totals]].
