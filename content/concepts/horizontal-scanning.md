---
title: "Horizontal Scanning"
description: "Lấy chuỗi đầu làm tiền tố ứng viên, rồi thu hẹp nó với từng chuỗi lần lượt cho tới khi hết chuỗi hoặc tiền tố rỗng."
tags: [algorithms, neetcode, strings]
type: note
region: Vùng Thuật toán
---

**Quét ngang** giữ một tiền tố ứng viên, ban đầu là cả chuỗi đầu. Với mỗi chuỗi tiếp theo, mình so từ trái sang tới chỗ khác nhau đầu tiên và cắt tiền tố còn lại đúng đến đó; tiền tố rỗng thì dừng. Tệ nhất nó cũng là O(S), nhưng nó đọc từng chuỗi trọn vẹn trước khi nhìn chuỗi sau, nên một chuỗi khác biệt nằm cuối danh sách được phát hiện muộn: 998 001 lần so ở ví dụ mà [[concepts/vertical-scanning|quét dọc]] chỉ cần 999. Giữ độ dài tiền tố bằng một số nguyên thay vì cắt chuỗi mỗi vòng để khỏi chép thừa.

Mình dùng nó cho [[problems/longest-common-prefix|Longest Common Prefix]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-array-string-scans|ga 11: Quét mảng và chuỗi]].
