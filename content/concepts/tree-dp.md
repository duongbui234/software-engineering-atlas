---
title: "Tree DP"
description: "Quy hoạch động trên cây: mỗi nút trả lên một trạng thái nhỏ, tính từ trạng thái của các con theo hậu thứ tự."
tags: [algorithms, tree, dynamic-programming]
type: note
region: Vùng Thuật toán
---

Quy hoạch động trên cây đặt trạng thái ở từng nút thay vì ở từng ô của một mảng. Mỗi nút trả lên cho cha một bộ số nhỏ, thường là một cặp như "tốt nhất nếu lấy nút này" và "tốt nhất nếu bỏ nút này". Cha ghép trạng thái của các con trong O(1), nên cả cây tốn O(n) theo [[concepts/post-order-traversal|hậu thứ tự]].

Mình hay nhầm ở chỗ nghĩ cần [[concepts/memoization|ghi nhớ]] mới đạt O(n). Khi trạng thái của một nút chỉ phụ thuộc vào các con, trả cả bộ trạng thái lên là đủ: không có cây con nào bị tính lại, và không cần bảng băm.

Đọc thêm trong trang [[problems/house-robber-iii|House Robber III]] và bài [[posts/2026-11-25-neetcode-tree-recursion|ga 3: Đệ quy trên cây]].
