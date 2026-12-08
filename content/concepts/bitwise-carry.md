---
title: "Bitwise Carry"
description: "Cộng hai từ bằng XOR cho tổng tạm và AND dịch trái cho số nhớ."
tags: [algorithms, bits]
type: note
region: Vùng Thuật toán
---

Mình tính `a ^ b` để giữ tổng chưa có số nhớ và `(a & b) << 1` để dời các cột có hai bit 1 sang vị trí kế. Lặp đến khi vế số nhớ bằng 0. Trong một từ W bit, mỗi lượt đẩy bit 1 thấp nhất của số nhớ lên ít nhất một cột, nên có tối đa W lượt.

Đọc thêm trong bài [[posts/2026-12-01-neetcode-bit-manipulation|Thao tác bit]].

Trên mảng bit dài, vòng XOR/AND tốn tới n + 1 lượt khi số nhớ lan xa: [[problems/add-binary|Add Binary]].
