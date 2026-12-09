---
title: "Stable Sort"
description: "Một thuật toán sắp xếp ổn định giữ nguyên thứ tự ban đầu của các phần tử có khóa bằng nhau; merge sort ổn định, heap sort và quicksort thường thì không."
tags: [algorithms, sorting]
type: note
region: Vùng Thuật toán
---

Với mảng số nguyên trần, hai số 5 đổi chỗ cho nhau thì không ai thấy. Khác đi khi mỗi phần tử mang theo dữ liệu: sắp đơn hàng theo giờ đặt, rồi sắp tiếp theo tên khách, mình muốn các đơn cùng một khách vẫn giữ thứ tự giờ đặt. Thuật toán **ổn định** (stable) bảo đảm điều đó: hai phần tử có khóa bằng nhau ra theo đúng thứ tự chúng vào.

Merge sort ổn định nếu lúc trộn, khi hai khóa bằng nhau thì lấy phần tử của nửa trái trước (`<=`, không phải `<`). Heap sort không ổn định: bước đưa phần tử lớn nhất về cuối nhảy qua những phần tử bằng nó. Quicksort với phân hoạch tại chỗ cũng không ổn định. Thư viện chuẩn chọn khác nhau: `sorted` của Python và `Array.prototype.sort` của JavaScript (từ ES2019) ổn định; `Arrays.sort` của Java ổn định với mảng đối tượng nhưng không cam kết với mảng kiểu nguyên thủy; Go có riêng `sort.Stable` và `slices.SortStableFunc`; Rust có `sort` (ổn định) và `sort_unstable`. Bản ổn định thường cần thêm O(n) bộ nhớ, nên với số nguyên trần, bản không ổn định là đủ.

Đọc thêm trong bài [[posts/2026-12-09-neetcode-in-place-sorting|Sắp xếp và đổi chỗ tại chỗ]] và [[problems/sort-an-array|Sort an Array]].
