---
title: "Boundary Shrinking"
description: "Thay vì đánh dấu ô đã thăm, giữ bốn biên trên/dưới/trái/phải; đi hết một cạnh thì co biên đó vào trong, và dừng khi biên trên vượt biên dưới hoặc biên trái vượt biên phải."
tags: [algorithms, neetcode, matrices]
type: note
region: Vùng Thuật toán
---

Mình từng nghĩ đi theo hình xoắn ốc cần một ma trận `visited` cùng cỡ để biết ô nào đã đi qua. Thật ra bốn biến `top, bottom, left, right` là đủ: đi hết hàng trên (từ `left` đến `right`) thì `top++`; đi hết cột phải (từ `top` mới đến `bottom`) thì `right--`; cứ thế xoay vòng trên/phải/dưới/trái, mỗi lần đi xong một cạnh thì co biên tương ứng vào. Vòng lặp dừng khi `top > bottom` hoặc `left > right` — bỏ sót điều kiện này là lý do ma trận chỉ có 1 hàng hoặc 1 cột bị đi lặp hoặc đọc ra ngoài biên.

Đọc thêm trong bài [[posts/2026-11-28-neetcode-matrices|MISC-06]].
