---
title: "Digit Decomposition"
description: "Tách số thập phân bằng thương và phần dư để xử lý từng chữ số."
tags: ["algorithms"]
type: note
region: Vùng Thuật toán
---

Mình lấy chữ số cuối bằng phần dư khi chia cho 10, rồi bỏ chữ số đó bằng thương lấy về phía 0. Với 274, một lượt lấy 4 và giữ lại 27. Khi cần giữ dấu như Reverse Integer, phần dư phải cùng dấu với số đang tách và vẫn phải thỏa `n = 10 × quotient + digit`.

Đọc thêm trong bài [[posts/2026-12-01-neetcode-arithmetic|Số học]].

Cơ số 26 không có chữ số 0: [[problems/excel-sheet-column-title|Excel Sheet Column Title]].
