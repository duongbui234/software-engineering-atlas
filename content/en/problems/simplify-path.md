---
title: "Simplify Path"
description: "Keep path components on a stack to handle dots and steps back to the parent."
date: 2026-12-02
tags: [algorithms, neetcode, stack]
type: problem
level: intermediate
draft: false
lc: 71
lang: en
sources:
  - https://leetcode.com/problems/simplify-path/
  - https://man7.org/linux/man-pages/man7/path_resolution.7.html
---

> [!tldr] Quick read
> - Split at slashes. Skip empty components and the single dot `.`.
> - An exact `..` returns to the parent. At the root, stay put.
> - Preserve names like `...` and `..hidden`. Join the remaining names with one slash each.

> [!info] Context
> LeetCode 71 belongs to [[en/posts/2026-11-23-neetcode-stack|station ARR-06: Stack]] on **the NeetCode line: Arrays and Strings**. I picture walking through rooms laid out as a tree. You need string splitting and adding or removing the last item of an array.

> [!abstract]- Quick glossary for this post (click to open)
> - An **absolute path** in this problem starts with `/`, representing the root directory.
> - A **component** is a segment between separators. The [[en/concepts/stack|stack]] top is the last directory name on the current route.

## Picture it first: walking through rooms

Start at the root and read `/map//rooms/./north/../`. I enter `map`, `rooms`, then `north`. The sign `..` directs me back to `rooms`, so the route left in my notes is `/map/rooms`.

| Everyday life | Concept |
|---|---|
| Empty sign or sign to stay in the room | Skip empty components and `.` |
| Enter a new room | Push the name onto a [[en/concepts/stack\|stack]] |
| Return to the parent room | Pop on an exact `..` |

```mermaid
flowchart TB
  A["Root /"] --> B["Enter map then rooms"]
  B --> C["Skip the single dot"]
  C --> D["Enter north"]
  D --> E[".. removes north<br/>Keep /map/rooms"]
```

## The problem: simplify a path

The input is an absolute Unix-style path of 1 to 3,000 characters, using English letters, digits, periods, underscores, and slashes. The result starts with one slash, places one separator between names, and ends in a slash only for the root. Interpret `.` and `..` as described above. For instance, `/cup/..hidden/_7` stays the same because `..hidden` is a name. [Original problem](https://leetcode.com/problems/simplify-path/)

## How it works

After each component, the stack holds the route from the root to the current location. Empty components and `.` leave the location unchanged. A regular name adds a step. For `..`, drop the last name if present. At the root the stack is empty, with no step to drop.

For `/map//rooms/./north/../`, the updates are `[map]`, `[map, rooms]`, `[map, rooms, north]`, then `[map, rooms]` again. Join the remaining names with slashes and prepend the root slash. With an empty stack, the join is empty and the answer is `/`.

Splitting, scanning and joining process at most O(n) characters, where `n` is the input length. The split data and stack can use O(n) extra space.

## Runnable example

All seven versions test seven cases, including repeated separators, attempts to move above the root, names containing dots, the root, and an already simplified path.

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
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Compare **the whole component**. Checking for a `..` prefix would also remove `..hidden`.
- Python and Go check the stack before removing an entry. Python raises an error when popping an empty list, and Go needs a positive length before slicing to `len(parts)-1`.
- This problem applies its rules to the string. On a real path, Linux also looks up directories and follows symbolic links. Simplifying the text can therefore change the target the operating system resolves. [Linux pathname resolution](https://man7.org/linux/man-pages/man7/path_resolution.7.html)

## Self-check questions

> [!question]- What remains after `/a//b/../../c/../`?
> After entering `a` and `b`, two instances of `..` return to the root. Enter `c`, then return again. The result is `/`.

> [!question]- Why does `/.../x/../....` become `/.../....`?
> Keep the name `...`, enter `x`, then remove `x`. The final component is the name `....`, so it is appended.

## References

- [LeetCode 71: Simplify Path](https://leetcode.com/problems/simplify-path/)
- [Linux manual: pathname resolution](https://man7.org/linux/man-pages/man7/path_resolution.7.html)
