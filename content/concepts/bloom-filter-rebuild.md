---
title: "Bloom Filter Rebuild"
description: "Dựng lại Bloom filter từ các khóa đang được giữ để bỏ dấu vết khóa cũ."
tags: [caching, data-structures]
type: note
region: Vùng Cache
---

Với [[concepts/bloom-filter|Bloom filter]] thường, mình có thể dựng mảng mới từ tập khóa đang giữ để bỏ dấu vết các khóa đã nhả. Nếu hệ thống vẫn ghi, cần chụp một bản dữ liệu nhất quán, phát lại thay đổi và phối hợp lúc chuyển bản với đường ghi. Trong lúc dựng song song, hai mảng có thể cùng nằm trong RAM.

Đọc thêm trong bài [[posts/2026-12-02-bloom-filter-username|Kiểm tra tên trên form đăng ký 500 triệu username]].
