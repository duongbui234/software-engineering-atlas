---
title: "Unique Constraint"
description: "Ràng buộc ở database để một khóa như username chỉ xuất hiện một lần."
tags: [database, system-design]
type: note
region: Vùng Database
---

Hai người có thể cùng thấy một username còn trống rồi bấm đăng ký cùng lúc. Với **UNIQUE** trên khóa username đã chuẩn hóa, database chỉ chấp nhận một lần ghi lấy tên đó. Lần kiểm tra trong form cho biết tình trạng tại thời điểm tra.

Đọc thêm trong bài [[posts/2026-12-02-bloom-filter-username|Kiểm tra tên trên form đăng ký 500 triệu username]].
