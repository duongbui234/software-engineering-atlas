---
title: "Counting Bloom Filter"
description: "Thay bit bằng bộ đếm để có thể bỏ phần đóng góp của khóa đã xóa."
tags: [caching, data-structures]
type: note
region: Vùng Cache
---

**Counting Bloom filter** thay mỗi bit bằng bộ đếm. Thêm khóa làm bộ đếm tăng và xóa khóa đã thêm làm chúng giảm. Khi một ô còn dương, nó vẫn có thể đang được khóa khác dùng chung. Bộ đếm 4 bit đóng gói tốn gấp bốn lần mảng bit cùng số ô và cần xử lý tràn hoặc sự kiện lặp.

Đọc thêm trong bài [[posts/2026-12-02-bloom-filter-username|Kiểm tra tên trên form đăng ký 500 triệu username]].
