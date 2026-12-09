---
title: "Row-Level Security"
description: "Chính sách database giới hạn quyền theo từng hàng."
tags: ["vector-database", "pgvector"]
type: note
region: Vùng Database
---

Trong PostgreSQL mình kiểm policy dưới role thực của ứng dụng vì chủ bảng thường được miễn và role BYPASSRLS có thể bỏ qua. RLS quản lý phạm vi đọc, còn index đưa ứng viên tới executor.

Đọc thêm trong bài [[posts/2026-12-09-vector-pgvector-filters|Vì sao pgvector có thể trả thiếu hàng sau lọc]].
