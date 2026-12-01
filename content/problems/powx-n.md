---
title: "Pow(x, n)"
description: "Tính lũy thừa với số mũ âm bằng nghịch đảo và bình phương liên tiếp, kể cả ở biên số nguyên 32 bit."
date: 2026-12-01
tags: [algorithms, neetcode, arithmetic]
level: intermediate
draft: false
type: problem
lc: 50
sources:
  - https://leetcode.com/problems/powx-n/
  - https://leetcode.cn/problems/powx-n/solutions/238559/powx-n-by-leetcode-solution/
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.15.4
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-number-signedRightShift
  - https://www.php.net/manual/en/function.intdiv.php
---

> [!tldr] Đọc nhanh
> - Nhân cơ số từng lần tốn O(|n|) phép toán. [[concepts/binary-exponentiation|Lũy thừa nhị phân]] cắt đôi số mũ mỗi vòng, còn O(log(|n| + 1)) thời gian và O(1) bộ nhớ phụ.
> - Nếu số mũ âm, lấy nghịch đảo của cơ số ngay từ đầu và xử lý độ lớn của số mũ.
> - Số mũ nhỏ nhất là −2³¹. Trong kiểu số nguyên có dấu 32 bit, cần mở rộng kiểu trước khi lấy trị tuyệt đối.

> [!info] Bối cảnh
> Đây là bài LeetCode 50, thuộc [[posts/2026-12-01-neetcode-arithmetic|ga MISC-07: Số học]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình dùng hình ảnh các gói chứa 1, 2, 4, 8 thừa số giống nhau để chọn đúng những gói cần nhân. Bạn chỉ cần biết phép nhân, chia nguyên và vòng lặp.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Cơ số: số được nhân lặp lại. Số mũ: với số nguyên dương, số lần cơ số xuất hiện trong tích.
> - Nghịch đảo của `x` là `1/x` khi `x ≠ 0`.
> - Bất biến: mệnh đề giữ đúng trước và sau mỗi vòng lặp.
> - Số dấu phẩy động lưu xấp xỉ một số thực. Các thứ tự nhân khác nhau có thể làm tròn khác nhau.

## Hình dung trước: chọn gói thừa số

Mình cần đúng 13 thừa số để tính 1,2¹³. Trên bàn có gói 1, 2, 4 và 8. Gộp hai gói cùng cỡ bằng cách bình phương giá trị của một gói. Đến lúc chọn, 13 = 8 + 4 + 1 nên mình lấy ba gói đó và bỏ qua gói 2.

| Đời thường | Khái niệm |
|---|---|
| Ghép hai gói cùng cỡ | Bình phương cơ số hiện tại |
| Chọn gói 1, 4, 8 | Nhân tích chạy với các lũy thừa được chọn bởi bit 1 |
| Thay giá trị mỗi thừa số bằng nghịch đảo | Chuyển số mũ âm sang số mũ dương |

```mermaid
flowchart TB
  A["Gói 1: lấy"] --> B["Gói 2: bỏ"]
  B --> C["Gói 4: lấy"]
  C --> D["Gói 8: lấy"]
  D --> E["Đủ 13 thừa số"]
```

## Vấn đề: tính lũy thừa nguyên

Tính `xⁿ` với cơ số thuộc khoảng (−100, 100), số mũ nguyên trong [−2³¹, 2³¹ − 1] và kết quả trong [−10⁴, 10⁴]. Nếu cơ số bằng 0, đề chỉ cho số mũ dương. Ví dụ `4⁻³ = 1/64` và `(−3)³ = −27`. [Đề gốc LeetCode 50](https://leetcode.com/problems/powx-n/)

Mình từng viết một vòng lặp nhân `x` cho tới khi đủ `|n|` lần. Cách này chịu được số mũ nhỏ nhưng vẫn chạy hơn hai tỷ vòng với cơ số −1 và số mũ −2³¹, dù đáp án chỉ là 1.

## Cơ chế

### Vét cạn: nhân từng lần

Chuẩn hóa đầu vào bằng cách dùng `1/x` khi `n < 0`. Bắt đầu với tích rỗng bằng 1, rồi nhân với cơ số đã chuẩn hóa đúng `|n|` lần. Khi `n = 0`, tích rỗng chính là kết quả. Cách này dùng O(1) bộ nhớ phụ và O(|n| + 1) thời gian.

### Cách chính: bình phương rồi chia đôi

Với tích chạy `answer`, cơ số hiện tại `base` và số mũ còn lại `e`, giữ `answer × baseᵉ = xⁿ` trong số học chính xác. Viết `e = 2q + r`, với `r` bằng 0 hoặc 1. Khi `r = 1`, nhân `answer` với `base` để rút ra một thừa số. Phần còn lại là `(base²)ᑫ`, nên ta bình phương cơ số và đặt `e = q`. Khi `e = 0`, `answer` là toàn bộ tích. Mã bỏ qua phép bình phương cuối vì cơ số mới sẽ không được dùng.

```mermaid
flowchart TB
  A["e = 2q + r"] --> B["r = 1?<br/>Lấy thêm base"]
  B --> C["Nếu e > 1<br/>base ← base²"]
  C --> D["e ← q<br/>Lặp nếu e > 0"]
```

Với `e = 13`, các số mũ đi qua là `13 → 6 → 3 → 1 → 0`. Ba giá trị lẻ tương ứng với ba gói đã chọn. Có O(log(|n| + 1)) vòng khi `n ≠ 0`, riêng `n = 0` trả ngay sau khi khởi tạo. Chỉ giữ cơ số, số mũ và tích chạy nên bộ nhớ phụ là O(1).

Mình gắn bộ đếm vào các phép nhân của bản JavaScript rồi chạy với `x = 1` và `n = 1_000_000`. Hai cách đều cho 1. Vòng lặp thẳng dùng **1.000.000** phép nhân. Cách nhị phân dùng **26**, gồm 19 lần bình phương và 7 lần ghép gói. Đây là số phép toán, không phải số đo thời gian.

## Ví dụ chạy được

Các tab trích phần thuật toán từ file có bộ kiểm tra độc lập ở cuối. Trong mỗi file, hai cách chạy cùng bảy ca nhỏ, gồm cơ số âm, phân số, số mũ 0 và một kết quả phải làm tròn. Chỉ cách nhị phân chạy thêm hai ca biên 32 bit.

```ts
function powerLinear(x: number, n: number): number {
  if (n < 0) x = 1 / x
  let answer = 1
  for (let e = Math.abs(n); e > 0; e--) answer *= x
  return answer
}

function powerBinary(x: number, n: number): number {
  if (n < 0) x = 1 / x
  let answer = 1
  for (let e = Math.abs(n); e > 0; e = Math.floor(e / 2)) {
    if (e % 2 === 1) answer *= x
    if (e > 1) x *= x
  }
  return answer
}
```

```python
def power_linear(x, n):
    if n < 0:
        x = 1 / x
    answer = 1.0
    for _ in range(abs(n)):
        answer *= x
    return answer

def power_binary(x, n):
    if n < 0:
        x = 1 / x
    answer, e = 1.0, abs(n)
    while e > 0:
        if e % 2 == 1:
            answer *= x
        if e > 1:
            x *= x
        e //= 2
    return answer
```

```go
func powerLinear(x float64, n int32) float64 {
	e := int64(n)
	if e < 0 {
		x, e = 1/x, -e
	}
	answer := 1.0
	for ; e > 0; e-- {
		answer *= x
	}
	return answer
}

func powerBinary(x float64, n int32) float64 {
	e := int64(n)
	if e < 0 {
		x, e = 1/x, -e
	}
	answer := 1.0
	for ; e > 0; e /= 2 {
		if e%2 == 1 {
			answer *= x
		}
		if e > 1 {
			x *= x
		}
	}
	return answer
}
```

```java
static double powerLinear(double x, int n) {
    if (n < 0) x = 1 / x;
    double answer = 1;
    for (long e = Math.abs((long) n); e > 0; e--) answer *= x;
    return answer;
}

static double powerBinary(double x, int n) {
    if (n < 0) x = 1 / x;
    double answer = 1;
    for (long e = Math.abs((long) n); e > 0; e /= 2) {
        if (e % 2 == 1) answer *= x;
        if (e > 1) x *= x;
    }
    return answer;
}
```

```js
function powerLinear(x, n) {
  if (n < 0) x = 1 / x
  let answer = 1
  for (let e = Math.abs(n); e > 0; e--) answer *= x
  return answer
}

function powerBinary(x, n) {
  if (n < 0) x = 1 / x
  let answer = 1
  for (let e = Math.abs(n); e > 0; e = Math.floor(e / 2)) {
    if (e % 2 === 1) answer *= x
    if (e > 1) x *= x
  }
  return answer
}
```

```php
function powerLinear(float $x, int $n): float {
    if ($n < 0) $x = 1 / $x;
    $answer = 1.0;
    for ($e = abs($n); $e > 0; $e--) $answer *= $x;
    return $answer;
}

function powerBinary(float $x, int $n): float {
    if ($n < 0) $x = 1 / $x;
    $answer = 1.0;
    for ($e = abs($n); $e > 0; $e = intdiv($e, 2)) {
        if ($e % 2 === 1) $answer *= $x;
        if ($e > 1) $x *= $x;
    }
    return $answer;
}
```

```rust
fn power_linear(mut x: f64, n: i32) -> f64 {
    if n < 0 {
        x = 1.0 / x;
    }
    let mut answer = 1.0;
    for _ in 0..i64::from(n).abs() {
        answer *= x;
    }
    answer
}

fn power_binary(mut x: f64, n: i32) -> f64 {
    if n < 0 {
        x = 1.0 / x;
    }
    let mut e = i64::from(n).abs();
    let mut answer = 1.0;
    while e > 0 {
        if e % 2 == 1 {
            answer *= x;
        }
        if e > 1 {
            x *= x;
        }
        e /= 2;
    }
    answer
}
```

Tải mã: [TypeScript](../code/neetcode-powx-n/power.ts) · [Python](../code/neetcode-powx-n/power.py) · [Go](../code/neetcode-powx-n/power.go) · [Java](../code/neetcode-powx-n/power.java) · [JavaScript](../code/neetcode-powx-n/power.js) · [PHP](../code/neetcode-powx-n/power.php) · [Rust](../code/neetcode-powx-n/power.rs).

Mỗi ngôn ngữ in:

```text
9/9 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Đổi cơ số trước vòng lặp giúp tránh tính một lũy thừa dương khổng lồ rồi lấy nghịch đảo. Dấu của kết quả vẫn do cơ số và tính chẵn lẻ của số mũ quyết định.
- Trong Java, `Math.abs(Integer.MIN_VALUE)` vẫn âm. Trong Rust và Go, bản mẫu chuyển `i32` hoặc `int32` sang kiểu 64 bit trước, rồi mới đổi dấu hoặc lấy trị tuyệt đối.
- TypeScript và JavaScript biểu diễn 2³¹ chính xác bằng `number`, nhưng `>>` ép toán hạng về số nguyên có dấu 32 bit. Dùng `Math.floor(e / 2)` để giữ độ lớn 2³¹. Python dùng `//`, còn PHP 64 bit dùng `intdiv` để giữ số mũ nguyên.
- Kết quả dấu phẩy động có thể lệch ở chữ số cuối. Bộ kiểm tra dùng sai số tương đối cho các giá trị khác 0 và kiểm chính xác ca kết quả bằng 0.

## Câu hỏi tự kiểm tra

> [!question]- Với số mũ 10, cơ số ban đầu góp vào tích ở những gói nào?
> 10 = 8 + 2. Tích chỉ nhận hai gói tương ứng với hai bit 1.

> [!question]- Sau khi rút một thừa số ở e lẻ, vì sao phải bình phương cơ số trước khi chia đôi số mũ?
> Hai thừa số cũ trở thành một thừa số mới. Khi e = 2q + 1, phần còn lại là q cặp.

> [!question]- Vì sao đổi kiểu sau khi lấy trị tuyệt đối chưa sửa được ca −2³¹?
> Phép lấy trị tuyệt đối đã chạy trên kiểu 32 bit trước đó. Giá trị dương 2³¹ không vừa kiểu này.

## Tham khảo

- [LeetCode 50: Pow(x, n)](https://leetcode.com/problems/powx-n/)
- [LeetCode: lời giải bình phương liên tiếp](https://leetcode.cn/problems/powx-n/solutions/238559/powx-n-by-leetcode-solution/)
- [Java Language Specification: phép đổi dấu](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.15.4)
- [ECMAScript: dịch phải có dấu](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-number-signedRightShift)
- [PHP: phép chia nguyên](https://www.php.net/manual/en/function.intdiv.php)
