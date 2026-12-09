---
title: "Embedding Freshness"
description: "Thời gian từ lúc đổi dữ liệu nguồn đến lúc truy hồi thấy thay đổi."
tags: ["vector-database", "operations"]
type: note
region: Vùng Database
---

Mình gắn revision cho mỗi lần sửa hoặc xóa để đối chiếu với nguồn. Khi worker chạy lại, revision cũ bị từ chối kể cả khi bản mới nhất là tombstone.

Đọc thêm trong bài [[posts/2026-12-09-vector-production|Vận hành vector search khi dữ liệu và model thay đổi]].
