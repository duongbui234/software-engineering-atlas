---
title: "Open Addressing"
description: "Mọi khóa nằm ngay trong mảng ô của bảng băm; ô đã có người thì dò sang ô khác theo một quy tắc cố định cho tới khi gặp ô trống."
tags: [algorithms, hashing]
type: note
region: Vùng Thuật toán
---

**Địa chỉ mở** (open addressing) không có chuỗi nào: bảng chỉ là một mảng ô, mỗi ô giữ tối đa một khóa. Khóa băm ra ô i mà ô đó đã có khóa khác thì thử ô kế theo một **dãy dò** cố định. Dò tuyến tính (linear probing) thử i + 1, i + 2, … rồi quay vòng về đầu mảng. Tìm kiếm đi theo đúng dãy đó và dừng khi gặp khóa cần tìm, hoặc gặp một ô **chưa từng dùng**: khóa mà có mặt thì đã phải nằm trước ô đó.

Vì dừng ở ô trống, bảng phải luôn còn ô trống, nên [[concepts/load-factor|load factor]] phải giữ thấp hơn hẳn 1. Dò tuyến tính làm các khóa dồn thành cụm liền nhau; theo phân tích của Knuth, một lần tìm hụt tốn khoảng ½(1 + 1/(1 − α)²) lần dò, tức 2,5 lần ở α = 0,5 nhưng 50,5 lần ở α = 0,9. Bù lại, các ô nằm liền nhau trong bộ nhớ nên dò rất hợp với cache. Xóa không được ghi lại "trống", vì sẽ cắt đứt dãy dò của khóa phía sau; xem [[concepts/tombstone-deletion|xóa bằng bia mộ]]. `dict` của CPython dùng địa chỉ mở với một dãy dò nhảy cóc thay vì tuyến tính. Cách kia là [[concepts/separate-chaining|nối chuỗi]].

Đọc thêm trong bài [[posts/2026-12-09-neetcode-hash-table-design|Thiết kế bảng băm]] và [[problems/design-hashset|Design HashSet]].
