---
title: "Out-degree"
description: "Số cạnh đi ra từ một đỉnh của đồ thị có hướng; cùng với bậc vào, nó trả lời các câu hỏi kiểu ai tin ai, ai phụ thuộc vào ai."
tags: [algorithms, graph]
type: note
region: Vùng Thuật toán
---

**Bậc ra** của một đỉnh là số mũi tên đi ra từ nó. Nếu `[a, b]` nghĩa là "a tin b", bậc ra của a là số người a tin. Nó là cặp đôi của [[concepts/in-degree|bậc vào]]: một lượt qua danh sách cạnh đếm được cả hai, trong O(V + E).

Một đỉnh có bậc ra 0 là điểm cuối: đi tới đó thì không đi tiếp được. Thẩm phán trong [[problems/find-the-town-judge|Find the Town Judge]] là đỉnh có bậc ra 0 và bậc vào n − 1. Khi các cạnh không trùng nhau, điều kiện đó gộp được thành một con số: bậc vào − bậc ra = n − 1.

Đọc thêm trong bài [[posts/2026-11-26-neetcode-topological-sort|ga 3: Sắp xếp topo]].
