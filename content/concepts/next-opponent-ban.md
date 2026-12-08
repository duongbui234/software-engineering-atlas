---
title: "Next Opponent Ban"
description: "Trong trò chơi theo lượt mà mỗi lượt loại được một đối thủ, loại đối thủ sắp tới lượt sớm nhất; xếp mỗi phe vào một hàng đợi chỉ số và đẩy người vừa đi về cuối với chỉ số + n."
tags: [algorithms, neetcode, greedy]
type: note
region: Vùng Thuật toán
---

Khi hai phe thay nhau hành động theo một thứ tự cố định và mỗi lượt được loại một người phe kia, nước tốt nhất là loại người phe kia **sắp tới lượt sớm nhất**, tính từ chỗ mình theo vòng. Lý lẽ đổi chỗ: nếu loại một người muộn hơn, người sớm nhất vẫn còn và làm được mọi điều người kia làm được, chỉ sớm hơn. Cài đặt gọn bằng hai [[concepts/queue|hàng đợi]] chỉ số: so hai đầu hàng, chỉ số nhỏ hơn đi trước và loại người kia, rồi xếp lại cuối hàng với chỉ số `+ n` (lượt ở vòng sau). Mỗi lần so loại một người, nên tổng O(n). Đây là một [[concepts/greedy-choice|lựa chọn tham lam]].

Đọc thêm trong bài [[problems/dota2-senate|Dota2 Senate]], thuộc [[posts/2026-11-28-neetcode-greedy-grouping|ga MISC-04]].
