---
title: "Bloom Filter"
description: "Mảng bit nhỏ trả lời \"chắc chắn không có\" hoặc \"có thể có\" cho một phần tử."
tags: ["caching", "data-structures"]
type: note
region: Vùng Cache
---

**Bloom filter** (1970) dùng `m` bit và `k` hàm băm; không có âm tính giả, dương tính giả xấp xỉ `(1 − e^(−kn/m))^k`. 1% cần khoảng 9,6 bit mỗi phần tử: 10.000 id tốn khoảng 12 KB. Kết quả “không có” chỉ nói về các phần tử đã được đưa vào bộ lọc. Muốn xóa, dùng [[concepts/counting-bloom-filter|Counting Bloom filter]] hoặc cuckoo filter. Redis 8 có sẵn `BF.ADD`, `BF.EXISTS`.

Đọc thêm trong bài [[posts/2026-11-22-caching-under-load|Cache dưới tải cao]].

Đọc thêm về [[posts/2026-12-02-bloom-filter-username|kiểm tra username ngay trên form đăng ký]].
