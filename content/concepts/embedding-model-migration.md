---
title: "Embedding Model Migration"
description: "Chuyển sang không gian embedding mới có bước kiểm tra và rollback."
tags: ["vector-database", "operations"]
type: note
region: Vùng Database
---

Mình dựng index mới, so truy vấn rồi chuyển encoder cùng index trong một cấu hình. Trong cửa sổ rollback, index cũ cần bắt kịp cập nhật và xóa.

Đọc thêm trong bài [[posts/2026-12-09-vector-production|Vận hành vector search khi dữ liệu và model thay đổi]].
