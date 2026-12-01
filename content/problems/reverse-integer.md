---
title: "Reverse Integer"
description: "Đảo chữ số của số nguyên có dấu 32 bit bằng phép chia lấy dư và kiểm tra cận trước mỗi lần nối chữ số."
date: 2026-12-01
tags: [algorithms, neetcode, arithmetic]
level: intermediate
draft: false
type: problem
lc: 7
sources:
  - https://leetcode.com/problems/reverse-integer/
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3
  - https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations
  - https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators
  - https://tc39.es/ecma262/#sec-math.trunc
  - https://go.dev/ref/spec#Integer_operators
  - https://www.php.net/manual/en/function.intdiv.php
---

> [!tldr] Đọc nhanh
> - Tách chữ số ngoài cùng bên phải bằng phép chia lấy dư có dấu, rồi ghép vào kết quả bằng `acc × 10 + digit`.
> - Kiểm cận 32 bit **trước khi ghép**. Nếu `acc = 214748364`, chữ số mới chỉ được đến 7. Ở cận âm `acc = -214748364`, nó chỉ được xuống đến −8.
> - Giữ chữ số âm khi đầu vào âm để xử lý cả `−2147483648` mà vẫn dùng số nguyên 32 bit. Cách dùng chuỗi cũng hợp lệ nếu so độ dài và thứ tự chữ số trước khi đổi lại thành số.

> [!info] Bối cảnh
> Đây là bài LeetCode 7 tại [[posts/2026-12-01-neetcode-arithmetic|ga MISC-07: Số học]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung đang lấy thẻ số từ mép phải của một hàng rồi đưa sang hàng khác. Bạn chỉ cần biết vòng lặp và phép chia lấy dư.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Số nguyên có dấu 32 bit: miền từ `−2³¹` đến `2³¹−1`, với bên âm có thêm một giá trị.
> - Cắt về 0: bỏ phần lẻ khi chia, chẳng hạn `−48 ÷ 10` cho thương nguyên `−4`.
> - Tràn số (overflow): kết quả toán học vượt ngoài miền giá trị mà kiểu dữ liệu lưu được.

## Hình dung trước: chuyển thẻ sang khay bên cạnh

Mình đặt các thẻ `4, 8, 0` trên khay trái và giữ dấu âm ở mép khay. Lấy thẻ bên phải sang khay đích theo thứ tự `0, 8, 4` cho kết quả `−84`. Trước khi thêm thẻ, mình nhìn vạch giới hạn của khay đích để biết nó còn chứa được hàng mới hay không.

| Đời thường | Khái niệm |
|---|---|
| Nhấc thẻ cuối rồi thu ngắn khay trái | [[concepts/digit-decomposition\|Tách chữ số]] bằng chia lấy dư |
| Đẩy các thẻ cũ sang trái rồi ghi thẻ mới | Nối chữ số với `acc × 10 + digit` |
| Nhìn vạch giới hạn trước khi ghi | [[concepts/overflow-guard\|Kiểm cận trước phép tính]] |

```mermaid
flowchart TB
  A["Nhấc thẻ ngoài cùng"] --> B["So với vạch giới hạn"]
  B -- "vừa khay" --> C["Ghi thẻ vào khay đích"]
  B -- "vượt cận" --> D["Trả 0"]
  C --> E["Lặp đến khi hết thẻ"]
```

## Vấn đề: đảo thứ tự chữ số trong miền 32 bit

Cho một số nguyên `x` trong khoảng `−2147483648..2147483647`. Hãy đảo thứ tự chữ số thập phân, giữ dấu, và trả về `0` nếu số đảo nằm ngoài khoảng này. Đề giả định môi trường không có kiểu số nguyên 64 bit. Ví dụ, `−907` cho `−709`, `32000` cho `23`, còn `1563847412` cho `0` vì số đảo `2147483651` vượt cận trên. [Đề gốc LeetCode 7](https://leetcode.com/problems/reverse-integer/)

Mình từng nghĩ cứ đảo cho xong rồi mới kiểm tra. Trên kiểu `int` của Java hay `i32` của Rust, chính phép nhân hoặc phép cộng trong bước ghép chữ số đã có thể vượt cận. Cách kiểm phải dựa trên dữ liệu còn nằm trong miền biểu diễn.

## Cơ chế

### Cách trực tiếp: đảo chuỗi rồi so chữ số

Đổi `x` sang chuỗi, tách dấu, đảo phần chữ số và bỏ các số 0 ở đầu. Chuỗi rỗng cho kết quả 0. So chuỗi chữ số với cận `"2147483647"` cho số dương hoặc `"2147483648"` cho số âm. Kết quả đảo có tối đa 10 chữ số vì đầu vào là số 32 bit, nên mọi chuỗi ngắn hơn cận đều vừa. Cùng độ dài thì so từ trái sang phải, chữ số đầu tiên khác nhau quyết định. Sau khi biết vừa cận mới khôi phục dấu và đọc thành số. Với `d` chữ số, cách này dùng O(d) thời gian và O(d) bộ nhớ phụ.

### Cách một lượt: lấy dư và giữ cùng dấu

Mỗi bước lấy `digit` là số dư có cùng dấu với `x` (hoặc 0) và thu ngắn `x` bằng thương cắt về 0. Sau `k` bước, `acc` là giá trị của `k` chữ số bên phải đã lấy theo thứ tự ngược. Ví dụ với `−480`:

| Số còn lại trước bước | Chữ số vừa lấy | Kết quả đã ghép |
|---|---|---|
| `−480` | `0` | `0` |
| `−48` | `−8` | `−8` |
| `−4` | `−4` | `−84` |

Phân cận trên thành `214748364 × 10 + 7` và cận dưới thành `−214748364 × 10 − 8`. Nếu `acc` vượt phần thương ở phía tương ứng, mọi chữ số tiếp theo cùng dấu đều vượt cận. Nếu `acc` bằng phần thương, kết quả phụ thuộc chữ số cuối. Hai điều kiện chặn việc thực hiện phép nhân hoặc phép cộng nguy hiểm. Cách này dùng O(d) thời gian và O(1) bộ nhớ phụ.

Trong Node.js 24 trên máy mình, với 100.000 đầu vào 32 bit sinh bằng `(Math.imul(i + 1, 1597334677) ^ 0x5e2ba01d) | 0`, cả hai cách khớp một bản đối chiếu dùng `BigInt` riêng cho kiểm thử. Trung vị của 5 lượt sau 2 lượt làm nóng là 25,7 ms cho cách chuỗi và 9,5 ms cho cách lấy dư. Đây là số đo trên một runtime và một tập dữ liệu. Cách lấy dư bỏ phần cấp phát bộ đệm chữ số.

## Ví dụ chạy được

Tải mã có cả hai cách và bộ tự kiểm. [TypeScript](../code/neetcode-reverse-integer/reverse.ts) · [Python](../code/neetcode-reverse-integer/reverse.py) · [Go](../code/neetcode-reverse-integer/reverse.go) · [Java](../code/neetcode-reverse-integer/reverse.java) · [JavaScript](../code/neetcode-reverse-integer/reverse.js) · [PHP](../code/neetcode-reverse-integer/reverse.php) · [Rust](../code/neetcode-reverse-integer/reverse.rs).

Các tab trích hàm đảo bằng phép chia lấy dư.

```ts
function reverseDigits(x: number): number {
  let acc = 0;
  while (x !== 0) {
    const digit = x % 10;
    x = Math.trunc(x / 10);
    if (acc > 214748364 || (acc === 214748364 && digit > 7)) return 0;
    if (acc < -214748364 || (acc === -214748364 && digit < -8)) return 0;
    acc = acc * 10 + digit;
  }
  return acc;
}
```

```python
def reverse_digits(x):
    acc = 0
    while x:
        digit = x % 10
        if x < 0 and digit:
            digit -= 10
        x = (x - digit) // 10
        if acc > 214748364 or (acc == 214748364 and digit > 7):
            return 0
        if acc < -214748364 or (acc == -214748364 and digit < -8):
            return 0
        acc = acc * 10 + digit
    return acc
```

```go
func reverseDigits(x int32) int32 {
	var acc int32
	for x != 0 {
		digit := x % 10
		x /= 10
		if acc > 214748364 || (acc == 214748364 && digit > 7) {
			return 0
		}
		if acc < -214748364 || (acc == -214748364 && digit < -8) {
			return 0
		}
		acc = acc*10 + digit
	}
	return acc
}
```

```java
static int reverseDigits(int x) {
    int acc = 0;
    while (x != 0) {
        int digit = x % 10;
        x /= 10;
        if (acc > 214748364 || (acc == 214748364 && digit > 7)) return 0;
        if (acc < -214748364 || (acc == -214748364 && digit < -8)) return 0;
        acc = acc * 10 + digit;
    }
    return acc;
}
```

```js
function reverseDigits(x) {
  let acc = 0;
  while (x !== 0) {
    const digit = x % 10;
    x = Math.trunc(x / 10);
    if (acc > 214748364 || (acc === 214748364 && digit > 7)) return 0;
    if (acc < -214748364 || (acc === -214748364 && digit < -8)) return 0;
    acc = acc * 10 + digit;
  }
  return acc;
}
```

```php
function reverseDigits(int $x): int {
    $acc = 0;
    while ($x !== 0) {
        $digit = $x % 10;
        $x = intdiv($x, 10);
        if ($acc > 214748364 || ($acc === 214748364 && $digit > 7)) return 0;
        if ($acc < -214748364 || ($acc === -214748364 && $digit < -8)) return 0;
        $acc = $acc * 10 + $digit;
    }
    return $acc;
}
```

```rust
fn reverse_digits(mut x: i32) -> i32 {
    let mut acc = 0;
    while x != 0 {
        let digit = x % 10;
        x /= 10;
        if acc > 214748364 || (acc == 214748364 && digit > 7) {
            return 0;
        }
        if acc < -214748364 || (acc == -214748364 && digit < -8) {
            return 0;
        }
        acc = acc * 10 + digit;
    }
    acc
}
```

Cả bảy file đều in dòng dưới đây. Bộ ca thử số dương, số âm, số 0, số có nhiều số 0 ở cuối, hai cận đầu vào, kết quả sát hai cận và kết quả tràn theo hai dấu. Mỗi ca đối chiếu cả hai cách.

```text
12/12 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Đổi `x` sang trị tuyệt đối trước, rồi mới tách số. Với `−2147483648`, độ lớn `2147483648` vượt miền dương của `int` và `i32`. Giữ nguyên dấu giúp thương và số dư luôn nằm trong miền.
- Dùng thẳng `//` trong Python. `−48 // 10` cho `−5`, còn `−48 % 10` cho 2. Với `x < 0` và số dư khác 0, trừ 10 khỏi số dư rồi lấy thương chính xác bằng `(x - digit) // 10`.
- Dùng `Math.floor` trong TypeScript hoặc JavaScript cho thương âm. Dùng `Math.trunc` để bỏ phần lẻ về 0. Trong PHP, dùng `intdiv` vì `/` có thể trả số thực.
- Kiểm `acc` sau khi đã ghép. Java có thể cuộn giá trị `int` khi tràn, còn Rust có thể báo panic khi bật kiểm tra tràn. Chặn từ phần thương và chữ số giữ cùng một hành vi giữa các ngôn ngữ.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao chuỗi đảo của `32000` được đọc thành `23`?
> Ba số 0 trở thành các chữ số đầu và không đổi giá trị số. Bản lấy dư tự bỏ chúng vì ghép 0 vào `acc = 0` vẫn ra 0.

> [!question]- Nếu `acc = -214748364` và chữ số tiếp theo là `−9` thì sao?
> Phép ghép sẽ bằng `−2147483649`, nhỏ hơn cận dưới một đơn vị. Trả 0 trước phép ghép. Đây là phép thử của điều kiện biên, dù các đầu vào hợp lệ không nhất thiết đưa thuật toán tới mọi trạng thái biên.

> [!question]- Tại sao so chuỗi `"98"` với `"100"` theo thứ tự chữ cái lại dễ sai?
> So từng ký tự có thể xếp `"98"` sau `"100"`. Với số không có 0 ở đầu, ưu tiên độ dài trước và chỉ so từng chữ số khi độ dài bằng nhau.

## Tham khảo

- [LeetCode 7: Reverse Integer](https://leetcode.com/problems/reverse-integer/)
- [Java Language Specification: phép chia và số dư](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.17.3)
- [Python Language Reference: phép chia và số dư](https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations)
- [Rust Reference: phép toán số học và các trường hợp tràn](https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators)
- [ECMAScript: Math.trunc](https://tc39.es/ecma262/#sec-math.trunc)
- [Go specification: toán tử số nguyên](https://go.dev/ref/spec#Integer_operators)
- [PHP manual: intdiv](https://www.php.net/manual/en/function.intdiv.php)
