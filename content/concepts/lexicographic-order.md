---
title: "Lexicographic Order"
description: "Cách so hai từ như trong từ điển: chữ khác nhau đầu tiên quyết định, và nếu một từ hết trước thì từ đó đứng trước."
tags: [algorithms, string]
type: note
region: Vùng Thuật toán
---

**Thứ tự từ điển** so hai từ bằng cách đi từ trái sang phải tới vị trí đầu tiên hai từ khác nhau; chữ nào nhỏ hơn theo bảng chữ thì từ đó nhỏ hơn. Nếu một từ hết chữ trước khi gặp chỗ khác nhau, từ ngắn hơn (tiền tố) đứng trước: `app` < `apple`.

Thứ tự này bắc cầu, nên muốn kiểm một danh sách đã xếp chỉ cần so từng cặp kề nhau. [[problems/verifying-an-alien-dictionary|Verifying an Alien Dictionary]] dùng đúng điều đó với một bảng chữ lạ, còn [[problems/alien-dictionary|Alien Dictionary]] đi ngược lại: từ một danh sách đã xếp, rút ra bảng chữ.

Đọc thêm trong bài [[posts/2026-11-26-neetcode-topological-sort|ga 3: Sắp xếp topo]].
