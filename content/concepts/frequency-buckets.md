---
title: "Frequency Buckets"
description: "Gom các phần tử cùng tần suất vào một ngăn riêng, để phần tử ít dùng nhất luôn nằm ở ngăn nhỏ nhất."
tags: [algorithms, data-structures, caching]
type: note
region: Vùng Thuật toán
---

**Ngăn tần suất** là cách giữ nhiều phần tử theo số lần dùng mà không phải sắp xếp lại. Mỗi tần suất f có một [[concepts/doubly-linked-list|danh sách hai chiều]] chứa mọi phần tử có tần suất f. Một biến `minFreq` nhớ ngăn nhỏ nhất đang có phần tử. Dùng một phần tử thì gỡ nó khỏi ngăn f và gắn vào đầu ngăn f + 1, đều trong O(1). Trong một ngăn, thứ tự từ đầu tới cuối là thứ tự từ mới tới cũ, nên hòa tần suất thì phần tử cuối ngăn là phần tử lâu chưa dùng nhất.

Mình dùng nó cho [[problems/lfu-cache|LFU Cache]], nơi cần đẩy ra key ít dùng nhất trong O(1). Xem thêm [[concepts/lru-va-lfu|LRU và LFU]].

Đọc thêm trong bài [[posts/2026-11-24-neetcode-advanced-linked-list|ga 2: Danh sách liên kết nâng cao]].

Một biến thể không dời phần tử giữa các ngăn: [[concepts/frequency-stacks|Frequency Stacks]], trong [[posts/2026-12-11-neetcode-stack-queue-design|ga 10: Thiết kế stack và queue]].
