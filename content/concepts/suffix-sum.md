---
title: "Suffix Sum"
description: "Tổng các phần tử từ vị trí i tới cuối mảng; biết tổng phần còn lại thì biết phần của mình từ phần của đối thủ."
tags: [algorithms, neetcode, arrays]
type: note
region: Vùng Thuật toán
---

**Tổng hậu tố** `suffix[i]` là tổng từ vị trí i tới hết, tính một lần từ cuối mảng về: `suffix[i] = suffix[i + 1] + a[i]`. Nó là bản soi gương của [[concepts/prefix-sum|tổng tiền tố]]. Trong trò chơi lấy đá từ đầu dãy, phần còn lại luôn là một hậu tố, nên điểm tốt nhất của người đang đi bằng `suffix[i]` trừ điểm tốt nhất đối thủ lấy được trên phần sau, không cần bảng riêng cho từng người.

Mình dùng nó cho [[problems/stone-game-ii|Stone Game II]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-game-dp|ga DP-08: DP trò chơi]].
