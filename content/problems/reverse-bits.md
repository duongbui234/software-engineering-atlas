---
title: "Reverse Bits"
description: "Đảo đúng 32 vị trí bit bằng dịch và ghép từng bit hoặc đổi chỗ các nhóm bit bằng mặt nạ."
date: 2026-12-01
tags: [algorithms, neetcode, bit-manipulation]
level: beginner
draft: false
type: problem
lc: 190
sources:
  - https://leetcode.com/problems/reverse-bits/
  - https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/lang/Integer.java
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift
  - https://go.dev/ref/spec#Operators
  - https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators
---

> [!tldr] Đọc nhanh
> - Đảo vị trí trong đúng 32 ô. Các bit 0 ở đầu cũng có vị trí và chuyển về cuối.
> - Mỗi vòng lấy bit phải nhất bằng `n & 1`, dịch dãy kết quả sang trái rồi ghi bit mới vào.
> - Khi gọi nhiều lần, năm bước đổi nhóm 1, 2, 4, 8 và 16 bit thực hiện phép đảo trên toàn từ.

> [!info] Bối cảnh
> Đây là bài LeetCode 190 tại [[posts/2026-12-01-neetcode-bit-manipulation|ga MISC-08: Thao tác bit]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Mình hình dung có một thanh 32 ô gắn thẻ 0 hoặc 1. Bạn chỉ cần biết vòng lặp và cách đọc số nhị phân.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Bit thấp nhất nằm ngoài cùng bên phải, ứng với trọng số 1. Bit cao nhất nằm ngoài cùng bên trái, ứng với vị trí 31 khi đếm từ 0.
> - Mặt nạ (mask) là một dãy bit dùng để chọn vị trí cần đọc hoặc giữ lại. Phép AND với bit mặt nạ bằng 1 giữ nguyên bit đầu vào ở vị trí đó.
> - Dịch phải logic chèn 0 ở mép trái. Dịch phải số học chép bit dấu vào mép trái.
> - Trọng số của một bit trong từ không dấu là lũy thừa của 2 theo vị trí của nó.

## Hình dung trước: lật thanh thẻ

Đặt một thanh thẻ vào khay có số ô cố định. Mình có thể lấy từng thẻ từ phải qua trái để xếp sang khay mới, hoặc đảo bằng cách đổi chỗ trong từng cặp rồi từng nhóm lớn dần.

| Đời thường | Khái niệm |
|---|---|
| Cả thanh chứa đủ 32 vị trí | [[concepts/fixed-width-bits\|Từ có độ rộng cố định]] |
| Nhấc thẻ ngoài cùng bên phải | Lấy bit thấp nhất bằng `n & 1` |
| Dời phần đã xếp và đặt thẻ mới ngay mép phải | Dịch trái rồi ghép bit bằng OR |
| Đổi vị trí hai nửa trong mỗi nhóm | Hoán đổi nhóm bằng mặt nạ |

```mermaid
flowchart TB
  A["Thanh 8 ô<br/>00010110"]
  B["Lấy thẻ phải nhất<br/>rồi dịch thanh gốc"]
  C["Dịch thanh mới sang trái<br/>và gắn thẻ vừa lấy"]
  D["Đủ 8 lượt<br/>01101000"]
  A --> B --> C --> D
```

## Vấn đề: đảo vị trí trong một từ 32 bit

Đầu vào hiện tại của LeetCode là số nguyên chẵn trong khoảng từ 0 đến 2³¹ − 2. Hãy chuyển bit ở vị trí `i` đến vị trí `31 - i` và trả giá trị kết quả. Ví dụ, `6` cho `0x60000000` (1.610.612.736), vì hai bit 1 ở vị trí 1 và 2 chuyển đến vị trí 30 và 29. [Đề gốc LeetCode 190](https://leetcode.com/problems/reverse-bits/)

Mình từng đảo ngay chuỗi `110` của 6 rồi đọc thành 3. Dãy đủ 32 vị trí của 6 có 29 số 0 ở đầu. Sau khi đảo, 29 số 0 đó nằm sau `011`, nên giá trị thay đổi đáng kể. Đầu vào chẵn có bit 0 bằng 0, vì vậy bit dấu của kết quả luôn là 0.

## Cơ chế

### Cách trực tiếp: dùng chuỗi đủ độ rộng

Định dạng số thành chuỗi nhị phân dài 32 ký tự, thêm số 0 bên trái nếu cần. Đảo thứ tự các ký tự rồi đọc lại ở cơ số 2. Với `W` vị trí bit và cùng mô hình từ máy dùng dưới đây, quét chuỗi tốn O(W) thời gian và bộ nhớ phụ O(W).

### Giữ kết quả trong một từ máy

Khởi tạo kết quả bằng 0. Mỗi bước lấy bit ngoài cùng bên phải của đầu vào bằng `n & 1`. Dịch kết quả sang trái một ô, rồi OR bit vừa lấy vào ô trống bên phải. Dịch đầu vào sang phải để lộ bit kế tiếp. Sau `k` bước, kết quả chứa đúng `k` bit gốc thấp nhất theo thứ tự đảo. Luôn thực hiện đủ 32 bước, kể cả khi phần đầu vào còn lại đã là 0. Cách này dùng O(W) phép toán từ máy và O(1) bộ nhớ phụ tính theo từ máy.

### Khi gọi nhiều lần: đổi chỗ các nhóm bit

Ban đầu mỗi nhóm một bit đã tự đảo xong. Đổi chỗ hai bit liền nhau để đảo từng nhóm hai bit. Tiếp theo, đổi chỗ hai nửa đã đảo của từng nhóm bốn bit. Mỗi lần đổi hai nửa của một nhóm, thứ tự bên trong của mỗi nửa được giữ và thứ tự giữa các nửa đổi chỗ. Lặp lại để đảo các nhóm 8, 16 rồi 32 bit.

Ở lượt đầu, mặt nạ `0x55555555` chọn các vị trí 0, 2, 4, ... . Nhánh dịch trái đưa các bit ở vị trí chẵn sang vị trí lẻ. Nhánh dịch phải rồi áp mặt nạ đưa các bit vị trí lẻ sang vị trí chẵn. Trộn hai nhánh bằng OR vì hai tập vị trí rời nhau. Bốn lượt sau dùng cùng nguyên tắc với nửa nhóm rộng 2, 4, 8 và 16 bit. Với `W` là lũy thừa của 2, cần O(log W) phép toán trên từ `W` bit và O(1) từ phụ. Với 32 bit, mã viết thẳng năm lượt.

Mình đo ba bản JavaScript với 100.000 đầu vào chẵn trong miền đề. Khởi tạo `seed = 1`, mỗi lần cập nhật bằng `(Math.imul(seed, 1664525) + 1013904223) | 0` rồi lấy `seed & 0x7ffffffe`. Ba bản cho cùng kết quả trên toàn bộ tập. Trung vị 5 lượt đo sau 3 lượt làm nóng trên Node.js 24.22.1 lần lượt là **90,59 ms** cho chuỗi, **1,51 ms** cho dịch từng bit và **0,39 ms** cho đổi nhóm. Đây là số đo của một lần chạy, phụ thuộc máy và runtime.

## Ví dụ chạy được

Các tab chứa cả ba cách và kiểm 7 đầu vào, gồm 0, bit ở sát hai đầu, mẫu xen kẽ và cận trên của đề.

[TypeScript](../code/neetcode-reverse-bits/reverse.ts) · [Python](../code/neetcode-reverse-bits/reverse.py) · [Go](../code/neetcode-reverse-bits/reverse.go) · [Java](../code/neetcode-reverse-bits/reverse.java) · [JavaScript](../code/neetcode-reverse-bits/reverse.js) · [PHP](../code/neetcode-reverse-bits/reverse.php) · [Rust](../code/neetcode-reverse-bits/reverse.rs)

```ts
function reverseString(n: number): number {
  const word = n.toString(2).padStart(32, "0");
  return parseInt(word.split("").reverse().join(""), 2);
}

function reverseBits(n: number): number {
  let reversed = 0;
  for (let step = 0; step < 32; step++) {
    reversed = (reversed << 1) | (n & 1);
    n >>>= 1;
  }
  return reversed;
}

function reverseGroups(word: number): number {
  word = ((word >>> 1) & 0x55555555) | ((word & 0x55555555) << 1);
  word = ((word >>> 2) & 0x33333333) | ((word & 0x33333333) << 2);
  word = ((word >>> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4);
  word = ((word >>> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8);
  return (word >>> 16) | (word << 16);
}

const cases = [
  [0, 0],
  [2, 0x40000000],
  [6, 0x60000000],
  [0x40000000, 2],
  [0x7ffffffe, 0x7ffffffe],
  [0x01020304, 0x20c04080],
  [0x55555554, 0x2aaaaaaa],
];
for (const [input, expected] of cases) {
  for (const solve of [reverseString, reverseBits, reverseGroups]) {
    if (solve(input) !== expected) throw new Error(`${solve.name}: ${input}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```python
def reverse_string(n):
    return int(f"{n:032b}"[::-1], 2)


def reverse_bits(n):
    reversed_bits = 0
    for _ in range(32):
        reversed_bits = (reversed_bits << 1) | (n & 1)
        n >>= 1
    return reversed_bits


def reverse_groups(word):
    word = ((word >> 1) & 0x55555555) | ((word & 0x55555555) << 1)
    word = ((word >> 2) & 0x33333333) | ((word & 0x33333333) << 2)
    word = ((word >> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4)
    word = ((word >> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8)
    return (word >> 16) | ((word & 0xffff) << 16)


cases = [
    (0, 0), (2, 0x40000000), (6, 0x60000000),
    (0x40000000, 2), (0x7ffffffe, 0x7ffffffe),
    (0x01020304, 0x20c04080), (0x55555554, 0x2aaaaaaa),
]
for n, expected in cases:
    for solve in (reverse_string, reverse_bits, reverse_groups):
        assert solve(n) == expected, (solve.__name__, n)
print(f"{len(cases)}/{len(cases)} ca đúng")
```

```go
package main

import (
	"fmt"
	"strconv"
)

func reverseString(n int) int {
	digits := []byte(fmt.Sprintf("%032b", n))
	for i, j := 0, len(digits)-1; i < j; i, j = i+1, j-1 {
		digits[i], digits[j] = digits[j], digits[i]
	}
	reversed, err := strconv.ParseUint(string(digits), 2, 32)
	if err != nil {
		panic(err)
	}
	return int(reversed)
}

func reverseBits(n int) int {
	word, reversed := uint32(n), uint32(0)
	for step := 0; step < 32; step++ {
		reversed = (reversed << 1) | (word & 1)
		word >>= 1
	}
	return int(reversed)
}

func reverseGroups(n int) int {
	word := uint32(n)
	word = ((word >> 1) & 0x55555555) | ((word & 0x55555555) << 1)
	word = ((word >> 2) & 0x33333333) | ((word & 0x33333333) << 2)
	word = ((word >> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4)
	word = ((word >> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8)
	return int((word >> 16) | (word << 16))
}

func main() {
	cases := [][2]int{
		{0, 0}, {2, 0x40000000}, {6, 0x60000000},
		{0x40000000, 2}, {0x7ffffffe, 0x7ffffffe},
		{0x01020304, 0x20c04080}, {0x55555554, 0x2aaaaaaa},
	}
	for _, c := range cases {
		for method, solve := range []func(int) int{reverseString, reverseBits, reverseGroups} {
			if got := solve(c[0]); got != c[1] {
				panic(fmt.Sprintf("method %d, input %d: %d != %d", method, c[0], got, c[1]))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```

```java
class ReverseBits {
    static int reverseString(int n) {
        String word = Integer.toBinaryString(n);
        word = "0".repeat(32 - word.length()) + word;
        return Integer.parseUnsignedInt(new StringBuilder(word).reverse().toString(), 2);
    }

    static int reverseBits(int n) {
        int reversed = 0;
        for (int step = 0; step < 32; step++) {
            reversed = (reversed << 1) | (n & 1);
            n >>>= 1;
        }
        return reversed;
    }

    static int reverseGroups(int word) {
        word = ((word >>> 1) & 0x55555555) | ((word & 0x55555555) << 1);
        word = ((word >>> 2) & 0x33333333) | ((word & 0x33333333) << 2);
        word = ((word >>> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4);
        word = ((word >>> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8);
        return (word >>> 16) | (word << 16);
    }

    public static void main(String[] args) {
        int[][] cases = {
            {0, 0}, {2, 0x40000000}, {6, 0x60000000},
            {0x40000000, 2}, {0x7ffffffe, 0x7ffffffe},
            {0x01020304, 0x20c04080}, {0x55555554, 0x2aaaaaaa}
        };
        for (int[] c : cases) {
            if (reverseString(c[0]) != c[1] || reverseBits(c[0]) != c[1] ||
                reverseGroups(c[0]) != c[1]) {
                throw new AssertionError(c[0]);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```

```js
function reverseString(n) {
  const word = n.toString(2).padStart(32, "0");
  return parseInt(word.split("").reverse().join(""), 2);
}

function reverseBits(n) {
  let reversed = 0;
  for (let step = 0; step < 32; step++) {
    reversed = (reversed << 1) | (n & 1);
    n >>>= 1;
  }
  return reversed;
}

function reverseGroups(word) {
  word = ((word >>> 1) & 0x55555555) | ((word & 0x55555555) << 1);
  word = ((word >>> 2) & 0x33333333) | ((word & 0x33333333) << 2);
  word = ((word >>> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4);
  word = ((word >>> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8);
  return (word >>> 16) | (word << 16);
}

const cases = [
  [0, 0],
  [2, 0x40000000],
  [6, 0x60000000],
  [0x40000000, 2],
  [0x7ffffffe, 0x7ffffffe],
  [0x01020304, 0x20c04080],
  [0x55555554, 0x2aaaaaaa],
];
for (const [input, expected] of cases) {
  for (const solve of [reverseString, reverseBits, reverseGroups]) {
    if (solve(input) !== expected) throw new Error(`${solve.name}: ${input}`);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```php
<?php

function reverseString(int $n): int {
    return bindec(strrev(str_pad(decbin($n), 32, '0', STR_PAD_LEFT)));
}

function reverseBits(int $n): int {
    $reversed = 0;
    for ($step = 0; $step < 32; $step++) {
        $reversed = ($reversed << 1) | ($n & 1);
        $n >>= 1;
    }
    return $reversed;
}

function reverseGroups(int $word): int {
    $word = (($word >> 1) & 0x55555555) | (($word & 0x55555555) << 1);
    $word = (($word >> 2) & 0x33333333) | (($word & 0x33333333) << 2);
    $word = (($word >> 4) & 0x0f0f0f0f) | (($word & 0x0f0f0f0f) << 4);
    $word = (($word >> 8) & 0x00ff00ff) | (($word & 0x00ff00ff) << 8);
    return ($word >> 16) | (($word & 0xffff) << 16);
}

$cases = [
    [0, 0], [2, 0x40000000], [6, 0x60000000],
    [0x40000000, 2], [0x7ffffffe, 0x7ffffffe],
    [0x01020304, 0x20c04080], [0x55555554, 0x2aaaaaaa],
];
foreach ($cases as [$input, $expected]) {
    foreach (['reverseString', 'reverseBits', 'reverseGroups'] as $solve) {
        if ($solve($input) !== $expected) {
            throw new RuntimeException($solve . ': ' . $input);
        }
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```

```rust
fn reverse_string(n: i32) -> i32 {
    let word: String = format!("{n:032b}").chars().rev().collect();
    u32::from_str_radix(&word, 2).unwrap() as i32
}

fn reverse_bits(n: i32) -> i32 {
    let (mut word, mut reversed) = (n as u32, 0);
    for _ in 0..32 {
        reversed = (reversed << 1) | (word & 1);
        word >>= 1;
    }
    reversed as i32
}

fn reverse_groups(n: i32) -> i32 {
    let mut word = n as u32;
    word = ((word >> 1) & 0x55555555) | ((word & 0x55555555) << 1);
    word = ((word >> 2) & 0x33333333) | ((word & 0x33333333) << 2);
    word = ((word >> 4) & 0x0f0f0f0f) | ((word & 0x0f0f0f0f) << 4);
    word = ((word >> 8) & 0x00ff00ff) | ((word & 0x00ff00ff) << 8);
    ((word >> 16) | (word << 16)) as i32
}

fn main() {
    let cases = [
        (0, 0),
        (2, 0x40000000),
        (6, 0x60000000),
        (0x40000000, 2),
        (0x7ffffffe, 0x7ffffffe),
        (0x01020304, 0x20c04080),
        (0x55555554, 0x2aaaaaaa),
    ];
    for (n, expected) in cases {
        for solve in [reverse_string, reverse_bits, reverse_groups] {
            assert_eq!(solve(n), expected, "{n}");
        }
    }
    println!("{0}/{0} ca đúng", cases.len());
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Đảo chuỗi chữ số thập phân sẽ cho phép biến đổi khác. Hãy cố định cơ số 2 và đủ 32 vị trí.
- Dừng ở `n == 0` trước bước thứ 32 sẽ bỏ qua những số 0 đầu nguồn còn phải chuyển thành số 0 cuối đích.
- TypeScript, JavaScript và Java có `>>>` để chèn 0 từ trái. Go và Rust dùng từ không dấu `uint32` hoặc `u32` trong phần dịch. Bản Python và PHP giữ từ đang đảo không âm, nên `>>` chèn 0 trong các bước này. Ở lượt cuối, hai bản đó dùng `word & 0xffff` để giữ đúng 16 bit trước khi dịch trái. Python có độ rộng số nguyên tùy giá trị và PHP chạy với độ rộng số nguyên của nền tảng.
- Chữ ký Rust nhận và trả `i32`. Các bản đều trả số không âm trên miền hiện tại của đề. Nếu mở rộng sang mọi mẫu bit 32 bit, cần chọn rõ cách đọc kết quả có dấu hoặc không dấu khi bit 31 bằng 1.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao đảo 2 cho ra 2³⁰?
> Bit 1 duy nhất ở vị trí 1 chuyển đến vị trí 30 trong từ 32 bit.

> [!question]- Vì sao đổi hai nửa sau khi đảo riêng từng nửa đủ để đảo cả nhóm?
> Đảo cả nhóm cần đưa nửa phải sang trái, nửa trái sang phải và đảo thứ tự bên trong mỗi nửa. Các lượt trước đã hoàn thành thứ tự bên trong.

## Tham khảo

- Ràng buộc đầu vào và câu hỏi tối ưu khi gọi nhiều lần. [LeetCode 190](https://leetcode.com/problems/reverse-bits/)
- Mã nguồn đổi nhóm ở `Integer.reverse`. [OpenJDK](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/lang/Integer.java)
- Ngữ nghĩa dịch bit theo ngôn ngữ. [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19), [ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-unsignedRightShift), [Go specification](https://go.dev/ref/spec#Operators), [Rust Reference](https://doc.rust-lang.org/reference/expressions/operator-expr.html#arithmetic-and-logical-binary-operators)
