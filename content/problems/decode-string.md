---
title: "Decode String"
description: "Dùng ngăn xếp các frame để giải mã khối lặp lồng nhau và nối kết quả vào đoạn cha."
date: 2026-12-02
tags: [algorithms, neetcode, stack]
type: problem
level: intermediate
draft: false
lc: 394
sources:
  - https://leetcode.com/problems/decode-string/
---

> [!tldr] Đọc nhanh
> - Khi gặp `[`, cất đoạn đã dựng và số lần lặp vào một frame. Bắt đầu đoạn bên trong với bộ đệm rỗng.
> - Khi gặp `]`, lấy frame gần nhất, lặp đoạn vừa xong rồi nối vào đoạn cha.
> - Đọc số có nhiều chữ số bằng cách nhân giá trị đang giữ với 10 rồi cộng chữ số mới.

> [!info] Bối cảnh
> Bài LeetCode 394 thuộc [[posts/2026-11-23-neetcode-stack|ga ARR-06: Ngăn xếp]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình tưởng tượng đang mở hộp nhãn có thể chứa hộp khác. Bạn chỉ cần biết nối chuỗi và đọc ký tự.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Frame** là một mục tạm giữ bộ đệm của lớp cha và số lần lặp.
> - **Bộ đệm** giữ nội dung đã giải mã ở lớp hiện tại.
> - [[concepts/stack|Stack]] trả frame mới nhất, tương ứng với ngoặc mở gần nhất chưa đóng.

## Hình dung trước: mở các hộp nhãn

Với `2[x3[y]]z`, mình mở hộp lặp hai lần, ghi `x` rồi mở hộp lặp ba lần. Hộp nhỏ hoàn thành trước và tạo `yyy`. Hộp lớn nhận `xyyy`, lặp thành `xyyyxyyy`, rồi mình thêm `z` bên ngoài.

| Đời thường | Khái niệm |
|---|---|
| Cất công việc đang làm trước khi mở hộp mới | Đẩy frame lên [[concepts/stack\|stack]] |
| Hoàn thành hộp trong cùng trước | Gặp `]`, lấy frame ở đỉnh |
| Gắn nhãn đã nhân bản vào phiếu của hộp cha | Lặp đoạn con rồi nối vào bộ đệm cha |

```mermaid
flowchart TB
  A["Bắt đầu 2[x3[y]]z"] --> B["Mở hộp lặp 2<br/>Ghi x"]
  B --> C["Mở hộp lặp 3<br/>Ghi y"]
  C --> D["Đóng hộp trong<br/>Tạo xyyy"]
  D --> E["Lặp xyyy hai lần<br/>Rồi thêm z"]
```

## Vấn đề: giải mã các khối lồng nhau

Đầu vào hợp lệ, dài 1 đến 30 ký tự, gồm chữ thường tiếng Anh, chữ số và ngoặc vuông. Số từ 1 đến 300 chỉ định số bản sao của cả khối sau nó. Các khối có thể lồng nhau. Kết quả dài không quá 100.000. Ví dụ, `a4[b]c` thành `abbbbc`. [Đề gốc](https://leetcode.com/problems/decode-string/)

## Cơ chế

Dùng một stack các frame, một bộ đệm cho lớp hiện tại và một biến tích lũy số. Sau mỗi bước, bộ đệm chứa nội dung đã giải xong của lớp hiện tại. Mỗi frame giữ nội dung đã có ở lớp cha khi mở ngoặc và hệ số dùng khi đóng ngoặc.

| Ký tự | Cập nhật |
|---|---|
| Chữ số `d` | Đặt `count = count × 10 + d`. |
| `[` | Cất bộ đệm và `count` vào stack, rồi đặt lại cả hai. |
| `]` | Lấy frame mới nhất, thêm đoạn con đã lặp vào bộ đệm cha. |
| Chữ cái | Thêm vào bộ đệm hiện tại. |

Với `a12[b]c`, hai chữ số tạo 12. Dấu mở cất đoạn `a`. Khi đóng ngoặc, đoạn con `b` được lặp 12 lần, nối sau `a`, rồi thêm `c`. Cuối chuỗi, stack rỗng và bộ đệm ngoài cùng là kết quả.

Gọi `n` là độ dài đầu vào, `L` là độ dài đầu ra và `d` là độ sâu ngoặc lớn nhất. Mỗi ký tự được đọc một lần. Với bộ đệm thêm cuối theo chi phí khấu hao, các lượt đóng ngoặc tốn thêm tổng kích thước của các đoạn vừa nhân bản. Một ký tự trong kết quả có thể được sao chép qua nhiều lớp, nên O(n + (d+1)L) là cận trên thận trọng. Bộ nhớ đỉnh là O(n+L), gồm các frame, bộ đệm và vùng tạm khi ghép. Chỉ xét số frame, stack tốn O(d).

## Ví dụ chạy được

Bảy bản kiểm bảy ca, gồm số lặp hai chữ số, phần chữ trước và sau một khối, nhiều khối liên tiếp, lặp 1 và ngoặc lồng.

[TypeScript](../code/neetcode-decode-string/solution.ts) · [Python](../code/neetcode-decode-string/solution.py) · [Go](../code/neetcode-decode-string/solution.go) · [Java](../code/neetcode-decode-string/solution.java) · [JavaScript](../code/neetcode-decode-string/solution.js) · [PHP](../code/neetcode-decode-string/solution.php) · [Rust](../code/neetcode-decode-string/solution.rs)

```ts
import { deepStrictEqual } from "node:assert";

function decodeString(s: string): string {
  const frames: { prefix: string[]; count: number }[] = [];
  let text: string[] = [];
  let count = 0;
  for (const ch of s) {
    if (ch >= "0" && ch <= "9") {
      count = count * 10 + Number(ch);
    } else if (ch === "[") {
      frames.push({ prefix: text, count });
      text = [];
      count = 0;
    } else if (ch === "]") {
      const frame = frames.pop()!;
      frame.prefix.push(text.join("").repeat(frame.count));
      text = frame.prefix;
    } else {
      text.push(ch);
    }
  }
  return text.join("");
}

const cases : [string, string][] = [
  ["2[x3[y]]z", "xyyyxyyyz"],
  ["a12[b]c", "abbbbbbbbbbbbc"],
  ["3[ab]2[z]m", "abababzzm"],
  ["leaf", "leaf"],
  ["1[1[x]]", "x"],
  ["2[a2[b]c]", "abbcabbc"],
  ["10[10[z]]", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"],
];
for (const [input, expected] of cases) {
  deepStrictEqual(decodeString(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```py
def decode_string(s):
    frames = []
    text = []
    count = 0
    for ch in s:
        if "0" <= ch <= "9":
            count = count * 10 + int(ch)
        elif ch == "[":
            frames.append((text, count))
            text = []
            count = 0
        elif ch == "]":
            parent, repeat = frames.pop()
            parent.append("".join(text) * repeat)
            text = parent
        else:
            text.append(ch)
    return "".join(text)


cases = [
    ('2[x3[y]]z', 'xyyyxyyyz'),
    ('a12[b]c', 'abbbbbbbbbbbbc'),
    ('3[ab]2[z]m', 'abababzzm'),
    ('leaf', 'leaf'),
    ('1[1[x]]', 'x'),
    ('2[a2[b]c]', 'abbcabbc'),
    ('10[10[z]]', 'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz'),
]
for given, expected in cases:
    assert decode_string(given) == expected, given
print(f"{len(cases)}/{len(cases)} ca đúng")
```

```go
package main

import (
	"fmt"
)

func decodeString(s string) string {
	type frame struct {
		prefix []byte
		count  int
	}
	frames := []frame{}
	var text []byte
	count := 0
	for i := 0; i < len(s); i++ {
		ch := s[i]
		switch {
		case '0' <= ch && ch <= '9':
			count = count*10 + int(ch-'0')
		case ch == '[':
			frames = append(frames, frame{text, count})
			text, count = nil, 0
		case ch == ']':
			inner := text
			current := frames[len(frames)-1]
			frames = frames[:len(frames)-1]
			text = current.prefix
			for j := 0; j < current.count; j++ {
				text = append(text, inner...)
			}
		default:
			text = append(text, ch)
		}
	}
	return string(text)
}

func main() {
	cases := []struct {
		input    string
		expected string
	}{
		{"2[x3[y]]z", "xyyyxyyyz"},
		{"a12[b]c", "abbbbbbbbbbbbc"},
		{"3[ab]2[z]m", "abababzzm"},
		{"leaf", "leaf"},
		{"1[1[x]]", "x"},
		{"2[a2[b]c]", "abbcabbc"},
		{"10[10[z]]", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"},
	}
	for _, c := range cases {
		if decodeString(c.input) != c.expected {
			panic(c)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```

```java
import java.util.ArrayDeque;
import java.util.Deque;

class Solution {
    record Frame(StringBuilder prefix, int count) {}

    static String decodeString(String s) {
        Deque<Frame> frames = new ArrayDeque<>();
        StringBuilder text = new StringBuilder();
        int count = 0;
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if ('0' <= ch && ch <= '9') {
                count = count * 10 + (ch - '0');
            } else if (ch == '[') {
                frames.push(new Frame(text, count));
                text = new StringBuilder();
                count = 0;
            } else if (ch == ']') {
                StringBuilder inner = text;
                Frame frame = frames.pop();
                text = frame.prefix();
                for (int j = 0; j < frame.count(); j++) text.append(inner);
            } else {
                text.append(ch);
            }
        }
        return text.toString();
    }

    record Case(String input, String expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case("2[x3[y]]z", "xyyyxyyyz"),
            new Case("a12[b]c", "abbbbbbbbbbbbc"),
            new Case("3[ab]2[z]m", "abababzzm"),
            new Case("leaf", "leaf"),
            new Case("1[1[x]]", "x"),
            new Case("2[a2[b]c]", "abbcabbc"),
            new Case("10[10[z]]", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"),
        };
        for (Case c : cases) {
            if (!decodeString(c.input()).equals(c.expected())) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```

```js
import { deepStrictEqual } from "node:assert";

function decodeString(s) {
  const frames = [];
  let text = [];
  let count = 0;
  for (const ch of s) {
    if (ch >= "0" && ch <= "9") {
      count = count * 10 + Number(ch);
    } else if (ch === "[") {
      frames.push({ prefix: text, count });
      text = [];
      count = 0;
    } else if (ch === "]") {
      const frame = frames.pop();
      frame.prefix.push(text.join("").repeat(frame.count));
      text = frame.prefix;
    } else {
      text.push(ch);
    }
  }
  return text.join("");
}

const cases = [
  ["2[x3[y]]z", "xyyyxyyyz"],
  ["a12[b]c", "abbbbbbbbbbbbc"],
  ["3[ab]2[z]m", "abababzzm"],
  ["leaf", "leaf"],
  ["1[1[x]]", "x"],
  ["2[a2[b]c]", "abbcabbc"],
  ["10[10[z]]", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"],
];
for (const [input, expected] of cases) {
  deepStrictEqual(decodeString(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```php
<?php

function decodeString(string $s): string {
    $frames = [];
    $text = [];
    $count = 0;
    for ($i = 0; $i < strlen($s); $i++) {
        $ch = $s[$i];
        if ("0" <= $ch && $ch <= "9") {
            $count = $count * 10 + (int) $ch;
        } elseif ($ch === "[") {
            $frames[] = [$text, $count];
            $text = [];
            $count = 0;
        } elseif ($ch === "]") {
            $inner = implode("", $text);
            [$text, $repeat] = array_pop($frames);
            $text[] = str_repeat($inner, $repeat);
        } else {
            $text[] = $ch;
        }
    }
    return implode("", $text);
}

$cases = [
    ["2[x3[y]]z", "xyyyxyyyz"],
    ["a12[b]c", "abbbbbbbbbbbbc"],
    ["3[ab]2[z]m", "abababzzm"],
    ["leaf", "leaf"],
    ["1[1[x]]", "x"],
    ["2[a2[b]c]", "abbcabbc"],
    ["10[10[z]]", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"],
];
foreach ($cases as [$input, $expected]) {
    if (decodeString($input) !== $expected) {
        throw new RuntimeException(json_encode($input));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```

```rs
fn decode_string(s: &str) -> String {
    let mut frames: Vec<(String, usize)> = Vec::new();
    let mut text = String::new();
    let mut count = 0;
    for ch in s.bytes() {
        match ch {
            b'0'..=b'9' => count = count * 10 + usize::from(ch - b'0'),
            b'[' => {
                frames.push((std::mem::take(&mut text), count));
                count = 0;
            }
            b']' => {
                let (mut parent, repeat) = frames.pop().expect("matched bracket");
                for _ in 0..repeat {
                    parent.push_str(&text);
                }
                text = parent;
            }
            _ => text.push(char::from(ch)),
        }
    }
    text
}

fn main() {
    let cases: &[(&str, &str)] = &[
        ("2[x3[y]]z", "xyyyxyyyz"),
        ("a12[b]c", "abbbbbbbbbbbbc"),
        ("3[ab]2[z]m", "abababzzm"),
        ("leaf", "leaf"),
        ("1[1[x]]", "x"),
        ("2[a2[b]c]", "abbcabbc"),
        ("10[10[z]]", "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"),
    ];
    for &(input, expected) in cases {
        assert_eq!(decode_string(input), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Gặp `[` thì cất cả tiền tố lẫn hệ số lặp. Nếu chỉ cất hệ số, sẽ mất đoạn đứng trước khối, như chữ `a` trong `a12[b]`.
- Đặt lại bộ tích lũy số sau khi mở ngoặc để hệ số của khối trước không ảnh hưởng khối sau.
- Mã Go và Rust đọc từng byte. Miền ký tự của đề là ASCII, nên cách này giữ đúng ranh giới ký tự.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao trong `2[a2[b]c]`, chữ `c` xuất hiện hai lần?
> Sau khi ghép khối trong, bộ đệm của khối ngoài nhận `abb`, rồi thêm `c` trước khi đóng khối ngoài. Cả `abbc` được lặp.

> [!question]- Frame nào được lấy khi gặp dấu đóng đầu tiên trong `2[x3[y]]`?
> Frame của khối lặp ba lần, vì dấu mở của nó được ghi sau cùng.

## Tham khảo

- [LeetCode 394: Decode String](https://leetcode.com/problems/decode-string/)
