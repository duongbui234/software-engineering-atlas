---
title: "Common Bit Prefix"
description: "AND của mọi số trong một khoảng chỉ giữ phần bit đầu mà hai đầu mút giống nhau; từ bit khác nhau đầu tiên trở xuống đều về 0."
tags: [algorithms, bits]
type: note
region: Vùng Thuật toán
---

Khi đếm từ `left` lên `right`, các bit đầu mà hai số giống nhau không bao giờ đổi. Từ bit cao nhất hai số khác nhau trở xuống, cột nào cũng có lúc là 0, vì khoảng chứa số có đúng tiền tố chung, bit đó bật và mọi bit dưới là 0. Vì vậy AND của cả khoảng là **tiền tố bit chung** nối thêm các số 0. Có hai cách tìm nó trong tối đa 31 vòng: dịch cả hai số sang phải tới khi bằng nhau rồi dịch trở lại, hoặc xóa bit 1 thấp nhất của `right` tới khi `right ≤ left`. Phép OR của cả khoảng thì đối xứng: tiền tố giữ nguyên, các cột dưới thành 1.

Đọc thêm trong bài [[problems/bitwise-and-of-numbers-range|Bitwise AND of Numbers Range]].
