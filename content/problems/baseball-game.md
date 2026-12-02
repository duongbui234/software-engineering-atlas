---
title: "Baseball Game"
description: "Mô phỏng sổ điểm bằng ngăn xếp, nơi mỗi lệnh chỉ đọc hoặc sửa các điểm mới nhất."
date: 2026-12-02
tags: [algorithms, neetcode, stack]
type: problem
level: beginner
draft: false
lc: 682
sources:
  - https://leetcode.com/problems/baseball-game/
---

> [!tldr] Đọc nhanh
> - Ngăn xếp giữ điểm còn hiệu lực theo thứ tự ghi. Đỉnh là điểm mới nhất.
> - `C` xóa đỉnh. `D` và `+` đọc điểm cũ rồi **thêm** một điểm mới.
> - Cộng các điểm còn lại sau khi xử lý hết lệnh. Độ phức tạp là O(n) thời gian và O(n) bộ nhớ phụ.

> [!info] Bối cảnh
> Bài LeetCode 682 thuộc [[posts/2026-11-23-neetcode-stack|ga ARR-06: Ngăn xếp]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình tưởng tượng giữ sổ điểm trên một chồng thẻ. Bạn chỉ cần biết mảng và chỉ số.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/stack|Stack]] là cấu trúc lấy phần tử được thêm gần nhất trước.
> - **Đỉnh** là phần tử cuối đang còn trên ngăn xếp. `push` thêm ở đỉnh và `pop` lấy đỉnh ra.

## Hình dung trước: chồng thẻ ghi điểm

Mình ghi hai thẻ `-4` và `6`. Lệnh `+` tạo thêm thẻ `2`. Sau đó `C` bỏ đúng thẻ `2`, nên hai điểm đầu vẫn còn.

| Đời thường | Khái niệm |
|---|---|
| Chồng thẻ còn hiệu lực | [[concepts/stack\|Stack]] |
| Ghi thẻ dựa trên một hoặc hai thẻ trên cùng | Đọc đỉnh rồi thêm điểm |
| Bỏ thẻ vừa ghi | Lấy khỏi đỉnh |

```mermaid
flowchart TB
  A["Ghi -4 rồi 6"] --> B["Lệnh + tạo thẻ 2"]
  B --> C["C bỏ thẻ 2"]
  C --> D["Còn -4 và 6"]
```

## Vấn đề: tổng điểm sau một chuỗi lệnh

Xử lý từ 1 đến 1.000 lệnh trên sổ điểm rỗng. Số nguyên từ −30.000 đến 30.000 được ghi trực tiếp. `+` ghi tổng hai điểm gần nhất, `D` ghi gấp đôi điểm cuối, `C` hủy điểm cuối. Đề bảo đảm đủ điểm cho mỗi lệnh và phép tính nằm trong miền số nguyên có dấu 32 bit. Ví dụ, `["-4","6","+","C"]` cho tổng `2`. [Đề gốc](https://leetcode.com/problems/baseball-game/)

## Cơ chế

Bất biến sau mỗi lệnh là mảng `scores` chứa đúng các điểm còn hiệu lực, theo thứ tự ghi. Nếu độ dài hiện tại là `n`, điểm gần nhất ở `n-1`; điểm ngay trước đó ở `n-2`.

| Lệnh | Thay đổi sổ |
|---|---|
| Số | Đổi token sang số nguyên rồi thêm vào cuối. |
| `+` | Đọc `scores[n-2]` và `scores[n-1]`, rồi thêm tổng. |
| `D` | Đọc `scores[n-1]` rồi thêm giá trị gấp đôi. |
| `C` | Lấy đúng một phần tử khỏi cuối. |

Mỗi hàng trong bảng mô phỏng đúng một lệnh, nên bất biến tiếp tục đúng. Sau lệnh cuối, cộng một lượt qua các phần tử còn lại. Với `n` lệnh, cả vòng xử lý và vòng cộng đều tốn O(n) thời gian. Sổ có thể dài tới `n`, cho O(n) bộ nhớ phụ.

## Ví dụ chạy được

Bảy bản chạy bảy ca, gồm xóa tới sổ rỗng, điểm âm, hai phép cộng nối tiếp và chuỗi nhân đôi cho tổng gần một tỉ.

[TypeScript](../code/neetcode-baseball-game/solution.ts) · [Python](../code/neetcode-baseball-game/solution.py) · [Go](../code/neetcode-baseball-game/solution.go) · [Java](../code/neetcode-baseball-game/solution.java) · [JavaScript](../code/neetcode-baseball-game/solution.js) · [PHP](../code/neetcode-baseball-game/solution.php) · [Rust](../code/neetcode-baseball-game/solution.rs)

```ts
import { deepStrictEqual } from "node:assert";

function calPoints(operations: string[]): number {
  const scores: number[] = [];
  for (const op of operations) {
    const n = scores.length;
    if (op === "C") scores.pop();
    else if (op === "D") scores.push(2 * scores[n - 1]);
    else if (op === "+") scores.push(scores[n - 2] + scores[n - 1]);
    else scores.push(Number(op));
  }
  return scores.reduce((sum, score) => sum + score, 0);
}

const cases : [string[], number][] = [
  [["-4", "6", "+", "D", "C", "+"], 12],
  [["7", "C"], 0],
  [["-3", "D", "+"], -18],
  [["1", "2", "+", "+"], 11],
  [["3", "C", "-8", "D"], -24],
  [["0", "D", "C", "0", "+"], 0],
  [["30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"], 983010000],
];
for (const [input, expected] of cases) {
  deepStrictEqual(calPoints(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```py
def cal_points(operations):
    scores = []
    for op in operations:
        if op == "C":
            scores.pop()
        elif op == "D":
            scores.append(2 * scores[-1])
        elif op == "+":
            scores.append(scores[-2] + scores[-1])
        else:
            scores.append(int(op))
    return sum(scores)


cases = [
    (['-4', '6', '+', 'D', 'C', '+'], 12),
    (['7', 'C'], 0),
    (['-3', 'D', '+'], -18),
    (['1', '2', '+', '+'], 11),
    (['3', 'C', '-8', 'D'], -24),
    (['0', 'D', 'C', '0', '+'], 0),
    (['30000', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'], 983010000),
]
for given, expected in cases:
    assert cal_points(given) == expected, given
print(f"{len(cases)}/{len(cases)} ca đúng")
```

```go
package main

import (
	"fmt"
	"strconv"
)

func calPoints(operations []string) int {
	scores := make([]int, 0, len(operations))
	for _, op := range operations {
		n := len(scores)
		switch op {
		case "C":
			scores = scores[:n-1]
		case "D":
			scores = append(scores, 2*scores[n-1])
		case "+":
			scores = append(scores, scores[n-2]+scores[n-1])
		default:
			score, err := strconv.Atoi(op)
			if err != nil {
				panic(err)
			}
			scores = append(scores, score)
		}
	}
	sum := 0
	for _, score := range scores {
		sum += score
	}
	return sum
}

func main() {
	cases := []struct {
		input    []string
		expected int
	}{
		{[]string{"-4", "6", "+", "D", "C", "+"}, 12},
		{[]string{"7", "C"}, 0},
		{[]string{"-3", "D", "+"}, -18},
		{[]string{"1", "2", "+", "+"}, 11},
		{[]string{"3", "C", "-8", "D"}, -24},
		{[]string{"0", "D", "C", "0", "+"}, 0},
		{[]string{"30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"}, 983010000},
	}
	for _, c := range cases {
		if calPoints(c.input) != c.expected {
			panic(c)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```

```java
import java.util.ArrayList;
import java.util.List;

class Solution {
    static int calPoints(String[] operations) {
        List<Integer> scores = new ArrayList<>();
        for (String op : operations) {
            int n = scores.size();
            switch (op) {
                case "C" -> scores.remove(n - 1);
                case "D" -> scores.add(2 * scores.get(n - 1));
                case "+" -> scores.add(scores.get(n - 2) + scores.get(n - 1));
                default -> scores.add(Integer.parseInt(op));
            }
        }
        int sum = 0;
        for (int score : scores) sum += score;
        return sum;
    }

    record Case(String[] input, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new String[]{"-4", "6", "+", "D", "C", "+"}, 12),
            new Case(new String[]{"7", "C"}, 0),
            new Case(new String[]{"-3", "D", "+"}, -18),
            new Case(new String[]{"1", "2", "+", "+"}, 11),
            new Case(new String[]{"3", "C", "-8", "D"}, -24),
            new Case(new String[]{"0", "D", "C", "0", "+"}, 0),
            new Case(new String[]{"30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"}, 983010000),
        };
        for (Case c : cases) {
            if (calPoints(c.input()) != c.expected()) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```

```js
import { deepStrictEqual } from "node:assert";

function calPoints(operations) {
  const scores = [];
  for (const op of operations) {
    const n = scores.length;
    if (op === "C") scores.pop();
    else if (op === "D") scores.push(2 * scores[n - 1]);
    else if (op === "+") scores.push(scores[n - 2] + scores[n - 1]);
    else scores.push(Number(op));
  }
  return scores.reduce((sum, score) => sum + score, 0);
}

const cases = [
  [["-4", "6", "+", "D", "C", "+"], 12],
  [["7", "C"], 0],
  [["-3", "D", "+"], -18],
  [["1", "2", "+", "+"], 11],
  [["3", "C", "-8", "D"], -24],
  [["0", "D", "C", "0", "+"], 0],
  [["30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"], 983010000],
];
for (const [input, expected] of cases) {
  deepStrictEqual(calPoints(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```php
<?php

function calPoints(array $operations): int {
    $scores = [];
    foreach ($operations as $op) {
        $n = count($scores);
        switch ($op) {
            case "C":
                array_pop($scores);
                break;
            case "D":
                $scores[] = 2 * $scores[$n - 1];
                break;
            case "+":
                $scores[] = $scores[$n - 2] + $scores[$n - 1];
                break;
            default:
                $scores[] = (int) $op;
        }
    }
    return array_sum($scores);
}

$cases = [
    [["-4", "6", "+", "D", "C", "+"], 12],
    [["7", "C"], 0],
    [["-3", "D", "+"], -18],
    [["1", "2", "+", "+"], 11],
    [["3", "C", "-8", "D"], -24],
    [["0", "D", "C", "0", "+"], 0],
    [["30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"], 983010000],
];
foreach ($cases as [$input, $expected]) {
    if (calPoints($input) !== $expected) {
        throw new RuntimeException(json_encode($input));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```

```rs
fn cal_points(operations: &[&str]) -> i32 {
    let mut scores = Vec::with_capacity(operations.len());
    for &op in operations {
        let n = scores.len();
        match op {
            "C" => {
                scores.pop();
            }
            "D" => scores.push(2 * scores[n - 1]),
            "+" => scores.push(scores[n - 2] + scores[n - 1]),
            _ => scores.push(op.parse().expect("valid score")),
        }
    }
    scores.iter().sum()
}

fn main() {
    let cases: &[(&[&str], i32)] = &[
        (&["-4", "6", "+", "D", "C", "+"], 12),
        (&["7", "C"], 0),
        (&["-3", "D", "+"], -18),
        (&["1", "2", "+", "+"], 11),
        (&["3", "C", "-8", "D"], -24),
        (&["0", "D", "C", "0", "+"], 0),
        (
            &[
                "30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D",
            ],
            983010000,
        ),
    ];
    for &(input, expected) in cases {
        assert_eq!(cal_points(input), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- `D` thêm một thẻ, nên thẻ gốc vẫn có thể được dùng cho `+` tiếp theo.
- `+` chỉ đọc hai điểm. Hai điểm cũ vẫn được tính khi cộng sổ cuối.
- Java cần chọn `remove(int)` trên `List<Integer>` để xóa theo chỉ số. Trong ví dụ này, `n - 1` là một giá trị `int`.

## Câu hỏi tự kiểm tra

> [!question]- Với sổ `[9, -3]`, lệnh `D` rồi `+` tạo ra sổ nào?
> `D` thêm `-6`; `+` cộng `-3` với `-6` và thêm `-9`. Sổ là `[9, -3, -6, -9]`.

> [!question]- Sau khi chạy `["8","C","2","D"]`, điểm 8 có ảnh hưởng tới tổng không?
> `C` đã bỏ 8. Cuối cùng sổ chứa `[2, 4]`, tổng là 6.

## Tham khảo

- [LeetCode 682: Baseball Game](https://leetcode.com/problems/baseball-game/)
