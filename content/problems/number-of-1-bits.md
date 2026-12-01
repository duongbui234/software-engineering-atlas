---
title: "Number of 1 Bits"
description: "Đếm số bit 1 bằng cách đọc từ phải sang trái hoặc xóa đúng một bit 1 mỗi lượt."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: beginner
draft: false
type: problem
lc: 191
sources:
  - https://leetcode.com/problems/number-of-1-bits/
  - https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift
  - https://www.php.net/manual/en/language.operators.bitwise.php
---

> [!tldr] Đọc nhanh
> - Dùng `n & 1` để đọc bit ngoài cùng bên phải, rồi dịch phải một vị trí. Mỗi lượt xử lý một vị trí bit.
> - `n & (n - 1)` xóa chính xác bit 1 thấp nhất khi `n > 0`. Đếm số lượt đến 0 cũng cho số bit 1.
> - Cả hai cách dùng bộ nhớ phụ O(1). Cách xóa bit ít lượt hơn khi số có nhiều bit 0 xen giữa các bit 1.

> [!info] Bối cảnh
> Đây là bài LeetCode 191 thuộc [[posts/2026-12-01-neetcode-bit-manipulation|ga MISC-08: Thao tác bit]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung các bit là một hàng đèn với mỗi vị trí có thể sáng hoặc tắt. Bạn chỉ cần biết số nhị phân và vòng lặp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Bit 1** (set bit) là vị trí có giá trị 1. **Hamming weight** là số vị trí như vậy trong biểu diễn nhị phân.
> - **Bit thấp nhất** là vị trí ngoài cùng bên phải. **Bit 1 thấp nhất** là vị trí có giá trị 1 đầu tiên khi đọc từ phải sang trái.
> - `&` là AND theo từng vị trí. Một vị trí của kết quả bằng 1 khi cả hai phía cùng có 1 ở vị trí đó.
> - Dịch phải một vị trí với số không âm tương đương chia đôi và bỏ phần lẻ.

## Hình dung trước: kiểm một hàng đèn

Mình có thể đi từ mép phải và ghi lại mỗi bóng đang sáng. Một cách khác là tìm bóng sáng gần mép phải nhất, tắt đúng bóng đó rồi bấm bộ đếm một lần. Khi cả hàng tối, số lần bấm bằng số bóng sáng ban đầu.

| Đời thường | Khái niệm |
|---|---|
| Kiểm từng bóng từ mép phải | Đọc `n & 1` rồi dịch phải |
| Tắt bóng sáng gần mép phải nhất | [[concepts/clear-lowest-set-bit\|Xóa bit 1 thấp nhất]] |
| Cả hàng đã tắt | `n = 0` |

```mermaid
flowchart TB
  A["101010<br/>Ba bóng sáng"] --> B["101000<br/>Đã tắt một"]
  B --> C["100000<br/>Đã tắt hai"]
  C --> D["000000<br/>Đã tắt ba"]
```

## Vấn đề: đếm vị trí bằng 1

Với số nguyên dương `1 ≤ n ≤ 2³¹ − 1`, trả về số vị trí bằng 1 khi viết `n` trong hệ nhị phân. Với `42 = 101010₂`, ba vị trí sáng nên đáp án là 3. [Đề gốc LeetCode 191](https://leetcode.com/problems/number-of-1-bits/)

## Cơ chế

### Cách trực tiếp: đọc từng bit

`n & 1` giữ đúng bit thấp nhất vì mặt nạ 1 có mọi vị trí khác bằng 0. Cộng giá trị đó vào bộ đếm rồi dịch phải một vị trí. Sau mỗi lượt, bộ đếm chứa số bit 1 đã đi qua và `n` giữ phần chưa đọc. Vòng lặp kết thúc khi phần đó bằng 0.

### Cách Kernighan: xóa bit 1 thấp nhất

Viết `n` thành phần bên trái, một bit 1, rồi một dãy bit 0 ở cuối. Phép trừ 1 giữ nguyên phần bên trái, đổi bit 1 đó thành 0 và đổi dãy 0 phía cuối thành 1. AND hai giá trị giữ nguyên phần bên trái và đưa phần còn lại về 0. Ví dụ, `101010₂ & 101001₂ = 101000₂`. Khi kết quả hiện tại bằng 0, số lần xóa bằng đúng số bit 1 ban đầu. [Bit Twiddling Hacks](https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan)

| Cách | Thời gian theo dữ liệu | Bộ nhớ phụ |
|---|---|---|
| Đọc rồi dịch | Θ(b), với b là số bit từ bit 1 cao nhất xuống hết | O(1) |
| Xóa bit 1 | Θ(k), với k là số bit 1 | O(1) |

Với cận của đề, cả b và k đều tối đa 31. Mình đếm lượt lặp bằng Node.js: `2³⁰` cần 31 lượt đọc và 1 lượt xóa. Với `2³¹ − 1`, cả hai cùng cần 31 lượt vì mọi bit trong biểu diễn đều là 1. Đây là số lượt lặp, chưa đo thời gian chạy.

## Ví dụ chạy được

[TypeScript](../code/neetcode-number-of-1-bits/weight.ts) · [Python](../code/neetcode-number-of-1-bits/weight.py) · [Go](../code/neetcode-number-of-1-bits/weight.go) · [Java](../code/neetcode-number-of-1-bits/weight.java) · [JavaScript](../code/neetcode-number-of-1-bits/weight.js) · [PHP](../code/neetcode-number-of-1-bits/weight.php) · [Rust](../code/neetcode-number-of-1-bits/weight.rs)

```ts
function hammingWeight(n: number): number {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}
```
```py
def hamming_weight(n: int) -> int:
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count
```
```go
func hammingWeight(n uint32) int {
	count := 0
	for n != 0 {
		n &= n - 1
		count++
	}
	return count
}
```
```java
class Weight {
    static int hammingWeight(int n) {
        int count = 0;
        while (n != 0) {
            n &= n - 1;
            count++;
        }
        return count;
    }
}
```
```js
function hammingWeight(n) {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}
```
```php
<?php

function hammingWeight(int $n): int {
    $count = 0;
    while ($n !== 0) {
        $n &= $n - 1;
        $count++;
    }
    return $count;
}
```
```rust
fn hamming_weight(mut n: u32) -> u32 {
    let mut count = 0;
    while n != 0 {
        n &= n - 1;
        count += 1;
    }
    count
}
```

Các tab trích hàm xóa bit 1. Mỗi file tải về kiểm cả hai cách trên tám đầu vào, gồm 0 để kiểm vòng lặp rỗng, biên trên của đề và một số chỉ có một bit 1 ở vị trí cao. Cả bảy file cùng in:

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Bit ngoài cùng bên phải có thể bằng 0. Vòng lặp đọc từng bit vẫn phải dịch tiếp, như khi đọc `101010₂`.
- `n - 1` tự nó đổi cả đuôi bit. Phép AND sau đó mới giữ lại các bit cao và xóa đúng một bit 1.
- TypeScript và JavaScript dùng `>>> 1` để dịch phải và điền 0 ở đầu. Với một từ 32 bit có bit cao nhất bằng 1, `>> 1` lặp lại bit dấu. Java cũng có hai toán tử này. Go và Rust dùng kiểu không dấu `uint32` hoặc `u32`. Python và PHP dùng `>>` trên miền không âm của bài mẫu. [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift) · [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19) · [PHP Manual](https://www.php.net/manual/en/language.operators.bitwise.php)
- Khi cần đếm thường xuyên ngoài bài tập, có thể dùng hàm thư viện như `Integer.bitCount`, `bits.OnesCount32`, `int.bit_count()` hoặc `u32::count_ones`. [Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#bitCount(int)) · [Go](https://pkg.go.dev/math/bits#OnesCount32) · [Python](https://docs.python.org/3/library/stdtypes.html#int.bit_count) · [Rust](https://doc.rust-lang.org/std/primitive.u32.html#method.count_ones)

## Câu hỏi tự kiểm tra

> [!question]- Vì sao `100000₂` trở về 0 sau một lần AND với số liền trước?
> Số liền trước là `011111₂`. Hai số không có vị trí 1 nào trùng nhau.

> [!question]- Với `1111₂`, mỗi cách cần bao nhiêu lượt?
> Cả hai cần bốn lượt. Một cách đọc đủ bốn vị trí. Cách kia xóa lần lượt bốn bit 1.

## Tham khảo

- Đầu vào dương, cận và câu hỏi tối ưu khi gọi nhiều lần. [LeetCode 191](https://leetcode.com/problems/number-of-1-bits/)
- Phép đếm bằng cách xóa bit 1 thấp nhất. [Bit Twiddling Hacks](https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan)
