---
title: "Sweep Line"
description: "Biến mỗi khoảng thành hai sự kiện +1 lúc bắt đầu và −1 lúc kết thúc, sắp theo thời gian rồi quét qua với một biến đếm; giá trị lớn nhất của biến đếm là số khoảng chồng nhau nhiều nhất."
tags: [algorithms, neetcode, intervals]
type: note
region: Vùng Thuật toán
---

Mình tưởng tượng một đường thẳng đứng quét từ trái sang phải trên trục thời gian. Mỗi lần nó đi qua điểm bắt đầu thì có thêm một khoảng đang mở, qua điểm kết thúc thì bớt một. Thứ tự ở cùng một thời điểm là chỗ hay sai: với giờ họp kiểu [[concepts/half-open-interval|nửa mở]], cuộc họp kết thúc lúc 10 phải được trừ trước khi cuộc họp bắt đầu lúc 10 được cộng, nếu không số phòng bị đếm dư một. Cách tương đương là giữ một [[concepts/heap|heap]] nhỏ nhất các giờ kết thúc.

Đọc thêm trong bài [[posts/2026-11-28-neetcode-intervals|MISC-05]].

Bài [[problems/car-pooling|Car Pooling]] dùng đường quét có trọng số (+p, −p), và vì vị trí nhỏ nên thay được bằng [[concepts/difference-array|mảng hiệu]].
