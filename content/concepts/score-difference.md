---
title: "Score Difference"
description: "Trong trò chơi hai người chơi tối ưu, lưu hiệu điểm của người đang đi so với đối thủ thay vì điểm của từng người, để mỗi trạng thái chỉ cần một con số."
tags: [algorithms, neetcode, dynamic-programming, game-theory]
type: note
region: Vùng Thuật toán
---

**Hiệu điểm** là điểm của người đang đi trừ điểm của đối thủ trên phần trò chơi còn lại. Vì sau mỗi nước hai người đổi vai, giá trị một nước đi là phần mình lấy **trừ** hiệu điểm của đối thủ ở trạng thái mới: `diff[i] = max(taken − diff[i + k])`. Mình không cần biết đang là lượt ai, và không cần hai bảng cho hai người. Dấu của hiệu điểm ở trạng thái đầu cho biết ai thắng hay hòa.

Mình dùng nó cho [[problems/stone-game-iii|Stone Game III]] và [[problems/stone-game|Stone Game]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-game-dp|ga DP-08: DP trò chơi]].
