---
title: "Valid Palindrome II"
description: "Check for a palindrome with at most one deletion by trying both sides of the first mismatch."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
level: beginner
draft: false
type: problem
lc: 680
lang: en
sources:
  - https://leetcode.com/problems/valid-palindrome-ii/
  - https://neetcode.io/solutions/valid-palindrome-ii
---

> [!tldr] Quick read
> - Compare the two ends as in Valid Palindrome. If every pair matches, return true with zero deletions.
> - At the first mismatch, try skipping the left or right endpoint of the current interval.
> - Check each remaining interval with two indices. Total time is O(n), and extra space is O(1).

> [!info] Context
> LeetCode 680 belongs to [[en/posts/2026-11-23-neetcode-two-pointers|station ARR-04: Two Pointers]] on the **NeetCode line: Arrays and Strings**. I used two indices to compare characters in [[en/problems/valid-palindrome|Valid Palindrome]]. This time I may skip one character at any position.

> [!abstract]- Quick glossary for this post (click to open)
> - A palindrome reads the same forward and backward.
> - The [[en/concepts/two-pointers|two pointers]] here are integer indices moving in from the left and right boundaries.
> - The closed interval `[l, r]` includes both l and r. The Rust version uses a half-open slice `[l, end)`, which excludes end.

## Picture it first: mirroring a row of cards

I line up letter cards and match the two outer cards. When they match, I leave them in place and inspect the next pair. At a mismatch I can lift one card from either remaining end and check the cards inside.

| Everyday life | Concept |
|---|---|
| Look at the two cards at the edges | [[en/concepts/two-pointers\|Two Pointers]] |
| The two cards match | Shrink the interval from both sides |
| Lift one card from an edge | Skip the left or right index |
| Match the rest of the row as it stands | Check a palindrome with zero extra deletions |

```mermaid
flowchart TB
  A["Compare from both ends"] --> B["First mismatch"]
  B --> C["Skip left"]
  B --> D["Skip right"]
  C --> E["Remaining part mirrors?"]
  D --> E
```

## The problem: match both ends with at most one deletion

The string has between 1 and 100,000 characters, all lowercase English letters. Return true if it already reads as a palindrome or becomes one after dropping one character. For example, removing the `a` immediately after `e` from `raceacar` gives `racecar`. The string `aabb` remains asymmetric after any single deletion. [Original LeetCode 680 problem](https://leetcode.com/problems/valid-palindrome-ii/)

I could try deleting every position. Before doing that, I ask what the first mismatched pair lets me rule out.

## How it works

### Try every position

Check the original string. If it fails, for each index i, concatenate the part before i with the part after i and check the shorter string. Each trial can create an O(n)-length string and scan O(n) characters. Worst-case time is O(n²), and extra space is O(n) because we only keep the copy from the current trial.

### Branch at the first mismatch

If the two endpoints match, I can keep the pair without losing a valid solution. A solution that deletes a character inside already keeps both endpoints. If a solution deletes the left endpoint, its next character has to match the right endpoint because the remaining string is a palindrome. The original endpoints were equal, so keeping the left endpoint and deleting its neighbor gives the same resulting string. The argument is symmetric for deleting the right endpoint.

At a mismatch `s[l] ≠ s[r]`, deleting an interior character leaves the two mismatched endpoints in place. The only candidates are `[l+1, r]` and `[l, r-1]`. The ordinary palindrome check compares and shrinks the endpoints. It uses zero additional deletions. Total time is O(n) and extra space is O(1). The Rust variant passes a borrowed byte slice to the checker without allocating a substring.

### Measuring comparisons and copies

I counted character comparisons and trial strings in JavaScript. For 500 copies of `a`, then `bc`, then 500 copies of `a`, both algorithms return true. Brute force performs 251,001 pair comparisons and creates 501 trial strings before reaching the correct deletion. Two pointers perform 501 pair comparisons and create zero trial strings. These figures count work on the same input independently of clock time.

## Runnable example

Each program runs the same fixtures through every approach.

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
10/10 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Trying only one side can miss a solution. `baa` needs the left skip, and `aab` needs the right skip.
- The problem permits **at most** one deletion. An already symmetric string always qualifies.
- Go, PHP, and Rust inspect bytes. The ASCII constraint means each allowed letter occupies one byte. Java and JavaScript also work here because each letter occupies one code unit.
- Rust uses an exclusive right boundary and checks for termination before subtracting from it. Versions using signed indices use an inclusive right boundary such as `s.length - 1` in JavaScript.

## Self-check questions

> [!question]- Why skip the interior positions at the first mismatch?
> An interior deletion leaves both mismatched endpoints in place. The remaining string still fails the symmetry check.

> [!question]- Can the interval checker skip another character?
> No. The branch already spent its deletion by dropping one endpoint. The rest must be a palindrome by itself.

## References

- Input constraints and the one-deletion allowance. [LeetCode 680 · Valid Palindrome II](https://leetcode.com/problems/valid-palindrome-ii/)
- Brute-force and two-pointer checks. [NeetCode · Valid Palindrome II](https://neetcode.io/solutions/valid-palindrome-ii)
