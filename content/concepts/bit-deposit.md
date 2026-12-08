---
title: "Bit Deposit"
description: "Rải các bit của một số đếm vào những cột mà mặt nạ còn trống, từ cột thấp lên, để liệt kê theo thứ tự mọi số chứa mặt nạ đó."
tags: [algorithms, bits]
type: note
region: Vùng Thuật toán
---

Các số "chứa x" (mọi bit 1 của x đều bật) chỉ khác nhau ở các cột x có 0. Coi các cột đó là một bộ đếm riêng: ghi k vào chúng theo nhị phân, từ cột tự do thấp nhất lên, sẽ ra số chứa x nhỏ thứ k (đếm từ 0). Cách ghi đi qua từng cột, mỗi khi gặp cột tự do thì lấy bit thấp nhất của k rồi dịch k sang phải. Bộ vi xử lý x86 có lệnh `PDEP` làm đúng phép này trên 64 bit. Đi từng bước cũng được: khi `cur` chứa x, số kế tiếp là `(cur + 1) | x`, nhưng muốn tới số thứ k thì mất k bước.

Đọc thêm trong bài [[problems/minimum-array-end|Minimum Array End]].
