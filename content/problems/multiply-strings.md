---
title: "Multiply Strings"
description: "Nhân hai chuỗi chữ số bằng phép nhân dọc, rồi gộp các tích theo cột để chỉ cần truyền số nhớ một lượt."
date: 2026-12-01
tags: [algorithms, neetcode, arithmetic]
level: intermediate
draft: false
type: problem
lc: 43
sources:
  - https://leetcode.com/problems/multiply-strings/
  - https://gmplib.org/manual/Basecase-Multiplication.html
  - https://doc.rust-lang.org/std/primitive.str.html#method.bytes
  - https://www.php.net/manual/en/function.intdiv.php
---

> [!tldr] Đọc nhanh
> - Đề cho hai số dưới dạng chuỗi dài tới 200 chữ số mỗi chuỗi. Giữ [[concepts/digit-decomposition|từng chữ số]] và tính tích bằng phép nhân dọc.
> - Đếm vị trí từ hàng đơn vị. Tích cặp chữ số ở vị trí `i` và `j` góp vào cột `i + j`.
> - Dồn tích vào các cột trước, rồi [[concepts/carry-propagation|truyền số nhớ]] một lượt từ cột thấp lên cao. Thời gian O(mn), bộ nhớ phụ O(m + n).

> [!info] Bối cảnh
> Đây là bài LeetCode 43, thuộc [[posts/2026-12-01-neetcode-arithmetic|ga MISC-07: Số học]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung một cuốn vở ô ly đủ rộng cho cả phép nhân dọc của hai số rất dài. Bạn chỉ cần biết nhân một chữ số, cộng có nhớ và mảng.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Hàng đơn vị có chỉ số 0 trong các mảng của bài, hàng chục là 1, hàng trăm là 2.
> - Tích riêng là kết quả khi nhân số thứ nhất với một chữ số của số thứ hai và dịch theo hàng của chữ số đó.
> - Chuẩn hóa một cột nghĩa là giữ phần dư khi chia cho 10 tại cột đó, rồi chuyển phần nguyên của thương sang cột bên trái.

## Hình dung trước: nhân trên giấy ô ly

Mình đặt `41 × 27`. Dòng nhân với 7 cho 287. Dòng nhân với 2 ở hàng chục cho 820. Cộng hai dòng được 1107. Nếu sổ chỉ có chỗ cho một dòng, mình có thể ghi các tích chưa chuẩn hóa vào đúng cột rồi xử lý số nhớ sau.

| Đời thường | Khái niệm |
|---|---|
| Đặt các ô theo hàng đơn vị, chục, trăm | Vị trí chữ số, tính từ phải sang trái |
| Dòng 820 dịch một cột so với dòng 287 | Tích riêng của một chữ số hàng chục |
| Ghi các tích nhỏ vào đúng cột | Dồn các tích cặp chữ số |
| Cột có 10 trở lên thì chuyển phần chục | Truyền số nhớ |

```mermaid
flowchart TB
  A["41 × 27"] --> B["Dòng đơn vị<br/>41 × 7 = 287"]
  B --> C["Dòng hàng chục<br/>41 × 20 = 820"]
  C --> D["Cộng hai dòng<br/>1107"]
```

## Vấn đề: nhân số dài mà vẫn giữ dạng chữ số

Mỗi đầu vào là chuỗi có từ 1 đến 200 chữ số thập phân, biểu diễn số nguyên không âm. Chỉ số 0 được viết là `"0"`, các số khác bắt đầu bằng chữ số khác 0. Trả tích dưới dạng chuỗi với cách viết tương tự. Đề cấm chuyển thẳng cả chuỗi thành số nguyên và dùng thư viện số nguyên lớn. [Đề gốc LeetCode 43](https://leetcode.com/problems/multiply-strings/)

Đổi cả chuỗi thành một số là điều mình làm đầu tiên khi dùng máy tính. Ở bài này, ngoài quy định của đề, một tích có tới 400 chữ số cũng vượt xa độ chính xác của các kiểu số nguyên thông thường.

## Cơ chế

### Cách trực tiếp: dựng và cộng từng tích riêng

Đặt `x` là chuỗi dài hơn, còn `y` là chuỗi ngắn hơn. Duyệt chữ số `i` của `y` theo thứ tự từ hàng đơn vị. Nhân toàn bộ `x` với chữ số đó, có nhớ như nhân tay. Ghi chữ số đơn vị của tích riêng vào cột `i` để dịch nó thêm `i` hàng. Sau đó cộng cả dòng mới vào tổng tạm.

Với độ dài m và n, bản này dùng O(min(m, n) × (m + n)) thời gian, tương đương O(mn), vì số vòng cộng dòng là độ dài của chuỗi ngắn hơn. Tổng tạm và dòng đang cộng chiếm O(m + n) ô tại mỗi thời điểm. Bản minh họa tạo lại một dòng đệm mỗi vòng.

### Cách chính: dồn tích theo cột rồi truyền số nhớ

Chữ số `a` ở vị trí `i` biểu diễn `a × 10ⁱ`. Chữ số `b` ở vị trí `j` biểu diễn `b × 10ʲ`. Nhân chúng cho `(a × b) × 10^(i+j)`, nên với mọi cặp ta chỉ cộng `a × b` vào `digits[i + j]`. Đây là cách triển khai tính phân phối của phép nhân trên từng chữ số. Mảng có m + n ô vì hai đầu vào nhỏ hơn 10ᵐ và 10ⁿ, nên tích nhỏ hơn 10^(m+n).

Duyệt từ ô thấp đến ô cao. Nếu một ô có giá trị `s`, chuyển `s // 10` lên ô kế tiếp và giữ `s % 10` tại chỗ. Bước này giữ nguyên giá trị của cả mảng và chốt chữ số hiện tại, vì các bước về sau chỉ thay đổi các ô cao hơn. Với `41 × 27`, cột đơn vị nhận 7, cột chục nhận 28 + 2 = 30, cột trăm nhận 8. Truyền số nhớ cho mảng `[7, 30, 8, 0]` cho ra `[7, 0, 1, 1]`. Đọc từ hàng cao xuống thấp được `"1107"`.

```mermaid
flowchart TB
  A["Tổng theo cột<br/>[7, 30, 8, 0]"] --> B["Hàng chục giữ 0<br/>Đẩy 3 lên hàng trăm"]
  B --> C["Hàng trăm giữ 1<br/>Đẩy 1 lên hàng nghìn"]
  C --> D["Đọc từ hàng nghìn<br/>1107"]
```

Có mn lần nhân cặp chữ số và một lượt chuẩn hóa O(m + n); thời gian là O(mn), bộ nhớ phụ O(m + n). Cột thô lớn nhất không quá `200 × 81 = 16.200`. Khi truyền nhớ, cột có thể nhận tối đa 1.800 nữa: nếu tổng sau khi nhận nhớ không vượt 18.000, số nhớ chuyển tiếp không vượt 1.800. Do đó một kiểu số nguyên 32 bit đủ cho các ô.

Mình gắn bộ đếm vào bản JavaScript và chạy hai chuỗi gồm 200 chữ số 9. Cả hai cách tạo kết quả 400 chữ số sau **40.000** phép nhân cặp. Cách dựng dòng chuẩn hóa **120.000** ô trong hai vòng lặp nhân và cộng, còn cách dồn cột chuẩn hóa **399** ô trong lượt truyền nhớ. Mình đếm các lần lấy dư để chốt ô, nên các số này không gồm cấp phát, chuyển ký tự hay xuất chuỗi.

## Ví dụ chạy được

Các tab trích cách dồn cột. Mỗi file tải về có cả hai cách và cùng bảy ca kiểm tra: một chữ số ở mỗi phía, tích có 0 ở giữa, nhân với 0 hoặc 1, truyền nhớ qua nhiều cột và hai đầu vào dài tối đa.

```ts
function render(digits: number[]): string {
  while (digits.length > 1 && digits[digits.length - 1] === 0) digits.pop()
  return digits.reverse().join('')
}

function multiplyColumns(a: string, b: string): string {
  const digits = new Array(a.length + b.length).fill(0)
  for (let i = 0; i < a.length; i++) {
    const left = Number(a[a.length - 1 - i])
    for (let j = 0; j < b.length; j++) {
      digits[i + j] += left * Number(b[b.length - 1 - j])
    }
  }
  for (let k = 0; k < digits.length - 1; k++) {
    digits[k + 1] += Math.floor(digits[k] / 10)
    digits[k] %= 10
  }
  return render(digits)
}
```

```python
def render(digits):
    while len(digits) > 1 and digits[-1] == 0:
        digits.pop()
    return "".join(map(str, reversed(digits)))

def multiply_columns(a, b):
    digits = [0] * (len(a) + len(b))
    for i, left in enumerate(reversed(a)):
        for j, right in enumerate(reversed(b)):
            digits[i + j] += int(left) * int(right)
    for k in range(len(digits) - 1):
        carry, digits[k] = divmod(digits[k], 10)
        digits[k + 1] += carry
    return render(digits)
```

```go
func render(digits []int) string {
	end := len(digits) - 1
	for end > 0 && digits[end] == 0 {
		end--
	}
	answer := make([]byte, end+1)
	for k := end; k >= 0; k-- {
		answer[end-k] = byte(digits[k]) + '0'
	}
	return string(answer)
}

func multiplyColumns(a, b string) string {
	digits := make([]int, len(a)+len(b))
	for i := 0; i < len(a); i++ {
		left := int(a[len(a)-1-i] - '0')
		for j := 0; j < len(b); j++ {
			digits[i+j] += left * int(b[len(b)-1-j]-'0')
		}
	}
	for k := 0; k < len(digits)-1; k++ {
		digits[k+1] += digits[k] / 10
		digits[k] %= 10
	}
	return render(digits)
}
```

```java
static String render(int[] digits) {
    int end = digits.length - 1;
    while (end > 0 && digits[end] == 0) end--;
    StringBuilder answer = new StringBuilder(end + 1);
    for (int k = end; k >= 0; k--) answer.append((char) ('0' + digits[k]));
    return answer.toString();
}

static String multiplyColumns(String a, String b) {
    int[] digits = new int[a.length() + b.length()];
    for (int i = 0; i < a.length(); i++) {
        int left = a.charAt(a.length() - 1 - i) - '0';
        for (int j = 0; j < b.length(); j++) {
            digits[i + j] += left * (b.charAt(b.length() - 1 - j) - '0');
        }
    }
    for (int k = 0; k < digits.length - 1; k++) {
        digits[k + 1] += digits[k] / 10;
        digits[k] %= 10;
    }
    return render(digits);
}
```

```js
function render(digits) {
  while (digits.length > 1 && digits[digits.length - 1] === 0) digits.pop()
  return digits.reverse().join('')
}

function multiplyColumns(a, b) {
  const digits = new Array(a.length + b.length).fill(0)
  for (let i = 0; i < a.length; i++) {
    const left = Number(a[a.length - 1 - i])
    for (let j = 0; j < b.length; j++) {
      digits[i + j] += left * Number(b[b.length - 1 - j])
    }
  }
  for (let k = 0; k < digits.length - 1; k++) {
    digits[k + 1] += Math.floor(digits[k] / 10)
    digits[k] %= 10
  }
  return render(digits)
}
```

```php
function render(array $digits): string {
    while (count($digits) > 1 && $digits[count($digits) - 1] === 0) array_pop($digits);
    return implode('', array_reverse($digits));
}

function multiplyColumns(string $a, string $b): string {
    $digits = array_fill(0, strlen($a) + strlen($b), 0);
    for ($i = 0; $i < strlen($a); $i++) {
        $left = (int) $a[strlen($a) - 1 - $i];
        for ($j = 0; $j < strlen($b); $j++) {
            $digits[$i + $j] += $left * (int) $b[strlen($b) - 1 - $j];
        }
    }
    for ($k = 0; $k < count($digits) - 1; $k++) {
        $digits[$k + 1] += intdiv($digits[$k], 10);
        $digits[$k] %= 10;
    }
    return render($digits);
}
```

```rust
fn render(mut digits: Vec<u32>) -> String {
    while digits.len() > 1 && digits.last() == Some(&0) {
        digits.pop();
    }
    digits
        .iter()
        .rev()
        .map(|&d| char::from(b'0' + d as u8))
        .collect()
}

fn multiply_columns(a: &str, b: &str) -> String {
    let mut digits = vec![0; a.len() + b.len()];
    for (i, left) in a.bytes().rev().enumerate() {
        let left = u32::from(left - b'0');
        for (j, right) in b.bytes().rev().enumerate() {
            digits[i + j] += left * u32::from(right - b'0');
        }
    }
    for k in 0..digits.len() - 1 {
        digits[k + 1] += digits[k] / 10;
        digits[k] %= 10;
    }
    render(digits)
}
```

Tải mã: [TypeScript](../code/neetcode-multiply-strings/product.ts) · [Python](../code/neetcode-multiply-strings/product.py) · [Go](../code/neetcode-multiply-strings/product.go) · [Java](../code/neetcode-multiply-strings/product.java) · [JavaScript](../code/neetcode-multiply-strings/product.js) · [PHP](../code/neetcode-multiply-strings/product.php) · [Rust](../code/neetcode-multiply-strings/product.rs).

Mỗi ngôn ngữ in:

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- `i + j` chỉ đúng với chỉ số đếm từ **phải**. Chuỗi lưu chữ số lớn trước, nên mã đọc `a[a.length - 1 - i]` hoặc dùng bộ duyệt đảo chiều.
- Chuyển toàn bộ số sang kiểu số nguyên hoặc `Number` sẽ vướng giới hạn độ dài và vi phạm đề. Chuyển từng chữ số để lấy giá trị từ 0 đến 9 là đủ.
- Đọc các cột trước khi truyền hết số nhớ sẽ ghép các giá trị lớn hơn 9. Sau khi truyền, chỉ bỏ số 0 đầu và giữ ít nhất một chữ số cho tích 0.
- Java trừ ký tự `'0'`, Go và Rust đọc byte ASCII. Cần đổi sang kiểu nguyên rộng trước khi cộng nhiều tích nhỏ trong một cột. Rust dùng `bytes()` vì `str` có mã hóa UTF-8, còn đề chỉ cho chữ số ASCII. PHP dùng `intdiv` cho số nhớ và `===` khi kiểm chuỗi kết quả.

## Câu hỏi tự kiểm tra

> [!question]- Chữ số 8 ở hàng chục nhân chữ số 7 ở hàng trăm góp vào ô nào?
> Vị trí là 1 + 2 = 3. Cột hàng nghìn nhận 56 trước khi truyền số nhớ.

> [!question]- Vì sao chuẩn hóa từ cột thấp đến cao?
> Mỗi cột chỉ gửi số nhớ sang cột kế tiếp cao hơn. Khi tới một cột, mình đã nhận hết phần chuyển lên từ các cột thấp hơn.

> [!question]- Vì sao m + n ô luôn đủ?
> Với độ dài m và n, hai số nhỏ hơn 10ᵐ và 10ⁿ. Tích nhỏ hơn 10^(m+n), nên cần nhiều nhất m + n chữ số.

## Tham khảo

- [LeetCode 43: Multiply Strings](https://leetcode.com/problems/multiply-strings/)
- [GNU MP: phép nhân cơ sở theo hàng cột](https://gmplib.org/manual/Basecase-Multiplication.html)
- [Rust: duyệt các byte của chuỗi](https://doc.rust-lang.org/std/primitive.str.html#method.bytes)
- [PHP: phép chia nguyên](https://www.php.net/manual/en/function.intdiv.php)
