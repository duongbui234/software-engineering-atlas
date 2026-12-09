---
title: "Vector Query Plan"
description: "Cây thực thi cho thấy cách truy vấn vector tìm, lọc và giới hạn ứng viên."
tags: ["vector-database", "pgvector"]
type: note
region: Vùng Database
---

Mình đọc EXPLAIN để biết PostgreSQL dùng vector index hay chấm exact. Operator, operator class, thứ tự và LIMIT ảnh hưởng việc planner có thể chọn index.

Đọc thêm trong bài [[posts/2026-12-09-vector-pgvector-filters|Vì sao pgvector có thể trả thiếu hàng sau lọc]].
