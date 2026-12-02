---
title: "Online Stock Span"
description: "Gộp các khối giá bằng ngăn xếp đơn điệu để trả span trong O(1) khấu hao."
date: 2026-12-02
tags: [algorithms, neetcode, monotonic-stack]
type: problem
level: intermediate
draft: false
lc: 901
sources:
  - https://leetcode.com/problems/online-stock-span/
---

> [!tldr] Đọc nhanh
> - Span đếm ngày hôm nay và các ngày liền trước có giá không cao hơn giá hôm nay.
> - Ngăn xếp giữ các khối `(giá, span)`. Giá đại diện giảm nghiêm ngặt từ đáy lên đỉnh.
> - Gặp giá mới, gộp mọi khối trên đỉnh có giá đại diện nhỏ hơn hoặc bằng. Mỗi khối chỉ bị lấy ra một lần, nên chi phí khấu hao là O(1) mỗi lần gọi.

> [!info] Bối cảnh
> Bài LeetCode 901 thuộc [[posts/2026-11-23-neetcode-monotonic-stack|ga ARR-07: Ngăn xếp đơn điệu]] trên tuyến NeetCode: Mảng và chuỗi. Mình hình dung mỗi ngày thêm một thẻ giá vào sổ. Bạn chỉ cần biết vòng lặp và mảng.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Span** là số ngày liên tiếp tính lùi từ hôm nay, kể cả hôm nay, trước khi gặp giá cao hơn.
> - **Khối** là một đoạn ngày liền nhau, tóm tắt bằng giá ngày cuối và độ dài.
> - [[concepts/amortized-o1|Chi phí khấu hao]] lấy tổng công việc của cả chuỗi thao tác chia cho số thao tác.

## Hình dung trước: ghim thẻ thành xấp

Mình xếp thẻ theo thứ tự thời gian. Khi thẻ hôm nay cao hơn hoặc bằng giá ghi trên xấp mới nhất, mình nhập cả xấp đó. Gặp xấp có giá lớn hơn thì dừng, vì ngày cuối của xấp ấy đã chặn đường đếm.

| Đời thường | Khái niệm |
|---|---|
| Thẻ mới nằm trên cùng | [[concepts/monotonic-stack\|Ngăn xếp đơn điệu]] |
| Một xấp góp số ngày ghi trên nhãn | Cộng span của khối vừa lấy ra |
| Xấp có giá 40 chặn thẻ 34 | Ngày gần nhất có giá lớn hơn |

```mermaid
flowchart TB
  A["Thẻ 40, 32, 30"] --> B["Thêm thẻ 34"]
  B --> C["Gộp 30 và 32<br/>Span bằng 3"]
  C --> D["40 vẫn chặn<br/>Giữ khối 34"]
```

## Vấn đề: trả lời từng ngày khi dữ liệu đến

Mỗi lần `next(price)` nhận một giá trong `1..100000`. Tính số ngày liên tiếp đi lùi từ hôm đó sao cho mọi giá đều ≤ giá mới. Có tối đa 10.000 lần gọi. Với dãy `[40,32,30,34,33,38]`, kết quả là `[1,1,1,3,1,5]`. [Đề gốc](https://leetcode.com/problems/online-stock-span/)

## Cơ chế

### Quét lại các ngày trước

Lưu toàn bộ lịch sử. Khi có giá mới, lùi từng ngày cho đến giá cao hơn hoặc đầu dãy. Bản mẫu xử lý dãy đầu vào bằng cùng phép quét và chỉ đọc tiền tố đến ngày hiện tại. Một ngày mất O(n) ở ca xấu nhất, và cả dãy tăng dần mất O(n²). Lịch sử cần O(n) bộ nhớ.

### Gom khối bằng ngăn xếp giảm

Mỗi khối là một đoạn liên tiếp có ngày cuối là giá đại diện. Mọi giá trong khối đều ≤ giá đại diện, và giá đại diện giảm từ đáy lên đỉnh. Bắt đầu span của ngày mới ở 1. Với mỗi khối trên đỉnh có giá ≤ giá mới, cộng span của nó rồi lấy nó ra. Đến khối có giá lớn hơn, ngày cuối của khối đó chính là ngày chặn gần nhất. Đẩy khối mới gồm các ngày vừa gộp và ngày hôm nay.

Sau `34`, ngăn xếp chứa `(40,1), (34,3)`. Đến `33`, đẩy `(33,1)`. Khi nhận `38`, gộp hai khối `33` và `34` nên được `1+1+3=5`. Gộp theo số ngày của khối giúp tránh đọc lại các ngày 32 và 30.

Một lần gọi vẫn có thể lấy ra O(n) khối. Toàn bộ n lần gọi chỉ có n lần đẩy và tối đa n lần lấy ra, nên tổng O(n), khấu hao O(1) một ngày và bộ nhớ O(n). Với giá tăng từ 1 đến 1.000, phép đếm Node ghi nhận 499.500 bước lùi ở bản quét và 999 lần lấy khối ở bản ngăn xếp. Đây là số thao tác, chưa tính chi phí chạy của từng ngôn ngữ.

## Ví dụ chạy được

Mỗi bản kiểm bảy ca cho cả hai cách, có giá trùng, khối nhiều ngày, giá cực đại và 10.000 ngày giá giảm.

[TypeScript](../code/neetcode-online-stock-span/solution.ts) · [Python](../code/neetcode-online-stock-span/solution.py) · [Go](../code/neetcode-online-stock-span/solution.go) · [Java](../code/neetcode-online-stock-span/solution.java) · [JavaScript](../code/neetcode-online-stock-span/solution.js) · [PHP](../code/neetcode-online-stock-span/solution.php) · [Rust](../code/neetcode-online-stock-span/solution.rs)

```ts
import { deepStrictEqual } from "node:assert";

function scanSpans(prices: number[]): number[] {
  return prices.map((price, day) => {
    let start = day;
    while (start > 0 && prices[start - 1] <= price) start--;
    return day - start + 1;
  });
}

class StockSpanner {
  private stack: [number, number][] = [];

  next(price: number): number {
    let span = 1;
    while (this.stack.length && this.stack.at(-1)![0] <= price) {
      span += this.stack.pop()![1];
    }
    this.stack.push([price, span]);
    return span;
  }
}

const cases = [
  [[43], [1]],
  [[15, 12, 9, 5], [1, 1, 1, 1]],
  [[5, 9, 12, 15], [1, 2, 3, 4]],
  [[25, 25, 25], [1, 2, 3]],
  [[40, 32, 30, 34, 33, 38], [1, 1, 1, 3, 1, 5]],
  [[100000, 1, 100000], [1, 1, 3]],
  [Array.from({ length: 10000 }, (_, i) => 10000 - i), Array(10000).fill(1)],
];
for (const [prices, expected] of cases) {
  const spanner = new StockSpanner();
  deepStrictEqual(scanSpans(prices), expected);
  deepStrictEqual(prices.map(price => spanner.next(price)), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
def scan_spans(prices):
    spans = []
    for day, price in enumerate(prices):
        start = day
        while start > 0 and prices[start - 1] <= price:
            start -= 1
        spans.append(day - start + 1)
    return spans


class StockSpanner:
    def __init__(self):
        self.stack = []

    def next(self, price):
        span = 1
        while self.stack and self.stack[-1][0] <= price:
            span += self.stack.pop()[1]
        self.stack.append((price, span))
        return span


cases = [
    ([43], [1]), ([15, 12, 9, 5], [1, 1, 1, 1]), ([5, 9, 12, 15], [1, 2, 3, 4]),
    ([25, 25, 25], [1, 2, 3]), ([40, 32, 30, 34, 33, 38], [1, 1, 1, 3, 1, 5]),
    ([100000, 1, 100000], [1, 1, 3]), (list(range(10000, 0, -1)), [1] * 10000),
]
for prices, expected in cases:
    spanner = StockSpanner()
    assert scan_spans(prices) == expected
    assert [spanner.next(price) for price in prices] == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
)

func scanSpans(prices []int) []int {
	spans := make([]int, len(prices))
	for day, price := range prices {
		start := day
		for start > 0 && prices[start-1] <= price {
			start--
		}
		spans[day] = day - start + 1
	}
	return spans
}

type block struct{ price, span int }
type StockSpanner struct{ stack []block }

func (s *StockSpanner) Next(price int) int {
	span := 1
	for len(s.stack) > 0 && s.stack[len(s.stack)-1].price <= price {
		last := len(s.stack) - 1
		span += s.stack[last].span
		s.stack = s.stack[:last]
	}
	s.stack = append(s.stack, block{price, span})
	return span
}

func main() {
	cases := []struct{ prices, expected []int }{
		{[]int{43}, []int{1}}, {[]int{15, 12, 9, 5}, []int{1, 1, 1, 1}}, {[]int{5, 9, 12, 15}, []int{1, 2, 3, 4}},
		{[]int{25, 25, 25}, []int{1, 2, 3}}, {[]int{40, 32, 30, 34, 33, 38}, []int{1, 1, 1, 3, 1, 5}},
		{[]int{100000, 1, 100000}, []int{1, 1, 3}},
	}
	descending, ones := make([]int, 10000), make([]int, 10000)
	for i := range descending {
		descending[i], ones[i] = 10000-i, 1
	}
	cases = append(cases, struct{ prices, expected []int }{descending, ones})
	for i, c := range cases {
		if !slices.Equal(scanSpans(c.prices), c.expected) {
			panic(fmt.Sprint(i))
		}
		var s StockSpanner
		for j, price := range c.prices {
			if s.Next(price) != c.expected[j] {
				panic(fmt.Sprint(i, j))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
import java.util.ArrayDeque;
import java.util.Arrays;

class Solution {
    static int[] scanSpans(int[] prices) {
        int[] spans = new int[prices.length];
        for (int day = 0; day < prices.length; day++) {
            int start = day;
            while (start > 0 && prices[start - 1] <= prices[day]) start--;
            spans[day] = day - start + 1;
        }
        return spans;
    }

    static class StockSpanner {
        private record Block(int price, int span) {}
        private final ArrayDeque<Block> stack = new ArrayDeque<>();

        int next(int price) {
            int span = 1;
            while (!stack.isEmpty() && stack.peek().price() <= price) span += stack.pop().span();
            stack.push(new Block(price, span));
            return span;
        }
    }

    public static void main(String[] args) {
        int[] descending = new int[10000], ones = new int[10000];
        for (int i = 0; i < descending.length; i++) descending[i] = 10000 - i;
        Arrays.fill(ones, 1);
        int[][] prices = {{43}, {15,12,9,5}, {5,9,12,15}, {25,25,25}, {40,32,30,34,33,38}, {100000,1,100000}, descending};
        int[][] expected = {{1}, {1,1,1,1}, {1,2,3,4}, {1,2,3}, {1,1,1,3,1,5}, {1,1,3}, ones};
        for (int i = 0; i < prices.length; i++) {
            StockSpanner s = new StockSpanner();
            if (!Arrays.equals(scanSpans(prices[i]), expected[i])) throw new AssertionError(i);
            for (int j = 0; j < prices[i].length; j++) {
                if (s.next(prices[i][j]) != expected[i][j]) throw new AssertionError(i);
            }
        }
        System.out.printf("%d/%d ca đúng%n", prices.length, prices.length);
    }
}
```
```js
import { deepStrictEqual } from "node:assert";

function scanSpans(prices) {
  return prices.map((price, day) => {
    let start = day;
    while (start > 0 && prices[start - 1] <= price) start--;
    return day - start + 1;
  });
}

class StockSpanner {
  stack = [];

  next(price) {
    let span = 1;
    while (this.stack.length && this.stack.at(-1)[0] <= price) {
      span += this.stack.pop()[1];
    }
    this.stack.push([price, span]);
    return span;
  }
}

const cases = [
  [[43], [1]],
  [[15, 12, 9, 5], [1, 1, 1, 1]],
  [[5, 9, 12, 15], [1, 2, 3, 4]],
  [[25, 25, 25], [1, 2, 3]],
  [[40, 32, 30, 34, 33, 38], [1, 1, 1, 3, 1, 5]],
  [[100000, 1, 100000], [1, 1, 3]],
  [Array.from({ length: 10000 }, (_, i) => 10000 - i), Array(10000).fill(1)],
];
for (const [prices, expected] of cases) {
  const spanner = new StockSpanner();
  deepStrictEqual(scanSpans(prices), expected);
  deepStrictEqual(prices.map(price => spanner.next(price)), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```php
<?php

function scanSpans(array $prices): array {
    $spans = [];
    foreach ($prices as $day => $price) {
        $start = $day;
        while ($start > 0 && $prices[$start - 1] <= $price) $start--;
        $spans[] = $day - $start + 1;
    }
    return $spans;
}

class StockSpanner {
    private array $stack = [];

    public function next(int $price): int {
        $span = 1;
        while ($this->stack && $this->stack[count($this->stack) - 1][0] <= $price) {
            $span += array_pop($this->stack)[1];
        }
        $this->stack[] = [$price, $span];
        return $span;
    }
}

$cases = [
    [[43], [1]], [[15,12,9,5], [1,1,1,1]], [[5,9,12,15], [1,2,3,4]],
    [[25,25,25], [1,2,3]], [[40,32,30,34,33,38], [1,1,1,3,1,5]],
    [[100000,1,100000], [1,1,3]], [range(10000, 1), array_fill(0, 10000, 1)],
];
foreach ($cases as $i => [$prices, $expected]) {
    $s = new StockSpanner();
    if (scanSpans($prices) !== $expected) throw new RuntimeException((string) $i);
    foreach ($prices as $j => $price) {
        if ($s->next($price) !== $expected[$j]) throw new RuntimeException((string) $i);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn scan_spans(prices: &[i32]) -> Vec<i32> {
    prices
        .iter()
        .enumerate()
        .map(|(day, &price)| {
            let mut start = day;
            while start > 0 && prices[start - 1] <= price {
                start -= 1;
            }
            (day - start + 1) as i32
        })
        .collect()
}

#[derive(Default)]
struct StockSpanner {
    stack: Vec<(i32, i32)>,
}

impl StockSpanner {
    fn next(&mut self, price: i32) -> i32 {
        let mut span = 1;
        while let Some(&(top_price, top_span)) = self.stack.last() {
            if top_price > price {
                break;
            }
            self.stack.pop();
            span += top_span;
        }
        self.stack.push((price, span));
        span
    }
}

fn main() {
    let cases = [
        (vec![43], vec![1]),
        (vec![15, 12, 9, 5], vec![1, 1, 1, 1]),
        (vec![5, 9, 12, 15], vec![1, 2, 3, 4]),
        (vec![25, 25, 25], vec![1, 2, 3]),
        (vec![40, 32, 30, 34, 33, 38], vec![1, 1, 1, 3, 1, 5]),
        (vec![100000, 1, 100000], vec![1, 1, 3]),
        ((1..=10000).rev().collect(), vec![1; 10000]),
    ];
    for (prices, expected) in &cases {
        let mut s = StockSpanner::default();
        assert_eq!(scan_spans(prices), *expected);
        let spans: Vec<_> = prices.iter().map(|&price| s.next(price)).collect();
        assert_eq!(spans, *expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- So bằng `<` làm giá bằng nhau trở thành điểm chặn. Dãy `[25,25,25]` có span `[1,2,3]`.
- Sau khi lấy một khối ra, cộng độ dài của cả khối. Cộng 1 sẽ đếm thiếu những ngày đã gom.
- Rust cần phương thức `&mut self` để cập nhật ngăn xếp. Go cần receiver con trỏ để việc thay đổi slice của đối tượng được giữ qua các lần gọi.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao có thể bỏ vĩnh viễn khối đã gộp?
> Ngày mới có giá cao bằng hoặc hơn mọi ngày trong khối và nằm gần hơn với mọi truy vấn tương lai. Khối mới giữ số ngày của đoạn đã gộp.

> [!question]- Khi nào bộ nhớ lớn nhất?
> Với dãy giá giảm nghiêm ngặt, mỗi ngày tạo một khối và không gộp khối nào.

## Tham khảo

- [LeetCode 901: Online Stock Span](https://leetcode.com/problems/online-stock-span/)
