---
title: "Guess Number Higher or Lower"
description: "Tìm số giấu kín qua API so sánh bằng cách chia đôi đoạn còn khả năng."
date: 2026-12-02
tags: [algorithms, neetcode, binary-search]
type: problem
level: beginner
draft: false
lc: 374
sources:
  - https://leetcode.com/problems/guess-number-higher-or-lower/
---

> [!tldr] Đọc nhanh
> - API trả `1` khi số bí mật lớn hơn số thử và `-1` khi nhỏ hơn.
> - Giữ đoạn đóng `[lo, hi]` chứa đáp án, hỏi số ở giữa rồi bỏ nửa đoạn không còn khả năng.
> - Tính `mid = lo + floor((hi - lo)/2)` để an toàn ở cận số nguyên 32 bit.

> [!info] Bối cảnh
> Bài LeetCode 374 thuộc [[posts/2026-11-23-neetcode-binary-search|ga SRCH-01: Tìm kiếm nhị phân trên mảng]] trên tuyến NeetCode: Tìm kiếm và heap. Mình chơi trò tìm một số giấu kín và chỉ được hỏi “cao hơn hay thấp hơn?”. Bạn cần biết vòng lặp và phép chia nguyên.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **API `guess`** nhận số thử và trả một trong ba tín hiệu. LeetCode cung cấp API thật. File tải xuống dùng hàm giả lập có bộ đếm lượt gọi.
> - **Đoạn đóng** chứa cả hai đầu mút `lo` và `hi`.

## Hình dung trước: đoán một ngăn tủ

Có 11 ngăn, mình hỏi ngăn 6 trước. Nếu người giữ chìa khóa nói ngăn bí mật cao hơn, mình khoanh lại từ 7 đến 11. Nếu họ nói thấp hơn, mình khoanh từ 1 đến 5.

| Đời thường | Khái niệm |
|---|---|
| Các ngăn còn có thể chứa chìa khóa | Bất biến `pick` nằm trong `[lo, hi]` |
| Hỏi ngăn ở giữa | [[concepts/binary-search\|Tìm kiếm nhị phân]] |
| Bỏ cả một phía sau mỗi lần hỏi | Loại các ứng viên theo dấu trả về |

```mermaid
flowchart TB
  A["Còn các số 1 đến 11"] --> B["Hỏi số giữa 6"]
  B --> C["Phản hồi cao hơn<br/>Giữ 7 đến 11"]
  C --> D["Hỏi tiếp số giữa 9"]
```

## Vấn đề: tìm số qua giao diện so sánh

Một số `pick` được cố định trong `1..n`, với `n ≤ 2³¹−1`. `guess(x)` trả 0 khi trúng, 1 khi `x < pick`, và −1 khi `x > pick`. Trả về số bí mật. Ví dụ nếu `n=11` và `pick=6`, thử 6 nhận ngay 0. [Đề gốc](https://leetcode.com/problems/guess-number-higher-or-lower/)

## Cơ chế

### Hỏi tuần tự

Hỏi lần lượt từ 1 cho tới khi API trả 0. Cách này cần O(n) lần hỏi ở ca xấu nhất và O(1) bộ nhớ. Với `pick=n`, nó hỏi đúng n lần.

### Chia đôi đoạn còn khả năng

Bất biến là đáp án nằm trong `[lo,hi]`. Nếu thử `mid` và nhận 1, mọi số ≤ `mid` đều quá nhỏ, nên đặt `lo=mid+1`. Với −1, mọi số ≥ `mid` đều quá lớn, nên đặt `hi=mid-1`. Sau mỗi phản hồi khác 0, còn nhiều nhất một nửa số ứng viên. API đảm bảo có đáp án, nên khi đoạn chỉ còn một số, lượt hỏi số đó phải trả 0.

Số lượt hỏi tối đa là `floor(log₂(n))+1`, không quá 31 theo đề. Bộ nhớ phụ là O(1). Đo với `n=pick=1000`: quét tuần tự hỏi 1.000 lần, chia đôi hỏi 10 lần.

## Ví dụ chạy được

Bảy bản mô phỏng API và kiểm tám ca. Hai ca sát cận 32 bit chỉ chạy cách chia đôi để tránh quét hàng tỉ số. Các ca nhỏ đối chiếu cả hai cách và kiểm số lượt hỏi.

[TypeScript](../code/neetcode-guess-number-higher-or-lower/solution.ts) · [Python](../code/neetcode-guess-number-higher-or-lower/solution.py) · [Go](../code/neetcode-guess-number-higher-or-lower/solution.go) · [Java](../code/neetcode-guess-number-higher-or-lower/solution.java) · [JavaScript](../code/neetcode-guess-number-higher-or-lower/solution.js) · [PHP](../code/neetcode-guess-number-higher-or-lower/solution.php) · [Rust](../code/neetcode-guess-number-higher-or-lower/solution.rs)

```ts
import { strictEqual } from "node:assert";

type Guess = (candidate: number) => number;

function linearGuess(n: number, guess: Guess): number {
  for (let i = 1; i <= n; i++) {
    if (guess(i) === 0) return i;
  }
  throw new Error("No match");
}

function guessNumber(n: number, guess: Guess): number {
  let lo = 1;
  let hi = n;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const response = guess(mid);
    if (response === 0) return mid;
    if (response > 0) lo = mid + 1;
    else hi = mid - 1;
  }
  throw new Error("No match");
}

const cases = [[1,1], [2,2], [9,1], [9,9], [11,6], [1000,1000], [2147483647,2147483646], [2147483647,2147483647]];
for (const [n, pick] of cases) {
  let calls = 0;
  const judge = (mid: number) => {
    if (mid < 1 || mid > n) throw new Error("Out of range");
    calls++;
    return Math.sign(pick - mid);
  };
  strictEqual(guessNumber(n, judge), pick);
  if (calls > 31) throw new Error("Too many calls");
  if (n <= 1000) {
    calls = 0;
    strictEqual(linearGuess(n, judge), pick);
    strictEqual(calls, pick);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
def linear_guess(n, guess):
    for i in range(1, n + 1):
        if guess(i) == 0:
            return i
    raise ValueError("No match")


def guess_number(n, guess):
    lo, hi = 1, n
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        response = guess(mid)
        if response == 0:
            return mid
        if response > 0:
            lo = mid + 1
        else:
            hi = mid - 1
    raise ValueError("No match")


def check(n, pick):
    calls = 0

    def judge(mid):
        nonlocal calls
        assert 1 <= mid <= n
        calls += 1
        return (pick > mid) - (pick < mid)

    assert guess_number(n, judge) == pick and calls <= 31
    if n <= 1000:
        calls = 0
        assert linear_guess(n, judge) == pick and calls == pick


cases = [(1,1), (2,2), (9,1), (9,9), (11,6), (1000,1000), (2147483647,2147483646), (2147483647,2147483647)]
for n, pick in cases:
    check(n, pick)
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"cmp"
	"fmt"
)

func linearGuess(n int32, guess func(int32) int) int32 {
	for i := int32(1); i <= n; i++ {
		if guess(i) == 0 {
			return i
		}
	}
	panic("No match")
}

func guessNumber(n int32, guess func(int32) int) int32 {
	lo, hi := int32(1), n
	for lo <= hi {
		mid := lo + (hi-lo)/2
		response := guess(mid)
		if response == 0 {
			return mid
		}
		if response > 0 {
			lo = mid + 1
		} else {
			hi = mid - 1
		}
	}
	panic("No match")
}

func main() {
	cases := [][2]int32{{1, 1}, {2, 2}, {9, 1}, {9, 9}, {11, 6}, {1000, 1000}, {2147483647, 2147483646}, {2147483647, 2147483647}}
	for _, c := range cases {
		n, pick := c[0], c[1]
		calls := 0
		judge := func(mid int32) int {
			if mid < 1 || mid > n {
				panic("Out of range")
			}
			calls++
			return cmp.Compare(pick, mid)
		}
		if guessNumber(n, judge) != pick || calls > 31 {
			panic(c)
		}
		if n <= 1000 {
			calls = 0
			if linearGuess(n, judge) != pick || calls != int(pick) {
				panic(c)
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.function.IntUnaryOperator;

class Solution {
    static int linearGuess(int n, IntUnaryOperator guess) {
        for (int i = 1; i <= n; i++) {
            if (guess.applyAsInt(i) == 0) return i;
        }
        throw new AssertionError("No match");
    }

    static int guessNumber(int n, IntUnaryOperator guess) {
        int lo = 1, hi = n;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int response = guess.applyAsInt(mid);
            if (response == 0) return mid;
            if (response > 0) lo = mid + 1;
            else hi = mid - 1;
        }
        throw new AssertionError("No match");
    }

    static class Judge implements IntUnaryOperator {
        final int n, pick;
        int calls;
        Judge(int n, int pick) { this.n = n; this.pick = pick; }
        public int applyAsInt(int mid) {
            if (mid < 1 || mid > n) throw new AssertionError("Out of range");
            calls++;
            return Integer.compare(pick, mid);
        }
    }

    public static void main(String[] args) {
        int[][] cases = {{1,1}, {2,2}, {9,1}, {9,9}, {11,6}, {1000,1000}, {2147483647,2147483646}, {2147483647,2147483647}};
        for (int[] c : cases) {
            int n = c[0], pick = c[1];
            Judge judge = new Judge(n, pick);
            if (guessNumber(n, judge) != pick || judge.calls > 31) throw new AssertionError(pick);
            if (n <= 1000) {
                judge.calls = 0;
                if (linearGuess(n, judge) != pick || judge.calls != pick) throw new AssertionError(pick);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import { strictEqual } from "node:assert";


function linearGuess(n, guess) {
  for (let i = 1; i <= n; i++) {
    if (guess(i) === 0) return i;
  }
  throw new Error("No match");
}

function guessNumber(n, guess) {
  let lo = 1;
  let hi = n;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const response = guess(mid);
    if (response === 0) return mid;
    if (response > 0) lo = mid + 1;
    else hi = mid - 1;
  }
  throw new Error("No match");
}

const cases = [[1,1], [2,2], [9,1], [9,9], [11,6], [1000,1000], [2147483647,2147483646], [2147483647,2147483647]];
for (const [n, pick] of cases) {
  let calls = 0;
  const judge = (mid) => {
    if (mid < 1 || mid > n) throw new Error("Out of range");
    calls++;
    return Math.sign(pick - mid);
  };
  strictEqual(guessNumber(n, judge), pick);
  if (calls > 31) throw new Error("Too many calls");
  if (n <= 1000) {
    calls = 0;
    strictEqual(linearGuess(n, judge), pick);
    strictEqual(calls, pick);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```php
<?php

function linearGuess(int $n, callable $guess): int {
    for ($i = 1; $i <= $n; $i++) {
        if ($guess($i) === 0) return $i;
    }
    throw new RuntimeException('No match');
}

function guessNumber(int $n, callable $guess): int {
    $lo = 1;
    $hi = $n;
    while ($lo <= $hi) {
        $mid = $lo + intdiv($hi - $lo, 2);
        $response = $guess($mid);
        if ($response === 0) return $mid;
        if ($response > 0) $lo = $mid + 1;
        else $hi = $mid - 1;
    }
    throw new RuntimeException('No match');
}

$cases = [[1,1], [2,2], [9,1], [9,9], [11,6], [1000,1000], [2147483647,2147483646], [2147483647,2147483647]];
foreach ($cases as [$n, $pick]) {
    $calls = 0;
    $judge = function (int $mid) use ($n, $pick, &$calls): int {
        if ($mid < 1 || $mid > $n) throw new RuntimeException('Out of range');
        $calls++;
        return $pick <=> $mid;
    };
    if (guessNumber($n, $judge) !== $pick || $calls > 31) throw new RuntimeException((string) $pick);
    if ($n <= 1000) {
        $calls = 0;
        if (linearGuess($n, $judge) !== $pick || $calls !== $pick) throw new RuntimeException((string) $pick);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn linear_guess(n: i32, mut guess: impl FnMut(i32) -> i32) -> i32 {
    for i in 1..=n {
        if guess(i) == 0 {
            return i;
        }
    }
    panic!("No match");
}

fn guess_number(n: i32, mut guess: impl FnMut(i32) -> i32) -> i32 {
    let (mut lo, mut hi) = (1, n);
    while lo <= hi {
        let mid = lo + (hi - lo) / 2;
        let response = guess(mid);
        if response == 0 {
            return mid;
        }
        if response > 0 {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    panic!("No match");
}

fn main() {
    let cases = [
        (1, 1),
        (2, 2),
        (9, 1),
        (9, 9),
        (11, 6),
        (1000, 1000),
        (2147483647, 2147483646),
        (2147483647, 2147483647),
    ];
    for (n, pick) in cases {
        let mut calls = 0;
        let judge = |mid| {
            assert!((1..=n).contains(&mid));
            calls += 1;
            pick.cmp(&mid) as i32
        };
        assert_eq!(guess_number(n, judge), pick);
        assert!(calls <= 31);
        if n <= 1000 {
            calls = 0;
            assert_eq!(
                linear_guess(n, |mid| {
                    calls += 1;
                    pick.cmp(&mid) as i32
                }),
                pick
            );
            assert_eq!(calls, pick);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
8/8 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Dấu phản hồi mô tả số bí mật so với số thử. Nếu thử 6 và nhận 1, hãy đi về phía lớn hơn.
- Với `lo == hi`, đoạn đóng vẫn còn một ứng viên. Dùng điều kiện vòng lặp `lo <= hi`.
- Cộng `lo+hi` trước khi chia có thể gây [[concepts/midpoint-overflow|tràn số ở điểm giữa]]. Java và Go trong bản mẫu dùng số nguyên 32 bit. TypeScript và JavaScript dùng `Math.floor` để giữ phép tính ở kiểu `number`.

## Câu hỏi tự kiểm tra

> [!question]- Nếu đoạn là 1 đến 11 và thử 6 nhận −1 thì giữ đâu?
> Giữ 1 đến 5, vì số bí mật nhỏ hơn 6 và 6 đã được hỏi.

> [!question]- Vì sao không cần biết số bí mật để mô phỏng lời giải?
> Thuật toán chỉ nhận hàm `guess`. Bộ kiểm thử giữ số bí mật trong hàm đó để tạo phản hồi và đếm số lần gọi.

## Tham khảo

- [LeetCode 374: Guess Number Higher or Lower](https://leetcode.com/problems/guess-number-higher-or-lower/)
