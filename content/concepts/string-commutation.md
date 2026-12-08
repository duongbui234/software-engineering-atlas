---
title: "String Commutation"
description: "Hai chuỗi giao hoán (s + t == t + s) khi và chỉ khi cả hai là cùng một chuỗi gốc lặp lại."
tags: [algorithms, string]
type: note
region: Vùng Thuật toán
---

Hai chuỗi **giao hoán** khi ghép theo hai chiều cho cùng kết quả: `s + t == t + s`. Điều này đúng khi và chỉ khi có một chuỗi gốc w sao cho s và t đều là w lặp lại. Chiều thuận dễ thấy: `w^a + w^b` và `w^b + w^a` đều là `w^(a + b)`. Chiều ngược chạy như [[concepts/euclidean-algorithm|thuật toán Euclid]]: nếu `len(s) ≥ len(t)` thì t là tiền tố của s, viết `s = t + r` thì `r + t == t + r`, và cặp `(r, t)` ngắn hơn nhưng vẫn giao hoán. Lặp tới khi một chuỗi rỗng, chuỗi còn lại là gốc chung.

Hệ quả: ước chung dài nhất của hai chuỗi giao hoán là tiền tố dài `gcd(len(s), len(t))`. Kiểm tra giao hoán tốn O(m + n) cho một lần ghép và một lần so.

Đọc thêm trong bài [[problems/greatest-common-divisor-of-strings|Greatest Common Divisor of Strings]] và [[posts/2026-12-01-neetcode-arithmetic|Số học]].

Nguồn: M. Lothaire, *Combinatorics on Words* (1983), chương 1, phần về hai từ giao hoán.
