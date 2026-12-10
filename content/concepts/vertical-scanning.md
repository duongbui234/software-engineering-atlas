---
title: "Vertical Scanning"
description: "Xếp các chuỗi thành hàng và đọc từng cột từ trái sang, dừng ở cột đầu tiên có chuỗi đã hết hoặc mang ký tự khác."
tags: [algorithms, neetcode, strings]
type: note
region: Vùng Thuật toán
---

**Quét dọc** tìm tiền tố chung dài nhất bằng cách so ký tự thứ c của mọi chuỗi với chuỗi đầu trước khi sang cột c + 1. Nó dừng ở vị trí khác nhau đầu tiên, hoặc khi chuỗi ngắn nhất hết ký tự, nên so không quá n × (độ dài chuỗi ngắn nhất) lần, tức O(S) với S là tổng số ký tự, và không cần bộ nhớ phụ. Điểm mạnh so với [[concepts/horizontal-scanning|quét ngang]] là chỗ sai được đọc sớm: 1000 chuỗi dài 1000 mà chuỗi cuối khác ngay ký tự đầu chỉ tốn 999 lần so, thay vì 998 001.

Mình dùng nó cho [[problems/longest-common-prefix|Longest Common Prefix]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-array-string-scans|ga 11: Quét mảng và chuỗi]].
