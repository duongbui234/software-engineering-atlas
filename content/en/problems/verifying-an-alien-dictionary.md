---
title: "Verifying an Alien Dictionary"
description: "Check whether a word list is sorted under an alien alphabet: a 26-slot rank table and a comparison of each adjacent pair up to the first differing letter."
date: 2026-12-05
tags: [algorithms, neetcode, graph, topological-sort, string]
type: problem
level: beginner
draft: false
lc: 953
lang: en
sources:
  - https://leetcode.com/problems/verifying-an-alien-dictionary/
  - https://en.wikipedia.org/wiki/Lexicographic_order
  - https://www.php.net/manual/en/language.operators.comparison.php
---

> [!tldr] Quick read
> - The alphabet `order` is given (26 letters, each once). The question is whether the list `words` is sorted in the [[en/concepts/lexicographic-order|lexicographic order]] built on that alphabet.
> - Comparing **each adjacent pair** is enough. Lexicographic order is transitive, so if every adjacent pair is in order, the whole list is.
> - Each pair is compared up to the **first differing letter**, looking up both letters' ranks in a 26-slot array. With no differing letter, the shorter word must come first: `app` before `apple` is fine, `apple` before `app` is not.
> - Total cost is O(C), where C is the total number of letters, with O(1) auxiliary space (the 26-slot array).

> [!info] Context
> LeetCode 953 (Easy) belongs to [[en/posts/2026-11-26-neetcode-topological-sort|station GRPH-03: Topological Sort]] on the **NeetCode Graphs line**. It is the reverse of [[en/problems/alien-dictionary|Alien Dictionary]]: there I had to recover the alphabet from a sorted list, while here the alphabet is given and I only check the list. You only need arrays and loops.

> [!abstract]- Quick glossary for this post (click to open)
> - The **alphabet** (`order`) is a permutation of the 26 lowercase letters. A letter earlier in `order` counts as smaller.
> - A letter's **rank** is its position in `order`, from 0 to 25.
> - **Prefix**: `app` is a prefix of `apple` because `apple` starts with exactly `app`.
> - [[en/concepts/lexicographic-order|Lexicographic order]] compares two words like this: find the first position where they differ; the word with the smaller letter there is smaller. If one word runs out first, that word is smaller.
> - **Transitive**: if a ≤ b and b ≤ c, then a ≤ c.

## Picture it first: checking a filing shelf against a strange code chart

An office files its folders by its own alphabet, posted on the wall. I'm asked to walk along the shelf and spot any misplaced folder. I don't need to compare each folder with every other one: I only look at two neighboring folders and check the first differing letter on their labels against the chart on the wall.

| Everyday life | Concept |
|---|---|
| The alphabet chart on the wall | `order` |
| A letter's number on the chart | rank, the 26-slot `rank` array |
| Two folders side by side on the shelf | an adjacent pair `words[i]`, `words[i + 1]` |
| The first differing letter on the two labels | the first position `j` with `a[j] ≠ b[j]` |
| "Contract" filed before "Contract 2" | a prefix comes first, in order |
| The shelf is fine if every neighboring pair is fine | transitivity of [[en/concepts/lexicographic-order\|lexicographic order]] |

## The problem: is the list in order?

There are 1 to 100 words, each 1 to 20 letters long, made only of lowercase English letters. The string `order` has exactly 26 characters and is a permutation of the alphabet. Return `true` if `words` is non-decreasing in the lexicographic order built on `order`, and `false` otherwise. Two equal words next to each other are still valid.

My own example: with the reversed alphabet `zyx…cba`, the list `zoo`, `yak`, `apple` is in order (z before y, y before a). Swap it to `yak`, `zoo` and it is not. The original problem is at [LeetCode 953](https://leetcode.com/problems/verifying-an-alien-dictionary/).

## How it works

### Why adjacent pairs are enough

Lexicographic order is a total order: any two words can be compared, and it is transitive. If `w0 ≤ w1`, `w1 ≤ w2`, …, `w(k−1) ≤ wk`, chaining them gives `w0 ≤ wk`, and every pair `i < j` is in order too. Conversely, one adjacent pair out of order already makes the list wrong. So n − 1 comparisons are enough, not n².

This is also why [[en/problems/alien-dictionary|Alien Dictionary]] only draws rules from adjacent pairs: rules from distant pairs already follow from the close ones.

### Comparing one pair of words

```mermaid
flowchart TB
  A["skip the shared<br/>start of a and b"]
  B["a ran out?<br/>(a is a prefix of b)"]
  C["this pair is fine"]
  D["b ran out?<br/>(b is a proper prefix of a)"]
  E["the list is wrong"]
  F["compare the ranks of<br/>the two letters at j"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D
  D -- "yes" --> E
  D -- "no" --> F
```

In the last step, if the rank of `a[j]` is greater than the rank of `b[j]`, the list is wrong; if it is smaller, this pair is fine. Letters after position `j` no longer matter: `ba` and `bc` are already decided at the second letter, however long the rest is.

### Approach 1: translate to the normal alphabet

Replace each letter with the normal letter of the same rank: the letter at position 0 of `order` becomes `a`, position 1 becomes `b`, and so on. After translating, the language's built-in string comparison gives the alien order, prefix rule included. This is short and hard to get wrong, but it makes a copy of every word: O(C) time and O(C) auxiliary space.

### Approach 2: a rank table and in-place comparison

Build `rank[c]` once (26 slots), then compare each adjacent pair following the chart above. Each letter is read at most twice (once as part of the earlier word, once as part of the later word), so the time is O(C) and the auxiliary space O(1). Within the problem's limits, C ≤ 2,000, both approaches finish in a blink. There is no difference worth measuring; I pick approach 2 because it spells out the prefix rule instead of hiding it in the library.

### How it ties to the topological sort station

The `order` string is a ready-made [[en/concepts/topological-sort|topological order]] of the 26 letters. Each adjacent pair of words yields a [[en/concepts/precedence-constraint|precedence constraint]] "letter x before letter y", and this problem only checks each constraint against the given alphabet. Alien Dictionary does the opposite: it gathers those constraints into a graph and runs Kahn's algorithm to find an alphabet.

## Runnable example

[TypeScript](../code/neetcode-verifying-an-alien-dictionary/solution.ts) · [Python](../code/neetcode-verifying-an-alien-dictionary/solution.py) · [Go](../code/neetcode-verifying-an-alien-dictionary/solution.go) · [Java](../code/neetcode-verifying-an-alien-dictionary/solution.java) · [JavaScript](../code/neetcode-verifying-an-alien-dictionary/solution.js) · [PHP](../code/neetcode-verifying-an-alien-dictionary/solution.php) · [Rust](../code/neetcode-verifying-an-alien-dictionary/solution.rs)

Each file runs both approaches on eight cases: the reversed alphabet (one sorted list, one unsorted), two prefix cases (`apple` before `app` and the other way round), a pair that differs only at the fourth letter under two different alphabets, two equal words, and 300 random lists. Each random list is sorted under a random alphabet, so it must be accepted; reversed, it must be rejected unless all its words are equal.

```ts
// Approach 1: translate each word to the normal alphabet, then use the built-in string comparison.
function isAlienSortedTranslate(words: string[], order: string): boolean {
  const toLatin = new Map<string, string>()
  for (let i = 0; i < 26; i++) toLatin.set(order[i], String.fromCharCode(97 + i))
  const translated = words.map((w) => [...w].map((c) => toLatin.get(c)!).join(""))
  for (let i = 0; i + 1 < translated.length; i++) {
    if (translated[i] > translated[i + 1]) return false
  }
  return true
}

// Approach 2: a 26-slot rank table; compare each adjacent pair up to the first differing letter.
function isAlienSorted(words: string[], order: string): boolean {
  const rank = new Array<number>(26)
  for (let i = 0; i < 26; i++) rank[order.charCodeAt(i) - 97] = i
  for (let i = 0; i + 1 < words.length; i++) {
    const a = words[i]
    const b = words[i + 1]
    let j = 0
    while (j < a.length && j < b.length && a[j] === b[j]) j++
    if (j === a.length) continue // a is a prefix of b (or equal to b): in order
    if (j === b.length) return false // b is a proper prefix of a: out of order
    if (rank[a.charCodeAt(j) - 97] > rank[b.charCodeAt(j) - 97]) return false
  }
  return true
}
```

```python
# Approach 1: translate each word to the normal alphabet, then use the built-in string comparison.
def is_alien_sorted_translate(words, order):
    table = str.maketrans(order, "abcdefghijklmnopqrstuvwxyz")
    translated = [w.translate(table) for w in words]
    return all(translated[i] <= translated[i + 1] for i in range(len(translated) - 1))


# Approach 2: a 26-slot rank table; compare each adjacent pair up to the first differing letter.
def is_alien_sorted(words, order):
    rank = {c: i for i, c in enumerate(order)}
    for a, b in zip(words, words[1:]):
        j = 0
        while j < len(a) and j < len(b) and a[j] == b[j]:
            j += 1
        if j == len(a):
            continue  # a is a prefix of b (or equal to b): in order
        if j == len(b):
            return False  # b is a proper prefix of a: out of order
        if rank[a[j]] > rank[b[j]]:
            return False
    return True
```

```go
// Approach 1: translate each word to the normal alphabet, then use the built-in string comparison.
func isAlienSortedTranslate(words []string, order string) bool {
	var toLatin [26]byte
	for i := 0; i < 26; i++ {
		toLatin[order[i]-'a'] = byte('a' + i)
	}
	translated := make([]string, len(words))
	for i, w := range words {
		b := []byte(w)
		for k := range b {
			b[k] = toLatin[b[k]-'a']
		}
		translated[i] = string(b)
	}
	for i := 0; i+1 < len(translated); i++ {
		if translated[i] > translated[i+1] {
			return false
		}
	}
	return true
}

// Approach 2: a 26-slot rank table; compare each adjacent pair up to the first differing letter.
func isAlienSorted(words []string, order string) bool {
	var rank [26]int
	for i := 0; i < 26; i++ {
		rank[order[i]-'a'] = i
	}
	for i := 0; i+1 < len(words); i++ {
		a, b := words[i], words[i+1]
		j := 0
		for j < len(a) && j < len(b) && a[j] == b[j] {
			j++
		}
		if j == len(a) {
			continue // a is a prefix of b (or equal to b): in order
		}
		if j == len(b) {
			return false // b is a proper prefix of a: out of order
		}
		if rank[a[j]-'a'] > rank[b[j]-'a'] {
			return false
		}
	}
	return true
}
```

```java
// Approach 1: translate each word to the normal alphabet, then compare with the built-in compareTo.
static boolean isAlienSortedTranslate(String[] words, String order) {
    char[] toLatin = new char[26];
    for (int i = 0; i < 26; i++) toLatin[order.charAt(i) - 'a'] = (char) ('a' + i);
    String prev = null;
    for (String w : words) {
        char[] b = w.toCharArray();
        for (int k = 0; k < b.length; k++) b[k] = toLatin[b[k] - 'a'];
        String cur = new String(b);
        if (prev != null && prev.compareTo(cur) > 0) return false;
        prev = cur;
    }
    return true;
}

// Approach 2: a 26-slot rank table; compare each adjacent pair up to the first differing letter.
static boolean isAlienSorted(String[] words, String order) {
    int[] rank = new int[26];
    for (int i = 0; i < 26; i++) rank[order.charAt(i) - 'a'] = i;
    for (int i = 0; i + 1 < words.length; i++) {
        String a = words[i], b = words[i + 1];
        int j = 0;
        while (j < a.length() && j < b.length() && a.charAt(j) == b.charAt(j)) j++;
        if (j == a.length()) continue; // a is a prefix of b (or equal to b): in order
        if (j == b.length()) return false; // b is a proper prefix of a: out of order
        if (rank[a.charAt(j) - 'a'] > rank[b.charAt(j) - 'a']) return false;
    }
    return true;
}
```

```js
// Approach 1: translate each word to the normal alphabet, then use the built-in string comparison.
function isAlienSortedTranslate(words, order) {
  const toLatin = new Map()
  for (let i = 0; i < 26; i++) toLatin.set(order[i], String.fromCharCode(97 + i))
  const translated = words.map((w) => [...w].map((c) => toLatin.get(c)).join(""))
  for (let i = 0; i + 1 < translated.length; i++) {
    if (translated[i] > translated[i + 1]) return false
  }
  return true
}

// Approach 2: a 26-slot rank table; compare each adjacent pair up to the first differing letter.
function isAlienSorted(words, order) {
  const rank = new Array(26)
  for (let i = 0; i < 26; i++) rank[order.charCodeAt(i) - 97] = i
  for (let i = 0; i + 1 < words.length; i++) {
    const a = words[i]
    const b = words[i + 1]
    let j = 0
    while (j < a.length && j < b.length && a[j] === b[j]) j++
    if (j === a.length) continue // a is a prefix of b (or equal to b): in order
    if (j === b.length) return false // b is a proper prefix of a: out of order
    if (rank[a.charCodeAt(j) - 97] > rank[b.charCodeAt(j) - 97]) return false
  }
  return true
}
```

```php
<?php
// Approach 1: translate each word to the normal alphabet, then compare with strcmp.
function isAlienSortedTranslate(array $words, string $order): bool
{
    $latin = 'abcdefghijklmnopqrstuvwxyz';
    $translated = array_map(fn($w) => strtr($w, $order, $latin), $words);
    for ($i = 0; $i + 1 < count($translated); $i++) {
        // strcmp compares byte by byte; avoid $a > $b because PHP compares numeric strings by value.
        if (strcmp($translated[$i], $translated[$i + 1]) > 0) return false;
    }
    return true;
}

// Approach 2: a 26-slot rank table; compare each adjacent pair up to the first differing letter.
function isAlienSorted(array $words, string $order): bool
{
    $rank = [];
    for ($i = 0; $i < 26; $i++) $rank[$order[$i]] = $i;
    for ($i = 0; $i + 1 < count($words); $i++) {
        $a = $words[$i];
        $b = $words[$i + 1];
        $la = strlen($a);
        $lb = strlen($b);
        $j = 0;
        while ($j < $la && $j < $lb && $a[$j] === $b[$j]) $j++;
        if ($j === $la) continue; // a is a prefix of b (or equal to b): in order
        if ($j === $lb) return false; // b is a proper prefix of a: out of order
        if ($rank[$a[$j]] > $rank[$b[$j]]) return false;
    }
    return true;
}
```

```rust
// Approach 1: translate each word to the normal alphabet, then compare Vec<u8> with the built-in ordering.
fn is_alien_sorted_translate(words: &[String], order: &str) -> bool {
    let mut to_latin = [0u8; 26];
    for (i, c) in order.bytes().enumerate() {
        to_latin[(c - b'a') as usize] = b'a' + i as u8;
    }
    let translated: Vec<Vec<u8>> = words
        .iter()
        .map(|w| w.bytes().map(|c| to_latin[(c - b'a') as usize]).collect())
        .collect();
    translated.windows(2).all(|p| p[0] <= p[1])
}

// Approach 2: a 26-slot rank table; compare each adjacent pair up to the first differing letter.
fn is_alien_sorted(words: &[String], order: &str) -> bool {
    let mut rank = [0usize; 26];
    for (i, c) in order.bytes().enumerate() {
        rank[(c - b'a') as usize] = i;
    }
    for pair in words.windows(2) {
        let (a, b) = (pair[0].as_bytes(), pair[1].as_bytes());
        let mut j = 0;
        while j < a.len() && j < b.len() && a[j] == b[j] {
            j += 1;
        }
        if j == a.len() {
            continue; // a is a prefix of b (or equal to b): in order
        }
        if j == b.len() {
            return false; // b is a proper prefix of a: out of order
        }
        if rank[(a[j] - b'a') as usize] > rank[(b[j] - b'a') as usize] {
            return false;
        }
    }
    true
}
```

All seven files print the same line:

```text
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **Comparing only the first letter.** `abcz` and `abcy` share their first three letters. You have to walk to the first differing letter, not stop at position 0.
- **Forgetting the prefix rule.** When one word runs out before any difference shows up, length decides. A loop that only compares letters accepts `apple`, `app`, which is wrong.
- **Comparing every pair.** Two nested loops are still correct but cost O(n²) word comparisons. Transitivity lets you compare adjacent pairs only.
- **Calling `order.indexOf` inside the comparison loop.** The result is still right, and with 26 letters it is only a constant factor slower, but a rank table built once states the intent more clearly.
- **PHP comparing strings with `<`, `>`.** When both strings look like numbers, PHP compares them as numbers: `"10" > "9"` is `true`. If someone translates words into digit strings and compares with `>`, the result is wrong. The PHP version uses `strcmp`, which compares byte by byte.
- **Built-in string comparison differs between languages.** JavaScript and TypeScript compare UTF-16 code units, Go and Rust compare bytes, Java's `compareTo` compares `char`s, and Python compares code points. For lowercase English letters they all agree, and all four treat a prefix as smaller. With accented or uppercase letters that no longer holds.

## Self-check questions

> [!question]- Why is checking `n − 1` adjacent pairs enough?
> Lexicographic order is transitive. If every adjacent pair is non-decreasing, chaining them gives `words[i] ≤ words[j]` for every `i < j`.

> [!question]- What does `["hello", "hell"]` give under the normal alphabet, and which branch of the chart decides it?
> `false`. The first four letters match, then `hell` runs out while `hello` still has letters: the later word is a proper prefix of the earlier one.

> [!question]- How does this problem differ from Alien Dictionary?
> Here the alphabet is given, so you only check the constraints from adjacent pairs, in O(C). Alien Dictionary has to build a graph from those constraints and run a topological sort, and it can run into a cycle.

## References

- [Verifying an Alien Dictionary (LeetCode 953)](https://leetcode.com/problems/verifying-an-alien-dictionary/)
- [Lexicographic order (Wikipedia)](https://en.wikipedia.org/wiki/Lexicographic_order)
- [PHP: Comparison Operators](https://www.php.net/manual/en/language.operators.comparison.php)
