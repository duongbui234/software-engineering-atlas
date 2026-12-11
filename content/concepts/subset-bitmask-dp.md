---
title: "Subset Bitmask DP"
description: "Lấy tập phần tử đã dùng, viết bằng một bitmask n bit, làm trạng thái DP: 2ⁿ trạng thái, mỗi trạng thái thử n phần tử, O(n · 2ⁿ)."
tags: [algorithms, neetcode, bitmask, dp]
type: note
region: Vùng Thuật toán
---

**DP trên tập con bằng bitmask** hợp khi n nhỏ (khoảng ≤ 20) và mọi thông tin cần nhớ suy ra được từ tập đã dùng. Trong bài chia k nhóm cùng tổng, đổ từng giỏ một cho tới khi đầy thì tải của giỏ đang đổ dở luôn bằng tổng các vật trong mask chia lấy dư cho `target`, nên `dp[mask]` chỉ cần ghi tải đó, hoặc −1 nếu không tới được. Từ mask tới được, thêm vật i chưa dùng khi tải cộng nó không vượt `target`; đáp án là `dp[2ⁿ − 1] == 0`. Khác với quay lui có cắt nhánh, thời gian của nó không phụ thuộc input. Xem thêm [[concepts/bitmask|Bitmask]].

Mình dùng nó cho [[problems/partition-to-k-equal-sum-subsets|Partition to K Equal Sum Subsets]] và [[problems/matchsticks-to-square|Matchsticks to Square]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-bucket-backtracking|ga 9: Quay lui chia nhóm]].
