---
title: "Quadtree"
description: "Cây mà mỗi nút trong có đúng bốn con, ứng với bốn góc phần tư của một vùng vuông; vùng đồng nhất thành lá."
tags: [algorithms, tree, data-structures]
type: note
region: Vùng Thuật toán
---

**Cây tứ phân** chia một vùng vuông theo hai đường giữa thành bốn góc phần tư: trên trái, trên phải, dưới trái, dưới phải. Vùng nào đồng nhất thì dừng lại thành lá; vùng nào còn lẫn lộn thì chia tiếp. Nhờ vậy, một ảnh có mảng lớn cùng màu được lưu bằng ít nút hơn nhiều so với số điểm ảnh. Cùng ý đó dùng để chia không gian trong bản đồ và trò chơi, khi cần tìm nhanh những vật ở gần một điểm.

Bài [[problems/construct-quad-tree|Construct Quad Tree]] dựng nó từ lưới 0/1, kiểm vùng đồng nhất bằng [[concepts/prefix-sum|tổng tiền tố]] 2D hoặc gộp bốn lá từ dưới lên.

Đọc thêm trong bài [[posts/2026-11-26-neetcode-tree-reconstruction|ga 6: Dựng và mã hóa cây]].
