---
title: "Separate Chaining"
description: "Mỗi ô của bảng băm giữ một chuỗi các cặp khóa và giá trị, nên hai khóa đụng ô chỉ làm chuỗi dài thêm chứ không đè lên nhau."
tags: [algorithms, hashing]
type: note
region: Vùng Thuật toán
---

Mình từng nghĩ mỗi ô của bảng băm chỉ chứa được một khóa, nên [[concepts/hash-collision|va chạm]] là lỗi phải tránh bằng mọi giá. Với **nối chuỗi** (separate chaining), mỗi ô là đầu của một danh sách liên kết. Ghi một khóa: băm ra ô, đi dọc chuỗi tìm khóa đó, có thì ghi đè giá trị, không có thì chèn một nút vào đầu chuỗi. Đọc và xóa cũng đi dọc đúng một chuỗi. Xóa chỉ là nối nút đứng trước sang nút đứng sau, không để lại dấu gì.

Độ dài trung bình của một chuỗi bằng [[concepts/load-factor|load factor]] α = n / m (n khóa, m ô), nên mỗi thao tác tốn O(1 + α) nếu hàm băm rải đều. Hàm băm tồi dồn nhiều khóa vào vài ô thì chuỗi dài ra và thao tác thành O(n). `HashMap` của Java nối chuỗi, và đổi một chuỗi thành cây đỏ đen khi nó dài tới 8 nút (với bảng từ 64 ô trở lên) để giới hạn thiệt hại. Cách kia là [[concepts/open-addressing|địa chỉ mở]].

Đọc thêm trong bài [[posts/2026-12-09-neetcode-hash-table-design|Thiết kế bảng băm]] và [[problems/design-hashmap|Design HashMap]].
