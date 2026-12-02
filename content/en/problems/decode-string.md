---
title: "Decode String"
description: "Use a stack of frames to decode nested repeated blocks and append each result to its parent."
date: 2026-12-02
tags: [algorithms, neetcode, stack]
type: problem
level: intermediate
draft: false
lc: 394
lang: en
sources:
  - https://leetcode.com/problems/decode-string/
---

> [!tldr] Quick read
> - On `[`, save the current output and repeat count in a frame. Start the nested block with an empty buffer.
> - On `]`, pop the most recent frame, repeat the completed block, and append it to its parent.
> - Read multidigit counts by multiplying the current value by 10 and adding the new digit.

> [!info] Context
> LeetCode 394 belongs to [[en/posts/2026-11-23-neetcode-stack|station ARR-06: Stack]] on **the NeetCode line: Arrays and Strings**. I picture opening boxes of labels, some of which contain smaller boxes. You need string concatenation and character scanning.

> [!abstract]- Quick glossary for this post (click to open)
> - A **frame** holds a parent buffer and its repeat count.
> - A **buffer** holds the decoded content at the current level.
> - A [[en/concepts/stack|stack]] gives back the most recent frame, matching the last open bracket.

## Picture it first: opening boxes of labels

For `2[x3[y]]z`, I open the box marked two, write `x`, and open a box marked three. The smaller box finishes first with `yyy`. The outer box receives `xyyy` and makes `xyyyxyyy`. Then I append `z` outside it.

| Everyday life | Concept |
|---|---|
| Save the current work before opening another box | Push a frame onto a [[en/concepts/stack\|stack]] |
| Finish the innermost box first | Pop the top on `]` |
| Add the copied labels to the parent sheet | Repeat the child and append to the parent buffer |

```mermaid
flowchart TB
  A["Start with 2[x3[y]]z"] --> B["Open repeat 2<br/>Write x"]
  B --> C["Open repeat 3<br/>Write y"]
  C --> D["Close the inner box<br/>Form xyyy"]
  D --> E["Repeat xyyy twice<br/>Then append z"]
```

## The problem: decode nested blocks

The valid input has 1 to 30 characters, drawn from lowercase English letters, digits, and square brackets. A number from 1 to 300 gives the copy count for the whole block that follows. Blocks may nest. The output has at most 100,000 characters. For instance, `a4[b]c` becomes `abbbbc`. [Original problem](https://leetcode.com/problems/decode-string/)

## How it works

Keep a frame stack, a buffer for the current level, and a number accumulator. After each step, the buffer contains the completed text at the current level. Each frame stores the parent text from before its bracket opened and the factor to use when it closes.

| Character | Update |
|---|---|
| Digit `d` | Set `count = count × 10 + d`. |
| `[` | Save the buffer and `count` on the stack, then reset both. |
| `]` | Pop the latest frame and append the repeated child to the parent buffer. |
| Letter | Append to the current buffer. |

For `a12[b]c`, the two digits build 12. The opening bracket saves `a`. The closing bracket repeats `b` 12 times and appends it after `a`, then the scan appends `c`. At the end, the stack is empty and the outer buffer is the answer.

Let `n` be input length, `L` output length, and `d` maximum bracket depth. The scan reads each input character once. With amortized buffer appends, processing closing brackets also costs the sum of the expanded block sizes. One output character can be copied through several levels, so O(n + (d+1)L) is a conservative upper bound. Peak space is O(n+L) for frames, buffers, and temporary material during joins. Counting only frame entries, the stack uses O(d).

## Runnable example

All seven versions test seven cases, including a two-digit count, letters before and after a block, adjacent blocks, repeats of one, and nesting.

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
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Save both the prefix and count on `[`. Saving only the count loses the text before the block, such as `a` in `a12[b]`.
- Reset the count after opening a bracket so the previous block's count does not affect the next one.
- The Go and Rust examples read bytes. The input alphabet is ASCII, so this preserves character boundaries.

## Self-check questions

> [!question]- Why does `c` appear twice in `2[a2[b]c]`?
> The outer buffer receives `abb` after the inner block, then appends `c` before the outer block closes. The whole `abbc` is repeated.

> [!question]- Which frame is popped at the first closing bracket in `2[x3[y]]`?
> The frame for the block repeated three times, because its opening bracket was the most recent.

## References

- [LeetCode 394: Decode String](https://leetcode.com/problems/decode-string/)
