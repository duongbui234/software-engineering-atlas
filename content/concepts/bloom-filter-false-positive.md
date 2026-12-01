---
title: "Bloom Filter False Positive"
description: "Một tên chưa được thêm vẫn có thể trỏ toàn vào những ô đã bật."
tags: [caching, data-structures]
type: note
region: Vùng Cache
---

Khi tất cả vị trí của một tên đều bật vì các tên khác đã đánh dấu chúng, [[concepts/bloom-filter|Bloom filter]] trả “có thể có”. Nếu tên đó thực ra chưa từng được thêm, đây là **false positive**. Tỷ lệ này áp dụng cho các tên chưa từng được thêm. API vẫn đọc DB để xác nhận.

Đọc thêm trong bài [[posts/2026-12-02-bloom-filter-username|Kiểm tra tên trên form đăng ký 500 triệu username]].
