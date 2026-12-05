---
title: "In-order Successor"
description: "Nút đứng ngay sau một nút trong dãy trung thứ tự của cây nhị phân tìm kiếm, tức giá trị lớn hơn gần nhất."
tags: ["algorithms", "tree", "binary-search-tree"]
type: note
region: Vùng Thuật toán
---

**Nút kế tiếp trung thứ tự** (in-order successor) của một nút là nút đứng ngay sau nó khi đọc [[concepts/binary-search-tree|cây nhị phân tìm kiếm]] theo [[concepts/in-order-traversal|trung thứ tự]], tức nút có giá trị lớn hơn gần nhất. Nếu nút có cây con phải, nút kế tiếp là nút trái nhất của cây con đó: sang phải một bước rồi đi trái tới khi hết đường. Nút tìm được như vậy không có con trái, vì con trái ấy sẽ đứng chen giữa hai nút.

Nếu không có cây con phải, nút kế tiếp là tổ tiên gần nhất mà nút nằm trong cây con trái của nó. Đối xứng với nó là **nút đứng trước** (in-order predecessor): nút phải nhất của cây con trái.

Mình dùng nó để xóa một nút có hai con: đặt nút kế tiếp vào chỗ nút bị xóa thì nó vẫn lớn hơn mọi nút bên trái và nhỏ hơn mọi nút còn lại bên phải, và gỡ nó khỏi chỗ cũ chỉ là trường hợp không con hoặc một con.

Đọc thêm trong [[problems/delete-node-in-a-bst|Delete Node in a BST]] và bài [[posts/2026-11-25-neetcode-binary-search-tree|ga 4: Cây nhị phân tìm kiếm]].
