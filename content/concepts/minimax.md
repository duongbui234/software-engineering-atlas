---
title: "Minimax"
description: "Giải trò chơi hai người bằng cách giả định cả hai chơi tối ưu: một bên tối đa, bên kia tối thiểu cùng một con số."
tags: [algorithms, neetcode, game-theory]
type: note
region: Vùng Thuật toán
---

**Minimax** tính giá trị một trạng thái bằng cách thử mọi nước: tới lượt mình thì lấy giá trị lớn nhất, tới lượt đối thủ thì lấy giá trị nhỏ nhất, tính theo điểm của mình. Khi tổng điểm của hai người không đổi, tính theo người đang đi sẽ gộp max và min làm một (cách viết negamax), và đó chính là [[concepts/score-difference|hiệu điểm]]. Minimax trơn đi lại cùng một trạng thái rất nhiều lần; nhớ kết quả theo trạng thái biến nó thành quy hoạch động. Khác với [[concepts/minimax-path|đường đi minimax]], là bài tìm đường chứ không phải trò chơi.

Mình dùng nó cho [[problems/stone-game|Stone Game]], [[problems/stone-game-ii|Stone Game II]] và [[problems/stone-game-iii|Stone Game III]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-game-dp|ga DP-08: DP trò chơi]].
