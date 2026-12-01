---
title: "Counting Bits"
description: "Tính số bit 1 cho cả dãy bằng cách lấy kết quả của phần đã dịch phải rồi cộng bit cuối."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: beginner
draft: false
type: problem
lc: 338
sources:
  - https://leetcode.com/problems/counting-bits/
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift
---

> [!tldr] Đọc nhanh
> - Tự đếm trên từng số bằng cách đọc bit thấp nhất rồi dịch phải mất Θ(n log n) lượt khi n tăng.
> - `count[i] = count[i >> 1] + (i & 1)`. Phần đã dịch phải có chỉ số nhỏ hơn i và nằm sẵn trong mảng.
> - Đi từ 1 đến n để điền mỗi ô đúng một lần, mất Θ(n + 1) thời gian tính cả ô 0 và O(1) bộ nhớ phụ ngoài kết quả.

> [!info] Bối cảnh
> Đây là bài LeetCode 338 thuộc [[posts/2026-12-01-neetcode-bit-manipulation|ga MISC-08: Thao tác bit]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Ở [[problems/number-of-1-bits|Number of 1 Bits]] mình đếm một hàng đèn. Lần này có cả một sổ kết quả, và những hàng đèn có cùng phần đầu dùng chung được một bản đếm. Bạn chỉ cần biết mảng, vòng lặp và bit thấp nhất.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Bit thấp nhất** nằm ngoài cùng bên phải. `i & 1` lấy giá trị 0 hoặc 1 ở vị trí này.
> - `i >> 1` bỏ bit thấp nhất, tương đương lấy phần nguyên của `i / 2` trên miền không âm.
> - **Công thức truy hồi** (recurrence) tính giá trị ở một ô từ những ô có chỉ số nhỏ hơn.
> - **Quy hoạch động** (dynamic programming) ở đây là giữ những kết quả đã tính để dùng lại khi điền các ô tiếp theo.

## Hình dung trước: sổ đếm đèn

Trong sổ đã có hàng `110` với hai bóng sáng. Để điền hàng `1101`, mình lấy hai bóng đã ghi và cộng một bóng ở cuối. Hàng `1100` cũng dùng cùng kết quả cũ, lần này cộng 0.

| Đời thường | Khái niệm |
|---|---|
| Bỏ bóng cuối để tra phần đầu trong sổ | `count[i >> 1]` |
| Cộng 1 khi bóng cuối sáng | `i & 1` |
| Điền số đèn sáng vào dòng mới | [[concepts/bit-count-recurrence\|Công thức truy hồi đếm bit]] |

```mermaid
flowchart TB
  A["Điền ô của 13<br/>1101"] --> B["Bỏ bit cuối<br/>Còn 110 tức 6"]
  B --> C["Tra ô 6<br/>Có 2 bit 1"]
  C --> D["Cộng bit cuối là 1<br/>Ghi 3 vào ô 13"]
```

## Vấn đề: lập bảng từ 0 đến n

Cho số nguyên `0 ≤ n ≤ 100.000`. Tạo mảng `n + 1` phần tử sao cho ô i ghi số bit 1 của i. Chẳng hạn, với n = 6, kết quả là `[0, 1, 1, 2, 1, 2, 2]`. Lời giải phải tự đếm bit mà không gọi hàm popcount có sẵn. [Đề gốc LeetCode 338](https://leetcode.com/problems/counting-bits/)

## Cơ chế

### Cách trực tiếp: quét từng số

Với mỗi i, đặt bản sao của i vào biến chạy. Cộng bit ngoài cùng bên phải vào ô i rồi dịch biến chạy một vị trí, lặp đến khi bản sao bằng 0. Trong miền từ 1 đến n, các giá trị từ n/2 trở lên chiếm ít nhất một nửa số đầu vào và mỗi giá trị có Θ(log n) bit khi n tăng. Vì thế tổng số lượt quét là Θ(n log n).

### Điền bảng từ phần đầu đã biết

Mỗi i có dạng `2q + r`, với `q = i >> 1` và `r = i & 1`. Khi viết nhị phân, i nối bit r vào bên phải phần biểu diễn của q. Tổng số bit 1 của i bằng số bit 1 của q cộng r. Với mọi i dương, q nhỏ hơn i, nên khi điền từ trái sang phải, mình luôn có kết quả của q. Ô 0 là giá trị gốc bằng 0.

| i | Nhị phân | Ô tra | Bit cuối | Kết quả |
|---|---|---|---|---|
| 6 | `110` | 3 | 0 | 2 |
| 7 | `111` | 3 | 1 | 3 |
| 8 | `1000` | 4 | 0 | 1 |

Cả hai cách cấp phát mảng kết quả Θ(n + 1) và giữ O(1) biến phụ. Cách truy hồi có Θ(n + 1) thời gian vì làm việc cố định cho mỗi ô. Riêng n = 0, cả hai chỉ khởi tạo ô 0. Mình đếm lượt bằng Node.js với n = 100.000: cách đọc từng bit vào thân vòng trong 1.568.946 lần, còn cách truy hồi điền 100.000 ô sau ô gốc, mỗi ô một lần tra và một lần cập nhật. Số này mô tả lượng việc của vòng lặp, không phải số đo thời gian.

## Ví dụ chạy được

[TypeScript](../code/neetcode-counting-bits/counts.ts) · [Python](../code/neetcode-counting-bits/counts.py) · [Go](../code/neetcode-counting-bits/counts.go) · [Java](../code/neetcode-counting-bits/counts.java) · [JavaScript](../code/neetcode-counting-bits/counts.js) · [PHP](../code/neetcode-counting-bits/counts.php) · [Rust](../code/neetcode-counting-bits/counts.rs)

```ts
function countBits(n: number): number[] {
  const counts = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    counts[i] = counts[i >>> 1] + (i & 1);
  }
  return counts;
}
```
```py
def count_bits(n: int) -> list[int]:
    counts = [0] * (n + 1)
    for i in range(1, n + 1):
        counts[i] = counts[i >> 1] + (i & 1)
    return counts
```
```go
func countBits(n int) []int {
	counts := make([]int, n+1)
	for i := 1; i <= n; i++ {
		counts[i] = counts[i>>1] + (i & 1)
	}
	return counts
}
```
```java
class Counts {
    static int[] countBits(int n) {
        int[] counts = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            counts[i] = counts[i >>> 1] + (i & 1);
        }
        return counts;
    }
}
```
```js
function countBits(n) {
  const counts = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    counts[i] = counts[i >>> 1] + (i & 1);
  }
  return counts;
}
```
```php
<?php

function countBits(int $n): array {
    $counts = array_fill(0, $n + 1, 0);
    for ($i = 1; $i <= $n; $i++) {
        $counts[$i] = $counts[$i >> 1] + ($i & 1);
    }
    return $counts;
}
```
```rust
fn count_bits(n: usize) -> Vec<i32> {
    let mut counts = vec![0; n + 1];
    for i in 1..=n {
        counts[i] = counts[i >> 1] + (i & 1) as i32;
    }
    counts
}
```

Các tab trích cách điền bảng bằng truy hồi. Mỗi file tải về chạy cả hai cách trên tám đầu vào, từ 0 đến biên 100.000. Mỗi ô được đối chiếu với kết quả độc lập từ chuỗi nhị phân hoặc hàm đếm của thư viện. Việc đối chiếu chỉ nằm trong bộ kiểm thử. Cả bảy file cùng in:

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Bắt đầu điền từ i = 1. Với i = 0, chỉ số tra cũng bằng 0, nên ô này cần được khởi tạo trước.
- Điền theo thứ tự tăng dần để phần đầu i đã dịch phải có kết quả. Với i lẻ thì cộng 1, còn i chẵn lấy nguyên kết quả của phần đầu.
- TypeScript và JavaScript cần điền 0 khi cấp phát mảng để `counts[0]` có giá trị. Các toán tử bit trên `number` dùng từ 32 bit và cận 100.000 của đề nằm trong miền an toàn cho các phép này. [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift)
- Rust dùng `usize` cho chỉ số mảng và ép bit cuối sang `i32`, kiểu của các số đếm trong kết quả. Java và Go tạo sẵn mảng số nguyên khởi tạo bằng 0.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao hai số 12 và 13 cùng tra ô 6?
> Dịch phải `1100₂` hay `1101₂` đều ra `110₂`. Chúng chỉ khác ở bit thấp nhất, nên số bit 1 của 13 lớn hơn đúng 1.

> [!question]- Cần thay đổi gì nếu chỉ hỏi số bit 1 của đúng một i?
> Có thể đếm trực tiếp trên i như bài Number of 1 Bits. Mảng truy hồi đem lại lợi ích khi phải trả cả dãy.

## Tham khảo

- Giới hạn đầu vào, cấm popcount trong lời giải và câu hỏi về thời gian tuyến tính. [LeetCode 338](https://leetcode.com/problems/counting-bits/)
- Quy tắc dịch phải điền 0 trên `number`. [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift)
