---
title: "Load Factor"
description: "Tỉ lệ α = số khóa / số ô của bảng băm; vượt một ngưỡng thì bảng gấp đôi số ô và băm lại mọi khóa, để mỗi thao tác vẫn là O(1) khấu hao."
tags: [algorithms, hashing, complexity]
type: note
region: Vùng Thuật toán
---

**Load factor** α = n / m, với n là số khóa và m là số ô. Với [[concepts/separate-chaining|nối chuỗi]], α là độ dài trung bình của một chuỗi; với [[concepts/open-addressing|địa chỉ mở]], α là phần mảng đã bị chiếm, và số lần dò tăng vọt khi α gần 1. Mình từng nghĩ chỉ cần cấp sẵn một bảng thật lớn. Hóa ra không biết trước có bao nhiêu khóa, nên bảng phải tự lớn lên: khi α vượt ngưỡng, cấp mảng ô gấp đôi rồi **băm lại** (rehash) mọi khóa, vì chỉ số ô phụ thuộc vào số ô nên khóa không giữ được chỗ cũ.

Một lần băm lại tốn O(n), nhưng vì mỗi lần gấp đôi, tổng số lần chép sau n lần ghi chưa tới 2n, nên trung bình mỗi lần ghi vẫn là [[concepts/amortized-o1|O(1) khấu hao]]. `HashMap` của Java mặc định nới bảng khi α vượt 0,75; `dict` của CPython nới khi đầy khoảng 2/3. Bảng địa chỉ mở thường giữ ngưỡng thấp hơn bảng nối chuỗi, vì cụm khóa làm số lần dò tăng nhanh hơn độ dài chuỗi.

Đọc thêm trong bài [[posts/2026-12-09-neetcode-hash-table-design|Thiết kế bảng băm]].
