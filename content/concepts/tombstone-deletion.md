---
title: "Tombstone Deletion"
description: "Xóa trong bảng địa chỉ mở bằng cách đánh dấu ô là 'đã xóa' thay vì 'trống', để các phép tìm vẫn dò vượt qua nó tới những khóa nằm phía sau."
tags: [algorithms, hashing]
type: note
region: Vùng Thuật toán
---

Trong bảng [[concepts/open-addressing|địa chỉ mở]], phép tìm dừng ở ô trống đầu tiên. Nếu xóa một khóa bằng cách ghi "trống" vào ô của nó, mọi khóa từng phải dò *vượt qua* ô đó lúc thêm vào giờ trở nên vô hình: phép tìm dừng sớm và báo "không có". **Bia mộ** (tombstone) là giá trị thứ ba cho một ô, khác "trống" và khác một khóa thật: tìm kiếm gặp bia mộ thì dò tiếp, còn thêm khóa thì được ghi đè lên bia mộ đầu tiên gặp trên đường dò.

Bia mộ không giải phóng chỗ: chúng vẫn làm dãy dò dài ra, và một bảng thêm rồi xóa liên tục có thể đầy bia mộ dù gần như không còn khóa sống. Vì vậy ngưỡng nới bảng phải đếm cả bia mộ (số ô "không còn trống"), và lần dựng lại bảng bỏ hết bia mộ đi. CPython đánh dấu khóa đã xóa trong `dict` theo cách này. Với dò tuyến tính còn một cách không cần bia mộ: sau khi xóa, dời ngược các khóa phía sau trong cùng cụm về lấp chỗ trống (thuật toán R trong sách của Knuth).

Đọc thêm trong bài [[posts/2026-12-09-neetcode-hash-table-design|Thiết kế bảng băm]] và [[problems/design-hashset|Design HashSet]].
