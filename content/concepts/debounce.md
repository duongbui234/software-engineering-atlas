---
title: "Debounce"
description: "Đợi người dùng ngừng nhập một nhịp rồi mới gửi lượt kiểm tra."
tags: [caching, system-design]
type: note
region: Vùng API
---

Mỗi lần mình gõ thêm một ký tự, **debounce** đặt lại đồng hồ chờ. Khi mình dừng đủ lâu, form gửi giá trị mới nhất. Hàng nghìn người cùng dừng gõ vẫn có thể gửi hàng nghìn lượt kiểm tra.

Đọc thêm trong bài [[posts/2026-12-02-bloom-filter-username|Kiểm tra tên trên form đăng ký 500 triệu username]].
