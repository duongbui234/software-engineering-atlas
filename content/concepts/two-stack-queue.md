---
title: "Two-Stack Queue"
description: "Hàng đợi dựng từ hai ngăn xếp: phần tử mới vào inbox, chỉ khi outbox rỗng mới đổ cả inbox sang, nên mỗi thao tác là O(1) khấu hao."
tags: [algorithms, neetcode, stack, queue, design]
type: note
region: Vùng Thuật toán
---

**Hàng đợi hai ngăn xếp** giữ hai [[concepts/stack|ngăn xếp]]: `inbox` nhận mọi phần tử mới, `outbox` giữ phần tử theo thứ tự ra, đỉnh `outbox` là đầu hàng. Khi `pop` hay `peek` gặp `outbox` rỗng, mình đổ hết `inbox` sang; việc đổ làm đảo thứ tự, nên phần tử vào sớm nhất lên đỉnh. Mình từng nghĩ phải đổ qua rồi đổ về ở mỗi thao tác. Hóa ra chỉ đổ khi `outbox` rỗng là đủ, và đổ khi `outbox` còn hàng thì sai thứ tự. Mỗi phần tử bị dời đúng một lần, nên một lần `pop` có thể tốn O(n) nhưng n thao tác chỉ tốn O(n): [[concepts/amortized-o1|O(1) khấu hao]].

Mình dùng nó cho [[problems/implement-queue-using-stacks|Implement Queue using Stacks]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-stack-queue-design|ga 10: Thiết kế stack và queue]].
