---
title: "Smallest Prime Factor Sieve"
description: "Tính trước ước nguyên tố nhỏ nhất của mọi số tới V để phân tích một số ra thừa số nguyên tố trong O(log V)."
tags: [algorithms, math]
type: note
region: Vùng Thuật toán
---

Mình dùng sàng này khi phải phân tích rất nhiều số cùng nhỏ hơn một giới hạn V. Bảng `spf[x]` lưu ước nguyên tố nhỏ nhất của x: đi qua từng i từ 2, nếu `spf[i]` còn trống thì i là số nguyên tố, và mình ghi i vào mọi bội số của i chưa có giá trị. Việc dựng bảng tốn O(V log log V) thời gian và O(V) bộ nhớ.

Để phân tích v, lặp `p = spf[v]` rồi chia v cho p tới khi hết p. Mỗi lần chia ít nhất giảm v một nửa, nên chỉ cần O(log v) bước, thay vì thử chia tới √v.

Đọc thêm trong [[problems/greatest-common-divisor-traversal|Greatest Common Divisor Traversal]], nơi bảng này giúp gộp chỉ số theo thừa số nguyên tố trong [[posts/2026-11-27-neetcode-union-find|ga Union-Find]].

Nguồn [cp-algorithms: Linear Sieve](https://cp-algorithms.com/algebra/prime-sieve-linear.html).
