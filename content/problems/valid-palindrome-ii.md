---
title: "Valid Palindrome II"
description: "Kiểm tra chuỗi có thể thành palindrome sau tối đa một lần xóa bằng hai con trỏ tại cặp lệch đầu tiên."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
level: beginner
draft: false
type: problem
lc: 680
sources:
  - https://leetcode.com/problems/valid-palindrome-ii/
  - https://neetcode.io/solutions/valid-palindrome-ii
---

> [!tldr] Đọc nhanh
> - So hai đầu vào giữa như Valid Palindrome. Khi mọi cặp khớp, trả về đúng với 0 lần xóa.
> - Ở cặp lệch đầu tiên, thử bỏ đầu trái hoặc đầu phải của đoạn đang xét.
> - Mỗi nhánh kiểm tra phần còn lại bằng hai chỉ số. Cả thuật toán tốn O(n) thời gian và O(1) bộ nhớ phụ.

> [!info] Bối cảnh
> Bài LeetCode 680 thuộc [[posts/2026-11-23-neetcode-two-pointers|ga ARR-04: Hai con trỏ]] trên **tuyến NeetCode: Mảng và chuỗi**. Mình đã dùng hai chỉ số để đối chiếu các ký tự ở [[problems/valid-palindrome|Valid Palindrome]]. Lần này mình có quyền bỏ một ký tự ở bất kỳ vị trí nào.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - Palindrome là chuỗi đọc xuôi và ngược giống nhau.
> - [[concepts/two-pointers|Hai con trỏ]] ở đây là hai chỉ số nguyên tiến dần từ biên trái và biên phải.
> - Đoạn đóng `[l, r]` gồm cả hai vị trí l và r. Bản Rust dùng lát nửa mở `[l, end)`, không chứa vị trí end.

## Hình dung trước: xếp hai hàng thẻ qua gương

Mình xếp thẻ chữ thành hàng rồi đối chiếu hai thẻ ngoài cùng. Hai thẻ khớp thì giữ nguyên và nhìn cặp kế tiếp. Nếu nhìn thấy cặp lệch, mình áp dụng quyền nhấc một thẻ ở một trong hai đầu còn lại, rồi kiểm tra phần nằm giữa.

| Đời thường | Khái niệm |
|---|---|
| Nhìn hai thẻ ở mép hàng | [[concepts/two-pointers\|Hai con trỏ]] |
| Hai thẻ giống nhau | Thu đoạn vào một vị trí mỗi bên |
| Nhấc một thẻ ở một mép | Bỏ chỉ số trái hoặc phải |
| So phần còn lại nguyên vẹn | Kiểm palindrome với 0 lượt xóa thêm |

```mermaid
flowchart TB
  A["So hai đầu vào giữa"] --> B["Cặp lệch đầu tiên"]
  B --> C["Bỏ bên trái"]
  B --> D["Bỏ bên phải"]
  C --> E["Phần còn lại cân?"]
  D --> E
```

## Vấn đề: kiểm đối xứng với tối đa một lần xóa

Cho chuỗi dài từ 1 đến 100.000 ký tự, chỉ gồm chữ cái tiếng Anh thường. Trả về đúng nếu chuỗi đã là palindrome hoặc có thể thành palindrome bằng cách xóa một ký tự. Ví dụ `raceacar` thành `racecar` khi xóa chữ `a` ngay sau `e`. Chuỗi `aabb` vẫn lệch dù xóa một chữ ở bất kỳ vị trí nào. [Đề gốc LeetCode 680](https://leetcode.com/problems/valid-palindrome-ii/)

Mình có thể thử xóa lần lượt từng vị trí. Trước khi làm vậy, hãy hỏi thông tin từ lần so cặp đầu tiên cho phép bỏ qua những lựa chọn nào.

## Cơ chế

### Thử mọi vị trí

Kiểm tra chuỗi gốc. Nếu còn lệch, với mỗi vị trí i, nối đoạn trước i với đoạn sau i rồi kiểm tra chuỗi ngắn hơn. Mỗi lần thử có thể tạo chuỗi dài O(n) và quét O(n) ký tự. Tổng thời gian xấu nhất là O(n²), bộ nhớ phụ O(n) vì chỉ giữ bản sao của lượt thử hiện tại.

### Chỉ rẽ nhánh tại cặp lệch đầu tiên

Nếu hai đầu đang giống nhau, mình có thể giữ cặp đó mà vẫn giữ được khả năng thành công. Nếu một đáp án xóa ký tự bên trong, hai đầu vốn đã được giữ. Nếu một đáp án xóa đầu trái, ký tự ngay sau đầu trái phải khớp đầu phải vì chuỗi còn lại là palindrome. Hai đầu ban đầu giống nhau, nên giữ đầu trái và xóa ký tự kề nó cũng cho đúng chuỗi kết quả. Lập luận đối xứng áp dụng khi xóa đầu phải.

Ở cặp lệch `s[l] ≠ s[r]`, xóa ký tự bên trong vẫn để lại hai đầu khác nhau. Chỉ còn hai đoạn có thể đúng: `[l+1, r]` hoặc `[l, r-1]`. Hàm kiểm đoạn thường chỉ so và thu hai đầu. Nó không dùng thêm lần xóa. Tổng thời gian O(n), bộ nhớ phụ O(1). Bản Rust truyền lát byte mượn vào hàm kiểm, không cấp phát chuỗi con.

### Đo lượt so và số bản sao

Mình đếm số lần so ký tự và số chuỗi thử được tạo trong bản JavaScript. Với 500 chữ `a`, rồi `bc`, rồi 500 chữ `a`, cả hai cách trả đúng. Vét cạn thực hiện 251.001 lần so cặp và tạo 501 chuỗi thử trước khi tới vị trí cần xóa. Hai con trỏ chỉ so 501 cặp và không tạo chuỗi thử. Đây là số đếm công việc ở cùng đầu vào, không phụ thuộc đồng hồ.

## Ví dụ chạy được

Mỗi chương trình kiểm cùng một bộ ca trên tất cả cách giải.

[TypeScript](../code/neetcode-valid-palindrome-ii/solution.ts) · [Python](../code/neetcode-valid-palindrome-ii/solution.py) · [Go](../code/neetcode-valid-palindrome-ii/solution.go) · [Java](../code/neetcode-valid-palindrome-ii/solution.java) · [JavaScript](../code/neetcode-valid-palindrome-ii/solution.js) · [PHP](../code/neetcode-valid-palindrome-ii/solution.php) · [Rust](../code/neetcode-valid-palindrome-ii/solution.rs)

```ts
import assert from "node:assert/strict"

function isPalindrome(s: string, left: number, right: number): boolean {
  while (left < right) {
    if (s[left] !== s[right]) return false
    left++
    right--
  }
  return true
}

function brute(s: string): boolean {
  if (isPalindrome(s, 0, s.length - 1)) return true
  for (let i = 0; i < s.length; i++) {
    const shorter = s.slice(0, i) + s.slice(i + 1)
    if (isPalindrome(shorter, 0, shorter.length - 1)) return true
  }
  return false
}

function validPalindrome(s: string): boolean {
  let left = 0, right = s.length - 1
  while (left < right && s[left] === s[right]) {
    left++
    right--
  }
  return left >= right ||
    isPalindrome(s, left + 1, right) ||
    isPalindrome(s, left, right - 1)
}

const cases: [string, boolean][] = [["x", true], ["abba", true], ["abxba", true], ["baa", true], ["aabb", false], ["raceacar", true], ["aab", true], ["aebadda", false], ["abbad", true], ["abddbaq", true]]
for (const solve of [brute, validPalindrome]) {
  for (const [s, expected] of cases) assert.equal(solve(s), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```py
def is_palindrome(s, left, right):
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True


def brute(s):
    if is_palindrome(s, 0, len(s) - 1):
        return True
    for i in range(len(s)):
        shorter = s[:i] + s[i + 1:]
        if is_palindrome(shorter, 0, len(shorter) - 1):
            return True
    return False


def valid_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right and s[left] == s[right]:
        left += 1
        right -= 1
    return (left >= right or is_palindrome(s, left + 1, right)
            or is_palindrome(s, left, right - 1))

cases = [('x', True), ('abba', True), ('abxba', True), ('baa', True), ('aabb', False), ('raceacar', True), ('aab', True), ('aebadda', False), ('abbad', True), ('abddbaq', True)]
for solve in (brute, valid_palindrome):
    for value, expected in cases:
        assert solve(value) == expected, (solve.__name__, value)
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import "fmt"

func isPalindrome(s string, left, right int) bool {
	for left < right {
		if s[left] != s[right] {
			return false
		}
		left++
		right--
	}
	return true
}

func brute(s string) bool {
	if isPalindrome(s, 0, len(s)-1) {
		return true
	}
	for i := 0; i < len(s); i++ {
		shorter := s[:i] + s[i+1:]
		if isPalindrome(shorter, 0, len(shorter)-1) {
			return true
		}
	}
	return false
}

func validPalindrome(s string) bool {
	left, right := 0, len(s)-1
	for left < right && s[left] == s[right] {
		left++
		right--
	}
	return left >= right || isPalindrome(s, left+1, right) || isPalindrome(s, left, right-1)
}

func main() {
	cases := []struct {
		value    string
		expected bool
	}{
		{"x", true},
		{"abba", true},
		{"abxba", true},
		{"baa", true},
		{"aabb", false},
		{"raceacar", true},
		{"aab", true},
		{"aebadda", false},
		{"abbad", true},
		{"abddbaq", true},
	}
	for _, solve := range []func(string) bool{brute, validPalindrome} {
		for _, c := range cases {
			got := solve(c.value)
			if got != c.expected {
				panic(fmt.Sprint(c.value, got))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
class PalindromeCheck {
    static boolean isPalindrome(String s, int left, int right) {
        while (left < right) {
            if (s.charAt(left) != s.charAt(right)) return false;
            left++;
            right--;
        }
        return true;
    }

    static boolean brute(String s) {
        if (isPalindrome(s, 0, s.length() - 1)) return true;
        for (int i = 0; i < s.length(); i++) {
            String shorter = s.substring(0, i) + s.substring(i + 1);
            if (isPalindrome(shorter, 0, shorter.length() - 1)) return true;
        }
        return false;
    }

    static boolean validPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right && s.charAt(left) == s.charAt(right)) {
            left++;
            right--;
        }
        return left >= right || isPalindrome(s, left + 1, right)
                || isPalindrome(s, left, right - 1);
    }

record Case(String value, boolean expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case("x", true),
            new Case("abba", true),
            new Case("abxba", true),
            new Case("baa", true),
            new Case("aabb", false),
            new Case("raceacar", true),
            new Case("aab", true),
            new Case("aebadda", false),
            new Case("abbad", true),
            new Case("abddbaq", true),
        };
        for (Case c : cases) {
            if (brute(c.value()) != c.expected() ||
                    validPalindrome(c.value()) != c.expected()) {
                throw new AssertionError(c);
            }
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict"

function isPalindrome(s, left, right) {
  while (left < right) {
    if (s[left] !== s[right]) return false
    left++
    right--
  }
  return true
}

function brute(s) {
  if (isPalindrome(s, 0, s.length - 1)) return true
  for (let i = 0; i < s.length; i++) {
    const shorter = s.slice(0, i) + s.slice(i + 1)
    if (isPalindrome(shorter, 0, shorter.length - 1)) return true
  }
  return false
}

function validPalindrome(s) {
  let left = 0, right = s.length - 1
  while (left < right && s[left] === s[right]) {
    left++
    right--
  }
  return left >= right ||
    isPalindrome(s, left + 1, right) ||
    isPalindrome(s, left, right - 1)
}

const cases = [["x", true], ["abba", true], ["abxba", true], ["baa", true], ["aabb", false], ["raceacar", true], ["aab", true], ["aebadda", false], ["abbad", true], ["abddbaq", true]]
for (const solve of [brute, validPalindrome]) {
  for (const [s, expected] of cases) assert.equal(solve(s), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```php
<?php

function isPalindrome(string $s, int $left, int $right): bool {
    while ($left < $right) {
        if ($s[$left] !== $s[$right]) return false;
        $left++;
        $right--;
    }
    return true;
}

function brute(string $s): bool {
    if (isPalindrome($s, 0, strlen($s) - 1)) return true;
    for ($i = 0; $i < strlen($s); $i++) {
        $shorter = substr($s, 0, $i) . substr($s, $i + 1);
        if (isPalindrome($shorter, 0, strlen($shorter) - 1)) return true;
    }
    return false;
}

function validPalindrome(string $s): bool {
    $left = 0;
    $right = strlen($s) - 1;
    while ($left < $right && $s[$left] === $s[$right]) {
        $left++;
        $right--;
    }
    return $left >= $right
        || isPalindrome($s, $left + 1, $right)
        || isPalindrome($s, $left, $right - 1);
}

$cases = [
    ["x", true],
    ["abba", true],
    ["abxba", true],
    ["baa", true],
    ["aabb", false],
    ["raceacar", true],
    ["aab", true],
    ["aebadda", false],
    ["abbad", true],
    ["abddbaq", true],
];
foreach (['brute', 'validPalindrome'] as $solve) {
    foreach ($cases as [$value, $expected]) {
        $result = $solve($value);
        if ($result !== $expected) throw new RuntimeException($solve);
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn is_palindrome(s: &[u8]) -> bool {
    s.iter()
        .zip(s.iter().rev())
        .take(s.len() / 2)
        .all(|(a, b)| a == b)
}

fn brute(s: &str) -> bool {
    if is_palindrome(s.as_bytes()) {
        return true;
    }
    for i in 0..s.len() {
        let shorter = [&s[..i], &s[i + 1..]].concat();
        if is_palindrome(shorter.as_bytes()) {
            return true;
        }
    }
    false
}

fn valid_palindrome(s: &str) -> bool {
    let s = s.as_bytes();
    let (mut left, mut end) = (0, s.len());
    while left + 1 < end && s[left] == s[end - 1] {
        left += 1;
        end -= 1;
    }
    left + 1 >= end || is_palindrome(&s[left + 1..end]) || is_palindrome(&s[left..end - 1])
}

fn main() {
    let cases: &[(&str, bool)] = &[
        ("x", true),
        ("abba", true),
        ("abxba", true),
        ("baa", true),
        ("aabb", false),
        ("raceacar", true),
        ("aab", true),
        ("aebadda", false),
        ("abbad", true),
        ("abddbaq", true),
    ];
    let solvers: [fn(&str) -> bool; 2] = [brute, valid_palindrome];
    for solve in solvers {
        for &(value, expected) in cases {
            assert_eq!(solve(value), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
10/10 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- Chỉ thử xóa một phía sẽ bỏ sót đáp án. `baa` cần thử bỏ bên trái, còn `aab` cần thử bỏ bên phải.
- Bài cho phép **tối đa** một lần xóa. Một chuỗi đã đối xứng luôn đạt yêu cầu.
- Bản Go, PHP và Rust đọc từng byte. Miền chữ cái ASCII của đề làm mỗi ký tự dài một byte. Java và JavaScript cũng xử lý đúng vì các ký tự này chiếm một code unit.
- Bản Rust dùng cận phải loại trừ và điều kiện thoát trước khi trừ cận. Các bản chỉ số có dấu dùng cận phải bao gồm, như `s.length - 1` ở JavaScript.

## Câu hỏi tự kiểm tra

> [!question]- Ở cặp lệch đầu tiên, vì sao không thử bỏ ký tự nằm giữa?
> Xóa bên trong giữ nguyên cả hai đầu đang lệch. Chuỗi còn lại vẫn không đối xứng.

> [!question]- Hàm kiểm đoạn có được bỏ thêm ký tự không?
> Không. Lựa chọn bỏ đầu trái hoặc đầu phải đã dùng lượt xóa. Phần còn lại phải tự đối xứng.

## Tham khảo

- Ràng buộc đầu vào và yêu cầu tối đa một lần xóa. [LeetCode 680 · Valid Palindrome II](https://leetcode.com/problems/valid-palindrome-ii/)
- Các cách kiểm bằng vét cạn và hai con trỏ. [NeetCode · Valid Palindrome II](https://neetcode.io/solutions/valid-palindrome-ii)
