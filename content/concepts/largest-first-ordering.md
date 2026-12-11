---
title: "Largest-First Ordering"
description: "Sắp vật giảm dần trước khi quay lui chia nhóm, để vật khó đặt nhất được thử gần gốc và ngõ cụt lộ ra sớm."
tags: [algorithms, neetcode, backtracking]
type: note
region: Vùng Thuật toán
---

**Xếp vật lớn trước** không đổi đáp án, chỉ đổi thứ tự thử. Vật lớn có ít giỏ nhận nổi, nên đặt chúng ở những tầng đầu làm cây hẹp ngay từ gốc; vật nhỏ linh hoạt thì để cuối lấp chỗ trống. Đặt vật nhỏ trước thì cây phình ra ở trên và lỗi chỉ lộ ra ở tầng sâu. Trên một input 12 số không chia được thành 4 nhóm, chỉ riêng việc sắp xếp đưa số nút từ 447 777 xuống 18 713. Trong JavaScript, nhớ truyền hàm so sánh: `sort()` mặc định so theo chuỗi.

Mình dùng nó cho [[problems/partition-to-k-equal-sum-subsets|Partition to K Equal Sum Subsets]] và [[problems/matchsticks-to-square|Matchsticks to Square]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-bucket-backtracking|ga 9: Quay lui chia nhóm]].
