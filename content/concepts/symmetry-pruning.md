---
title: "Symmetry Pruning"
description: "Khi một phép soi gương hay phép xoay biến lời giải thành lời giải, chỉ duyệt một phần không gian rồi suy ra phần còn lại."
tags: [algorithms, neetcode, backtracking]
type: note
region: Vùng Thuật toán
---

Nếu một phép biến đổi (soi gương, xoay) luôn biến lời giải thành lời giải và ghép cặp chúng một đối một, mình chỉ cần đếm một nửa rồi nhân đôi. Chỗ dễ sai là các lời giải **trùng với ảnh của chính nó**: chúng không có cặp, nên phải đếm riêng một lần. Ở bài N quân hậu, soi gương qua trục dọc ghép hậu hàng đầu ở cột c với cột n − 1 − c; khi n lẻ, cột giữa soi gương vẫn là chính nó. Dùng cả 8 phép đối xứng của bàn cờ thì không chia đều được cho 8, vì có lời giải trùng với ảnh xoay của nó.

Đọc thêm trong trang [[problems/n-queens-ii|N-Queens II]] và bài [[posts/2026-11-28-neetcode-permutations-search|MISC-02]].

Các giỏ rỗng giống hệt nhau, nên khi chia vật vào giỏ chỉ thử giỏ rỗng đầu tiên: [[concepts/empty-bucket-pruning|Empty Bucket Pruning]], trong [[posts/2026-12-11-neetcode-bucket-backtracking|ga 9: Quay lui chia nhóm]].
