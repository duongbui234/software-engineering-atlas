---
title: "Bit Count Recurrence"
description: "Tính số bit 1 của một mẫu từ số bit 1 đã biết của một mẫu nhỏ hơn."
tags: [algorithms, bits]
type: note
region: Vùng Thuật toán
---

Trong [[problems/counting-bits|Counting Bits]], mình đi theo thứ tự tăng dần. Với mỗi `i > 0`, ô `i >> 1` đã có kết quả, nên có thể cộng thêm đúng bit thấp nhất của `i`. Một cách khác là tra chỉ số sau khi [[concepts/clear-lowest-set-bit|xóa bit 1 thấp nhất]] rồi cộng 1.

Đọc thêm trong bài [[posts/2026-12-01-neetcode-bit-manipulation|Thao tác bit]].
