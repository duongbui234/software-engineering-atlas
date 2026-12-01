---
title: "Marker Row And Column"
description: "Dùng hàng 0 và cột 0 của chính ma trận để ghi nhớ hàng/cột nào cần hoá 0, thay vì một tập (hàng, cột) riêng; cần thêm một cờ cho hàng 0 vì ô (0,0) đã bận ghi cho cả hàng 0 lẫn cột 0."
tags: [algorithms, neetcode, matrices]
type: note
region: Vùng Thuật toán
---

Mình từng nghĩ phải có một `Set` các toạ độ `(hàng, cột)` chứa số 0 để sau đó quét lại và hoá 0 cả hàng lẫn cột tương ứng. Có cách không tốn bộ nhớ thêm: quét ma trận một lượt, hễ thấy `a[i][j] == 0` thì ghi dấu vào `a[i][0]` và `a[0][j]` (chính ma trận làm sổ ghi chú). Ô `(0,0)` lại thuộc cả hàng 0 và cột 0, nên cần một biến cờ riêng `firstRowZero` để nhớ hàng 0 có vốn đã chứa số 0 hay không, vì nó có thể bị ghi đè bởi bước đánh dấu. Một cách viết khác dễ đọc hơn giữ hai cờ `firstRowZero` và `firstColZero`, chụp trước khi đánh dấu (code của bài ga làm vậy); cả hai cách đều chỉ tốn O(1) bộ nhớ thêm. Sau khi quét toàn ma trận theo dấu ở hàng 0/cột 0 (trừ chính hàng 0 và cột 0), mới xử lý cột 0 rồi tới hàng 0 bằng cờ đã lưu.

Đọc thêm trong bài [[posts/2026-11-28-neetcode-matrices|MISC-06]].
