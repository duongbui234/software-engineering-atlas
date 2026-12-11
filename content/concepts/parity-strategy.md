---
title: "Parity Strategy"
description: "Khi lấy ở hai đầu một dãy có số phần tử chẵn, người đi trước luôn giữ được toàn bộ phần tử chỉ số chẵn hoặc toàn bộ chỉ số lẻ."
tags: [algorithms, neetcode, game-theory]
type: note
region: Vùng Thuật toán
---

**Chiến lược chẵn lẻ** tô các phần tử xen kẽ hai màu theo chỉ số. Khi số phần tử còn lại là chẵn, hai đầu dãy khác màu nên người đi trước chọn được màu; sau nước đó, hai đầu cùng màu kia, nên đối thủ buộc phải lấy màu kia. Vậy người đi trước gom được trọn một màu tùy chọn. Nếu tổng hai màu khác nhau, người đi trước luôn thắng. Lý lẽ này chỉ nói ai thắng, không nói cách nhau bao nhiêu điểm; muốn biết số điểm vẫn cần [[concepts/interval-dp|DP khoảng]].

Mình dùng nó cho [[problems/stone-game|Stone Game]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-game-dp|ga DP-08: DP trò chơi]].
