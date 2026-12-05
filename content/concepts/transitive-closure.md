---
title: "Transitive Closure"
description: "Bảng cho biết đỉnh nào tới được đỉnh nào qua bất kỳ chuỗi cạnh nào, lập một lần để trả lời mọi câu hỏi \"u có dẫn tới v không\" trong O(1)."
tags: [algorithms, graph]
type: note
region: Vùng Thuật toán
---

**Bao đóng bắc cầu** của một đồ thị có hướng là quan hệ "tới được": `u` liên quan tới `v` khi có một chuỗi mũi tên từ `u` sang `v`, dài bao nhiêu cũng được. Lưu nó thành bảng `n × n` thì mỗi câu hỏi chỉ còn là một lần tra.

Mình biết hai cách lập bảng. Floyd–Warshall cho từng đỉnh lần lượt làm trạm trung chuyển, tốn O(n³) và chạy được cả khi đồ thị có vòng. Trên một [[concepts/directed-acyclic-graph|DAG]], cách thứ hai là đi theo [[concepts/topological-sort|thứ tự topo]] và cho mỗi đỉnh nhận lại tập của đỉnh đứng trước nó. Cách này tốn O(e·n), hoặc O(e·n/64) nếu lưu mỗi tập bằng [[concepts/bitmask|bitset]]. Bẫy hay gặp: đặt vòng trung chuyển `k` vào trong thay vì ngoài cùng.

Đọc thêm ở trang [[problems/course-schedule-iv|Course Schedule IV]] và bài [[posts/2026-11-26-neetcode-topological-sort|ga 3: Sắp xếp topo]].
