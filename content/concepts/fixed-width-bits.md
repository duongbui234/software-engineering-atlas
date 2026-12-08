---
title: "Fixed-Width Bits"
description: "Giữ một số cột bit cố định và chọn cách đọc mẫu bit theo kiểu có dấu hoặc không dấu."
tags: [algorithms, bits]
type: note
region: Vùng Thuật toán
---

Một từ 32 bit chứa đúng 32 vị trí. Mình phải tính cả các bit 0 ở đầu khi chuyển vị trí, như trong [[problems/reverse-bits|Reverse Bits]]. Mẫu `0x80000000` giữ nguyên khi đọc theo kiểu khác: nó mang giá trị 2³¹ khi đọc không dấu và −2³¹ theo kiểu bù hai có dấu.

Đọc thêm trong bài [[posts/2026-12-01-neetcode-bit-manipulation|Thao tác bit]].

Ở [[problems/minimum-array-end|Minimum Array End]], đáp án vượt 32 bit nên toán tử bit của `number` trong JavaScript cắt sai; phải dùng `BigInt`.
