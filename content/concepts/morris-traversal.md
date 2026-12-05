---
title: "Morris Traversal"
description: "Duyệt cây nhị phân không cần ngăn xếp: tạm nối nút cuối của cây con trái về nút hiện tại để có đường quay về, rồi gỡ nối khi đi qua."
tags: ["algorithms", "tree"]
type: note
region: Vùng Thuật toán
---

**Duyệt Morris** (Joseph M. Morris, 1979) thăm mọi nút của một [[concepts/binary-tree|cây nhị phân]] với bộ nhớ phụ O(1). Đệ quy và [[concepts/stack|ngăn xếp]] tốn O(h) chỉ để nhớ đường quay về nút cha sau khi xong cây con trái. Morris lấy đường về đó từ chính cây: nút phải nhất của cây con trái (nút liền trước trong [[concepts/in-order-traversal|trung thứ tự]]) luôn có con trỏ `right` rỗng, nên mình tạm trỏ nó về nút hiện tại. Sợi nối này được bắc ở lần đầu tới nút và gỡ ở lần thứ hai, nên khi xong, cây trở lại như cũ. Tổng thời gian vẫn O(n).

Ghi nút lúc gỡ nối cho trung thứ tự, ghi lúc bắc nối cho [[concepts/pre-order-traversal|tiền thứ tự]]. [[concepts/post-order-traversal|Hậu thứ tự]] thì chạy bản soi gương (đổi vai trái và phải) rồi đảo dãy. Cái giá là cây bị sửa trong lúc chạy: không dùng được khi luồng khác đang đọc cây, và không được thoát giữa chừng.

Đọc thêm ở các bài [[problems/binary-tree-inorder-traversal|Binary Tree Inorder Traversal]], [[problems/binary-tree-preorder-traversal|Binary Tree Preorder Traversal]], [[problems/binary-tree-postorder-traversal|Binary Tree Postorder Traversal]] và [[problems/validate-binary-search-tree|Validate Binary Search Tree]], thuộc [[posts/2026-11-25-neetcode-tree-recursion|ga 3: Đệ quy trên cây]].
