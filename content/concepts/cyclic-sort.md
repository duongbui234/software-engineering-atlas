---
title: "Cyclic Sort"
description: "Khi giá trị nằm trong một dải biết trước, dùng chính chỉ số làm chỗ đánh dấu: giá trị v thuộc về ô v − 1, và mỗi lần đổi chỗ đưa ít nhất một giá trị về đúng nhà."
tags: [algorithms, sorting]
type: note
region: Vùng Thuật toán
---

Mình từng nghĩ muốn biết "số nào có mặt" thì phải có một [[concepts/hash-set|hash set]] hay một [[concepts/counting-array|mảng đếm]] riêng. Khi mọi giá trị đáng quan tâm nằm trong `[1, n]` và mảng dài đúng n, chính mảng đầu vào đã là cái bảng đó: **giá trị v thuộc về ô v − 1**. Sắp xếp vòng (cyclic sort) đi qua từng ô i và, chừng nào `a[i]` còn nằm trong dải và nhà của nó `a[a[i] − 1]` chưa chứa đúng giá trị đó, thì đổi `a[i]` về nhà. Giá trị ngoài dải (số âm, 0, lớn hơn n) và bản trùng thì để yên.

Vòng `while` lồng trong `for` vẫn là O(n): mỗi lần đổi chỗ đặt ít nhất một giá trị vào đúng nhà, và giá trị đã ở nhà thì không bao giờ bị đổi đi nữa, nên tổng số lần đổi không quá n. Điều kiện dừng phải so **giá trị ở nhà** (`a[a[i] − 1] !== a[i]`), không so chỉ số (`a[i] − 1 !== i`); so chỉ số thì hai bản trùng đổi qua đổi lại mãi. Sau lượt đặt, ô đầu tiên có `a[i] ≠ i + 1` cho biết số dương nhỏ nhất bị thiếu.

Đọc thêm trong bài [[posts/2026-12-09-neetcode-in-place-sorting|Sắp xếp và đổi chỗ tại chỗ]] và [[problems/first-missing-positive|First Missing Positive]].
