---
title: "Plus One"
description: "Cộng một trực tiếp vào mảng chữ số bằng cách truyền số nhớ từ phải sang trái và dừng ngay khi số nhớ hết."
date: 2026-12-01
tags: [algorithms, neetcode, arithmetic]
level: beginner
draft: false
type: problem
lc: 66
sources:
  - https://leetcode.com/problems/plus-one/
  - https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-number.max_safe_integer
---

> [!tldr] Đọc nhanh
> - Mảng có thể dài 100 chữ số, nên mình cộng trên từng chữ số.
> - Đi từ phải sang trái và truyền số nhớ qua dãy 9 ở cuối. Gặp chữ số nhỏ hơn 9 thì tăng nó rồi dừng.
> - Nếu số nhớ đi qua hết mảng, kết quả cần thêm một chữ số 1 ở đầu.

> [!info] Bối cảnh
> Đây là bài LeetCode 66 tại [[posts/2026-12-01-neetcode-arithmetic|ga MISC-07: Số học]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Hãy tưởng tượng dãy bánh xe đếm số, mỗi bánh chỉ hiện được một chữ số. Bạn chỉ cần biết cách đọc mảng từ cuối về đầu.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Hàng đơn vị là chữ số ngoài cùng bên phải của một số viết theo hệ thập phân.
> - Số nhớ (carry) là phần phải chuyển sang cột bên trái khi tổng ở cột hiện tại đạt 10.
> - Sửa tại chỗ (in place) là ghi trực tiếp vào các ô đang có, tận dụng mảng đầu vào làm kết quả nếu đủ chỗ.

## Hình dung trước: bánh xe đếm số

Bấm một lần ở hàng đơn vị. Nếu bánh đang hiện 9 thì nó quay về 0 và đẩy bánh bên trái một nấc. Một bánh đang hiện 2 chỉ tiến lên 3 rồi dừng cả dây chuyền. Khi tất cả bánh quay về 0, mình cần một bánh mới bên trái hiện 1.

| Đời thường | Khái niệm |
|---|---|
| Bánh bên phải nhận nút bấm đầu tiên | Bắt đầu ở chỉ số cuối |
| Bánh 9 quay về 0 và đẩy bánh bên trái | [[concepts/carry-propagation\|Carry Propagation]] |
| Bánh 2 tiến lên 3 và dừng | Số nhớ đã hết |
| Thêm bánh hiện 1 ở đầu | Kết quả dài thêm một chữ số |

```mermaid
flowchart TB
  A["Bấm một lần: 1299"]
  B["Hàng đơn vị: 9 → 0"]
  C["Hàng chục: 9 → 0"]
  D["Hàng trăm: 2 → 3"]
  E["Đọc kết quả: 1300"]
  A --> B -->|"nhớ 1"| C -->|"nhớ 1"| D --> E
```

## Vấn đề: thêm một vào mảng chữ số

Cho mảng từ 1 đến 100 phần tử, mỗi phần tử là một chữ số từ 0 đến 9. Mảng đọc từ chữ số có trọng số cao nhất đến hàng đơn vị và không có số 0 đứng đầu, trừ biểu diễn `[0]` của số 0. Hãy trả mảng chữ số biểu diễn số ban đầu cộng 1. Ví dụ, `[9,0,9]` cho `[9,1,0]`. [Đề gốc LeetCode 66](https://leetcode.com/problems/plus-one/)

Mình từng muốn ghép mảng thành số rồi cộng. Ở Node, `Number("9007199254740992") + 1` vẫn ra `9007199254740992` vì phép cộng đã vượt miền số nguyên an toàn. Đề còn cho tới 100 chữ số; cách cộng trên mảng chỉ cần giữ một số nhớ 0 hoặc 1. [ECMAScript – Number.MAX_SAFE_INTEGER](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-number.max_safe_integer)

## Cơ chế

### Quét hết bằng phép cộng theo cột

Tạo mảng kết quả đủ `n + 1` ô và đặt số nhớ ban đầu bằng 1. Tại mỗi ô từ phải sang trái, tính `sum = digit + carry`, ghi `sum % 10` rồi chuyển thương nguyên `sum / 10` sang ô trái. Sau khi quét hết, ghi số nhớ còn lại vào ô đầu và bỏ ô đó nếu nó bằng 0. Cách này dùng đúng công thức cộng theo cột và đi qua mọi chữ số.

### Dừng ngay khi hết số nhớ

Khi tới một ô, các chữ số đã quét ở bên phải đều là 9 trước khi cộng và đã thành 0. Số nhớ đang treo luôn bằng 1. Nếu ô hiện tại nhỏ hơn 9, tăng nó một đơn vị là xử lý xong, vì số nhớ mới bằng 0. Nếu ô hiện tại bằng 9, ghi 0 rồi tiếp tục. Ra khỏi vòng lặp nghĩa là mọi chữ số ban đầu đều là 9, nên trả 1 theo sau bởi `n` số 0.

| Cách | Số chữ số phải đọc | Bộ nhớ phụ |
|---|---|---|
| Quét hết | n | O(n) cho bộ đệm chứa kết quả |
| Dừng sớm | k + 1 nếu có đúng k chữ số 9 ở đuôi và k < n, n nếu cả mảng là 9 | O(1) ngoài mảng kết quả, khi có thể sửa tại chỗ |

Thời gian xấu nhất của cả hai cách là O(n), và đầu vào toàn 9 còn cần kết quả dài `n + 1`. Trong PHP, truyền mảng theo giá trị có thể sao chép mảng khi ghi nếu nó đang dùng chung vùng nhớ.

### Đo lượt đọc

Mình gắn bộ đếm vào vòng lặp của hai hàm TypeScript. Với `10⁹⁹`, quét hết đọc 100 ô còn dừng sớm đọc 1 ô. Với mảng 100 chữ số 9, cả hai đọc 100 ô. Đếm lượt đọc cho thấy phần công việc thay đổi theo đuôi 9; phép đo này chưa tính cấp phát hay sao chép mảng.

## Ví dụ chạy được

[TypeScript](../code/neetcode-plus-one/increment.ts) · [Python](../code/neetcode-plus-one/increment.py) · [Go](../code/neetcode-plus-one/increment.go) · [Java](../code/neetcode-plus-one/increment.java) · [JavaScript](../code/neetcode-plus-one/increment.js) · [PHP](../code/neetcode-plus-one/increment.php) · [Rust](../code/neetcode-plus-one/increment.rs)

```ts
function plusOne(digits: number[]): number[] {
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] < 9) {
      digits[i]++
      return digits
    }
    digits[i] = 0
  }
  return [1, ...digits]
}
```
```py
def plus_one(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits
```
```go
func plusOne(digits []int) []int {
	for i := len(digits) - 1; i >= 0; i-- {
		if digits[i] < 9 {
			digits[i]++
			return digits
		}
		digits[i] = 0
	}
	result := make([]int, len(digits)+1)
	result[0] = 1
	return result
}
```
```java
class Increment {
    static int[] plusOne(int[] digits) {
        for (int i = digits.length - 1; i >= 0; i--) {
            if (digits[i] < 9) {
                digits[i]++;
                return digits;
            }
            digits[i] = 0;
        }
        int[] result = new int[digits.length + 1];
        result[0] = 1;
        return result;
    }
}
```
```js
function plusOne(digits) {
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] < 9) {
      digits[i]++
      return digits
    }
    digits[i] = 0
  }
  return [1, ...digits]
}
```
```php
<?php

function plusOne(array $digits): array {
    for ($i = count($digits) - 1; $i >= 0; --$i) {
        if ($digits[$i] < 9) {
            ++$digits[$i];
            return $digits;
        }
        $digits[$i] = 0;
    }
    return [1, ...$digits];
}
```
```rust
fn plus_one(mut digits: Vec<i32>) -> Vec<i32> {
    for digit in digits.iter_mut().rev() {
        if *digit < 9 {
            *digit += 1;
            return digits;
        }
        *digit = 0;
    }
    digits.push(0);
    digits[0] = 1;
    digits
}
```

Các tab trích cách dừng sớm. File tải về còn có bản quét hết; mỗi file kiểm cả hai cách trên bảy ca, gồm số 0, số có 9 ở đầu, dãy 9 ở cuối và hai đầu vào đủ 100 chữ số. Cả bảy ngôn ngữ cùng in:

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Gặp chữ số 0 ở giữa thì vẫn cộng được số nhớ và dừng. Với 909, chỉ hàng đơn vị và hàng chục đổi.
- Khi mảng toàn 9, nhớ trả kết quả dài hơn. Trong Java, chiều dài `int[]` cố định, nên tạo mảng mới chứa 1 ở đầu. Rust dùng `Vec` có thể tăng độ dài; bản này thêm một ô 0 sau khi các ô cũ đều đã là 0 rồi đổi ô đầu thành 1.
- Nếu gọi bằng JavaScript, TypeScript, Python, Go hoặc Java, bên gọi có thể nhìn thấy các ô bị sửa. Các ca kiểm truyền bản sao cho mỗi cách để cùng bắt đầu từ một đầu vào.

## Câu hỏi tự kiểm tra

> [!question]- Cộng một vào 79299 sửa những vị trí nào?
> Hai số 9 cuối về 0, số 2 ngay trước chúng tăng lên 3, rồi hết số nhớ. Kết quả là 79300.

> [!question]- Vì sao đầu vào toàn 9 cần mảng dài n + 1?
> Mỗi cột đều cho 10, ghi 0 rồi nhớ 1. Qua hết n cột vẫn còn số nhớ 1, tương ứng một hàng mới bên trái.

## Tham khảo

- [LeetCode 66 – Plus One](https://leetcode.com/problems/plus-one/)
- [ECMAScript – Number.MAX_SAFE_INTEGER](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-number.max_safe_integer)
