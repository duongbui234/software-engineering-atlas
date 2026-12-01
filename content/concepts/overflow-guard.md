---
title: "Overflow Guard"
description: "So với biên trước khi thực hiện phép tính trong kiểu số có độ rộng cố định."
tags: ["algorithms"]
type: note
region: Vùng Thuật toán
---

Mình biến điều kiện “kết quả còn vừa kiểu số” thành phép so sánh trên các toán hạng hiện có. Ví dụ, trước khi tính `r × 10 + digit` ở Reverse Integer, so `r` với hai cận ±214748364. Khi bằng một cận, kiểm tiếp chữ số so với 7 ở biên dương hoặc −8 ở biên âm.

Đọc thêm trong bài [[posts/2026-12-01-neetcode-arithmetic|Số học]].
