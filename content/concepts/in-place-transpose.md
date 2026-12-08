---
title: "In-Place Transpose"
description: "Lật ma trận vuông qua đường chéo bằng cách tráo a[i][j] với a[j][i] (chỉ nửa trên tam giác), không cần mảng phụ; xoay 90° chỉ còn thêm một bước đảo hàng hoặc đảo cột."
tags: [algorithms, neetcode, matrices]
type: note
region: Vùng Thuật toán
---

Mình từng nghĩ xoay ảnh 90° phải dựng hẳn một ma trận mới rồi gán `new[j][n-1-i] = old[i][j]`. Hoá ra có cách đỡ tốn bộ nhớ hơn: trước tiên lật ma trận qua đường chéo chính (transpose), chỉ cần tráo từng cặp `a[i][j]` và `a[j][i]` với `i < j` — nửa tam giác dưới không đụng tới, vì tráo cả hai chiều sẽ lật lại về chỗ cũ. Sau khi transpose, xoay 90° theo chiều kim đồng hồ chỉ còn là đảo ngược từng hàng; xoay ngược chiều kim đồng hồ thì đảo từng cột thay vì hàng. Tất cả làm trên chính mảng gốc, không cấp phát gì thêm.

Đọc thêm trong bài [[posts/2026-11-28-neetcode-matrices|MISC-06]].

Ma trận chữ nhật không tráo tại chỗ kiểu này được, xem [[problems/transpose-matrix|Transpose Matrix]].
