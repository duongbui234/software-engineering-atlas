---
title: "Index Search Budget"
description: "Tham số giới hạn phần index được tìm lúc truy vấn."
tags: ["vector-database", "ann"]
type: note
region: Vùng Database
---

Mình tăng ef_search của HNSW hoặc probes của IVFFlat để có cơ hội gặp thêm hàng gần. Mức tăng có thể làm query tốn hơn, nên mình đo latency và recall cùng lúc.

Đọc thêm trong bài [[posts/2026-12-09-vector-ann-indexes|HNSW và IVFFlat chọn ứng viên như thế nào]].
