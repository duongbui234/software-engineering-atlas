---
title: "Empty Bucket Pruning"
description: "Các giỏ rỗng giống hệt nhau, nên một vật chỉ cần thử giỏ rỗng đầu tiên; thất bại ở đó thì thất bại ở mọi giỏ rỗng khác."
tags: [algorithms, neetcode, backtracking]
type: note
region: Vùng Thuật toán
---

**Cắt nhánh giỏ rỗng** là một dạng [[concepts/symmetry-pruning|cắt nhánh đối xứng]]. Đặt vật x vào giỏ rỗng 1 hay giỏ rỗng 2 cho ra hai cây con chỉ khác tên giỏ, nên khi x vừa thất bại trong một giỏ rỗng, vòng lặp `break` luôn. Nhờ đó giỏ có đồ luôn nằm liền nhau ở đầu mảng, và mọi giỏ sau giỏ rỗng đầu tiên cũng rỗng. Mở rộng ra: hai giỏ đang cùng tải thì cũng chỉ thử giỏ đầu. Trên một input 12 số không chia được thành 4 nhóm, nó đưa số nút từ 18 713 xuống 782.

Mình dùng nó cho [[problems/partition-to-k-equal-sum-subsets|Partition to K Equal Sum Subsets]] và [[problems/matchsticks-to-square|Matchsticks to Square]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-bucket-backtracking|ga 9: Quay lui chia nhóm]].
