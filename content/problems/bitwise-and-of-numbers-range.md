---
title: "Bitwise AND of Numbers Range"
description: "AND mọi số nguyên trong một khoảng mà không cần duyệt hết khoảng: kết quả chính là phần bit đầu chung của hai đầu mút, phần còn lại về 0."
date: 2026-12-08
tags: [algorithms, neetcode, bit-manipulation]
type: problem
lc: 201
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/bitwise-and-of-numbers-range/
  - https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2
---

> [!tldr] Đọc nhanh
> - Đề cho hai số `left ≤ right` và hỏi AND của **mọi** số nguyên từ `left` tới `right`. Khoảng có thể dài tới 2³¹ số, nên không được duyệt hết.
> - Kết quả là **tiền tố bit chung** của `left` và `right`, nối thêm toàn số 0. Từ bit đầu tiên hai số khác nhau trở xuống, cột nào cũng có lúc là 0 khi đếm từ `left` lên `right`, nên AND xóa sạch các cột đó.
> - Cách tìm tiền tố: dịch cả hai số sang phải tới khi bằng nhau, đếm số lần dịch, rồi dịch phần chung trở lại. Tối đa 31 vòng.
> - Cách khác: xóa bit 1 thấp nhất của `right` cho tới khi `right ≤ left`. Mỗi lần xóa bỏ đi một bit nằm dưới tiền tố chung.
> - Vét cạn có dừng sớm khi kết quả về 0 vẫn chạy rất lâu khi hai số chung bit cao: khoảng [2²⁷, 2²⁸ − 1] có 134 triệu số, mất khoảng 120 ms. Hai cách trên chỉ mất vài micro giây.

> [!info] Bối cảnh
> Đây là bài LeetCode 201, thuộc [[posts/2026-12-01-neetcode-bit-manipulation|ga MISC-08: Thao tác bit]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Các bài khác trong ga đọc từng bit của một hoặc vài số. Ở đây đề hỏi về cả một khoảng, và mẹo là chỉ cần nhìn hai đầu mút. Bạn chỉ cần biết số nhị phân và các phép AND, dịch bit.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **AND theo bit** (`&`): cột bit nào cả hai số đều là 1 thì kết quả là 1, còn lại là 0. AND nhiều số thì một cột chỉ còn 1 khi **mọi** số đều có 1 ở cột đó.
> - **Dịch phải** (`>> 1`): bỏ bit thấp nhất, các bit còn lại lùi xuống một cột. **Dịch trái** (`<< k`): thêm k số 0 vào cuối.
> - [[concepts/common-bit-prefix|Common Bit Prefix]] (tiền tố bit chung) là kỹ thuật của bài này: AND của cả khoảng chỉ giữ phần bit đầu mà `left` và `right` giống nhau.
> - [[concepts/clear-lowest-set-bit|Xóa bit 1 thấp nhất]] là phép `x & (x − 1)`, đã gặp ở [[problems/number-of-1-bits|Number of 1 Bits]].
> - [[concepts/fixed-width-bits|Từ bit độ rộng cố định]]: số trong bài nằm gọn trong 32 bit có dấu, nên `right + 1` có thể tràn.

## Hình dung trước: công tơ điện chạy qua một quãng

Một công tơ điện đếm số nhị phân, mỗi ô là một cột bit. Nó chạy từ chỉ số `left` tới chỉ số `right`. Người ghi công tơ chỉ muốn biết: **ô nào giữ số 1 suốt cả quãng**, không lần nào lật về 0?

Các ô bên trái, nơi `left` và `right` đã giống nhau, không bao giờ đổi: công tơ chưa chạy đủ xa để chạm tới chúng. Ô đầu tiên hai chỉ số khác nhau thì chắc chắn đã lật, và mọi ô bên phải nó lật liên tục. Ô nào đã lật thì có lúc là 0.

| Đời thường | Khái niệm |
|---|---|
| Công tơ chạy từ chỉ số này tới chỉ số kia | Khoảng `[left, right]` |
| Một ô số của công tơ | Một cột bit |
| Ô giữ số 1 suốt cả quãng | Cột còn 1 sau khi AND mọi số |
| Các ô bên trái không bao giờ đổi | Tiền tố bit chung |
| Ô đầu tiên hai chỉ số khác nhau | Bit cao nhất mà `left` và `right` khác nhau |
| Ô bên phải ô đó, lật liên tục | Các cột chắc chắn về 0 |

```mermaid
flowchart TB
  A["left = 5 = 101<br/>right = 7 = 111"]
  B["Dịch phải lần 1:<br/>10 và 11, còn khác"]
  C["Dịch phải lần 2:<br/>1 và 1, đã bằng"]
  D["Tiền tố chung là 1,<br/>dịch trái 2 lần"]
  E["Kết quả 100 = 4"]
  A --> B --> C --> D --> E
```

## Vấn đề: AND cả một khoảng số nguyên

Cho hai số nguyên `left` và `right` với 0 ≤ left ≤ right ≤ 2³¹ − 1. Trả về AND theo bit của mọi số nguyên từ `left` tới `right`, tính cả hai đầu. [Đề gốc LeetCode 201](https://leetcode.com/problems/bitwise-and-of-numbers-range/)

Ví dụ của mình: khoảng [12, 15] gồm `1100, 1101, 1110, 1111`. Hai bit đầu `11` chung cho cả bốn số, hai bit cuối có lúc là 0. AND là `1100 = 12`.

Mình từng nghĩ cứ AND lần lượt rồi dừng khi kết quả về 0 là đủ nhanh, vì AND của nhiều số thường về 0 rất sớm. Đúng với khoảng [1, 2³¹ − 1]: `1 & 2` đã bằng 0. Nhưng với [2³⁰, 2³¹ − 1], mọi số đều có bit 30, nên kết quả không bao giờ về 0 và vòng lặp phải đi qua hơn một tỷ số.

## Cơ chế

### Vì sao chỉ cần nhìn hai đầu mút

Gọi b là bit cao nhất mà `left` và `right` khác nhau. Vì `left < right`, ở cột b thì `left` có 0 và `right` có 1. Các bit trên b giống nhau.

- **Mọi bit trên b đều giữ nguyên.** Mỗi số trong khoảng nằm giữa `left` và `right`, nên cũng có đúng phần bit đầu đó. AND giữ nguyên chúng.
- **Bit b và mọi bit dưới b về 0.** Cột b đã là 0 ở `left`. Với mỗi cột c < b, số `P·2^(b+1) + 2^b` (tiền tố chung, bit b bật, các bit dưới b là 0) nằm trong khoảng: nó lớn hơn `left` vì `left` có 0 ở cột b, và không lớn hơn `right` vì `right` có 1 ở cột b. Số này có 0 ở mọi cột dưới b.

Vậy kết quả là tiền tố chung theo sau là các số 0. Đây là [[concepts/common-bit-prefix|Common Bit Prefix]].

### Cách 1: vét cạn có dừng sớm

AND lần lượt `left, left + 1, …, right`, dừng khi kết quả về 0. Thời gian O(right − left) trong ca xấu nhất, tức tới 2³¹ bước. Bộ nhớ O(1).

Vòng lặp phải dừng bằng `i == right` chứ không phải `i <= right`. Khi `right = 2³¹ − 1`, phép `i++` sau số cuối tràn thành số âm −2³¹ ở Java, Go `int32` và C, nên `i <= right` vẫn đúng. Không có điều kiện dừng sớm thì vòng lặp chạy mãi. Có điều kiện đó thì kết quả bị AND với −2³¹ (chỉ bật bit dấu), về 0, và hàm trả 0 sai.

### Cách 2: dịch tới khi bằng nhau

Dịch `left` và `right` sang phải cùng lúc. Mỗi lần dịch bỏ đi một cột thấp nhất. Khi hai số bằng nhau, phần còn lại chính là tiền tố chung, và số lần dịch là số cột đã bỏ. Dịch tiền tố sang trái đúng bấy nhiêu lần để đặt nó về chỗ cũ, các cột bỏ đi thành 0.

Tối đa 31 lần dịch, nên thời gian O(log right), bộ nhớ O(1).

### Cách 3: xóa bit 1 thấp nhất của right

Lặp `right = right & (right − 1)` cho tới khi `right ≤ left`. Phép này [[concepts/clear-lowest-set-bit|xóa bit 1 thấp nhất]] của `right`.

Vì sao dừng đúng chỗ: chừng nào `right > left`, `right` còn ít nhất một bit 1 ở dưới hoặc tại cột b, và bit thấp nhất của nó nằm dưới tiền tố chung. Xóa nó không chạm tới tiền tố. Khi mọi bit dưới tiền tố đã bị xóa, `right` đúng bằng tiền tố nối số 0, và giá trị đó không lớn hơn `left`.

Số vòng lặp bằng số bit 1 của `right` dưới tiền tố, tối đa 31.

| i | right (nhị phân) | right > left = 9 (1001)? |
|---|---|---|
| 0 | 1111 = 15 | có, xóa bit 1 thấp nhất |
| 1 | 1110 = 14 | có |
| 2 | 1100 = 12 | có |
| 3 | 1000 = 8 | không, dừng |

Khoảng [9, 15] cho kết quả 8: hai số chỉ chung bit đầu `1`.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Vét cạn, dừng khi về 0 | O(right − left) | O(1) |
| Dịch tới khi bằng | O(log right), ≤ 31 vòng | O(1) |
| Xóa bit 1 thấp nhất | O(số bit 1 của right), ≤ 31 vòng | O(1) |

### Đo: vét cạn so với tiền tố chung

Đoạn đo trong `solution.ts` trên Node 24 dùng khoảng [2ᵏ, 2ᵏ⁺¹ − 1]. Mọi số trong khoảng đều có bit k, nên kết quả không về 0 và vét cạn phải đi hết:

| k | Số phần tử | Vét cạn | Dịch tới khi bằng |
|---|---|---|---|
| 20 | 1.048.576 | 1,4 ms | dưới 0,001 ms |
| 24 | 16.777.216 | 15,0 ms | 0,001 ms |
| 27 | 134.217.728 | 120,8 ms | 0,001 ms |

Thời gian vét cạn tăng đúng theo độ dài khoảng. Với k = 30, giới hạn của đề, nó phải đi qua hơn một tỷ số.

## Ví dụ chạy được

[TypeScript](../code/neetcode-bitwise-and-of-numbers-range/solution.ts) · [Python](../code/neetcode-bitwise-and-of-numbers-range/solution.py) · [Go](../code/neetcode-bitwise-and-of-numbers-range/solution.go) · [Java](../code/neetcode-bitwise-and-of-numbers-range/solution.java) · [JavaScript](../code/neetcode-bitwise-and-of-numbers-range/solution.js) · [PHP](../code/neetcode-bitwise-and-of-numbers-range/solution.php) · [Rust](../code/neetcode-bitwise-and-of-numbers-range/solution.rs)

```ts
// Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
// Vòng lặp dừng bằng i === right thay vì i <= right, để không bao giờ tính right + 1.
function rangeBitwiseAndBrute(left: number, right: number): number {
    let acc = left
    for (let i = left; i !== right && acc !== 0; ) {
        i++
        acc &= i
    }
    return acc
}

// Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
// đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
function rangeBitwiseAnd(left: number, right: number): number {
    let shift = 0
    while (left !== right) {
        left >>>= 1
        right >>>= 1
        shift++
    }
    return left << shift
}

// Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
function rangeBitwiseAndKernighan(left: number, right: number): number {
    while (right > left) right &= right - 1
    return right
}
```

```python
# Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
def range_bitwise_and_brute(left: int, right: int) -> int:
    acc = left
    i = left
    while i != right and acc != 0:
        i += 1
        acc &= i
    return acc


# Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
# đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
def range_bitwise_and(left: int, right: int) -> int:
    shift = 0
    while left != right:
        left >>= 1
        right >>= 1
        shift += 1
    return left << shift


# Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
def range_bitwise_and_kernighan(left: int, right: int) -> int:
    while right > left:
        right &= right - 1
    return right
```

```go
// Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
// Dừng bằng i == right thay vì i <= right: với int32, right + 1 tràn thành số âm.
func rangeBitwiseAndBrute(left, right int32) int32 {
	acc := left
	for i := left; i != right && acc != 0; {
		i++
		acc &= i
	}
	return acc
}

// Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
// đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
func rangeBitwiseAnd(left, right int32) int32 {
	shift := 0
	for left != right {
		left >>= 1
		right >>= 1
		shift++
	}
	return left << shift
}

// Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
func rangeBitwiseAndKernighan(left, right int32) int32 {
	for right > left {
		right &= right - 1
	}
	return right
}
```

```java
// Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
// Dừng bằng i == right thay vì i <= right: right + 1 tràn thành số âm khi right = Integer.MAX_VALUE.
static int rangeBitwiseAndBrute(int left, int right) {
    int acc = left;
    for (int i = left; i != right && acc != 0; ) {
        i++;
        acc &= i;
    }
    return acc;
}

// Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
// đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
static int rangeBitwiseAnd(int left, int right) {
    int shift = 0;
    while (left != right) {
        left >>= 1;
        right >>= 1;
        shift++;
    }
    return left << shift;
}

// Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
static int rangeBitwiseAndKernighan(int left, int right) {
    while (right > left) right &= right - 1;
    return right;
}
```

```js
// Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
// Vòng lặp dừng bằng i === right thay vì i <= right, để không bao giờ tính right + 1.
function rangeBitwiseAndBrute(left, right) {
    let acc = left
    for (let i = left; i !== right && acc !== 0; ) {
        i++
        acc &= i
    }
    return acc
}

// Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
// đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
function rangeBitwiseAnd(left, right) {
    let shift = 0
    while (left !== right) {
        left >>>= 1
        right >>>= 1
        shift++
    }
    return left << shift
}

// Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
function rangeBitwiseAndKernighan(left, right) {
    while (right > left) right &= right - 1
    return right
}
```

```php
// Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
function rangeBitwiseAndBrute(int $left, int $right): int {
    $acc = $left;
    for ($i = $left; $i !== $right && $acc !== 0; ) {
        $i++;
        $acc &= $i;
    }
    return $acc;
}

// Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
// đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
function rangeBitwiseAnd(int $left, int $right): int {
    $shift = 0;
    while ($left !== $right) {
        $left >>= 1;
        $right >>= 1;
        $shift++;
    }
    return $left << $shift;
}

// Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
function rangeBitwiseAndKernighan(int $left, int $right): int {
    while ($right > $left) $right &= $right - 1;
    return $right;
}
```

```rust
// Cách 1: vét cạn. AND lần lượt mọi số từ left tới right, dừng sớm khi kết quả về 0.
// Dừng bằng i == right: `left..=right` cũng an toàn, nhưng `i <= right; i += 1` sẽ tràn ở i32::MAX.
fn range_bitwise_and_brute(left: i32, right: i32) -> i32 {
    let mut acc = left;
    let mut i = left;
    while i != right && acc != 0 {
        i += 1;
        acc &= i;
    }
    acc
}

// Cách 2: tiền tố chung. Dịch cả hai số sang phải tới khi bằng nhau,
// đếm số lần dịch, rồi dịch phần chung trở lại chỗ cũ.
fn range_bitwise_and(mut left: i32, mut right: i32) -> i32 {
    let mut shift = 0;
    while left != right {
        left >>= 1;
        right >>= 1;
        shift += 1;
    }
    left << shift
}

// Cách 3: xóa bit 1 thấp nhất của right cho tới khi right không còn lớn hơn left.
fn range_bitwise_and_kernighan(left: i32, mut right: i32) -> i32 {
    while right > left {
        right &= right - 1;
    }
    right
}
```

Mỗi file kiểm 10 ca. Chín ca cố định gồm [5, 7], [0, 0], [1, 2³¹ − 1], một khoảng chỉ có 2³¹ − 1, [12, 15], [16, 31], [6, 7], [2³⁰, 2³¹ − 1] và [2³¹ − 3, 2³¹ − 1]. Ca cuối bắt vét cạn đi sát giới hạn 32 bit. Vét cạn chỉ chạy trên các khoảng ngắn hơn 2²⁸ số, ở Python và PHP là 2²⁰ số. Ca thứ mười sinh 300 khoảng ngẫu nhiên bằng cùng một bộ sinh số Park-Miller ở mọi ngôn ngữ, và đòi ba cách cho cùng kết quả. Kết quả của cả bảy ngôn ngữ:

```text
10/10 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên:

```text
k=20: 1048576 số, vét cạn 1.4 ms; tiền tố chung 0.000 ms; khớp: true
k=24: 16777216 số, vét cạn 15.0 ms; tiền tố chung 0.001 ms; khớp: true
k=27: 134217728 số, vét cạn 120.8 ms; tiền tố chung 0.001 ms; khớp: true
```

## Hiểu lầm và bẫy hay gặp

- **Vét cạn dừng sớm là đủ.** Nó chỉ nhanh khi kết quả về 0 sớm. Khi hai đầu mút chung bit cao, như [2³⁰, 2³¹ − 1], nó đi qua hơn một tỷ số.
- **Vòng `for (i = left; i <= right; i++)` khi right = 2³¹ − 1.** Ở Java, `i++` sau `Integer.MAX_VALUE` thành −2³¹, nên điều kiện vẫn đúng. Vòng lặp chạy mãi, hoặc với [2³¹ − 3, 2³¹ − 1] thì dừng sớm và trả 0 thay vì 2³¹ − 4. Rust bản debug panic vì tràn. Code ở đây dừng bằng `i == right`.
- **Nghĩ kết quả là `left & right`.** Với [5, 7] thì `5 & 7 = 5`, nhưng đáp án là 4 vì số 6 = `110` xóa bit 0. Hai đầu mút chỉ cho biết tiền tố, không cho biết các cột dưới nó.
- **Nghĩ cột nào `left` và `right` cùng là 1 thì giữ.** Sai với các cột dưới bit khác nhau đầu tiên. Ở [9, 15], cột 0 của cả hai đều là 1, nhưng số 10 = `1010` có 0 ở đó.
- **Dừng vòng xóa bit khi `right == left`.** Có thể không bao giờ bằng: với [9, 15], `right` đi 15 → 14 → 12 → 8 và nhảy qua 9. Điều kiện đúng là `right > left`.
- **JavaScript: `>>` và `>>>`.** Toán tử bit trên `number` làm việc với 32 bit có dấu. Ở bài này mọi số đều dưới 2³¹ nên `>>` vẫn đúng, nhưng code dùng `>>>` để không phụ thuộc bit dấu.

## Câu hỏi tự kiểm tra

> [!question]- AND của khoảng [26, 30] là bao nhiêu? Tìm bằng cách dịch.
> 26 = `11010`, 30 = `11110`. Dịch một lần: `1101` và `1111`. Lần hai: `110` và `111`. Lần ba: `11` và `11`, bằng nhau. Tiền tố `11`, dịch trái 3 lần được `11000 = 24`.

> [!question]- Vì sao số `P·2^(b+1) + 2^b` luôn nằm trong khoảng?
> Nó có đúng tiền tố chung P, bit b bật và mọi bit dưới b là 0. `left` có cùng tiền tố nhưng bit b là 0, nên nhỏ hơn. `right` có cùng tiền tố và bit b là 1, nên không nhỏ hơn số này.

> [!question]- Nếu left = 0, kết quả là bao nhiêu, và cách dịch chạy mấy vòng?
> Kết quả luôn là 0, vì số 0 nằm trong khoảng. Cách dịch chạy tới khi `right` về 0, tức bằng số bit của `right`. Có thể thêm `if (left === 0) return 0` nhưng không cần.

> [!question]- Đổi AND thành OR của cả khoảng thì sao?
> Đối xứng: tiền tố chung giữ nguyên, các cột từ bit b trở xuống thành 1, vì cột nào cũng có lúc là 1. Kết quả là `right | (2^(b+1) − 1)` với b là bit cao nhất mà hai số khác nhau.

## Tham khảo

- [LeetCode 201: Bitwise AND of Numbers Range](https://leetcode.com/problems/bitwise-and-of-numbers-range/)
- [Sean Eron Anderson: Bit Twiddling Hacks, đếm bit theo cách Kernighan](https://graphics.stanford.edu/~seander/bithacks.html#CountBitsSetKernighan)
- [Java Language Specification §15.18.2: phép cộng số nguyên tràn](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2)
