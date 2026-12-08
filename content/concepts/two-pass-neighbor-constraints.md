---
title: "Two-Pass Neighbor Constraints"
description: "Khi mỗi phần tử bị ràng buộc với hàng xóm trái và hàng xóm phải, lo luật bên trái bằng một lượt xuôi, luật bên phải bằng một lượt ngược, rồi lấy max."
tags: [algorithms, neetcode, greedy]
type: note
region: Vùng Thuật toán
---

Một luật kiểu "lớn hơn hàng xóm thì phải nhiều hơn hàng xóm" kéo theo cả chuỗi phía trước lẫn phía sau, nên một lượt quét không đủ. Tách luật làm hai: lượt trái → phải chỉ nhìn hàng xóm trái và ghi mức tối thiểu `left[i]`; lượt phải → trái chỉ nhìn hàng xóm phải và ghi `right[i]`. Mỗi con số là một cận dưới mà mọi đáp án đúng phải đạt, và `max(left[i], right[i])` lại thỏa cả hai luật, nên tổng là nhỏ nhất. O(n) thời gian; với ràng buộc dạng dốc có thể thu về O(1) bộ nhớ bằng cách đếm độ dài dốc lên, dốc xuống. Cùng dáng hai lượt với [[concepts/prefix-and-suffix-products|Prefix and Suffix Products]].

Đọc thêm trong bài [[problems/candy|Candy]], thuộc [[posts/2026-11-28-neetcode-greedy-grouping|ga MISC-04]].
