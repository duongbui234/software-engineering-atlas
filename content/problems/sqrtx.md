---
title: "Sqrt(x)"
description: "Tìm căn bậc hai nguyên bằng cách chia đôi và kiểm tra ứng viên bằng phép chia nguyên."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search]
type: problem
level: beginner
draft: false
lc: 69
sources:
  - https://leetcode.com/problems/sqrtx/
  - https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-number-type
  - https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations
  - https://go.dev/ref/spec#Arithmetic_operators
  - https://docs.oracle.com/javase/specs/jls/se16/html/jls-15.html#jls-15.17.2
  - https://www.php.net/manual/en/function.intdiv.php
  - https://doc.rust-lang.org/reference/expressions/operator-expr.html
---

> [!tldr] Đọc nhanh
> - Đáp án là số nguyên lớn nhất `m` sao cho `m × m ≤ x`.
> - Với `m > 0`, thử `m ≤ floor(x / m)` để phép nhân ở giữa khoảng tìm kiếm khỏi tràn.
> - Nếu `mid` vừa, giữ `lo = mid`. Làm tròn `mid` lên để khoảng vẫn thu hẹp khi chỉ còn hai số.

> [!info] Bối cảnh
> Bài LeetCode 69 thuộc [[posts/2026-11-23-neetcode-binary-search-answer|ga SRCH-02: Tìm kiếm nhị phân trên đáp án]] trên tuyến NeetCode: Tìm kiếm và heap. Ở bài này mình chỉ cần phép chia và so sánh số nguyên để tìm cạnh của một hình vuông.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Căn bậc hai nguyên** là căn bậc hai làm tròn xuống.
> - **Đúng cuối cùng** là ranh giới bên phải của một dãy đáp án `true … true false … false`. Xem [[concepts/monotonic-predicate|vị từ đơn điệu]].
> - **Điểm giữa lệch phải** là số nguyên lớn hơn trong hai lựa chọn ở giữa khi khoảng có số phần tử chẵn.

## Hình dung trước: lát sân bằng gạch

Mình có 31 viên gạch. Hình vuông cạnh 5 dùng 25 viên, còn cạnh 6 cần 36 viên. Nếu cạnh 6 đã vượt số gạch, mọi cạnh dài hơn cũng vượt. Mình chỉ cần tìm ranh giới giữa hai vùng này.

| Đời thường | Khái niệm |
|---|---|
| Số gạch trong kho | Đầu vào `x` |
| Cạnh hình vuông đem thử | Ứng viên `m` |
| Cạnh lớn nhất vẫn lát đủ | Giá trị đúng cuối cùng trong [[concepts/search-on-the-answer\|tìm kiếm trên đáp án]] |

```mermaid
flowchart TB
  A["Có 31 viên gạch"] --> B["Cạnh 5 dùng 25 viên"]
  B --> C["Cạnh 6 cần 36 viên"]
  C --> D["Cạnh lớn nhất là 5"]
```

## Vấn đề: tìm cạnh nguyên

Cho số nguyên `x` trong `[0, 2³¹ − 1]`. Tìm số nguyên không âm `r` thỏa `r × r ≤ x < (r + 1) × (r + 1)`. Ví dụ `x = 17` trả `4` vì 16 vừa còn 25 vượt. Mình chỉ dùng số học và tránh các hàm căn hay lũy thừa dựng sẵn. [Đề gốc](https://leetcode.com/problems/sqrtx/)

## Cơ chế

### Thử từng cạnh

Bắt đầu với cạnh 0. Thử `root + 1`, tăng `root` nếu vừa và dừng ngay ở cạnh đầu tiên vượt. Dãy bình phương tăng trên các số không âm, nên một lần vượt loại được mọi cạnh lớn hơn. Cần `r + 1` phép thử, tức O(1 + √x) thời gian, và O(1) bộ nhớ phụ.

### Chia đôi để tìm giá trị đúng cuối

Với `m > 0`, chia hai vế của `m × m ≤ x` cho `m` rồi làm tròn vế phải xuống. Vì `m` nguyên, kết quả tương đương `m ≤ floor(x / m)`. Thử bằng phép chia giữ phép tính trong cỡ của đầu vào, kể cả khi điểm giữa ban đầu lớn hơn nhiều so với 46.340.

Giữ bất biến đáp án nằm trong khoảng đóng `[lo, hi]`. Ban đầu `lo = 0` chắc chắn vừa và `hi = x` không nhỏ hơn đáp án. Khi `lo < hi`, đặt `mid = lo + ceil((hi − lo) / 2)`, nên `lo < mid ≤ hi` và `mid ≥ 1`. Nếu `mid` vừa thì đáp án ít nhất là `mid`, giữ nó bằng `lo = mid`. Nếu `mid` vượt thì `hi = mid − 1`. Cả hai bước đều thu hẹp khoảng. Khi hai đầu gặp nhau, số còn lại là đáp án.

Cần O(log(x + 1)) phép thử với `x ≥ 1` và O(1) bộ nhớ phụ. Ở `x = 0`, vòng lặp không chạy. Đếm phép thử trên bản Python ở `x = 2.147.483.647` cho kết quả 46.341 lượt quét (kể cả lần thất bại cuối) và 31 lượt chia đôi, cùng đáp án 46.340.

## Ví dụ chạy được

Bảy file so cả hai cách trên mười ca, gồm 0, 1, các số sát một bình phương và cận lớn nhất của đề.

[TypeScript](../code/neetcode-sqrtx/solution.ts) · [Python](../code/neetcode-sqrtx/solution.py) · [Go](../code/neetcode-sqrtx/solution.go) · [Java](../code/neetcode-sqrtx/solution.java) · [JavaScript](../code/neetcode-sqrtx/solution.js) · [PHP](../code/neetcode-sqrtx/solution.php) · [Rust](../code/neetcode-sqrtx/solution.rs)

```ts
import { strictEqual } from "node:assert";

function linearSqrt(x: number): number {
  let root = 0;
  while (root + 1 <= Math.floor(x / (root + 1))) root++;
  return root;
}

function integerSqrt(x: number): number {
  let lo = 0;
  let hi = x;
  while (lo < hi) {
    const mid = lo + Math.ceil((hi - lo) / 2);
    if (mid <= Math.floor(x / mid)) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

const cases = [
  [0, 0], [1, 1], [2, 1], [15, 3], [16, 4], [17, 4],
  [123456789, 11111], [2147395599, 46339], [2147395600, 46340], [2147483647, 46340],
];
for (const [x, expected] of cases) {
  strictEqual(linearSqrt(x), expected);
  strictEqual(integerSqrt(x), expected);
}
console.log(cases.length + "/" + cases.length + " ca đúng");
```
```py
def linear_sqrt(x):
    root = 0
    while root + 1 <= x // (root + 1):
        root += 1
    return root


def integer_sqrt(x):
    lo, hi = 0, x
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        if mid <= x // mid:
            lo = mid
        else:
            hi = mid - 1
    return lo


cases = [
    (0, 0), (1, 1), (2, 1), (15, 3), (16, 4), (17, 4),
    (123456789, 11111), (2147395599, 46339), (2147395600, 46340), (2147483647, 46340),
]
for x, expected in cases:
    assert linear_sqrt(x) == integer_sqrt(x) == expected, x
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import "fmt"

func linearSqrt(x int) int {
	root := 0
	for root+1 <= x/(root+1) {
		root++
	}
	return root
}

func integerSqrt(x int) int {
	lo, hi := 0, x
	for lo < hi {
		gap := hi - lo
		mid := lo + gap/2 + gap%2
		if mid <= x/mid {
			lo = mid
		} else {
			hi = mid - 1
		}
	}
	return lo
}

func main() {
	cases := [][2]int{
		{0, 0}, {1, 1}, {2, 1}, {15, 3}, {16, 4}, {17, 4},
		{123456789, 11111}, {2147395599, 46339}, {2147395600, 46340}, {2147483647, 46340},
	}
	for _, test := range cases {
		x, expected := test[0], test[1]
		if linearSqrt(x) != expected || integerSqrt(x) != expected {
			panic(fmt.Sprintf("x=%d, expected %d", x, expected))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
class Main {
    static int linearSqrt(int x) {
        int root = 0;
        while (root + 1 <= x / (root + 1)) {
            root++;
        }
        return root;
    }

    static int integerSqrt(int x) {
        int lo = 0;
        int hi = x;
        while (lo < hi) {
            int gap = hi - lo;
            int mid = lo + gap / 2 + gap % 2;
            if (mid <= x / mid) {
                lo = mid;
            } else {
                hi = mid - 1;
            }
        }
        return lo;
    }

    public static void main(String[] args) {
        int[][] cases = {
            {0, 0}, {1, 1}, {2, 1}, {15, 3}, {16, 4}, {17, 4},
            {123456789, 11111}, {2147395599, 46339}, {2147395600, 46340}, {2147483647, 46340},
        };
        for (int[] test : cases) {
            int x = test[0];
            int expected = test[1];
            if (linearSqrt(x) != expected || integerSqrt(x) != expected) {
                throw new AssertionError(x);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import { strictEqual } from "node:assert";

function linearSqrt(x) {
  let root = 0;
  while (root + 1 <= Math.floor(x / (root + 1))) root++;
  return root;
}

function integerSqrt(x) {
  let lo = 0;
  let hi = x;
  while (lo < hi) {
    const mid = lo + Math.ceil((hi - lo) / 2);
    if (mid <= Math.floor(x / mid)) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

const cases = [
  [0, 0], [1, 1], [2, 1], [15, 3], [16, 4], [17, 4],
  [123456789, 11111], [2147395599, 46339], [2147395600, 46340], [2147483647, 46340],
];
for (const [x, expected] of cases) {
  strictEqual(linearSqrt(x), expected);
  strictEqual(integerSqrt(x), expected);
}
console.log(cases.length + "/" + cases.length + " ca đúng");
```
```php
<?php

function linearSqrt(int $x): int
{
    $root = 0;
    while ($root + 1 <= intdiv($x, $root + 1)) {
        $root++;
    }
    return $root;
}

function integerSqrt(int $x): int
{
    $lo = 0;
    $hi = $x;
    while ($lo < $hi) {
        $gap = $hi - $lo;
        $mid = $lo + intdiv($gap, 2) + $gap % 2;
        if ($mid <= intdiv($x, $mid)) {
            $lo = $mid;
        } else {
            $hi = $mid - 1;
        }
    }
    return $lo;
}

$cases = [
    [0, 0], [1, 1], [2, 1], [15, 3], [16, 4], [17, 4],
    [123456789, 11111], [2147395599, 46339], [2147395600, 46340], [2147483647, 46340],
];
foreach ($cases as [$x, $expected]) {
    if (linearSqrt($x) !== $expected || integerSqrt($x) !== $expected) {
        throw new RuntimeException("x=$x");
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn linear_sqrt(x: i32) -> i32 {
    let mut root = 0;
    while root + 1 <= x / (root + 1) {
        root += 1;
    }
    root
}

fn integer_sqrt(x: i32) -> i32 {
    let (mut lo, mut hi) = (0, x);
    while lo < hi {
        let gap = hi - lo;
        let mid = lo + gap / 2 + gap % 2;
        if mid <= x / mid {
            lo = mid;
        } else {
            hi = mid - 1;
        }
    }
    lo
}

fn main() {
    let cases = [
        (0, 0),
        (1, 1),
        (2, 1),
        (15, 3),
        (16, 4),
        (17, 4),
        (123456789, 11111),
        (2147395599, 46339),
        (2147395600, 46340),
        (2147483647, 46340),
    ];
    for (x, expected) in cases {
        assert_eq!(linear_sqrt(x), expected, "x={x}");
        assert_eq!(integer_sqrt(x), expected, "x={x}");
    }
    println!("{0}/{0} ca đúng", cases.len());
}
```

```text
10/10 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Gán `lo = mid` với điểm giữa làm tròn xuống sẽ đứng yên ở `[4, 5]` khi `mid = 4` vừa. Điểm giữa lệch phải cho `5` và tiến được.
- Java, Go và Rust có thể viết điểm giữa lệch phải dưới dạng `lo + gap / 2 + gap % 2` với `gap = hi − lo`. Viết `(gap + 1) / 2` có thể tràn số nguyên 32 bit nếu `gap = 2³¹ − 1`. Xem [[concepts/midpoint-overflow|tràn khi tính điểm giữa]].
- Python dùng `//`, PHP dùng `intdiv`. TypeScript và JavaScript dùng `Math.floor(x / mid)` và `Math.ceil(gap / 2)`. Miền 32 bit của đề đủ nhỏ để làm tròn thương đúng. Khi mở rộng đến các số vượt miền nguyên chính xác của `Number`, dùng `BigInt` và phép chia nguyên.
- Nếu tách vị từ để gọi riêng, xử lý `m = 0` trước khi chia. Vòng lặp ở đây chỉ thử `mid > 0`.

## Câu hỏi tự kiểm tra

> [!question]- Với x = 63, vì sao khi thử 8 có thể loại luôn mọi cạnh từ 8 trở lên?
> `floor(63 / 8) = 7`, nên 8 không vừa. Bình phương tăng trên các số không âm, do đó các cạnh lớn hơn cũng không vừa.

> [!question]- Với x = 0, vì sao phép chia cho 0 không xảy ra?
> Hai đầu mút ban đầu đều bằng 0. Vòng lặp dừng ngay và trả 0.

## Tham khảo

- [LeetCode 69, Sqrt(x)](https://leetcode.com/problems/sqrtx/)
- [Kiểu Number trong chuẩn ECMAScript](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-number-type)
- [Phép toán Python](https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations)
- [Phép toán Go](https://go.dev/ref/spec#Arithmetic_operators)
- [Phép chia Java](https://docs.oracle.com/javase/specs/jls/se16/html/jls-15.html#jls-15.17.2)
- [Hàm intdiv trong PHP](https://www.php.net/manual/en/function.intdiv.php)
- [Phép toán và tràn số Rust](https://doc.rust-lang.org/reference/expressions/operator-expr.html)
