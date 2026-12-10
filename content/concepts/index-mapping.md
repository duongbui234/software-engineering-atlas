---
title: "Index Mapping"
description: "Trả lời trước câu “ô kết quả j lấy giá trị từ ô nào của input”, rồi ghi thẳng vào đúng ô thay vì nối hay chèn dần."
tags: [algorithms, neetcode, arrays]
type: note
region: Vùng Thuật toán
---

**Ánh xạ chỉ số** viết quan hệ giữa chỉ số của kết quả và chỉ số của input thành công thức. Với Concatenation of Array, ô j của kết quả là `nums[j % n]`; theo chiều input, `nums[i]` đi vào ô i và ô i + n. Khi có công thức, vòng lặp chỉ còn là ghi từng ô một lượt, và kích thước kết quả đã biết trước nên có thể [[concepts/preallocation|cấp phát trước]]. Cùng cách nghĩ này xuất hiện ở xoay mảng (ô `(i + k) % n`) và ở [[concepts/ring-buffer|bộ đệm vòng]].

Mình dùng nó cho [[problems/concatenation-of-array|Concatenation of Array]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-array-string-scans|ga 11: Quét mảng và chuỗi]].
