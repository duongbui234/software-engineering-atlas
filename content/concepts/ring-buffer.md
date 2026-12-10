---
title: "Ring Buffer"
description: "Hàng đợi trên một mảng cố định k ô: phần tử đứng yên, chỉ số đầu hàng chạy vòng bằng phép chia lấy dư, mọi thao tác O(1)."
tags: [algorithms, neetcode, queue, design]
type: note
region: Vùng Thuật toán
---

**Bộ đệm vòng** (ring buffer, circular buffer) coi ô sau ô cuối là ô 0. Mình nhớ `head` (ô của đầu hàng) và `count` (số phần tử): thêm thì ghi vào ô `(head + count) % k`, lấy thì `head = (head + 1) % k`, cuối hàng ở ô `(head + count − 1) % k`. Không phần tử nào phải dời, nên mọi thao tác là O(1) tệ nhất. Bẫy kinh điển: chỉ nhớ `head` và `tail` thì hàng rỗng và hàng đầy đều có `head == tail`; phải giữ `count`, chừa trống một ô, hoặc thêm một cờ. `VecDeque` của Rust là một bộ đệm vòng tự nới.

Mình dùng nó cho [[problems/design-circular-queue|Design Circular Queue]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-stack-queue-design|ga 10: Thiết kế stack và queue]].
