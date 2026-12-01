---
title: "Reverse String"
description: "Đảo thứ tự mảng ký tự tại chỗ bằng cách đổi từng cặp đối xứng từ hai đầu."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
type: problem
level: beginner
draft: false
lc: 344
sources:
  - https://leetcode.com/problems/reverse-string/
  - https://go.dev/ref/spec#String_types
---

> [!tldr] Đọc nhanh
> - Chữ ở chỉ số `i` đi tới `n - 1 - i`. Mỗi lần chỉ cần đổi hai đầu của đoạn chưa đảo.
> - Dừng khi hai chỉ số gặp hoặc đi qua nhau. Mảng độ dài lẻ giữ nguyên chữ ở giữa.
> - Cách đổi cặp dùng O(1) bộ nhớ phụ. Bản sao ghi ngược cũng cho đúng thứ tự và giúp đối chiếu, với O(n) bộ nhớ phụ.

> [!info] Bối cảnh
> Bài LeetCode 344 thuộc [[posts/2026-11-23-neetcode-two-pointers|ga ARR-04: Hai con trỏ]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình sẽ đổi vị trí các thẻ trên cùng một hàng, mỗi thẻ ghi một ký tự. Bạn chỉ cần biết chỉ số mảng và phép đổi chỗ.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Tại chỗ** là sửa đầu vào mà bên gọi đang giữ. Đề còn yêu cầu bộ nhớ phụ hằng số.
> - **Cặp đối xứng** là hai vị trí có tổng chỉ số `n - 1` khi đánh số từ 0.
> - ASCII in được gồm chữ, số, dấu cách và dấu câu trong bảng ASCII.

## Hình dung trước: đổi chỗ một hàng thẻ

Mình có năm thẻ ghi `a t l a s`. Đổi thẻ ngoài cùng trái và phải, rồi đưa hai tay vào gần giữa. Sau hai lần đổi, thẻ ở giữa đã đúng vị trí.

| Đời thường | Khái niệm |
|---|---|
| Hai tay giữ hai đầu hàng còn lại | [[concepts/two-pointers\|Two Pointers]] tiến vào giữa |
| Thẻ ở ngoài đã vào đúng chỗ | Bất biến của vòng lặp |
| Hai tay gặp nhau | Đã xử lý xong mọi cặp |

```mermaid
flowchart TB
  A["a t l a s"] --> B["Đổi hai đầu<br/>s t l a a"]
  B --> C["Đổi cặp bên trong<br/>s a l t a"]
  C --> D["Giữ nguyên thẻ giữa"]
```

## Vấn đề: đảo trực tiếp trên mảng

Mảng `s` chứa từ 1 đến 100.000 ký tự ASCII in được. Sửa nó thành thứ tự ngược với O(1) bộ nhớ phụ. Ví dụ, `["A"," ","9","!"]` đổi thành `["!","9"," ","A"]`. Kết quả nằm trong mảng đầu vào. [Đề gốc](https://leetcode.com/problems/reverse-string/)

## Cơ chế

### Đọc ngược từ bản sao

Sao chép các phần tử ban đầu rồi duyệt `i` từ 0 đến `n-1`. Gán `s[i] = original[n-1-i]`. Bản sao bảo vệ dữ liệu sẽ được đọc về sau. Ví dụ, nếu ghi thẳng ô 0 bằng ô cuối rồi đọc lại ô 0, giá trị gốc ở ô 0 đã mất. Cách này dùng O(n) thời gian và O(n) bộ nhớ phụ, vượt giới hạn bộ nhớ của đề.

### Đổi tại chỗ từ hai đầu

Bắt đầu ở `left=0`, `right=n-1`. Trước mỗi lượt, các ô nằm ngoài `[left,right]` đã đến đúng vị trí. Cặp đầu và cuối của đoạn còn lại là đích của nhau, nên chỉ cần giữ tạm một ký tự rồi đổi hai ô. Thu hẹp hai đầu giữ cho bất biến đúng. Nếu còn một ô giữa thì chỉ số đích bằng chính nó. Nếu hai chỉ số đi qua nhau thì đoạn còn lại rỗng.

Có đúng `floor(n/2)` phép đổi, O(n) thời gian và O(1) bộ nhớ phụ. Bộ đếm trên mảng dài 100.000 ghi nhận 50.000 cặp đổi. Cách bản sao ghi vào đủ 100.000 ô sau khi đã giữ riêng 100.000 giá trị đầu vào.

## Ví dụ chạy được

Bảy bản kiểm cả hai cách với bảy ca, gồm mảng một phần tử, độ dài chẵn và lẻ, ký tự lặp, dấu cách và giới hạn 100.000 phần tử.

[TypeScript](../code/neetcode-reverse-string/reverse.ts) · [Python](../code/neetcode-reverse-string/reverse.py) · [Go](../code/neetcode-reverse-string/reverse.go) · [Java](../code/neetcode-reverse-string/reverse.java) · [JavaScript](../code/neetcode-reverse-string/reverse.js) · [PHP](../code/neetcode-reverse-string/reverse.php) · [Rust](../code/neetcode-reverse-string/reverse.rs)

```ts
import { strictEqual } from "node:assert";

function reverseWithCopy(s: string[]): void {
  const original = s.slice();
  for (let i = 0; i < s.length; i++) s[i] = original[s.length - 1 - i];
}

function reverseString(s: string[]): void {
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    const first = s[left];
    s[left] = s[right];
    s[right] = first;
    left++;
    right--;
  }
}

const cases = [
  ["r", "r"], ["zx", "xz"], ["atlas", "salta"], ["AaBb", "bBaA"],
  ["A 9!", "!9 A"], ["aaaa", "aaaa"],
  ["a".repeat(50000) + "B".repeat(50000), "B".repeat(50000) + "a".repeat(50000)],
];
for (const [input, expected] of cases) {
  for (const solve of [reverseWithCopy, reverseString]) {
    const letters = input.split("");
    strictEqual(solve(letters), undefined);
    strictEqual(letters.join(""), expected);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```py
def reverse_with_copy(s):
    original = s[:]
    for i in range(len(s)):
        s[i] = original[len(s) - 1 - i]


def reverse_string(s):
    left, right = 0, len(s) - 1
    while left < right:
        s[left], s[right] = s[right], s[left]
        left += 1
        right -= 1


cases = [
    ("r", "r"), ("zx", "xz"), ("atlas", "salta"), ("AaBb", "bBaA"),
    ("A 9!", "!9 A"), ("aaaa", "aaaa"),
    ("a" * 50000 + "B" * 50000, "B" * 50000 + "a" * 50000),
]
for word, expected in cases:
    for solve in (reverse_with_copy, reverse_string):
        letters = list(word)
        assert solve(letters) is None
        assert "".join(letters) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
	"strings"
)

func reverseWithCopy(s []byte) {
	original := slices.Clone(s)
	for i := range s {
		s[i] = original[len(s)-1-i]
	}
}

func reverseString(s []byte) {
	left, right := 0, len(s)-1
	for left < right {
		s[left], s[right] = s[right], s[left]
		left++
		right--
	}
}

func main() {
	cases := [][2]string{
		{"r", "r"}, {"zx", "xz"}, {"atlas", "salta"}, {"AaBb", "bBaA"},
		{"A 9!", "!9 A"}, {"aaaa", "aaaa"},
		{strings.Repeat("a", 50000) + strings.Repeat("B", 50000), strings.Repeat("B", 50000) + strings.Repeat("a", 50000)},
	}
	for i, c := range cases {
		for _, solve := range []func([]byte){reverseWithCopy, reverseString} {
			s := []byte(c[0])
			solve(s)
			if string(s) != c[1] {
				panic(fmt.Sprintf("case %d", i+1))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
class Reverse {
    static void reverseWithCopy(char[] s) {
        char[] original = s.clone();
        for (int i = 0; i < s.length; i++) s[i] = original[s.length - 1 - i];
    }

    static void reverseString(char[] s) {
        int left = 0, right = s.length - 1;
        while (left < right) {
            char first = s[left];
            s[left] = s[right];
            s[right] = first;
            left++;
            right--;
        }
    }

    public static void main(String[] args) {
        String[][] cases = {
            {"r", "r"}, {"zx", "xz"}, {"atlas", "salta"}, {"AaBb", "bBaA"},
            {"A 9!", "!9 A"}, {"aaaa", "aaaa"},
            {"a".repeat(50000) + "B".repeat(50000), "B".repeat(50000) + "a".repeat(50000)}
        };
        for (int i = 0; i < cases.length; i++) {
            char[] copy = cases[i][0].toCharArray();
            char[] inPlace = copy.clone();
            reverseWithCopy(copy);
            reverseString(inPlace);
            if (!cases[i][1].equals(new String(copy)) || !cases[i][1].equals(new String(inPlace))) {
                throw new AssertionError("case " + (i + 1));
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import { strictEqual } from "node:assert";

function reverseWithCopy(s) {
  const original = s.slice();
  for (let i = 0; i < s.length; i++) s[i] = original[s.length - 1 - i];
}

function reverseString(s) {
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    const first = s[left];
    s[left] = s[right];
    s[right] = first;
    left++;
    right--;
  }
}

const cases = [
  ["r", "r"], ["zx", "xz"], ["atlas", "salta"], ["AaBb", "bBaA"],
  ["A 9!", "!9 A"], ["aaaa", "aaaa"],
  ["a".repeat(50000) + "B".repeat(50000), "B".repeat(50000) + "a".repeat(50000)],
];
for (const [input, expected] of cases) {
  for (const solve of [reverseWithCopy, reverseString]) {
    const letters = input.split("");
    strictEqual(solve(letters), undefined);
    strictEqual(letters.join(""), expected);
  }
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```
```php
<?php

function reverseWithCopy(array &$s): void {
    $original = $s;
    $n = count($s);
    for ($i = 0; $i < $n; $i++) $s[$i] = $original[$n - 1 - $i];
}

function reverseString(array &$s): void {
    $left = 0;
    $right = count($s) - 1;
    while ($left < $right) {
        $first = $s[$left];
        $s[$left] = $s[$right];
        $s[$right] = $first;
        $left++;
        $right--;
    }
}

$cases = [
    ["r", "r"], ["zx", "xz"], ["atlas", "salta"], ["AaBb", "bBaA"],
    ["A 9!", "!9 A"], ["aaaa", "aaaa"],
    [str_repeat("a", 50000) . str_repeat("B", 50000), str_repeat("B", 50000) . str_repeat("a", 50000)],
];
foreach ($cases as $i => [$word, $expected]) {
    foreach (['reverseWithCopy', 'reverseString'] as $solve) {
        $s = str_split($word);
        $solve($s);
        if (implode('', $s) !== $expected) throw new RuntimeException('case ' . ($i + 1));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn reverse_with_copy(s: &mut [char]) {
    let original = s.to_vec();
    let n = s.len();
    for (i, slot) in s.iter_mut().enumerate() {
        *slot = original[n - 1 - i];
    }
}

fn reverse_string(s: &mut [char]) {
    let (mut left, mut end) = (0, s.len());
    while end - left > 1 {
        end -= 1;
        s.swap(left, end);
        left += 1;
    }
}

fn main() {
    let cases = [
        ("r".to_owned(), "r".to_owned()),
        ("zx".into(), "xz".into()),
        ("atlas".into(), "salta".into()),
        ("AaBb".into(), "bBaA".into()),
        ("A 9!".into(), "!9 A".into()),
        ("aaaa".into(), "aaaa".into()),
        (
            "a".repeat(50000) + &"B".repeat(50000),
            "B".repeat(50000) + &"a".repeat(50000),
        ),
    ];
    for (word, expected) in &cases {
        for solve in [reverse_with_copy, reverse_string] {
            let mut s: Vec<char> = word.chars().collect();
            solve(&mut s);
            assert_eq!(s.into_iter().collect::<String>(), *expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
7/7 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Điều kiện `left < right` xử lý mỗi cặp đúng một lần. Đổi lại từ phía bên kia sẽ khôi phục thứ tự ban đầu.
- Với PHP, nhận mảng theo tham chiếu để thay đổi đến được bên gọi. Với Go, mẫu dùng slice `[]byte`; đầu vào ASCII cho phép mỗi byte là một ký tự.
- Nếu gọi với một chuỗi Unicode thay cho mảng ký tự như đề, cần quyết định trước đảo theo byte, code point hay ký tự người đọc nhìn thấy.

## Câu hỏi tự kiểm tra

> [!question]- Khi mảng dài 5, chỉ số 2 đi đâu?
> Đích là `5 - 1 - 2 = 2`. Hai con trỏ gặp nhau tại đây nên bỏ qua lượt đổi.

> [!question]- Vì sao một biến tạm đủ để đổi chỗ?
> Sau khi giữ giá trị bên trái, mình có thể ghi giá trị bên phải vào ô trái rồi dùng biến tạm để khôi phục giá trị đó vào ô phải.

## Tham khảo

- [LeetCode 344: Reverse String](https://leetcode.com/problems/reverse-string/)
- [Go Specification: String types](https://go.dev/ref/spec#String_types)
