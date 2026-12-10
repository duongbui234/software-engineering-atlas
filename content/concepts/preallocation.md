---
title: "Preallocation"
description: "Khi biết trước kích thước kết quả, xin bộ nhớ đúng một lần thay vì để mảng động tự cấp phát lại nhiều lần."
tags: [algorithms, neetcode, arrays]
type: note
region: Vùng Thuật toán
---

**Cấp phát trước** là tạo mảng kết quả đủ kích thước ngay từ đầu (`new Array(2 * n)`, `make([]int, 2*n)`, `[0] * (2 * n)`, `vec![0; 2 * n]`) rồi ghi vào từng ô theo [[concepts/index-mapping|ánh xạ chỉ số]]. Đẩy dần vào cuối mảng động cũng chỉ tốn [[concepts/amortized-o1|O(1) khấu hao]] mỗi lần, nên cấp phát trước không đổi bậc độ phức tạp; nó bỏ được các lần cấp phát lại và chép lại, và nói rõ trong code rằng kích thước đã biết. Không biết trước kích thước thì cứ để mảng động tự lớn.

Mình dùng nó cho [[problems/concatenation-of-array|Concatenation of Array]]. Đọc thêm trong bài [[posts/2026-12-11-neetcode-array-string-scans|ga 11: Quét mảng và chuỗi]].
