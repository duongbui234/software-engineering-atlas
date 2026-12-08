---
title: "Clear Lowest Set Bit"
description: "Dùng AND với số liền trước để xóa đúng bit 1 thấp nhất của một số dương."
tags: [algorithms, bits]
type: note
region: Vùng Thuật toán
---

Với số dương `x`, khi lấy `x - 1` thì bit 1 thấp nhất thành 0 và các bit 0 sau nó thành 1. AND với `x` giữ nguyên phần bên trái và đưa toàn bộ phần từ bit 1 thấp nhất sang phải về 0. Mình có thể lặp phép này để đếm đúng số bit 1, như trong [[problems/number-of-1-bits|Number of 1 Bits]].

Đọc thêm trong bài [[posts/2026-12-01-neetcode-bit-manipulation|Thao tác bit]].

Bài [[problems/bitwise-and-of-numbers-range|Bitwise AND of Numbers Range]] lặp phép này trên `right` để rút về tiền tố bit chung.
