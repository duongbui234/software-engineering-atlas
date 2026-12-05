---
title: "Weighted Union-Find"
description: "DSU lưu thêm một số trên mỗi con trỏ cha, để biết quan hệ giữa hai phần tử cùng nhóm chứ không chỉ việc chúng cùng nhóm."
tags: [algorithms, neetcode, graph, union-find]
type: note
region: Vùng Thuật toán
---

Union-find có trọng số là [[concepts/disjoint-set-union|DSU]] mà mỗi con trỏ cha mang thêm một con số, ví dụ `ratio[x] = x / parent[x]`. Khi [[concepts/path-compression|nén đường]], mình phải gộp các con số trên đường đi (nhân tỉ số, hoặc cộng độ lệch) để `x` vẫn đúng khi trỏ thẳng lên gốc. Hai phần tử cùng gốc thì so được với nhau qua gốc chung: `c / d = (c / gốc) / (d / gốc)`.

Ví dụ trong bài [[problems/evaluate-division|Evaluate Division]], thuộc [[posts/2026-11-27-neetcode-union-find|ga Union-Find]].
