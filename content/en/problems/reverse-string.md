---
title: "Reverse String"
description: "Reverse a character array in place by swapping mirrored pairs from the two ends."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
type: problem
level: beginner
draft: false
lc: 344
lang: en
sources:
  - https://leetcode.com/problems/reverse-string/
  - https://go.dev/ref/spec#String_types
---

> [!tldr] Quick read
> - The character at index `i` goes to `n - 1 - i`. Swap the two ends of the remaining segment on each iteration.
> - Stop when the indices meet or cross. An odd-length array keeps its center character.
> - Swapping pairs uses O(1) extra space. Reversing from a copy provides a reference result and uses O(n) extra space.

> [!info] Context
> LeetCode 344 belongs to [[en/posts/2026-11-23-neetcode-two-pointers|station ARR-04: Two Pointers]] on **the NeetCode line: Arrays and Strings**. I rearrange cards in a single row, with one character on each card. You need array indices and swaps.

> [!abstract]- Quick glossary for this post (click to open)
> - **In place** means editing the input the caller holds. The problem also requires constant extra space.
> - **Mirrored positions** have indices that add to `n - 1` when counted from zero.
> - Printable ASCII includes letters, digits, spaces, and punctuation from the ASCII table.

## Picture it first: rearranging a row of cards

I have five cards marked `a t l a s`. I swap the leftmost and rightmost cards, then move my hands closer to the center. After two swaps, the center card is already in place.

| Everyday life | Concept |
|---|---|
| My hands hold the two ends of the remaining row | [[en/concepts/two-pointers\|Two Pointers]] move inward |
| The cards on the outside are in place | Loop invariant |
| My hands meet | Every pair is done |

```mermaid
flowchart TB
  A["a t l a s"] --> B["Swap the ends<br/>s t l a a"]
  B --> C["Swap the inner pair<br/>s a l t a"]
  C --> D["Keep the center card"]
```

## The problem: reverse the array itself

The array `s` contains 1 to 100,000 printable ASCII characters. Reverse it using O(1) extra space. For example, `["A"," ","9","!"]` becomes `["!","9"," ","A"]`. The result goes into the input array. [Original problem](https://leetcode.com/problems/reverse-string/)

## How it works

### Read backward from a copy

Save the original elements, then scan `i` from 0 to `n-1`. Assign `s[i] = original[n-1-i]`. The copy protects values you still need to read. For example, if you overwrite slot 0 with the last slot and later read slot 0, its original value is gone. This approach takes O(n) time and O(n) extra space, exceeding the problem's space limit.

### Swap in place from the two ends

Start at `left=0` and `right=n-1`. Before every iteration, the slots outside `[left,right]` already have their final values. The two ends of the remaining segment are each other's destinations, so hold one character temporarily and swap the slots. Moving both ends inward preserves the invariant. If one center slot remains, its destination is itself. If the indices cross, the segment is empty.

The algorithm performs exactly `floor(n/2)` swaps in O(n) time and O(1) extra space. The counter on a 100,000-element array recorded 50,000 swaps. The copy version wrote all 100,000 slots after saving 100,000 input values separately.

## Runnable example

All seven files test both methods with seven cases. They include single elements, even and odd lengths, repeated characters, spaces, and the 100,000-element limit.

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
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- The condition `left < right` processes each pair once. Revisiting a pair from the other side would restore its original order.
- PHP takes the array by reference so edits reach the caller. The Go version uses a `[]byte` slice, with one byte per character because the input is ASCII.
- For a Unicode string supplied in place of the problem's character array, first decide whether to reverse bytes, code points, or user-perceived characters.

## Self-check questions

> [!question]- Where does index 2 go in an array of length 5?
> Its destination is `5 - 1 - 2 = 2`. The pointers meet there and skip the swap.

> [!question]- Why does one temporary variable suffice for a swap?
> After holding the left value, I can write the right value into the left slot, then write the saved value into the right slot.

## References

- [LeetCode 344: Reverse String](https://leetcode.com/problems/reverse-string/)
- [Go Specification: String types](https://go.dev/ref/spec#String_types)
