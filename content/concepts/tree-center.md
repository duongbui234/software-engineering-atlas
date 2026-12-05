---
title: "Tree Center"
description: "Một hoặc hai đỉnh ở giữa đường kính của cây; chọn chúng làm gốc thì cây có chiều cao nhỏ nhất."
tags: [algorithms, graph, tree]
type: note
region: Vùng Thuật toán
---

**Tâm của cây** là đỉnh có khoảng cách xa nhất tới mọi đỉnh khác là nhỏ nhất. Chọn nó làm gốc thì cây thấp nhất. Một cây luôn có một tâm hoặc hai tâm kề nhau: đó là đỉnh giữa (hoặc hai đỉnh giữa) của đường kính, và chiều cao nhỏ nhất là ⌈d/2⌉ với `d` là số cạnh của đường kính.

Có hai cách tìm tâm trong O(n). Cách thứ nhất là bóc lá từng lớp cho tới khi còn 1 hoặc 2 đỉnh, chính là thuật toán Kahn của [[concepts/topological-sort|sắp xếp topo]] với "bậc bằng 1" thay cho "bậc vào bằng 0". Cách thứ hai là chạy hai lượt [[concepts/breadth-first-search|BFS]] để tìm đường kính rồi lấy phần giữa. Bẫy hay gặp: dừng khi lớp lá có ≤ 2 đỉnh thay vì khi số đỉnh còn lại ≤ 2.

Đọc thêm ở trang [[problems/minimum-height-trees|Minimum Height Trees]] và bài [[posts/2026-11-26-neetcode-topological-sort|ga 3: Sắp xếp topo]].
