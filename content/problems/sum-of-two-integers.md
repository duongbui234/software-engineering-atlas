---
title: "Sum of Two Integers"
description: "Cộng hai số nguyên bằng XOR cho tổng chưa nhớ và AND dịch trái để truyền số nhớ trong 32 bit."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: intermediate
draft: false
type: problem
lc: 371
sources:
  - https://leetcode.com/problems/sum-of-two-integers/
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-numberbitwiseop
  - https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types
  - https://www.php.net/manual/en/language.operators.bitwise.php
  - https://go.dev/ref/spec#Integer_operators
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19
  - https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators
---

> [!tldr] Đọc nhanh
> - XOR tính bit tổng ở từng cột khi chưa tính số nhớ. AND tìm những cột có hai bit 1.
> - Dịch trái phần AND để chuyển số nhớ sang cột kế. Lặp với tổng tạm và số nhớ mới cho tới khi số nhớ bằng 0.
> - Chọn từ 32 bit để giới hạn cột. Python và PHP 64 bit cần mặt nạ để giữ đúng số bit đó rồi đọc kết quả theo bù hai.

> [!info] Bối cảnh
> Đây là bài LeetCode 371 tại [[posts/2026-12-01-neetcode-bit-manipulation|ga MISC-08: Thao tác bit]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung đang đặt tính trên bảng ô, mỗi ô chỉ chứa 0 hoặc 1. Bạn chỉ cần biết phép cộng có nhớ ở hệ thập phân và cách đọc số nhị phân.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - XOR (`^`) cho 1 khi hai bit khác nhau. AND (`&`) cho 1 khi hai bit cùng là 1. OR cho 1 khi ít nhất một bit là 1.
> - Số nhớ là phần giá trị chuyển sang cột liền trái khi tổng tại một cột đạt 2 trong hệ nhị phân.
> - Bù hai (two's complement) là cách đọc từ có dấu. Với 32 bit, khi bit 31 bật, lấy giá trị không dấu của từ trừ 2³².

## Hình dung trước: hai dòng trên bảng cộng

Ở mỗi cột, nếu hai hàng có đúng một dấu 1 thì mình ghi 1 xuống dòng tổng tạm. Nếu có hai dấu 1 thì mình ghi 0 và đặt một dấu 1 ở cột liền trái của dòng số nhớ. Lặp hai thao tác đồng thời trên tổng tạm và dòng số nhớ cho đến khi dòng số nhớ trống.

| Đời thường | Khái niệm |
|---|---|
| Cột có đúng một dấu 1 | XOR để ghi tổng tạm |
| Cột có hai dấu 1 và chuyển một dấu sang trái | [[concepts/bitwise-carry\|Số nhớ bằng AND và dịch trái]] |
| Bảng chỉ có 32 cột | [[concepts/fixed-width-bits\|Từ có độ rộng cố định]] |
| Dòng số nhớ không còn dấu nào | Điều kiện dừng `b == 0` |

Ví dụ 5 và 3 bằng bốn ô thấp nhất của từ 32 bit. Các cột còn lại bằng 0.

```mermaid
flowchart TB
  A["5 và 3<br/>0101 · 0011"]
  B["Tổng tạm và nhớ<br/>0110 · 0010"]
  C["Tổng tạm và nhớ<br/>0100 · 0100"]
  D["Tổng tạm và nhớ<br/>0000 · 1000"]
  E["Hết nhớ<br/>1000 · 0000"]
  A --> B --> C --> D --> E
```

## Vấn đề: tính tổng bằng thao tác bit

Cho hai số nguyên từ −1000 đến 1000. Trả về tổng khi viết lời giải bằng những phép toán ngoài `+` và `-`. Chẳng hạn, `18` và `9` cho `27`, còn `−9` và `4` cho `−5`. Bài luôn có tổng trong khoảng −2000 đến 2000, nên biểu diễn có dấu 32 bit chứa được kết quả. [Đề gốc LeetCode 371](https://leetcode.com/problems/sum-of-two-integers/)

Mình từng tưởng chỉ XOR là đủ, vì `18 ^ 9` đúng bằng 27. Hai số đó không bật bit 1 ở cùng cột, nên không sinh số nhớ. Trường hợp `5 ^ 3` ra 6, còn tổng đúng là 8 vì cột thấp nhất có hai bit 1 và số nhớ tiếp tục đi qua các cột bên trái.

## Cơ chế

### Cộng từng cột

Đọc từ cột thấp lên cột cao, giữ số nhớ vào `c` bằng 0 hoặc 1. Với hai bit `x` và `y`, bit kết quả là `x ^ y ^ c`. Số nhớ ra bằng 1 khi có ít nhất hai trong ba bit là 1. Viết bằng phép bit là `(x & y) OR ((x ^ y) & c)`. Sau khi ghi cột hiện tại, dịch mặt nạ một vị trí sang trái để sang cột tiếp theo. Làm đủ `W` cột, bỏ số nhớ đi ra ngoài cột cao nhất vì ta đang tính trên từ `W` bit.

### Tách tổng tạm và dòng số nhớ

Mình có thể tính các cột cùng lúc. Xét một cột gồm hai bit. Trường hợp `00` cho 0, hai trường hợp `01` và `10` cho 1, trường hợp `11` cho 0 kèm một số nhớ. Vì số nhớ thuộc cột liền trái, biểu thức `(a & b) << 1` cho cả dòng số nhớ mới, và `a ^ b` cho dòng tổng chưa nhớ.

Hai dòng mới vẫn có cùng tổng với hai dòng trước khi chỉ giữ `W` bit thấp. Sau mỗi lượt, nếu còn số nhớ, bit 1 thấp nhất của dòng số nhớ chuyển lên ít nhất một cột. Dù số nhớ mới có thể chứa nhiều bit 1, nó chỉ phát sinh ở những cột có cả hai bit bằng 1 rồi bị dịch trái. Vì vậy vòng lặp dừng sau nhiều nhất `W` lượt và tổng còn lại nằm ở `a`. Cần tính số nhớ từ cả hai dòng cũ trước khi ghi đè một dòng.

| Cách | Số lượt trong mô hình từ máy | Bộ nhớ phụ |
|---|---|---|
| Cộng từng cột | Đúng W lượt | O(1) từ |
| XOR và dịch dòng nhớ | Tối đa W lượt, dừng khi b bằng 0 | O(1) từ |

Mình đếm số lượt của vòng XOR trên JavaScript. Cặp `(18, 9)` cần 1 lượt, `(5, 3)` cần 4, `(511, 1)` cần 10 và `(−1, 1)` cần đủ 32. Bản từng cột luôn dùng 32 lượt. Số lượt cho thấy ích lợi của dừng sớm, còn thời gian mỗi lượt tùy runtime và dữ liệu. Cả hai bản JavaScript cũng khớp phép cộng thường trong phần kiểm tra riêng trên toàn bộ 4.004.001 cặp có thứ tự hợp lệ.

## Ví dụ chạy được

Bảy bản đều chứa hai cách giải và kiểm 10 ca. Ca `−1` với `1` kiểm đường số nhớ dài nhất trong từ 32 bit. Hai cặp ở biên ±1000 kiểm tổng âm và dương lớn nhất đề cho phép.

[TypeScript](../code/neetcode-sum-of-two-integers/sum.ts) · [Python](../code/neetcode-sum-of-two-integers/sum.py) · [Go](../code/neetcode-sum-of-two-integers/sum.go) · [Java](../code/neetcode-sum-of-two-integers/sum.java) · [JavaScript](../code/neetcode-sum-of-two-integers/sum.js) · [PHP](../code/neetcode-sum-of-two-integers/sum.php) · [Rust](../code/neetcode-sum-of-two-integers/sum.rs)

```ts
function sumOneBitAtATime(a: number, b: number): number {
  let out = 0;
  let carry = 0;
  for (let flag = 1; flag !== 0; flag <<= 1) {
    const left = (a & flag) === 0 ? 0 : 1;
    const right = (b & flag) === 0 ? 0 : 1;
    const different = left ^ right;
    if (different ^ carry) out |= flag;
    carry = (left & right) | (different & carry);
  }
  return out;
}

function getSum(a: number, b: number): number {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;
    b = carry;
  }
  return a;
}

const cases = [
  [0, 0, 0], [5, 3, 8], [18, 9, 27], [-1, 1, 0],
  [-9, 4, -5], [-6, -13, -19], [-1000, -1000, -2000],
  [1000, 1000, 2000], [511, 1, 512], [0, -23, -23],
];
for (const [a, b, expected] of cases) {
  for (const solve of [sumOneBitAtATime, getSum]) {
    if (solve(a, b) !== expected) throw new Error(`${solve.name}: ${a}, ${b}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```python
MASK = 0xffffffff
SIGN = 0x80000000


def as_signed(word):
    return ~(word ^ MASK) if word & SIGN else word


def sum_one_bit_at_a_time(a, b):
    out = carry = 0
    flag = 1
    while flag:
        left = int(bool(a & flag))
        right = int(bool(b & flag))
        different = left ^ right
        if different ^ carry:
            out |= flag
        carry = (left & right) | (different & carry)
        flag = (flag << 1) & MASK
    return as_signed(out)


def get_sum(a, b):
    a &= MASK
    b &= MASK
    while b:
        carry = ((a & b) << 1) & MASK
        a ^= b
        b = carry
    return as_signed(a)


cases = [
    (0, 0, 0), (5, 3, 8), (18, 9, 27), (-1, 1, 0),
    (-9, 4, -5), (-6, -13, -19), (-1000, -1000, -2000),
    (1000, 1000, 2000), (511, 1, 512), (0, -23, -23),
]
for a, b, expected in cases:
    for solve in (sum_one_bit_at_a_time, get_sum):
        assert solve(a, b) == expected, (solve.__name__, a, b)
print(f"{len(cases)}/{len(cases)} ca đúng")
```

```go
package main

import "fmt"

func sumOneBitAtATime(a, b int) int {
	leftWord, rightWord := int32(a), int32(b)
	var out, carry int32
	for flag := int32(1); flag != 0; flag <<= 1 {
		var left, right int32
		if leftWord&flag != 0 {
			left = 1
		}
		if rightWord&flag != 0 {
			right = 1
		}
		different := left ^ right
		if different^carry != 0 {
			out |= flag
		}
		carry = (left & right) | (different & carry)
	}
	return int(out)
}

func getSum(a, b int) int {
	left, right := int32(a), int32(b)
	for right != 0 {
		carry := (left & right) << 1
		left ^= right
		right = carry
	}
	return int(left)
}

func main() {
	cases := [][3]int{
		{0, 0, 0}, {5, 3, 8}, {18, 9, 27}, {-1, 1, 0},
		{-9, 4, -5}, {-6, -13, -19}, {-1000, -1000, -2000},
		{1000, 1000, 2000}, {511, 1, 512}, {0, -23, -23},
	}
	for _, c := range cases {
		for method, solve := range []func(int, int) int{sumOneBitAtATime, getSum} {
			if got := solve(c[0], c[1]); got != c[2] {
				panic(fmt.Sprintf("method %d, inputs %d,%d: %d != %d",
					method, c[0], c[1], got, c[2]))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```

```java
class SumOfTwoIntegers {
    static int sumOneBitAtATime(int a, int b) {
        int out = 0;
        int carry = 0;
        for (int flag = 1; flag != 0; flag <<= 1) {
            int left = (a & flag) == 0 ? 0 : 1;
            int right = (b & flag) == 0 ? 0 : 1;
            int different = left ^ right;
            if ((different ^ carry) != 0) out |= flag;
            carry = (left & right) | (different & carry);
        }
        return out;
    }

    static int getSum(int a, int b) {
        while (b != 0) {
            int carry = (a & b) << 1;
            a ^= b;
            b = carry;
        }
        return a;
    }

    public static void main(String[] args) {
        int[][] cases = {
            {0, 0, 0}, {5, 3, 8}, {18, 9, 27}, {-1, 1, 0},
            {-9, 4, -5}, {-6, -13, -19}, {-1000, -1000, -2000},
            {1000, 1000, 2000}, {511, 1, 512}, {0, -23, -23}
        };
        for (int[] c : cases) {
            if (sumOneBitAtATime(c[0], c[1]) != c[2] || getSum(c[0], c[1]) != c[2]) {
                throw new AssertionError(java.util.Arrays.toString(c));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```

```js
function sumOneBitAtATime(a, b) {
  let out = 0;
  let carry = 0;
  for (let flag = 1; flag !== 0; flag <<= 1) {
    const left = (a & flag) === 0 ? 0 : 1;
    const right = (b & flag) === 0 ? 0 : 1;
    const different = left ^ right;
    if (different ^ carry) out |= flag;
    carry = (left & right) | (different & carry);
  }
  return out;
}

function getSum(a, b) {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;
    b = carry;
  }
  return a;
}

const cases = [
  [0, 0, 0], [5, 3, 8], [18, 9, 27], [-1, 1, 0],
  [-9, 4, -5], [-6, -13, -19], [-1000, -1000, -2000],
  [1000, 1000, 2000], [511, 1, 512], [0, -23, -23],
];
for (const [a, b, expected] of cases) {
  for (const solve of [sumOneBitAtATime, getSum]) {
    if (solve(a, b) !== expected) throw new Error(`${solve.name}: ${a}, ${b}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```php
<?php

const MASK = 0xffffffff;
const SIGN = 0x80000000;

function asSigned(int $word): int {
    return ($word & SIGN) !== 0 ? ~($word ^ MASK) : $word;
}

function sumOneBitAtATime(int $a, int $b): int {
    $out = $carry = 0;
    for ($flag = 1; $flag !== 0; $flag = ($flag << 1) & MASK) {
        $left = ($a & $flag) === 0 ? 0 : 1;
        $right = ($b & $flag) === 0 ? 0 : 1;
        $different = $left ^ $right;
        if (($different ^ $carry) !== 0) $out |= $flag;
        $carry = ($left & $right) | ($different & $carry);
    }
    return asSigned($out);
}

function getSum(int $a, int $b): int {
    $a &= MASK;
    $b &= MASK;
    while ($b !== 0) {
        $carry = (($a & $b) << 1) & MASK;
        $a ^= $b;
        $b = $carry;
    }
    return asSigned($a);
}

$cases = [
    [0, 0, 0], [5, 3, 8], [18, 9, 27], [-1, 1, 0],
    [-9, 4, -5], [-6, -13, -19], [-1000, -1000, -2000],
    [1000, 1000, 2000], [511, 1, 512], [0, -23, -23],
];
foreach ($cases as [$a, $b, $expected]) {
    foreach (['sumOneBitAtATime', 'getSum'] as $solve) {
        if ($solve($a, $b) !== $expected) {
            throw new RuntimeException("$solve: $a, $b");
        }
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```

```rust
fn sum_one_bit_at_a_time(a: i32, b: i32) -> i32 {
    let (mut out, mut carry, mut flag) = (0, 0, 1);
    while flag != 0 {
        let left = i32::from(a & flag != 0);
        let right = i32::from(b & flag != 0);
        let different = left ^ right;
        if different ^ carry != 0 {
            out |= flag;
        }
        carry = (left & right) | (different & carry);
        flag <<= 1;
    }
    out
}

fn get_sum(mut a: i32, mut b: i32) -> i32 {
    while b != 0 {
        let carry = (a & b) << 1;
        a ^= b;
        b = carry;
    }
    a
}

fn main() {
    let cases = [
        (0, 0, 0),
        (5, 3, 8),
        (18, 9, 27),
        (-1, 1, 0),
        (-9, 4, -5),
        (-6, -13, -19),
        (-1000, -1000, -2000),
        (1000, 1000, 2000),
        (511, 1, 512),
        (0, -23, -23),
    ];
    for (a, b, expected) in cases {
        for solve in [sum_one_bit_at_a_time, get_sum] {
            assert_eq!(solve(a, b), expected, "{a}, {b}");
        }
    }
    println!("{0}/{0} ca đúng", cases.len());
}
```

```text
10/10 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- XOR bỏ sót phần nhớ. AND tìm đúng nơi phát sinh số nhớ, và phải dịch trái một vị trí mới đến cột nhận.
- Tính số nhớ sau `a ^= b` dùng sai toán hạng. Lấy `(a & b) << 1` từ hai giá trị cũ trước.
- Python tính toán bit như bù hai có vô hạn bit dấu. Nếu bỏ mặt nạ, cặp `−1` và `1` tiếp tục đẩy số nhớ lên trái mà không gặp mép từ. Mặt nạ `0xffffffff` giữ thấp đúng 32 bit ở đầu và sau mỗi lần dịch số nhớ. XOR của hai từ đã cắt vẫn ở trong miền đó.
- Bản PHP dùng `int` 64 bit để chứa mặt nạ và giá trị trung gian không dấu 32 bit. Trong hai bản PHP và Python, khi bit 31 bật, `~(word ^ MASK)` đọc từ 32 bit thành số âm bù hai.
- Toán tử bit của TypeScript và JavaScript dùng mẫu 32 bit có dấu cho XOR và dịch trái. Java và Rust dùng `int` và `i32`, còn Go chọn `int32` tường minh thay cho độ rộng phụ thuộc nền tảng của `int`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao XOR vừa đủ cho 18 và 9?
> Hai số không có bit 1 ở cùng cột, nên dòng số nhớ bằng 0 ngay sau lượt đầu.

> [!question]- Với hai bit 1 ở cùng cột, vì sao cần dịch trái phần AND?
> Hai đơn vị ở cột hiện tại bằng một đơn vị ở cột liền trái.

> [!question]- Nếu từ 32 bit cuối cùng là 0xffffffff thì hàm trả gì?
> Bit 31 bật. Cách đọc không dấu là 4.294.967.295, còn cách đọc bù hai của bài cho −1.

## Tham khảo

- Ràng buộc và đề bài. [LeetCode 371](https://leetcode.com/problems/sum-of-two-integers/)
- Phép toán bit trên `Number`, số nguyên độ rộng tùy giá trị và số nguyên theo nền tảng. [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-numberbitwiseop), [Python](https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types), [PHP](https://www.php.net/manual/en/language.operators.bitwise.php)
- Dịch và tính trên từ cố định. [Go specification](https://go.dev/ref/spec#Integer_operators), [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19), [Rust Reference](https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators)
