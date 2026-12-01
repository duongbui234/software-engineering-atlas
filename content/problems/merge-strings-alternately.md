---
title: "Merge Strings Alternately"
description: "Đan từng cặp ký tự từ hai chuỗi rồi nối nguyên phần đuôi còn lại."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
type: problem
level: beginner
draft: false
lc: 1768
sources:
  - https://leetcode.com/problems/merge-strings-alternately/
  - https://doc.rust-lang.org/std/primitive.str.html
---

> [!tldr] Đọc nhanh
> - Luôn lấy ký tự của chuỗi thứ nhất trước trong một cặp.
> - Khi hết một chuỗi, giữ nguyên thứ tự đoạn đuôi của chuỗi còn lại.
> - Duyệt theo chỉ số với hai lần kiểm biên mỗi lượt, hoặc ghép `min(m,n)` cặp rồi nối đuôi. Cả hai xử lý đúng `m+n` ký tự đầu ra.

> [!info] Bối cảnh
> Bài LeetCode 1768 thuộc [[posts/2026-11-23-neetcode-two-pointers|ga ARR-04: Hai con trỏ]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình tưởng tượng đang đan hai dải thẻ chữ theo lượt. Bạn chỉ cần biết chỉ số chuỗi và cách nối phần kết quả.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Đuôi** là đoạn từ vị trí đầu tiên chưa dùng đến hết chuỗi.
> - **Bộ đệm đầu ra** giữ các ký tự đã ghép để tạo chuỗi trả về.

## Hình dung trước: đan hai dải thẻ chữ

Dải trên có `s u n`, dải dưới có `t`. Mình lấy `s` rồi `t`, sau đó gắn nguyên `u n` vào cuối.

| Đời thường | Khái niệm |
|---|---|
| Lấy một thẻ từ mỗi dải theo thứ tự | Hai bước đọc trong một lượt ghép |
| Đọc đến đâu thì tiến dấu ở đó | [[concepts/two-pointers\|Two Pointers]] |
| Dải dưới hết thẻ thì lấy cả đuôi dải trên | Dừng ghép cặp và nối phần còn dư |

```mermaid
flowchart TB
  A["Hai dải<br/>sun và t"] --> B["Ghép cặp đầu<br/>s rồi t"]
  B --> C["Dải thứ hai hết<br/>Giữ đuôi un"]
  C --> D["Kết quả stun"]
```

## Vấn đề: giữ đúng lượt và đủ ký tự

Hai chuỗi dài từ 1 đến 100 và chỉ có chữ cái tiếng Anh thường. Tạo một chuỗi bằng cách lấy một chữ của chuỗi đầu rồi một chữ của chuỗi sau cho tới khi hết một bên. Phần còn lại đi vào kết quả theo đúng thứ tự. Chẳng hạn, `"xy"` và `"ab"` thành `"xayb"`. [Đề gốc](https://leetcode.com/problems/merge-strings-alternately/)

## Cơ chế

### Duyệt một chỉ số và kiểm từng biên

Với mỗi `i` từ 0 đến `max(m,n)-1`, thêm `a[i]` nếu chỉ số hợp lệ, rồi làm tương tự với `b[i]`. Một điều kiện tiếp tục hoạt động sau khi phía kia hết ký tự. Không cần giữ hai chỉ số riêng vì hai phía tiến cùng một lượt khi cả hai còn dữ liệu.

### Ghép các cặp trước, nối phần đuôi sau

Đặt `paired = min(m,n)`. Ghép đúng `paired` cặp để kết quả chứa tuần tự `a[0], b[0], a[1], b[1], …`. Tại điểm dừng, mọi ký tự từ các chỉ số nhỏ hơn `paired` đã xuất hiện đúng một lần. Từ vị trí `paired`, ít nhất một chuỗi đã hết. Nối hai đuôi theo thứ tự, đuôi rỗng không làm thay đổi kết quả.

| Cách | Thời gian | Bộ nhớ chứa kết quả |
|---|---|---|
| Kiểm biên ở từng chỉ số | O(m+n) | O(m+n) |
| Ghép cặp rồi nối hai đuôi | O(m+n) | O(m+n) |

Đầu ra chứa đúng `m+n` ký tự. Cả hai cách dành O(m+n) chỗ nếu tính cả bộ đệm và chuỗi kết quả. Mình đếm công việc cho độ dài 2 và 100. Cách đầu có 200 lần kiểm chỉ số có nằm trong từng chuỗi hay không. Cách thứ hai ghép 2 cặp, rồi nối 98 ký tự đuôi. Đây là đếm thao tác, thời gian phụ thuộc cách ngôn ngữ dựng chuỗi.

## Ví dụ chạy được

Bảy bản kiểm cả hai cách với sáu ca, gồm cùng độ dài, lệch về từng phía, chuỗi một ký tự, chữ lặp và độ dài 100.

[TypeScript](../code/neetcode-merge-strings-alternately/merge.ts) · [Python](../code/neetcode-merge-strings-alternately/merge.py) · [Go](../code/neetcode-merge-strings-alternately/merge.go) · [Java](../code/neetcode-merge-strings-alternately/merge.java) · [JavaScript](../code/neetcode-merge-strings-alternately/merge.js) · [PHP](../code/neetcode-merge-strings-alternately/merge.php) · [Rust](../code/neetcode-merge-strings-alternately/merge.rs)

```ts
import { strictEqual } from "node:assert";

function mergeByIndex(a: string, b: string): string {
  const out: string[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (i < a.length) out.push(a[i]);
    if (i < b.length) out.push(b[i]);
  }
  return out.join("");
}

function mergeAlternately(a: string, b: string): string {
  const out: string[] = [];
  const paired = Math.min(a.length, b.length);
  for (let i = 0; i < paired; i++) out.push(a[i], b[i]);
  return out.join("") + a.slice(paired) + b.slice(paired);
}

const cases = [
  ["xy", "ab", "xayb"], ["sun", "t", "stun"], ["e", "fg", "efg"],
  ["q", "r", "qr"], ["aaa", "bb", "ababa"],
  ["a".repeat(100), "b".repeat(100), "ab".repeat(100)],
];
for (const [a, b, expected] of cases) {
  strictEqual(mergeByIndex(a, b), expected);
  strictEqual(mergeAlternately(a, b), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
def merge_by_index(a, b):
    out = []
    for i in range(max(len(a), len(b))):
        if i < len(a):
            out.append(a[i])
        if i < len(b):
            out.append(b[i])
    return "".join(out)


def merge_alternately(a, b):
    out = []
    paired = min(len(a), len(b))
    for i in range(paired):
        out.extend((a[i], b[i]))
    return "".join(out) + a[paired:] + b[paired:]


cases = [
    ("xy", "ab", "xayb"), ("sun", "t", "stun"), ("e", "fg", "efg"),
    ("q", "r", "qr"), ("aaa", "bb", "ababa"), ("a" * 100, "b" * 100, "ab" * 100),
]
for a, b, expected in cases:
    assert merge_by_index(a, b) == expected
    assert merge_alternately(a, b) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"fmt"
	"strings"
)

func mergeByIndex(a, b string) string {
	var out strings.Builder
	out.Grow(len(a) + len(b))
	for i := 0; i < max(len(a), len(b)); i++ {
		if i < len(a) {
			out.WriteByte(a[i])
		}
		if i < len(b) {
			out.WriteByte(b[i])
		}
	}
	return out.String()
}

func mergeAlternately(a, b string) string {
	var out strings.Builder
	out.Grow(len(a) + len(b))
	paired := min(len(a), len(b))
	for i := 0; i < paired; i++ {
		out.WriteByte(a[i])
		out.WriteByte(b[i])
	}
	out.WriteString(a[paired:])
	out.WriteString(b[paired:])
	return out.String()
}

func main() {
	cases := [][3]string{
		{"xy", "ab", "xayb"}, {"sun", "t", "stun"}, {"e", "fg", "efg"},
		{"q", "r", "qr"}, {"aaa", "bb", "ababa"},
		{strings.Repeat("a", 100), strings.Repeat("b", 100), strings.Repeat("ab", 100)},
	}
	for i, c := range cases {
		if mergeByIndex(c[0], c[1]) != c[2] || mergeAlternately(c[0], c[1]) != c[2] {
			panic(fmt.Sprintf("case %d", i+1))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
class Merge {
    static String mergeByIndex(String a, String b) {
        StringBuilder out = new StringBuilder(a.length() + b.length());
        for (int i = 0; i < Math.max(a.length(), b.length()); i++) {
            if (i < a.length()) out.append(a.charAt(i));
            if (i < b.length()) out.append(b.charAt(i));
        }
        return out.toString();
    }

    static String mergeAlternately(String a, String b) {
        StringBuilder out = new StringBuilder(a.length() + b.length());
        int paired = Math.min(a.length(), b.length());
        for (int i = 0; i < paired; i++) out.append(a.charAt(i)).append(b.charAt(i));
        return out.append(a, paired, a.length()).append(b, paired, b.length()).toString();
    }

    public static void main(String[] args) {
        String[][] cases = {
            {"xy", "ab", "xayb"}, {"sun", "t", "stun"}, {"e", "fg", "efg"},
            {"q", "r", "qr"}, {"aaa", "bb", "ababa"},
            {"a".repeat(100), "b".repeat(100), "ab".repeat(100)}
        };
        for (int i = 0; i < cases.length; i++) {
            String[] c = cases[i];
            if (!c[2].equals(mergeByIndex(c[0], c[1])) || !c[2].equals(mergeAlternately(c[0], c[1]))) {
                throw new AssertionError("case " + (i + 1));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import { strictEqual } from "node:assert";

function mergeByIndex(a, b) {
  const out = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (i < a.length) out.push(a[i]);
    if (i < b.length) out.push(b[i]);
  }
  return out.join("");
}

function mergeAlternately(a, b) {
  const out = [];
  const paired = Math.min(a.length, b.length);
  for (let i = 0; i < paired; i++) out.push(a[i], b[i]);
  return out.join("") + a.slice(paired) + b.slice(paired);
}

const cases = [
  ["xy", "ab", "xayb"], ["sun", "t", "stun"], ["e", "fg", "efg"],
  ["q", "r", "qr"], ["aaa", "bb", "ababa"],
  ["a".repeat(100), "b".repeat(100), "ab".repeat(100)],
];
for (const [a, b, expected] of cases) {
  strictEqual(mergeByIndex(a, b), expected);
  strictEqual(mergeAlternately(a, b), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```php
<?php

function mergeByIndex(string $a, string $b): string {
    $m = strlen($a);
    $n = strlen($b);
    $out = str_repeat(' ', $m + $n);
    $next = 0;
    for ($i = 0; $i < max($m, $n); $i++) {
        if ($i < $m) $out[$next++] = $a[$i];
        if ($i < $n) $out[$next++] = $b[$i];
    }
    return $out;
}

function mergeAlternately(string $a, string $b): string {
    $paired = min(strlen($a), strlen($b));
    $out = str_repeat(' ', 2 * $paired);
    for ($i = 0; $i < $paired; $i++) {
        $out[2 * $i] = $a[$i];
        $out[2 * $i + 1] = $b[$i];
    }
    return $out . substr($a, $paired) . substr($b, $paired);
}

$cases = [
    ["xy", "ab", "xayb"], ["sun", "t", "stun"], ["e", "fg", "efg"],
    ["q", "r", "qr"], ["aaa", "bb", "ababa"],
    [str_repeat('a', 100), str_repeat('b', 100), str_repeat('ab', 100)],
];
foreach ($cases as $i => [$a, $b, $expected]) {
    if (mergeByIndex($a, $b) !== $expected || mergeAlternately($a, $b) !== $expected) {
        throw new RuntimeException('case ' . ($i + 1));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn merge_by_index(a: &str, b: &str) -> String {
    let mut out = String::with_capacity(a.len() + b.len());
    for i in 0..a.len().max(b.len()) {
        if let Some(&byte) = a.as_bytes().get(i) {
            out.push(char::from(byte));
        }
        if let Some(&byte) = b.as_bytes().get(i) {
            out.push(char::from(byte));
        }
    }
    out
}

fn merge_alternately(a: &str, b: &str) -> String {
    let mut out = String::with_capacity(a.len() + b.len());
    let paired = a.len().min(b.len());
    for (&first, &second) in a.as_bytes()[..paired].iter().zip(&b.as_bytes()[..paired]) {
        out.push(char::from(first));
        out.push(char::from(second));
    }
    out.push_str(&a[paired..]);
    out.push_str(&b[paired..]);
    out
}

fn main() {
    let cases = [
        ("xy".to_owned(), "ab".to_owned(), "xayb".to_owned()),
        ("sun".into(), "t".into(), "stun".into()),
        ("e".into(), "fg".into(), "efg".into()),
        ("q".into(), "r".into(), "qr".into()),
        ("aaa".into(), "bb".into(), "ababa".into()),
        ("a".repeat(100), "b".repeat(100), "ab".repeat(100)),
    ];
    for (a, b, expected) in &cases {
        assert_eq!(merge_by_index(a, b), *expected);
        assert_eq!(merge_alternately(a, b), *expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
6/6 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Chỉ lặp tới độ dài nhỏ hơn rồi trả ngay thì kết quả mất đuôi. Ví dụ, `"sun"` và `"t"` chỉ còn `"st"`.
- Đuôi bắt đầu từ chỉ số `paired`. Bắt đầu sớm hơn một vị trí sẽ lặp lại ký tự vừa ghép.
- Rust và Go có thể đọc byte khi đầu vào là ASCII. Khi mở rộng sang Unicode, một ký tự có thể dùng nhiều byte. Cắt ở một chỉ số byte bất kỳ có thể cắt giữa ký tự.

## Câu hỏi tự kiểm tra

> [!question]- Nếu cả hai chuỗi dài bằng nhau, phần đuôi nào sẽ được nối?
> Cả hai đuôi đều rỗng vì toàn bộ ký tự đã đi vào các cặp.

> [!question]- Sau ba lượt ghép cặp, chỉ số đầu tiên chưa xử lý là bao nhiêu?
> Chỉ số 3. Ba lượt đã dùng các chỉ số 0, 1 và 2 ở cả hai chuỗi.

## Tham khảo

- [LeetCode 1768: Merge Strings Alternately](https://leetcode.com/problems/merge-strings-alternately/)
- [Rust Standard Library: str](https://doc.rust-lang.org/std/primitive.str.html)
