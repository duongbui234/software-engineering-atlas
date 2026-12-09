---
title: "Euclidean Algorithm"
description: "Tìm ước chung lớn nhất bằng cách thay hai số bằng số chia và phần dư đến khi phần dư bằng 0."
tags: ["algorithms", "math"]
type: note
region: Vùng Thuật toán
---

**Thuật toán Euclid** tìm ước chung lớn nhất của hai số nguyên dương. Mỗi bước thay cặp `(a, b)` bằng `(b, a % b)` cho tới khi b bằng 0. Kết quả là a. Ví dụ `(20, 12) → (12, 8) → (8, 4) → (4, 0)` cho GCD bằng 4.

Nếu `a = q × b + r`, một số chia cả a và b khi và chỉ khi nó chia cả b và r. Bởi vậy phép thay giữ nguyên tập ước chung. Phần dư nhỏ hơn số chia, nên cuối cùng vòng lặp dừng. Trong nhiều nhất hai bước số chia giảm ít nhất một nửa, nên với hai số không vượt quá V, thuật toán mất O(1 + log V) bước và O(1) bộ nhớ phụ.

Đọc thêm trong bài [[posts/2026-11-24-neetcode-linked-list|Con trỏ trên danh sách liên kết]] [[problems/insert-greatest-common-divisors-in-linked-list|Insert Greatest Common Divisors in Linked List]] và [[problems/greatest-common-divisor-of-strings|Greatest Common Divisor of Strings]].

Nguồn [Euclid, Elements, quyển VII, mệnh đề 2](https://mathcs.clarku.edu/~djoyce/java/elements/bookVII/propVII2.html).

Xoay mảng bằng cách đi theo vòng cần đúng gcd(n, k) vòng: [[problems/rotate-array|Rotate Array]].
