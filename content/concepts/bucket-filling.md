---
title: "Bucket Filling"
description: "Chia n vật vào k giỏ cùng mục tiêu bằng cách để từng vật lần lượt chọn một giỏ còn chỗ, đi sâu, rồi gỡ ra khi ngõ cụt."
tags: [algorithms, neetcode, backtracking]
type: note
region: Vùng Thuật toán
---

**Đổ vào giỏ** là khuôn quay lui cho bài chia nhóm: giữ k tải, vật thứ i thử từng giỏ mà `tải + vật ≤ target`, gọi đệ quy cho vật i + 1, thất bại thì gỡ ra. Hết vật mà không giỏ nào tràn thì mọi giỏ đều đầy, vì tổng là k · `target`. Cây có tới kⁿ lá, nên nó chỉ dùng được cùng các phép cắt nhánh: [[concepts/largest-first-ordering|xếp vật lớn trước]], [[concepts/empty-bucket-pruning|cắt nhánh giỏ rỗng]] và bỏ giỏ cùng tải. Cách đổ từng giỏ một cho tới khi đầy dẫn sang [[concepts/subset-bitmask-dp|DP trên tập con]].

Mình dùng nó cho [[problems/partition-to-k-equal-sum-subsets|Partition to K Equal Sum Subsets]] và [[problems/matchsticks-to-square|Matchsticks to Square]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-bucket-backtracking|ga 9: Quay lui chia nhóm]].
