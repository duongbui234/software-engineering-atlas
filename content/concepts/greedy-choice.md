---
title: "Greedy Choice"
description: "Ở mỗi bước chọn phương án tốt nhất trước mắt và không bao giờ quay lại, chỉ đúng khi có lập luận chứng minh lựa chọn đó không làm mất đáp án tối ưu."
tags: [algorithms, neetcode, greedy]
type: note
region: Vùng Thuật toán
---

Tham lam nghĩa là ở mỗi bước mình chọn cái tốt nhất trước mắt rồi đi tiếp, không thử lại lựa chọn cũ như [[concepts/backtracking|quay lui]]. Nó chạy nhanh vì chỉ đi một lượt, nhưng chỉ đúng khi có lập luận rằng lựa chọn cục bộ không bao giờ loại mất đáp án tốt nhất. Ví dụ đổi tiền với mệnh giá {1, 3, 4} cho 6 đồng: tham lam lấy 4 + 1 + 1 (ba đồng), trong khi 3 + 3 chỉ cần hai, nên bài [[problems/coin-change|Coin Change]] phải dùng DP.

Đọc thêm trong bài [[posts/2026-11-28-neetcode-greedy-array|MISC-03]].

Có lúc tham lam đúng và chứng minh được: [[problems/integer-break|Integer Break]] chỉ cắt thành các mảnh 3 (thêm một hoặc hai mảnh 2), còn [[problems/best-time-to-buy-and-sell-stock-ii|Best Time to Buy and Sell Stock II]] cộng mọi bước tăng giữa hai ngày liền nhau.

Lý lẽ chứng minh thường gặp là [[concepts/exchange-argument|lý lẽ đổi chỗ]], như ở [[problems/boats-to-save-people|Boats to Save People]] và [[problems/lemonade-change|Lemonade Change]]. [[problems/candy|Candy]] phát mỗi em đúng cận dưới của mình từ hai lượt quét, còn [[problems/dota2-senate|Dota2 Senate]] cấm đối thủ tới lượt sớm nhất.
