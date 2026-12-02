---
title: "Simplify Path"
description: "Giữ các thành phần của đường dẫn trên ngăn xếp để xử lý dấu chấm và bước lùi."
date: 2026-12-02
tags: [algorithms, neetcode, stack]
type: problem
level: intermediate
draft: false
lc: 71
sources:
  - https://leetcode.com/problems/simplify-path/
  - https://man7.org/linux/man-pages/man7/path_resolution.7.html
---

> [!tldr] Đọc nhanh
> - Chia đường dẫn tại dấu `/`. Bỏ phần rỗng và dấu chấm đơn `.`.
> - Gặp đúng `..` thì quay về thư mục cha. Nếu đã ở gốc, giữ nguyên vị trí.
> - Các tên như `...` hay `..hidden` vẫn được giữ. Ghép những tên còn lại bằng một dấu `/`.

> [!info] Bối cảnh
> Bài LeetCode 71 thuộc [[posts/2026-11-23-neetcode-stack|ga ARR-06: Ngăn xếp]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình tưởng tượng đi qua các phòng trên một bản đồ cây. Bạn chỉ cần biết cách tách chuỗi và thêm hoặc bỏ phần tử cuối của mảng.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Đường dẫn tuyệt đối** trong bài bắt đầu bằng `/`, biểu thị thư mục gốc.
> - **Thành phần** là đoạn giữa hai dấu phân tách. Đỉnh của [[concepts/stack|stack]] là tên thư mục gần nhất trên đường đã đi.

## Hình dung trước: đi qua các phòng

Bắt đầu ở gốc rồi đọc `/map//rooms/./north/../`. Mình đi qua `map`, `rooms`, `north`. Tấm biển `..` đưa mình về `rooms`, nên hành trình còn trên sổ là `/map/rooms`.

| Đời thường | Khái niệm |
|---|---|
| Biển trống hoặc chỉ ở lại phòng | Bỏ phần rỗng và `.` |
| Vào một phòng mới | Thêm tên lên [[concepts/stack\|stack]] |
| Quay về phòng cha | Bỏ đỉnh khi gặp đúng `..` |

```mermaid
flowchart TB
  A["Gốc /"] --> B["Vào map rồi rooms"]
  B --> C["Bỏ dấu chấm đơn"]
  C --> D["Vào north"]
  D --> E[".. bỏ north<br/>Còn /map/rooms"]
```

## Vấn đề: rút gọn một đường dẫn

Đầu vào là đường dẫn tuyệt đối kiểu Unix dài 1 đến 3.000 ký tự, gồm chữ tiếng Anh, số, dấu chấm, gạch dưới và dấu gạch chéo. Đầu ra bắt đầu bằng một dấu `/`, dùng một dấu phân tách giữa hai tên và chỉ có dấu cuối nếu kết quả là gốc. Xử lý `.` và `..` theo quy ước ở trên. Ví dụ, `/cup/..hidden/_7` giữ nguyên vì `..hidden` là một tên. [Đề gốc](https://leetcode.com/problems/simplify-path/)

## Cơ chế

Sau mỗi thành phần, ngăn xếp chứa đường từ gốc tới vị trí hiện tại. Với thành phần rỗng hoặc `.`, vị trí không đổi. Một tên thường nối thêm một bước. Với `..`, bỏ tên cuối nếu có. Ở ngay gốc, stack rỗng và không còn bước nào để bỏ.

Ví dụ `/map//rooms/./north/../` lần lượt tạo `[map]`, `[map, rooms]`, `[map, rooms, north]`, rồi trở về `[map, rooms]`. Nối các tên còn lại với `/` và thêm dấu gốc phía trước. Khi không còn tên nào, phép nối cho chuỗi rỗng và kết quả là `/`.

Tách, duyệt và ghép đều đi qua tổng số ký tự tối đa O(n) với `n` là độ dài đầu vào. Dữ liệu tách và ngăn xếp có thể chiếm O(n) bộ nhớ phụ.

## Ví dụ chạy được

Bảy bản chạy bảy ca, gồm nhiều dấu phân tách, lùi qua gốc, tên chứa dấu chấm, gốc và đường dẫn đã chuẩn.

[TypeScript](../code/neetcode-simplify-path/solution.ts) · [Python](../code/neetcode-simplify-path/solution.py) · [Go](../code/neetcode-simplify-path/solution.go) · [Java](../code/neetcode-simplify-path/solution.java) · [JavaScript](../code/neetcode-simplify-path/solution.js) · [PHP](../code/neetcode-simplify-path/solution.php) · [Rust](../code/neetcode-simplify-path/solution.rs)

```ts
import { deepStrictEqual } from "node:assert";

function simplifyPath(path: string): string {
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return "/" + parts.join("/");
}

const cases : [string, string][] = [
  ["/map//rooms/./north/../", "/map/rooms"],
  ["/../../", "/"],
  ["/", "/"],
  ["/.../x/../....", "/.../...."],
  ["/cup/..hidden/_7", "/cup/..hidden/_7"],
  ["/a//b/../../c/../", "/"],
  ["/alpha/beta", "/alpha/beta"],
];
for (const [input, expected] of cases) {
  deepStrictEqual(simplifyPath(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```py
def simplify_path(path):
    parts = []
    for part in path.split("/"):
        if part in ("", "."):
            continue
        if part == "..":
            if parts:
                parts.pop()
        else:
            parts.append(part)
    return "/" + "/".join(parts)


cases = [
    ('/map//rooms/./north/../', '/map/rooms'),
    ('/../../', '/'),
    ('/', '/'),
    ('/.../x/../....', '/.../....'),
    ('/cup/..hidden/_7', '/cup/..hidden/_7'),
    ('/a//b/../../c/../', '/'),
    ('/alpha/beta', '/alpha/beta'),
]
for given, expected in cases:
    assert simplify_path(given) == expected, given
print(f"{len(cases)}/{len(cases)} ca đúng")
```

```go
package main

import (
	"fmt"
	"strings"
)

func simplifyPath(path string) string {
	parts := []string{}
	for _, part := range strings.Split(path, "/") {
		switch part {
		case "", ".":
		case "..":
			if len(parts) > 0 {
				parts = parts[:len(parts)-1]
			}
		default:
			parts = append(parts, part)
		}
	}
	return "/" + strings.Join(parts, "/")
}

func main() {
	cases := []struct {
		input    string
		expected string
	}{
		{"/map//rooms/./north/../", "/map/rooms"},
		{"/../../", "/"},
		{"/", "/"},
		{"/.../x/../....", "/.../...."},
		{"/cup/..hidden/_7", "/cup/..hidden/_7"},
		{"/a//b/../../c/../", "/"},
		{"/alpha/beta", "/alpha/beta"},
	}
	for _, c := range cases {
		if simplifyPath(c.input) != c.expected {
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
    static String simplifyPath(String path) {
        List<String> parts = new ArrayList<>();
        for (String part : path.split("/")) {
            if (part.isEmpty() || part.equals(".")) continue;
            if (part.equals("..")) {
                if (!parts.isEmpty()) parts.remove(parts.size() - 1);
            } else {
                parts.add(part);
            }
        }
        return "/" + String.join("/", parts);
    }

    record Case(String input, String expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case("/map//rooms/./north/../", "/map/rooms"),
            new Case("/../../", "/"),
            new Case("/", "/"),
            new Case("/.../x/../....", "/.../...."),
            new Case("/cup/..hidden/_7", "/cup/..hidden/_7"),
            new Case("/a//b/../../c/../", "/"),
            new Case("/alpha/beta", "/alpha/beta"),
        };
        for (Case c : cases) {
            if (!simplifyPath(c.input()).equals(c.expected())) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```

```js
import { deepStrictEqual } from "node:assert";

function simplifyPath(path) {
  const parts = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return "/" + parts.join("/");
}

const cases = [
  ["/map//rooms/./north/../", "/map/rooms"],
  ["/../../", "/"],
  ["/", "/"],
  ["/.../x/../....", "/.../...."],
  ["/cup/..hidden/_7", "/cup/..hidden/_7"],
  ["/a//b/../../c/../", "/"],
  ["/alpha/beta", "/alpha/beta"],
];
for (const [input, expected] of cases) {
  deepStrictEqual(simplifyPath(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```php
<?php

function simplifyPath(string $path): string {
    $parts = [];
    foreach (explode("/", $path) as $part) {
        if ($part === "" || $part === ".") continue;
        if ($part === "..") array_pop($parts);
        else $parts[] = $part;
    }
    return "/" . implode("/", $parts);
}

$cases = [
    ["/map//rooms/./north/../", "/map/rooms"],
    ["/../../", "/"],
    ["/", "/"],
    ["/.../x/../....", "/.../...."],
    ["/cup/..hidden/_7", "/cup/..hidden/_7"],
    ["/a//b/../../c/../", "/"],
    ["/alpha/beta", "/alpha/beta"],
];
foreach ($cases as [$input, $expected]) {
    if (simplifyPath($input) !== $expected) {
        throw new RuntimeException(json_encode($input));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```

```rs
fn simplify_path(path: &str) -> String {
    let mut parts = Vec::new();
    for part in path.split('/') {
        match part {
            "" | "." => {}
            ".." => {
                parts.pop();
            }
            _ => parts.push(part),
        }
    }
    "/".to_owned() + &parts.join("/")
}

fn main() {
    let cases: &[(&str, &str)] = &[
        ("/map//rooms/./north/../", "/map/rooms"),
        ("/../../", "/"),
        ("/", "/"),
        ("/.../x/../....", "/.../...."),
        ("/cup/..hidden/_7", "/cup/..hidden/_7"),
        ("/a//b/../../c/../", "/"),
        ("/alpha/beta", "/alpha/beta"),
    ];
    for &(input, expected) in cases {
        assert_eq!(simplify_path(input), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- So sánh **cả thành phần**. Điều kiện “bắt đầu bằng `..`” sẽ xóa nhầm `..hidden`.
- Python và Go kiểm tra stack trước khi xóa. Python `pop()` trên list rỗng phát sinh lỗi, và Go cần độ dài dương trước khi cắt còn `len(parts)-1`.
- Bài này xử lý chuỗi theo luật của đề. Khi mở một đường dẫn thực, Linux còn tra cứu thư mục và theo symbolic link. Vì vậy việc rút gọn văn bản có thể đổi đích mà hệ điều hành phân giải. [Linux pathname resolution](https://man7.org/linux/man-pages/man7/path_resolution.7.html)

## Câu hỏi tự kiểm tra

> [!question]- `/a//b/../../c/../` còn gì?
> Sau `a` và `b`, hai lần `..` quay về gốc. Vào `c` rồi quay lại lần nữa. Kết quả là `/`.

> [!question]- Vì sao `/.../x/../....` thành `/.../....`?
> Ta giữ tên `...`, vào `x`, rồi xóa `x`. Thành phần cuối là tên `....`, nên được thêm.

## Tham khảo

- [LeetCode 71: Simplify Path](https://leetcode.com/problems/simplify-path/)
- [Linux manual: pathname resolution](https://man7.org/linux/man-pages/man7/path_resolution.7.html)
