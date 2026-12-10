---
title: "Frequency Stacks"
description: "Mỗi tần suất f một ngăn xếp các phần tử theo thứ tự lúc chúng đạt tần suất f; lấy từ ngăn cao nhất là được phần tử xuất hiện nhiều nhất, hòa thì gần đỉnh nhất."
tags: [algorithms, neetcode, stack, design]
type: note
region: Vùng Thuật toán
---

**Ngăn xếp theo tần suất** dùng `freq[x]` (x đang xuất hiện mấy lần) và `groups[f]` (ngăn xếp các phần tử theo thứ tự đạt tần suất f). `push(x)` tăng `freq[x]` lên f rồi đặt x lên `groups[f]`, nên phần tử push ba lần có mặt ở ba ngăn. `pop()` lấy đỉnh `groups[maxFreq]` và giảm `freq`; ngăn đó rỗng thì `maxFreq` giảm đúng 1. Mình từng nghĩ phải gỡ phần tử khỏi các ngăn thấp hơn. Hóa ra bản sao ở ngăn thấp chính là thông tin đúng cho những lần pop sau, nên mọi thao tác là O(1). Khác với [[concepts/frequency-buckets|Frequency Buckets]] của LFU Cache, ở đây không có phần tử nào bị dời giữa các ngăn.

Mình dùng nó cho [[problems/maximum-frequency-stack|Maximum Frequency Stack]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-stack-queue-design|ga 10: Thiết kế stack và queue]].
