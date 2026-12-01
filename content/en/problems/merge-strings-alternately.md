---
title: "Merge Strings Alternately"
description: "Interleave character pairs from two strings, then append the remaining tail in order."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
type: problem
level: beginner
draft: false
lc: 1768
lang: en
sources:
  - https://leetcode.com/problems/merge-strings-alternately/
  - https://doc.rust-lang.org/std/primitive.str.html
---

> [!tldr] Quick read
> - Take the character from the first string first in every pair.
> - When one string runs out, preserve the order of the remaining tail.
> - Scan by index with two bounds checks per iteration, or write `min(m,n)` pairs and append the tail. Both methods process exactly `m+n` output characters.

> [!info] Context
> LeetCode 1768 belongs to [[en/posts/2026-11-23-neetcode-two-pointers|station ARR-04: Two Pointers]] on **the NeetCode line: Arrays and Strings**. I picture alternating cards from two rows. You need string indices and a way to append to a result.

> [!abstract]- Quick glossary for this post (click to open)
> - A **tail** runs from the first unused position to the end of a string.
> - An **output buffer** holds the merged characters while the result is built.

## Picture it first: alternating letter cards

The top row has `s u n` and the bottom row has `t`. I take `s` and then `t`, then attach `u n` in order.

| Everyday life | Concept |
|---|---|
| Take one card from each row in order | Two reads per paired iteration |
| Move the marker after reading each card | [[en/concepts/two-pointers\|Two Pointers]] |
| Take the entire top tail when the bottom row runs out | Stop pairing and append the remainder |

```mermaid
flowchart TB
  A["Two rows<br/>sun and t"] --> B["First pair<br/>s then t"]
  B --> C["Second row ends<br/>Keep the tail un"]
  C --> D["Result stun"]
```

## The problem: keep the order and every character

Each string has 1 to 100 lowercase English letters. Build a string by taking one letter from the first string and then one from the second until either runs out. Keep the remaining characters in order. For instance, `"xy"` and `"ab"` produce `"xayb"`. [Original problem](https://leetcode.com/problems/merge-strings-alternately/)

## How it works

### Scan by index and check both bounds

For each `i` from 0 through `max(m,n)-1`, append `a[i]` if the index is valid, then do the same for `b[i]`. One condition can keep succeeding after the other string ends. A common index works because both sides advance once per paired iteration.

### Write the pairs first, then append the tails

Let `paired = min(m,n)`. Write exactly `paired` pairs so the output contains `a[0], b[0], a[1], b[1], …` in order. At that point, every character at an index below `paired` has appeared exactly once. At least one string ends at `paired`. Append both tails in order. The empty tail does not change the result.

| Method | Time | Space for the result |
|---|---|---|
| Check bounds at each index | O(m+n) | O(m+n) |
| Write pairs and append tails | O(m+n) | O(m+n) |

The output contains exactly `m+n` characters. Both methods use O(m+n) space when the buffer and returned string are included. I counted the work for lengths 2 and 100. The first method made 200 per-string bounds checks. The second formed two pairs and then appended a tail of 98 characters. Those are operation counts. Runtime depends on how the language builds strings.

## Runnable example

All seven files test both methods with six cases. These cover equal lengths, either longer side, single characters, repeats, and the 100-character limit.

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
6/6 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Returning immediately after looping to the shorter length loses the tail. For `"sun"` and `"t"`, that would produce only `"st"`.
- The tail starts at index `paired`. Starting one position earlier duplicates a character.
- Rust and Go can read bytes for ASCII input. With Unicode, a character can span several bytes. An arbitrary byte offset can split a character.

## Self-check questions

> [!question]- Which tail is appended if the strings have equal length?
> Both tails are empty because every character has been paired.

> [!question]- After three paired iterations, which index is next?
> Index 3. The three iterations used indices 0, 1, and 2 in both strings.

## References

- [LeetCode 1768: Merge Strings Alternately](https://leetcode.com/problems/merge-strings-alternately/)
- [Rust Standard Library: str](https://doc.rust-lang.org/std/primitive.str.html)
