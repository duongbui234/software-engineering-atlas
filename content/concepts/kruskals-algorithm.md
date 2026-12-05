---
title: "Kruskal's Algorithm"
description: "Dựng cây khung nhỏ nhất bằng cách xét cạnh theo trọng số tăng dần và giữ cạnh nào nối hai nhóm đỉnh khác nhau."
tags: [algorithms, neetcode, graph, minimum-spanning-tree]
type: note
region: "Vùng Thuật toán"
---

**Kruskal** sắp mọi cạnh theo trọng số tăng dần rồi đi qua từng cạnh. Cạnh nào nối hai nhóm đỉnh khác nhau thì giữ lại và gộp hai nhóm bằng [[concepts/disjoint-set-union|Union-Find]]. Cạnh có hai đầu đã chung nhóm thì bỏ, vì nó tạo vòng. Sau n − 1 cạnh được giữ, mình có một [[concepts/minimum-spanning-tree|cây khung nhỏ nhất]], tốn O(m log m) thời gian cho phần sắp xếp. Khác với Prim mọc ra từ một cây, Kruskal nối nhiều mảnh cùng lúc.

Dừng sớm ngay khi hai đỉnh cần nối chung nhóm, cạnh vừa giữ cho giá của [[concepts/minimax-path|đường đi minimax]] giữa hai đỉnh đó. Chạy lại Kruskal khi bỏ hoặc ép một cạnh cho biết vai trò của cạnh đó khi có nhiều cây cùng giá.

Đọc thêm trong [[problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree|Find Critical and Pseudo-Critical Edges (LC 1489)]], [[problems/path-with-minimum-effort|Path With Minimum Effort (LC 1631)]] và [[posts/2026-11-27-neetcode-spanning-tree-itinerary|ga 6: Cây khung và hành trình]].
