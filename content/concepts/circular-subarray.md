---
title: "Circular Subarray"
description: "Đoạn liền trên mảng vòng: hoặc nằm gọn trong mảng, hoặc là phần bù của một đoạn liền ở giữa, nên tổng lớn nhất của nó là tổng cả mảng trừ đoạn nhỏ nhất."
tags: [algorithms, neetcode, greedy]
type: note
region: Vùng Thuật toán
---

Trên mảng vòng, phần tử sau `nums[n − 1]` là `nums[0]`. Một đoạn liền dài tối đa n hoặc không đi qua mép, hoặc đi qua mép và gồm một hậu tố nối với một tiền tố. Ở dạng thứ hai, những phần tử bị bỏ ra tạo thành một đoạn liền ở giữa, nên tổng đoạn vòng bằng `total` trừ tổng đoạn bị bỏ. Muốn đoạn vòng lớn nhất thì tìm đoạn liền nhỏ nhất, bằng [[concepts/kadane-algorithm|Kadane]] với `min` thay cho `max`. Bẫy: khi mọi số đều âm, đoạn bị bỏ là cả mảng, và phần còn lại là đoạn rỗng.

Mình dùng nó trong [[problems/maximum-sum-circular-subarray|Maximum Sum Circular Subarray]]. Đọc thêm trong bài [[posts/2026-11-28-neetcode-greedy-array|MISC-03]].
