---
title: "Queue Rotation"
description: "Dựng ngăn xếp từ một hàng đợi: sau mỗi lần thêm, lấy n − 1 phần tử ở đầu ra rồi thêm lại vào cuối, để phần tử mới lên đầu hàng."
tags: [algorithms, neetcode, stack, queue, design]
type: note
region: Vùng Thuật toán
---

**Xoay hàng đợi** giữ bất biến "đầu hàng là đỉnh ngăn xếp" chỉ bằng các thao tác của hàng đợi. Thêm x vào cuối, rồi lặp n − 1 lần: lấy phần tử ở đầu, thêm lại vào cuối. Cả hàng quay một vòng, x lên đầu, các phần tử khác giữ thứ tự cũ. `push` tốn O(n), `pop` và `top` là O(1); hoặc làm ngược lại, `push` O(1) và `pop` xoay để lấy phần tử cuối. Khác với [[concepts/two-stack-queue|hàng đợi hai ngăn xếp]], chiều này không có mẹo khấu hao: đi qua hàng đợi giữ nguyên thứ tự chứ không đảo, nên một vòng xoay không để lại gì có ích cho lần sau.

Mình dùng nó cho [[problems/implement-stack-using-queues|Implement Stack using Queues]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-stack-queue-design|ga 10: Thiết kế stack và queue]].
