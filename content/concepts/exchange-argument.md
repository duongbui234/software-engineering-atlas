---
title: "Exchange Argument"
description: "Cách chứng minh một lựa chọn tham lam là an toàn: lấy một đáp án tối ưu bất kỳ, đổi vài phần tử để nó làm đúng điều tham lam làm, và chỉ ra rằng đáp án không tệ đi."
tags: [algorithms, neetcode, greedy]
type: note
region: Vùng Thuật toán
---

**Lý lẽ đổi chỗ** là cách thường gặp nhất để chứng minh một [[concepts/greedy-choice|lựa chọn tham lam]] không làm mất đáp án. Mình không cần biết đáp án tối ưu trông thế nào. Mình chỉ cần chỉ ra: lấy **bất kỳ** đáp án tối ưu nào, nếu nó khác lựa chọn tham lam thì đổi vài phần tử để nó giống, và sau khi đổi nó vẫn hợp lệ, vẫn không tốn hơn. Lặp lại ở từng bước, ta được đúng đáp án của tham lam.

Ở [[problems/boats-to-save-people|Boats to Save People]], nếu người nặng nhất H không đi chung với người nhẹ nhất L, đổi bạn đồng hành của H sang thuyền của L: thuyền {H, L} vừa tải theo giả thiết, và thuyền mới của người kia vẫn vừa vì bạn cũ của L không nặng hơn H. Ở [[problems/lemonade-change|Lemonade Change]], một cách thối `5 + 5 + 5` được đổi thành `10 + 5`, và lần tiêu tờ 10 sau đó được đổi ngược lại thành ba tờ 5.

Khi không đổi được mà vẫn giữ đáp án, tham lam thường sai, như đổi tiền với mệnh giá {1, 3, 4} trong [[problems/coin-change|Coin Change]].

Đọc thêm trong bài [[posts/2026-11-28-neetcode-greedy-grouping|MISC-04]].
