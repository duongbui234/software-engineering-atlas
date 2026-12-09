---
title: "Iterative Index Scan"
description: "Đọc thêm ứng viên khi lượt đầu để lại quá ít hàng hợp lệ."
tags: ["vector-database", "pgvector"]
type: note
region: Vùng Database
---

Khi filter loại nhiều ứng viên, pgvector có thể quét tiếp trong giới hạn công việc và bộ nhớ. Kết quả vẫn là của ANN, kể cả ở chế độ strict order.

Đọc thêm trong bài [[posts/2026-12-09-vector-pgvector-filters|Vì sao pgvector có thể trả thiếu hàng sau lọc]].
