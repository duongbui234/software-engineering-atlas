---
title: "Subtractive Notation"
description: "Quy ước của chữ số La Mã: ký hiệu nhỏ đứng ngay trước ký hiệu lớn hơn thì bị trừ, nên 4 viết là IV thay vì IIII."
tags: [algorithms, math]
type: note
region: Vùng Thuật toán
---

Chữ số La Mã không đếm theo vị trí: X luôn là 10 dù đứng ở đâu. Phần lớn chuỗi chỉ là tổng các ký hiệu, xếp từ lớn tới nhỏ. **Ký hiệu trừ** là ngoại lệ duy nhất: một ký hiệu nhỏ đứng ngay trước một ký hiệu lớn hơn thì bị trừ. Dạng chuẩn chỉ cho sáu cặp như vậy: IV (4), IX (9), XL (40), XC (90), CD (400), CM (900). Vì mọi chỗ "nhỏ rồi lớn" trong dạng chuẩn đều là một cặp trừ, máy đọc chỉ cần so mỗi ký hiệu với ký hiệu ngay sau: nhỏ hơn thì trừ, còn lại thì cộng. Phép so đó tin rằng đầu vào đúng dạng chuẩn; nó đọc `IM` thành 999 dù 999 được viết là `CMXCIX`.

Đọc thêm trong bài [[problems/roman-to-integer|Roman to Integer]].
