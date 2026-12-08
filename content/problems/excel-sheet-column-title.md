---
title: "Excel Sheet Column Title"
description: "Đổi số thứ tự cột thành tên cột kiểu Excel (A, Z, AA, ZY…), một hệ cơ số 26 không có chữ số 0, nên phải trừ 1 trước mỗi lần lấy dư."
date: 2026-12-08
tags: [algorithms, neetcode, math, string]
type: problem
lc: 168
level: beginner
draft: false
sources:
  - https://leetcode.com/problems/excel-sheet-column-title/
  - https://leetcode.com/problems/excel-sheet-column-number/
  - https://en.wikipedia.org/wiki/Bijective_numeration
---

> [!tldr] Đọc nhanh
> - Tên cột Excel là một số viết trong **hệ cơ số 26 không có chữ số 0**: A là 1, Z là 26, sau Z là AA. Mỗi chữ mang giá trị từ 1 tới 26 chứ không phải từ 0 tới 25.
> - Vì thiếu chữ số 0, cách đổi cơ số quen thuộc (`n % 26` rồi `n / 26`) bị lệch ở mọi bội của 26. Sửa bằng một phép trừ: `n − 1` trước khi lấy dư, chữ cuối là `'A' + (n − 1) % 26`, phần còn lại là `(n − 1) / 26`.
> - Vòng lặp chạy một lượt cho mỗi chữ của kết quả. Với n tới 2³¹ − 1, tên dài nhất là `FXSHRXW`, 7 chữ.
> - Cách đếm từng cột từ A cũng đúng nhưng tốn n − 1 bước: với n = 10⁸ mất 264 ms, cách trừ 1 mất 2 µs.

> [!info] Bối cảnh
> Đây là bài LeetCode 168, thuộc [[posts/2026-12-01-neetcode-arithmetic|ga MISC-07: Số học]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Ga này tách một số thành từng chữ số bằng thương và phần dư. Bài này dùng đúng thao tác đó, chỉ khác là bảng chữ số bắt đầu từ 1. Bạn chỉ cần biết vòng lặp, phép chia lấy dư và cách đổi một chữ cái sang mã số của nó.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/digit-decomposition|Digit Decomposition]] là tách một số thành từng chữ số bằng phần dư và thương. Bài này tách theo cơ số 26 thay vì 10.
> - [[concepts/bijective-numeration|Bijective Numeration]] (hệ đếm không có chữ số 0) là cách viết số mà chữ số chạy từ 1 tới k. Mỗi số dương có đúng một cách viết, và không có số nào viết được bằng chuỗi rỗng ngoài số 0.
> - [[concepts/carry-propagation|Carry Propagation]] là chuyển phần vượt quá sang cột bên trái. Cách đếm từng cột dùng nó khi một chữ quay qua Z.
> - **Mã ASCII**: mỗi chữ in hoa có một số, `'A'` là 65 và `'Z'` là 90. Chữ thứ d (đếm từ 0) là `65 + d`.

## Hình dung trước: đồng hồ công-tơ-mét không có nấc 0

Hãy tưởng tượng một đồng hồ đếm số của xe, nhưng mỗi bánh xe chỉ in 26 nấc A tới Z, không có nấc trống. Lúc đầu chỉ có một bánh, chỉ A. Mỗi lần xe chạy thêm một nấc, bánh bên phải quay một nấc. Khi bánh đang ở Z, nó quay về A và đẩy bánh bên trái thêm một nấc. Nếu bên trái chưa có bánh, người ta gắn thêm một bánh mới chỉ A.

Bài hỏi: sau khi đếm tới số n, đồng hồ hiện chữ gì? Đếm từng nấc thì chắc chắn ra đúng, nhưng phải quay n − 1 lần. Muốn đọc ngay, mình cần biết mỗi bánh đang ở nấc nào mà không phải quay.

| Đời thường | Khái niệm |
|---|---|
| Một bánh xe trên đồng hồ | Một chữ của tên cột |
| Nấc A tới Z | Chữ số từ 1 tới 26 |
| Không có nấc trống | Không có chữ số 0 |
| Z quay về A, đẩy bánh trái | Nhớ sang trái khi tăng |
| Gắn thêm bánh mới chỉ A | Tên dài thêm một chữ |
| Đếm từng nấc từ đầu | Cách 1, n − 1 lần tăng |
| Đọc thẳng nấc của từng bánh | Cách 2, trừ 1 rồi chia 26 |

```mermaid
flowchart TB
  A["Bánh phải ở nấc nào?<br/>(n − 1) % 26"]
  B["Ghi chữ 'A' + nấc"]
  C["Bỏ bánh phải đi:<br/>n = (n − 1) / 26"]
  D["Còn n > 0?"]
  E["Đảo thứ tự các chữ<br/>đã ghi: ra tên cột"]
  A --> B --> C --> D
  D -- "còn" --> A
  D -- "hết" --> E
```

## Vấn đề: số cột thành tên cột

Cho số nguyên `columnNumber` với 1 ≤ columnNumber ≤ 2³¹ − 1. Trả về tên của cột đó trong bảng tính Excel: cột 1 là A, cột 26 là Z, cột 27 là AA, cột 28 là AB, và cứ thế. [Đề gốc LeetCode 168](https://leetcode.com/problems/excel-sheet-column-title/)

Mình từng nghĩ đây chỉ là đổi sang cơ số 26 rồi thay chữ số bằng chữ cái. Thử với 26: `26 % 26 = 0`, chữ số 0 không có chữ cái nào. Nếu cho 0 thành Z rồi chia tiếp, `26 / 26 = 1` cho thêm A, kết quả `AZ`. Đúng ra phải là `Z`. Lý do là hệ này không có chữ số 0: Z đứng ở vị trí 26 và vẫn là một chữ, chứ không phải "0 và nhớ 1" như trong hệ thập phân.

Đếm số tên có từng độ dài giúp thấy rõ hơn. Có 26 tên một chữ (A…Z), 26² = 676 tên hai chữ (AA…ZZ), 26³ tên ba chữ. Vậy ZZ là cột 26 + 676 = 702, và AAA là cột 703.

## Cơ chế

### Cách 1: đếm từng cột

Giữ tên hiện tại dưới dạng mảng chữ số 0..25, bắt đầu ở `[0]` (tức A). Tăng n − 1 lần. Mỗi lần tăng đi từ phải sang trái: chữ nào đang là Z thì về A và đi tiếp sang trái; gặp chữ khác Z thì cộng một rồi dừng. Đi hết mà vẫn còn nhớ thì thêm A vào đầu.

Cách này đúng theo đúng định nghĩa thứ tự cột, nên dùng làm mốc để kiểm tra cách 2. Một lần tăng thường chỉ đổi chữ cuối, và cứ 26 lần mới nhớ một lần, nên tổng chi phí là O(n) thời gian. Bộ nhớ O(log n). Với n gần 2³¹ thì quá chậm.

### Cách 2: hệ cơ số 26 không có chữ số 0

Viết n dưới dạng `n = d_k·26^k + … + d_1·26 + d_0` với mỗi `d_i` từ 1 tới 26. Chữ cuối là `d_0`. Vì `d_0` nằm trong 1..26, mình có:

- `n = 26·q + d_0`, với q là giá trị của phần tên còn lại;
- `n − 1 = 26·q + (d_0 − 1)`, và `d_0 − 1` nằm trong 0..25.

Vậy `(n − 1) % 26` cho đúng `d_0 − 1`, tức chữ cuối là `'A' + (n − 1) % 26`. Còn `(n − 1) / 26` (chia lấy nguyên) cho đúng q. Lặp lại với q cho tới khi q bằng 0, rồi đảo thứ tự các chữ đã ghi. Đây là [[concepts/digit-decomposition|Digit Decomposition]] với một bước dịch: trừ 1 để đưa chữ số 1..26 về 0..25 trước khi tách.

Chạy tay với n = 701:

| Lượt | n | n − 1 | (n − 1) % 26 | Chữ | (n − 1) / 26 |
|---|---|---|---|---|---|
| 1 | 701 | 700 | 24 | Y | 26 |
| 2 | 26 | 25 | 25 | Z | 0 |

Đọc ngược được `ZY`. Kiểm tra lại: Z·26 + Y = 26·26 + 25 = 701.

Với n = 26, lượt đầu cho `(26 − 1) % 26 = 25`, chữ Z, rồi `25 / 26 = 0`, dừng. Phép trừ 1 chính là chỗ cách đổi cơ số thường bị thiếu.

Mỗi lượt chia n cho 26, nên số lượt bằng số chữ của kết quả, O(log₂₆ n). Với n = 2³¹ − 1 là 7 lượt, cho `FXSHRXW`. Bộ nhớ chỉ là chuỗi kết quả.

Chiều ngược lại là LeetCode 171 (Excel Sheet Column Number): đọc từ trái sang, `n = n·26 + (chữ − 'A' + 1)`. File chạy được dùng nó để kiểm tra khứ hồi.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Đếm từng cột | O(n) | O(log n) |
| Trừ 1 rồi chia 26 | O(log n) | O(log n) cho kết quả |

### Đo: đếm từng cột so với chia 26

Đoạn đo trong `solution.ts` trên Node 24:

| n | Tên cột | Đếm từng cột | Trừ 1 rồi chia 26 |
|---|---|---|---|
| 10⁶ | BDWGN | 2,7 ms | 0,8 µs |
| 10⁷ | UVXWJ | 26,8 ms | 1,2 µs |
| 10⁸ | HJUNYV | 264,0 ms | 1,9 µs |

Cách 1 tăng tuyến tính theo n. Ở giới hạn 2³¹ − 1 nó cần khoảng 5,7 giây, còn cách 2 vẫn chỉ 7 lượt.

## Ví dụ chạy được

[TypeScript](../code/neetcode-excel-sheet-column-title/solution.ts) · [Python](../code/neetcode-excel-sheet-column-title/solution.py) · [Go](../code/neetcode-excel-sheet-column-title/solution.go) · [Java](../code/neetcode-excel-sheet-column-title/solution.java) · [JavaScript](../code/neetcode-excel-sheet-column-title/solution.js) · [PHP](../code/neetcode-excel-sheet-column-title/solution.php) · [Rust](../code/neetcode-excel-sheet-column-title/solution.rs)

```ts
// Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
// Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
function convertToTitleCount(n: number): string {
    const s: number[] = [0] // 0 là A, 25 là Z
    for (let step = 1; step < n; step++) {
        let i = s.length - 1
        while (i >= 0 && s[i] === 25) {
            s[i] = 0
            i--
        }
        if (i < 0) s.unshift(0) // ZZ…Z → AA…A, thêm một chữ ở đầu
        else s[i]++
    }
    return s.map(d => String.fromCharCode(65 + d)).join("")
}

// Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
// Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
function convertToTitle(n: number): string {
    const out: string[] = []
    while (n > 0) {
        n-- // Z là 26: (26 − 1) % 26 = 25 → "Z", và 26 − 1 chia 26 được 0, dừng
        out.push(String.fromCharCode(65 + (n % 26)))
        n = Math.floor(n / 26)
    }
    return out.reverse().join("")
}

// Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
function titleToNumber(title: string): number {
    let n = 0
    for (const ch of title) n = n * 26 + (ch.charCodeAt(0) - 64)
    return n
}
```

```python
# Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
# Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
def convert_to_title_count(n: int) -> str:
    s = [0]  # 0 là A, 25 là Z
    for _ in range(1, n):
        i = len(s) - 1
        while i >= 0 and s[i] == 25:
            s[i] = 0
            i -= 1
        if i < 0:
            s.insert(0, 0)  # ZZ…Z → AA…A, thêm một chữ ở đầu
        else:
            s[i] += 1
    return "".join(chr(65 + d) for d in s)


# Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
# Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
def convert_to_title(n: int) -> str:
    out = []
    while n > 0:
        n, r = divmod(n - 1, 26)  # Z là 26: divmod(25, 26) = (0, 25) → "Z", dừng
        out.append(chr(65 + r))
    return "".join(reversed(out))


# Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
def title_to_number(title: str) -> int:
    n = 0
    for ch in title:
        n = n * 26 + (ord(ch) - 64)
    return n
```

```go
// Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
// Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
func convertToTitleCount(n int) string {
	s := []byte{'A'}
	for step := 1; step < n; step++ {
		i := len(s) - 1
		for i >= 0 && s[i] == 'Z' {
			s[i] = 'A'
			i--
		}
		if i < 0 {
			s = append([]byte{'A'}, s...) // ZZ…Z → AA…A, thêm một chữ ở đầu
		} else {
			s[i]++
		}
	}
	return string(s)
}

// Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
// Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
func convertToTitle(n int) string {
	var out []byte
	for n > 0 {
		n-- // Z là 26: (26 − 1) % 26 = 25 → "Z", và 25 / 26 = 0, dừng
		out = append(out, byte('A'+n%26))
		n /= 26
	}
	for i, j := 0, len(out)-1; i < j; i, j = i+1, j-1 {
		out[i], out[j] = out[j], out[i]
	}
	return string(out)
}

// Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
func titleToNumber(title string) int {
	n := 0
	for _, ch := range title {
		n = n*26 + int(ch-'A'+1)
	}
	return n
}
```

```java
// Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
// Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
static String convertToTitleCount(int n) {
    StringBuilder s = new StringBuilder("A");
    for (int step = 1; step < n; step++) {
        int i = s.length() - 1;
        while (i >= 0 && s.charAt(i) == 'Z') {
            s.setCharAt(i, 'A');
            i--;
        }
        if (i < 0) s.insert(0, 'A'); // ZZ…Z → AA…A, thêm một chữ ở đầu
        else s.setCharAt(i, (char) (s.charAt(i) + 1));
    }
    return s.toString();
}

// Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
// Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
static String convertToTitle(int n) {
    StringBuilder out = new StringBuilder();
    while (n > 0) {
        n--; // Z là 26: (26 − 1) % 26 = 25 → "Z", và 25 / 26 = 0, dừng
        out.append((char) ('A' + n % 26)); // thiếu (char) thì append in ra số
        n /= 26;
    }
    return out.reverse().toString();
}

// Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
static int titleToNumber(String title) {
    int n = 0;
    for (char ch : title.toCharArray()) n = n * 26 + (ch - 'A' + 1);
    return n;
}
```

```js
// Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
// Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
function convertToTitleCount(n) {
    const s = [0] // 0 là A, 25 là Z
    for (let step = 1; step < n; step++) {
        let i = s.length - 1
        while (i >= 0 && s[i] === 25) {
            s[i] = 0
            i--
        }
        if (i < 0) s.unshift(0) // ZZ…Z → AA…A, thêm một chữ ở đầu
        else s[i]++
    }
    return s.map(d => String.fromCharCode(65 + d)).join("")
}

// Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
// Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
function convertToTitle(n) {
    const out = []
    while (n > 0) {
        n-- // Z là 26: (26 − 1) % 26 = 25 → "Z", và 26 − 1 chia 26 được 0, dừng
        out.push(String.fromCharCode(65 + (n % 26)))
        n = Math.floor(n / 26) // phép / của JS cho số thực, phải làm tròn xuống
    }
    return out.reverse().join("")
}

// Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
function titleToNumber(title) {
    let n = 0
    for (const ch of title) n = n * 26 + (ch.charCodeAt(0) - 64)
    return n
}
```

```php
<?php
// Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
// Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
function convertToTitleCount(int $n): string {
    $s = [0]; // 0 là A, 25 là Z
    for ($step = 1; $step < $n; $step++) {
        $i = count($s) - 1;
        while ($i >= 0 && $s[$i] === 25) {
            $s[$i] = 0;
            $i--;
        }
        if ($i < 0) array_unshift($s, 0); // ZZ…Z → AA…A, thêm một chữ ở đầu
        else $s[$i]++;
    }
    return implode('', array_map(fn($d) => chr(65 + $d), $s));
}

// Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
// Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
function convertToTitle(int $n): string {
    $out = '';
    while ($n > 0) {
        $n--; // Z là 26: (26 − 1) % 26 = 25 → "Z", và intdiv(25, 26) = 0, dừng
        $out = chr(65 + $n % 26) . $out;
        $n = intdiv($n, 26); // $n / 26 cho số thực, vòng lặp sẽ không dừng đúng lúc
    }
    return $out;
}

// Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
function titleToNumber(string $title): int {
    $n = 0;
    foreach (str_split($title) as $ch) $n = $n * 26 + (ord($ch) - 64);
    return $n;
}
```

```rust
// Cách 1: đếm như đồng hồ công-tơ-mét. Bắt đầu ở "A", tăng tên cột n − 1 lần.
// Mỗi lần tăng: chữ cuối khác Z thì lên một chữ; là Z thì về A và nhớ sang trái.
fn convert_to_title_count(n: i32) -> String {
    let mut s: Vec<u8> = vec![b'A'];
    for _ in 1..n {
        let mut i = s.len();
        while i > 0 && s[i - 1] == b'Z' {
            s[i - 1] = b'A';
            i -= 1;
        }
        if i == 0 {
            s.insert(0, b'A'); // ZZ…Z → AA…A, thêm một chữ ở đầu
        } else {
            s[i - 1] += 1;
        }
    }
    String::from_utf8(s).unwrap()
}

// Cách 2: hệ cơ số 26 không có chữ số 0 (chữ số từ 1 tới 26).
// Trừ 1 trước khi lấy dư để đưa chữ số về 0..25, rồi chia 26.
fn convert_to_title(column_number: i32) -> String {
    let mut n = column_number;
    let mut out: Vec<u8> = Vec::new();
    while n > 0 {
        n -= 1; // Z là 26: (26 − 1) % 26 = 25 → "Z", và 25 / 26 = 0, dừng
        out.push(b'A' + (n % 26) as u8);
        n /= 26;
    }
    out.reverse();
    String::from_utf8(out).unwrap()
}

// Chiều ngược (LeetCode 171), dùng để kiểm tra khứ hồi.
fn title_to_number(title: &str) -> i64 {
    title.bytes().fold(0i64, |n, ch| n * 26 + (ch - b'A' + 1) as i64)
}
```

Mỗi file kiểm 12 ca. Mười ca cố định gồm A, Z, AA, AB, AZ, ZY, ZZ, AAA, ZZZ và n = 2³¹ − 1. Ca thứ mười một so cách 1 với cách 2 cho mọi n từ 1 tới 5.000. Ca thứ mười hai sinh 300 số ngẫu nhiên tới 2³¹ − 1 bằng cùng một bộ sinh số Park-Miller ở mọi ngôn ngữ, đổi sang tên rồi đổi về bằng hàm của LeetCode 171, và đòi ra lại đúng số ban đầu. Kết quả của cả bảy ngôn ngữ:

```text
12/12 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên trước dòng kết quả:

```text
n=1000000: BDWGN; đếm từng cột 2.7 ms; cơ số 26 0.8 µs; khớp: true
n=10000000: UVXWJ; đếm từng cột 26.8 ms; cơ số 26 1.2 µs; khớp: true
n=100000000: HJUNYV; đếm từng cột 264.0 ms; cơ số 26 1.9 µs; khớp: true
12/12 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Lấy dư trước khi trừ 1.** `n % 26` cho 0 ở mọi bội của 26 (Z, AZ, ZZ…). Ghép thêm "0 thành Z" mà không chỉnh thương thì 26 thành `AZ` và 52 thành `BZ`. Phải trừ 1 trước rồi mới lấy cả dư lẫn thương.
- **Trừ 1 một lần ở đầu thay vì ở mỗi lượt.** Mỗi chữ đều nằm trong 1..26, nên lượt nào cũng phải dịch. Trừ một lần cho n = 27 ra `BA` thay vì `AA`.
- **Quên đảo kết quả.** Vòng lặp sinh chữ từ phải sang trái. Với 28, nối thẳng cho `BA` thay vì `AB`.
- **Coi đây là hệ cơ số 27 có chữ số 0 bỏ trống.** Hệ không có 0 vẫn chỉ có 26 chữ số. Mọi số dương có đúng một tên, và mỗi tên ứng với đúng một số.
- **JavaScript và PHP: `/` cho số thực.** `25 / 26` là 0,96 chứ không phải 0, vòng lặp chạy thêm và sinh chữ rác. Dùng `Math.floor` hoặc `intdiv`.
- **Java: `append('A' + n % 26)` in ra số.** `'A' + int` có kiểu `int`, nên `StringBuilder` ghi ra số, chẳng hạn "90" thay vì Z. Phải ép `(char)`.
- **Python: `chr(64 + n % 26)` khi dư bằng 0 cho `@`.** Đây là cùng lỗi thiếu chữ số 0, chỉ lộ ra ở dạng khác.
- **Go: `'A' + n%26` có kiểu `int`.** Hằng `'A'` không có kiểu riêng nên đổi theo `n`. Phải đổi `byte(...)` trước khi ghép vào `[]byte`. Còn `string(x)` với x kiểu `int` cho ký tự có mã x chứ không phải chữ số, và `go vet` cảnh báo dòng đó.
- **Tràn số?** n tối đa 2³¹ − 1, nên `n − 1` không tràn. Hàm ngược của LeetCode 171 nhân 26 rồi cộng; với `FXSHRXW` kết quả đúng bằng 2³¹ − 1, vừa khít `int` 32 bit; tên nào đứng sau nó thì tràn.

## Câu hỏi tự kiểm tra

> [!question]- Cột 52 tên gì, và vì sao n % 26 cho kết quả sai ở đây?
> `(52 − 1) % 26 = 25` là Z, `(52 − 1) / 26 = 1` là A. Tên là `AZ`. Với `52 % 26 = 0` thì không có chữ nào ứng với 0, và nếu cho 0 thành Z mà vẫn lấy `52 / 26 = 2` thì ra `BZ`, sai.

> [!question]- AAA là cột số mấy, và vì sao?
> Có 26 tên một chữ và 26² = 676 tên hai chữ, tổng 702 tên đứng trước mọi tên ba chữ. AAA là tên ba chữ đầu tiên, nên là cột 703. Tính trực tiếp: 1·26² + 1·26 + 1 = 703.

> [!question]- Vì sao (n − 1) / 26 cho đúng giá trị của phần tên còn lại?
> Viết `n = 26·q + d` với chữ cuối d trong 1..26. Khi đó `n − 1 = 26·q + (d − 1)` và `d − 1` trong 0..25, nên phép chia lấy nguyên cho đúng q và phần dư là `d − 1`.

> [!question]- Đổi đề thành tên dùng 10 chữ A…J thay vì 26 chữ, lời giải đổi thế nào?
> Chỉ thay 26 bằng 10: chữ cuối là `'A' + (n − 1) % 10`, phần còn lại `(n − 1) / 10`. Đó vẫn là hệ đếm không có chữ số 0, với cơ số 10.

## Tham khảo

- [LeetCode 168: Excel Sheet Column Title](https://leetcode.com/problems/excel-sheet-column-title/)
- [LeetCode 171: Excel Sheet Column Number](https://leetcode.com/problems/excel-sheet-column-number/)
- [Wikipedia: Bijective numeration](https://en.wikipedia.org/wiki/Bijective_numeration)
