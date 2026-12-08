---
title: "Minimum Array End"
description: "Dựng dãy tăng n số có AND đúng bằng x với phần tử cuối nhỏ nhất: giữ nguyên các bit 1 của x, ghi n − 1 vào các ô bit 0 còn trống."
date: 2026-12-08
tags: [algorithms, neetcode, bit-manipulation]
type: problem
lc: 3133
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/minimum-array-end/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_OR
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt
  - https://www.felixcloutier.com/x86/pdep
---

> [!tldr] Đọc nhanh
> - Cần dãy tăng ngặt gồm n số nguyên dương có AND của cả dãy đúng bằng x, và phần tử cuối nhỏ nhất có thể. Đề chỉ hỏi phần tử cuối đó.
> - AND bằng x thì **mọi** phần tử phải chứa đủ các bit 1 của x. Chỉ các cột x là 0 được tự do, và các số "chứa x" xếp theo thứ tự tăng chính là x với 0, 1, 2, … ghi vào các cột tự do.
> - Vậy đáp án là x với **n − 1 ghi vào các ô bit 0 của x**, từ bit thấp lên. Dãy tốt nhất là n số chứa x nhỏ nhất, bắt đầu từ chính x.
> - Cách nhảy `cur = (cur + 1) | x` cũng ra đúng số kế tiếp, nhưng mất n bước: với n = 10⁸ nó tốn từ vài trăm mili giây tới hơn một giây. Cách ghi bit đi qua nhiều nhất 53 cột.
> - Đáp án có thể vượt 2³²: với n = 100 và x = 2²⁶ − 1, đáp án là 6.710.886.399. JavaScript phải dùng `BigInt`, Java dùng `long`.

> [!info] Bối cảnh
> Đây là bài LeetCode 3133, thuộc [[posts/2026-12-01-neetcode-bit-manipulation|ga MISC-08: Thao tác bit]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Các bài khác trong ga đọc bit của số có sẵn. Ở đây mình phải dựng số, và mẹo là coi các ô bit 0 của x như một bộ đếm riêng. Bạn chỉ cần biết số nhị phân và các phép AND, OR, dịch bit.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **AND theo bit** (`&`): một cột còn 1 khi mọi số đều có 1 ở cột đó. **OR** (`|`): một cột là 1 khi ít nhất một số có 1.
> - **Số a chứa x**: mọi bit 1 của x cũng là bit 1 của a, tức `a & x == x`.
> - **Ô tự do**: một cột mà x có bit 0. Số chứa x được tùy ý đặt 0 hoặc 1 ở đó.
> - [[concepts/bit-deposit|Bit Deposit]] (ghi bit vào ô tự do) là kỹ thuật của bài này: rải các bit của một số đếm vào những cột mà mặt nạ còn trống.
> - [[concepts/fixed-width-bits|Từ bit độ rộng cố định]]: đáp án cần 64 bit, trong khi toán tử bit của `number` trong JavaScript chỉ làm trên 32 bit.

## Hình dung trước: máy in vé có ô đóng dấu sẵn

Một máy in vé in mỗi vé một dãy ô, mỗi ô là 0 hoặc 1. Vài ô đã được **đóng dấu 1 sẵn** trên mọi vé: đó là chữ ký của đợt phát hành. Các ô còn lại để trống và dùng làm bộ đếm. Vé đầu ghi 0 vào các ô trống, vé thứ hai ghi 1, vé thứ ba ghi 2, cứ thế theo nhị phân, từ ô trống thấp nhất lên.

Vé nào cũng mang đủ chữ ký, nên chồng mọi vé lên nhau (AND) thì các ô đóng dấu vẫn là 1. Vé đầu có toàn 0 ở ô trống, nên các ô trống về 0. Hỏi số trên vé thứ n: chỉ cần ghi n − 1 vào các ô trống.

| Đời thường | Khái niệm |
|---|---|
| Ô đóng dấu sẵn trên mọi vé | Bit 1 của x |
| Ô trống dùng làm bộ đếm | Ô tự do, nơi x có bit 0 |
| Vé thứ k (đếm từ 0) | Số chứa x nhỏ thứ k |
| Ghi k vào các ô trống | Ghi bit của k vào các cột tự do |
| Chồng mọi vé, ô nào cũng 1 mới giữ | AND của cả dãy |
| Số trên vé cuối | Đáp án, ghi n − 1 |

```mermaid
flowchart TB
  A["x = 9 = 1001<br/>n = 6, ghi n − 1 = 5 = 101"]
  B["Ô tự do từ thấp lên:<br/>cột 1, 2, 4, 5, ..."]
  C["Bit 0 của 5 là 1:<br/>bật cột 1"]
  D["Bit 1 của 5 là 0:<br/>cột 2 để 0"]
  E["Bit 2 của 5 là 1:<br/>bật cột 4"]
  F["Kết quả 11011 = 27"]
  A --> B --> C --> D --> E --> F
```

## Vấn đề: dãy tăng có AND cho trước

Cho hai số nguyên n và x, 1 ≤ n, x ≤ 10⁸. Dựng dãy `nums` gồm n số nguyên dương, tăng ngặt (`nums[i] < nums[i + 1]`), sao cho AND theo bit của mọi phần tử bằng đúng x. Trả về giá trị nhỏ nhất có thể của `nums[n − 1]`. [Đề gốc LeetCode 3133](https://leetcode.com/problems/minimum-array-end/)

Ví dụ của mình: n = 4, x = 2 = `010`. Các số chứa x theo thứ tự là `010, 011, 110, 111`, tức 2, 3, 6, 7. Đáp án là 7.

Mình từng nghĩ đáp án là `x + n − 1`: lấy x rồi cộng dần 1. Với x = 4, n = 3 thì đúng là 6. Nhưng với x = 7, n = 2, số kế tiếp 8 = `1000` không chứa bit nào của 7, AND của `7, 8` là 0. Số nhỏ nhất lớn hơn 7 mà chứa 7 là `1111 = 15`.

## Cơ chế

### Vì sao chỉ cần ghi n − 1

- **Mọi phần tử phải chứa x.** Nếu một phần tử thiếu một bit 1 của x, AND của cả dãy cũng thiếu bit đó.
- **Số chứa x xếp tăng là bộ đếm ở ô tự do.** Một số chứa x được xác định hoàn toàn bởi các bit ở ô tự do. So sánh hai số chứa x cũng là so sánh phần ghi ở ô tự do, vì các ô cố định giống nhau. Vậy số chứa x nhỏ thứ k (đếm từ 0) là x với k ghi vào các ô tự do.
- **Dãy tốt nhất là n số chứa x nhỏ nhất.** Dãy tăng ngặt n số chứa x có phần tử cuối không nhỏ hơn số chứa x nhỏ thứ n − 1. Chọn đúng n số nhỏ nhất thì phần tử đầu là x, có 0 ở mọi ô tự do, nên AND đúng bằng x.

Đây là [[concepts/bit-deposit|Bit Deposit]]. Bộ vi xử lý x86 có hẳn lệnh `PDEP` làm phép này trên 64 bit.

### Cách 1: dò từng số

Bắt đầu từ x. Mỗi phần tử mới: tăng từng đơn vị tới khi gặp số chứa x. Thời gian tỉ lệ với chính đáp án, có thể tới hơn 10¹¹ bước khi x có nhiều bit 1 thấp. Bộ nhớ O(1).

### Cách 2: nhảy thẳng tới số kế tiếp

Khi `cur` chứa x, số chứa x kế tiếp là `(cur + 1) | x`. Lý do: phép `+ 1` cộng vào bộ đếm. Số nhớ chạy qua mọi cột đang là 1, gồm cả các ô đóng dấu, biến chúng thành 0, và dừng ở cột 0 thấp nhất. Cột đó là ô tự do, vì mọi ô cố định của `cur` đều là 1. Các ô tự do vừa được cộng 1 đúng, còn các ô cố định bị xóa thì `| x` dựng lại.

Thời gian O(n), bộ nhớ O(1). Đủ nhanh cho LeetCode, nhưng mất n bước.

### Cách 3: ghi bit trực tiếp

Đi qua các cột từ thấp lên với `bit = 1, 2, 4, …`. Ở mỗi cột x có 0, lấy bit thấp nhất của `rest = n − 1`. Nếu là 1 thì bật cột đó, rồi dịch `rest` sang phải. Dừng khi `rest` về 0.

Số vòng lặp bằng số cột đã đi qua. Với giới hạn của đề, x có tối đa 26 bit 1 và n − 1 có tối đa 27 bit, nên nhiều nhất 53 cột. Bộ nhớ O(1).

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Dò từng số | O(đáp án) | O(1) |
| Nhảy thẳng tới số kế tiếp | O(n) | O(1) |
| Ghi bit vào ô tự do | O(log x + log n) | O(1) |

### Đo: dò, nhảy và ghi bit

Đoạn đo trong `solution.ts` trên Node 24. Mọi cách dùng `BigInt`. Với x = 4095, mười hai bit thấp đều là 1, nên giữa hai phần tử liền nhau có 4095 số bị dò bỏ:

| n, x | Dò từng số | Nhảy | Ghi bit |
|---|---|---|---|
| 200, 4095 | 13,5 ms | dưới 0,01 ms | 0,004 ms |
| 2.000, 4095 | 143,1 ms | 0,03 ms | 0,007 ms |
| 10⁸, 1 | không đo | 1.475,7 ms | 0,005 ms |

Ở n = 10⁸, giới hạn của đề, cách nhảy mất 1,5 giây ở lần chạy này, khi máy đang bận các việc khác. Một lần chạy lúc máy rảnh hơn mất 341 ms. Ghi bit vẫn dưới 0,01 ms.

## Ví dụ chạy được

[TypeScript](../code/neetcode-minimum-array-end/solution.ts) · [Python](../code/neetcode-minimum-array-end/solution.py) · [Go](../code/neetcode-minimum-array-end/solution.go) · [Java](../code/neetcode-minimum-array-end/solution.java) · [JavaScript](../code/neetcode-minimum-array-end/solution.js) · [PHP](../code/neetcode-minimum-array-end/solution.php) · [Rust](../code/neetcode-minimum-array-end/solution.rs)

```ts
// Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
function minEndScan(n: number, x: number): bigint {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) {
        cur++
        while ((cur & X) !== X) cur++
    }
    return cur
}

// Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
function minEndJump(n: number, x: number): bigint {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) cur = (cur + 1n) | X
    return cur
}

// Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
// Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
function minEnd(n: number, x: number): bigint {
    let rest = BigInt(n - 1)
    let result = BigInt(x)
    for (let bit = 1n; rest > 0n; bit <<= 1n) {
        if ((result & bit) === 0n) {
            if (rest & 1n) result |= bit
            rest >>= 1n
        }
    }
    return result
}
```

```python
# Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
def min_end_scan(n: int, x: int) -> int:
    cur = x
    for _ in range(n - 1):
        cur += 1
        while cur & x != x:
            cur += 1
    return cur


# Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
def min_end_jump(n: int, x: int) -> int:
    cur = x
    for _ in range(n - 1):
        cur = (cur + 1) | x
    return cur


# Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
# Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
def min_end(n: int, x: int) -> int:
    rest = n - 1
    result = x
    bit = 1
    while rest:
        if result & bit == 0:
            if rest & 1:
                result |= bit
            rest >>= 1
        bit <<= 1
    return result
```

```go
// Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
// Dùng int64 cho rõ: đáp án có thể vượt 2^32.
func minEndScan(n int, x int) int64 {
	X := int64(x)
	cur := X
	for k := 1; k < n; k++ {
		cur++
		for cur&X != X {
			cur++
		}
	}
	return cur
}

// Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
func minEndJump(n int, x int) int64 {
	X := int64(x)
	cur := X
	for k := 1; k < n; k++ {
		cur = (cur + 1) | X
	}
	return cur
}

// Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
// Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
func minEnd(n int, x int) int64 {
	rest := int64(n - 1)
	result := int64(x)
	for bit := int64(1); rest > 0; bit <<= 1 {
		if result&bit == 0 {
			if rest&1 == 1 {
				result |= bit
			}
			rest >>= 1
		}
	}
	return result
}
```

```java
// Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
static long minEndScan(int n, int x) {
    long cur = x;
    for (int k = 1; k < n; k++) {
        cur++;
        while ((cur & x) != x) cur++;
    }
    return cur;
}

// Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
static long minEndJump(int n, int x) {
    long cur = x;
    for (int k = 1; k < n; k++) cur = (cur + 1) | x;
    return cur;
}

// Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
// Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
// bit phải là long: 1 << 40 với int sẽ thành 1 << 8.
static long minEnd(int n, int x) {
    long rest = n - 1;
    long result = x;
    for (long bit = 1L; rest > 0; bit <<= 1) {
        if ((result & bit) == 0) {
            if ((rest & 1) == 1) result |= bit;
            rest >>= 1;
        }
    }
    return result;
}
```

```js
// Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
function minEndScan(n, x) {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) {
        cur++
        while ((cur & X) !== X) cur++
    }
    return cur
}

// Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
function minEndJump(n, x) {
    const X = BigInt(x)
    let cur = X
    for (let k = 1; k < n; k++) cur = (cur + 1n) | X
    return cur
}

// Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
// Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
function minEnd(n, x) {
    let rest = BigInt(n - 1)
    let result = BigInt(x)
    for (let bit = 1n; rest > 0n; bit <<= 1n) {
        if ((result & bit) === 0n) {
            if (rest & 1n) result |= bit
            rest >>= 1n
        }
    }
    return result
}
```

```php
// Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
function minEndScan(int $n, int $x): int {
    $cur = $x;
    for ($k = 1; $k < $n; $k++) {
        $cur++;
        while (($cur & $x) !== $x) $cur++;
    }
    return $cur;
}

// Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
function minEndJump(int $n, int $x): int {
    $cur = $x;
    for ($k = 1; $k < $n; $k++) $cur = ($cur + 1) | $x;
    return $cur;
}

// Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
// Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
function minEnd(int $n, int $x): int {
    $rest = $n - 1;
    $result = $x;
    for ($bit = 1; $rest > 0; $bit <<= 1) {
        if (($result & $bit) === 0) {
            if ($rest & 1) $result |= $bit;
            $rest >>= 1;
        }
    }
    return $result;
}
```

```rust
// Cách 1: dò từng số. Mỗi phần tử mới là số nhỏ nhất lớn hơn số trước và chứa đủ mọi bit 1 của x.
fn min_end_scan(n: i32, x: i32) -> i64 {
    let x = x as i64;
    let mut cur = x;
    for _ in 1..n {
        cur += 1;
        while cur & x != x {
            cur += 1;
        }
    }
    cur
}

// Cách 2: nhảy thẳng. (cur + 1) | x là số nhỏ nhất lớn hơn cur mà vẫn chứa x.
fn min_end_jump(n: i32, x: i32) -> i64 {
    let x = x as i64;
    let mut cur = x;
    for _ in 1..n {
        cur = (cur + 1) | x;
    }
    cur
}

// Cách 3: ghi bit. Phần tử thứ k (đếm từ 0) là x với k ghi vào các ô bit 0 của x.
// Phần tử cuối là k = n − 1: đi từ bit thấp, ô nào của x là 0 thì lấy bit kế tiếp của n − 1.
fn min_end(n: i32, x: i32) -> i64 {
    let mut rest = (n - 1) as i64;
    let mut result = x as i64;
    let mut bit: i64 = 1;
    while rest > 0 {
        if result & bit == 0 {
            if rest & 1 == 1 {
                result |= bit;
            }
            rest >>= 1;
        }
        bit <<= 1;
    }
    result
}
```

Mỗi file kiểm 9 ca. Tám ca cố định gồm (3, 4), (2, 7), (1, 5), (1, 1), (5, 1), (4, 2), một ca có đáp án vượt 2³² là (100, 2²⁶ − 1), và ca biên (10⁸, 10⁸) có đáp án 409.632.367.103. Ca này đã được đối chiếu bằng cách chạy cách nhảy đủ 10⁸ bước trong Python. Dò từng số và nhảy chỉ chạy khi n · x ≤ 10⁶. Ca thứ chín sinh 300 cặp ngẫu nhiên bằng cùng một bộ sinh số Park-Miller ở mọi ngôn ngữ, và đòi ba cách cho cùng kết quả. Kết quả của cả bảy ngôn ngữ:

```text
9/9 ca đúng
```

Bản TypeScript in thêm cái bẫy `number` và số đo ở mục trên:

```text
n=100, x=67108863: number cho -1879048193, BigInt cho 6710886399
n=200, x=4095: dò từng số 13.5 ms; nhảy 0.00 ms; ghi bit 0.004 ms; khớp: true
n=2000, x=4095: dò từng số 143.1 ms; nhảy 0.03 ms; ghi bit 0.007 ms; khớp: true
n=100000000, x=1: nhảy 1475.7 ms; ghi bit 0.005 ms; khớp: true
```

## Hiểu lầm và bẫy hay gặp

- **Nghĩ đáp án là `x + n − 1`.** Cộng 1 có thể xóa bit của x qua số nhớ. Với x = 7, n = 2, số 8 không chứa bit nào của 7.
- **Lo phải chèn thêm số để AND không lớn hơn x.** Không cần. Phần tử đầu là chính x, nên mọi ô tự do đã có một số mang 0.
- **JavaScript: `|` trên `number` cắt về 32 bit có dấu.** Cùng phép nhảy với n = 100, x = 2²⁶ − 1 cho −1.879.048.193 thay vì 6.710.886.399. Dùng `BigInt` cho mọi biến tham gia phép bit.
- **Java: `1 << b` với `int`.** Java chỉ lấy 5 bit thấp của số lần dịch, nên `1 << 40` thành `1 << 8`. Biến `bit` phải là `long` và bắt đầu từ `1L`. Kiểu trả về cũng phải là `long`.
- **Go, Rust: kiểu 32 bit.** Đáp án cần `int64` hoặc `i64`. Rust tràn `i32` thì panic ở bản debug và quay vòng ở bản `-O`.
- **Ghi n thay vì n − 1.** Phần tử đầu ứng với k = 0, nên phần tử thứ n ứng với k = n − 1. Ghi n cho ra phần tử thứ n + 1.
- **Lấy bit của `rest` ở cả các cột cố định.** Chỉ dịch `rest` khi gặp ô tự do. Dịch ở mọi cột sẽ làm mất bit đếm vào các cột đã có 1 của x.

## Câu hỏi tự kiểm tra

> [!question]- Với x = 5 = 101 và n = 4, dãy tốt nhất là gì?
> Ô tự do là cột 1, 3, 4, … Ghi 0, 1, 2, 3 vào đó: `0101, 0111, 1101, 1111`, tức 5, 7, 13, 15. Đáp án 15.

> [!question]- Vì sao (cur + 1) | x không nhảy qua số chứa x nào?
> Coi phần ở ô tự do là một số đếm k. Phép `+ 1` biến k thành k + 1 ở các ô tự do, và chỉ xóa thêm các ô cố định nằm dưới cột số nhớ dừng lại. `| x` dựng lại các ô đó. Kết quả là số chứa x ứng với k + 1, đúng số kế tiếp.

> [!question]- Đáp án lớn nhất có vượt 2⁵³ không? Vậy `number` của JavaScript hỏng ở đâu?
> Không. Bit cao nhất của đáp án nằm ở cột (số bit của n − 1) − 1 cộng số bit 1 của x nằm dưới nó, tối đa 26 + 26 = 52. Ví dụ x = 2²⁶ − 1, n = 10⁸ cho khoảng 6,7 · 10¹⁵, dưới 2⁵³ ≈ 9 · 10¹⁵. `number` giữ chính xác giá trị đó, nên phép cộng, nhân thường vẫn đúng. Thứ hỏng là toán tử bit, vì chúng đổi toán hạng về 32 bit.

> [!question]- Với x = 7 và n = 3, đáp án là bao nhiêu?
> Ba cột thấp đã là 1, ô tự do bắt đầu từ cột 3. Ghi n − 1 = 2 = `10` vào cột 3 và 4: cột 3 là 0, cột 4 là 1. Kết quả `10111 = 23`. Dãy là 7, 15, 23.

## Tham khảo

- [LeetCode 3133: Minimum Array End](https://leetcode.com/problems/minimum-array-end/)
- [MDN: Bitwise OR (|), toán hạng bị đổi về số nguyên 32 bit](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_OR)
- [MDN: BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)
- [x86 PDEP: Parallel Bits Deposit](https://www.felixcloutier.com/x86/pdep)
