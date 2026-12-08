---
title: "Bijective Numeration"
description: "Hệ đếm không có chữ số 0: chữ số chạy từ 1 tới k, nên khi tách số phải trừ 1 trước mỗi lần lấy dư."
tags: [algorithms, math]
type: note
region: Vùng Thuật toán
---

**Hệ đếm không có chữ số 0** (bijective base-k) viết mỗi số dương bằng các chữ số từ 1 tới k thay vì từ 0 tới k − 1. Tên cột Excel là hệ cơ số 26 kiểu này: A là 1, Z là 26, sau Z là AA. Mỗi số dương có đúng một cách viết, và mỗi cách viết ứng với đúng một số, nên không có chuyện "số 0 ở đầu" như hệ thường.

Khi tách số thành chữ số, viết `n = k·q + d` với d trong 1..k. Phép `n % k` không cho d, vì nó cho 0 khi d = k. Trừ 1 trước: `n − 1 = k·q + (d − 1)`, nên `(n − 1) % k` là `d − 1` và `(n − 1) / k` là q. Chiều ngược giữ nguyên dạng quen thuộc: đọc từ trái sang, `n = n·k + d`. Có k^L chuỗi dài đúng L, nên mọi chuỗi ngắn hơn đứng trước mọi chuỗi dài L.

Đọc thêm trong bài [[problems/excel-sheet-column-title|Excel Sheet Column Title]] và [[posts/2026-12-01-neetcode-arithmetic|Số học]].

Nguồn [Wikipedia: Bijective numeration](https://en.wikipedia.org/wiki/Bijective_numeration).
