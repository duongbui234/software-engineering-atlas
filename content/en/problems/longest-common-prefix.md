---
title: "Longest Common Prefix"
description: "Find the longest prefix shared by a list of strings: horizontal scanning, column-by-column vertical scanning, sorting, divide and conquer, binary search on the length and a trie, with a measurement showing that where the first mismatch sits decides which approach reads the fewest characters."
date: 2026-12-11
tags: [algorithms, neetcode, strings]
type: problem
lc: 14
level: beginner
draft: false
lang: en
sources:
  - https://leetcode.com/problems/longest-common-prefix/
  - https://github.com/python/cpython/blob/main/Lib/genericpath.py
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#regionMatches(int,java.lang.String,int,int)
  - https://go.dev/ref/spec#String_types
  - https://doc.rust-lang.org/std/primitive.slice.html#method.get
---

> [!tldr] Quick read
> - The longest common prefix is the opening stretch that **every** string in the list has. It can be no longer than the shortest string, and it ends at the first mismatch between any two strings.
> - [[en/concepts/vertical-scanning|Vertical scanning]]: line the strings up on their left edge, walk column by column, compare every string's character in that column, and stop at the first mismatch. It reads only (L + 1) columns, where L is the length of the answer.
> - [[en/concepts/horizontal-scanning|Horizontal scanning]] takes the first string as the prefix and shrinks it string by string. Same O(S) worst case, but if the odd string sits at the end of the list it reads almost every character before learning the answer is empty.
> - There is also sorting and comparing the first and last strings, divide and conquer, binary search on the length, and a trie. At the problem's limits (200 strings of up to 200 characters) every approach finishes in microseconds; the differences only show on large inputs.
> - The main trap: the first string is longer than another one. Forget to check "has this string run out?" and Java, Python, Go and Rust crash, while JavaScript and PHP quietly return the right answer by luck.

> [!info] Context
> LeetCode problem 14, on [[en/posts/2026-12-11-neetcode-array-string-scans|station 11: Array and String Scans]] of **the NeetCode Line: Arrays and Strings**. The problem needs no data structure beyond strings and loops; the lesson is the order in which to read the data so you can stop as early as possible. All you need is to take the i-th character of a string and cut off a leading piece.

> [!abstract]- Quick glossary for this post (click to open)
> - **Prefix**: a leading piece of a string. `"inter"` is a prefix of `"internet"`; the empty string is a prefix of every string.
> - **Longest common prefix** (LCP): the longest prefix that every string in the list has.
> - **First mismatch**: the smallest index where two strings have different characters, or where one string has run out.
> - **Early exit**: leaving the loop as soon as the answer is known, without reading the rest.
> - **S, total characters**: the sum of all string lengths. The worst case of most approaches is reading all S characters.
> - **Lexicographic order**: compare two strings from the left; the first differing character decides which comes first, and a string that is a prefix of the other comes first.
> - [[en/concepts/trie|Trie]] (prefix tree): a tree where each edge is one character, so strings that start the same share a branch.
> - [[en/concepts/binary-search|Binary search]]: halve the search range at each step; it works when a true/false question flips exactly once along the range.

## Picture it first: a stack of word cards aligned on one edge

You have a stack of cards, each printed with one word. To find how many letters all the cards start with, you fan them out with their left edges aligned, put a ruler upright on the first column and look down. When every card has the same letter in that column, move the ruler one column right. When a card has a different letter, or a short card has run out of letters, you are done: everything left of the ruler is the answer.

Someone else does it differently: take the top card, compare it with the second one and cut off the tail that does not match, then compare what is left with the third card. That works too, but if the odd card is at the very bottom, that person reads almost every letter on every card before finding out.

| Everyday life | Concept |
|---|---|
| A card printed with a word | a string `strs[j]` |
| Column i when the cards are aligned on the left edge | index i of every string |
| Moving the upright ruler column by column, looking down | [[en/concepts/vertical-scanning\|vertical scanning]] |
| Cutting the tail off the top card after each comparison | [[en/concepts/horizontal-scanning\|horizontal scanning]] |
| A short card that has run out of letters | `i == len(strs[j])`, must stop |
| Sorting the cards A to Z, then comparing only the first and last | [[en/concepts/sort-then-scan\|sort then scan]] |
| Splitting the stack in two, each half finding its shared start, then comparing the results | divide and conquer |
| A folder tree where each letter takes a branch | [[en/concepts/trie\|trie]] |

```mermaid
flowchart TB
  A["i = 0"]
  B["i = length of<br/>first string?"]
  C["answer is the<br/>whole first string"]
  D["take the next string s"]
  E["s has run out<br/>(i = length of s)?"]
  F["s[i] differs from<br/>first string[i]?"]
  G["answer is the<br/>first i characters"]
  H["strings left to<br/>check in column i?"]
  I["i = i + 1"]
  A --> B
  B -- "yes" --> C
  B -- "no" --> D --> E
  E -- "yes" --> G
  E -- "no" --> F
  F -- "yes" --> G
  F -- "no" --> H
  H -- "yes" --> D
  H -- "no" --> I --> B
```

## The problem: the opening every string shares

Given a list of strings, return the longest opening that every string starts with; if there is none, return the empty string. The list has 1 to 200 strings, each 0 to 200 characters long, made only of lowercase English letters. [Original problem, LeetCode 14](https://leetcode.com/problems/longest-common-prefix/)

My examples: `["interview", "internet", "interval"]` gives `"inter"`. `["apple", "banana", "cherry"]` gives `""` because the very first letter already differs. `["prefix", "pre", "prepare"]` gives `"pre"`: the answer is capped by the shortest string, even though the first string is longer.

I used to think there was only one way: take the first string and compare it with each of the others. It turns out there are six sensible ways, and the interesting question is how many characters each one reads. Any approach must read at least L characters of every string to be sure the answer has length L; a good approach does not read much past the first mismatch.

Throughout this page, n is the number of strings, m is the length of the shortest string, L is the length of the answer and S is the total number of characters.

## How it works

### Approach 1: horizontal scanning

Keep a number k, starting at the length of the first string: "the common prefix so far is the first k characters of the first string". Go through the remaining strings, compare at most k characters from the left, and set k to the number that matched. k only goes down. Stop as soon as k reaches 0.

O(S) time in the worst case, O(1) extra memory. Its weak spot is the order: if the first 19 999 strings are identical and only the last one differs at its first letter, horizontal scanning still compares every string in full against the first one before it reaches the last.

A common variant is "drop one character from the prefix and ask `startsWith` again". It is correct, but each drop compares from the start again, so a single string can cost O(m²) instead of O(m).

### Approach 2: vertical scanning

Swap the two loops: the outer loop is the column i, the inner loop is the strings. In column i, if some string has run out (i equals its length) or has a different character from the first string, return the first i characters. If you get through the whole first string without either, the answer is the whole first string.

It reads at most (L + 1) · n characters: L matching columns plus the last column, where the mismatch shows up. That is the minimum in this sense: to be sure the answer has length L, any approach has to look at the first L characters of every string. O(1) extra memory. Here is the trace for `["interview", "internet", "interval"]`:

```mermaid
flowchart TB
  C0["columns 0 to 4:<br/>i, n, t, e, r<br/>all three match"]
  C5["column 5: v, n, v<br/>internet differs"]
  R["stop, return<br/>5 characters: inter"]
  C0 --> C5 --> R
```

In column 5, "interview" has `v` but "internet" has `n`, so the loop exits at once without looking at "interval".

### Approach 3: sort, then compare the first and last strings

Sort the list lexicographically. The first and last strings are the pair that differ the most: every string between them also starts with the common prefix of that pair. So comparing those two is enough. That is the idea behind [[en/concepts/sort-then-scan|sort then scan]].

Sorting takes O(n log n) comparisons of up to m characters each, so O(m · n log n) overall, more than the O(S) of the first two approaches. You do not actually need to sort the whole list: you only need the smallest and the largest string, each found with n − 1 comparisons. Python's `os.path.commonprefix` does exactly that: `min`, `max`, then compare the two. My Python version uses `min` and `max`; the other six languages sort a copy to keep the "sort, then compare" idea.

### Approach 4: divide and conquer

The common prefix of the whole list equals the common prefix of (the common prefix of the left half) and (the common prefix of the right half). Recurse until a range holds a single string. O(S) time, since each character is read in a bounded number of comparisons, and O(m log n) memory for the intermediate strings on the recursion stack. It is no faster than vertical scanning on one thread, but the two halves are independent, so it splits across threads.

### Approach 5: binary search on the length

The statement "every string shares its first L characters" is true for L = 0, true up to the answer, then false for every larger L. A true/false question that flips exactly once like this is where [[en/concepts/binary-search|binary search]] applies: find the largest L in [0, m] that makes it true. Each try costs O(n · L) character comparisons and there are O(log m) tries, so O(S log m) in the worst case. It is worse than vertical scanning because every try rereads the start of every string; I include it to show binary search working on an answer, not just on an array.

### Approach 6: trie

Insert every string into a [[en/concepts/trie|trie]] and mark the nodes where a string ends. The common prefix is the path down from the root for as long as the current node has exactly one child and no string ends there. O(S) time, but also O(S) nodes of memory. It only pays off when the same set of strings has to answer many questions, for example "the common prefix of this set and one new string".

### Comparison

| Approach | Time | Extra memory | Reads little when |
|---|---|---|---|
| horizontal scanning | O(S) | O(1) | the odd string comes early in the list |
| vertical scanning | O(n · (L + 1)), at most O(S) | O(1) | always stops at the first mismatching column |
| sorting | O(m · n log n) | O(n) for the copy | strings differ early, so each comparison is short |
| divide and conquer | O(S) | O(m log n) | no advantage on one thread |
| binary search on L | O(S log m) | O(1) | no advantage, a thinking exercise |
| trie | O(S) | O(S) nodes | many queries on the same set of strings |

The measurement in the TypeScript file uses 20 000 strings of 1000 characters, with one warm-up run of each approach before timing (the trie is left out because it would build 2 · 10⁷ nodes):

| Data | horizontal | vertical | sorting | divide and conquer | binary search |
|---|---|---|---|---|---|
| 19 999 identical strings, the last one differs at its first character | 47.2 ms | 0.2 ms | 1.6 ms | 46.0 ms | 46.9 ms |
| 20 000 strings sharing `"ab"`, random after that | 0.3 ms | 0.2 ms | 6.7 ms | 0.4 ms | 0.7 ms |

The first row is where vertical scanning wins: it finds the mismatch in column 0 after 20 000 comparisons, while horizontal scanning, divide and conquer and binary search each read about 2 · 10⁷ characters. Sorting is surprisingly fast in that row for two reasons: the strings are already in order, so V8's TimSort makes only n − 1 comparisons, and string comparison runs in V8's C++ code rather than in a JavaScript loop. In the second row every approach stops after 3 columns, except sorting, which still makes about n log n comparisons. The milliseconds vary between runs; I only read the ratios. At the problem's own limits (at most 4 · 10⁴ characters), all six approaches finish almost instantly.

## Runnable example

Each file runs all six approaches on 8 hand-written cases and 12 random ones, checking every result against a deliberately naive reference (try every length from the shortest string down, using the built-in `startsWith`). The hand-written cases include a one-string list, an empty string first and in the middle, a first string longer than the answer, and three identical strings. The random cases use a tiny alphabet (`a`, `b`, `c`) so that strings often share long openings.

[TypeScript](../code/neetcode-longest-common-prefix/solution.ts) · [Python](../code/neetcode-longest-common-prefix/solution.py) · [Go](../code/neetcode-longest-common-prefix/solution.go) · [Java](../code/neetcode-longest-common-prefix/solution.java) · [JavaScript](../code/neetcode-longest-common-prefix/solution.js) · [PHP](../code/neetcode-longest-common-prefix/solution.php) · [Rust](../code/neetcode-longest-common-prefix/solution.rs)

```ts
// Approach 1, horizontal scanning: keep the length k of the common prefix and shrink k string by string.
function horizontal(strs: string[]): string {
  const first = strs[0];
  let k = first.length;
  for (let j = 1; j < strs.length && k > 0; j++) {
    const s = strs[j];
    let i = 0;
    while (i < k && i < s.length && s[i] === first[i]) i++;
    k = i;
  }
  return first.slice(0, k);
}

// Approach 2, vertical scanning: walk column i by column, compare column i of every string, stop at the first mismatch.
function vertical(strs: string[]): string {
  const first = strs[0];
  for (let i = 0; i < first.length; i++) {
    const c = first[i];
    for (let j = 1; j < strs.length; j++) {
      // i === length: string j has run out, do not read past its end.
      if (i === strs[j].length || strs[j][i] !== c) return first.slice(0, i);
    }
  }
  return first;
}

function commonOfTwo(a: string, b: string): string {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return a.slice(0, i);
}

// Approach 3, sorting: after a lexicographic sort, the first and last strings differ the most.
function bySorting(strs: string[]): string {
  const sorted = [...strs].sort(); // sort() compares UTF-16 code units by default
  return commonOfTwo(sorted[0], sorted[sorted.length - 1]);
}

// Approach 4, divide and conquer: the common prefix of a range = the common prefix of its two halves.
function divideConquer(strs: string[], lo = 0, hi = strs.length - 1): string {
  if (lo === hi) return strs[lo];
  const mid = (lo + hi) >> 1;
  return commonOfTwo(divideConquer(strs, lo, mid), divideConquer(strs, mid + 1, hi));
}

// Approach 5, binary search on the length L: "every string shares its first L characters" holds up to a point, then fails for good.
function allSharePrefix(strs: string[], len: number): boolean {
  const first = strs[0];
  for (const s of strs) {
    for (let i = 0; i < len; i++) if (s[i] !== first[i]) return false;
  }
  return true;
}

function binarySearch(strs: string[]): string {
  let hi = Infinity;
  for (const s of strs) hi = Math.min(hi, s.length); // length of the shortest string
  let lo = 0; // the answer always lies in [lo, hi]
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (allSharePrefix(strs, mid)) lo = mid;
    else hi = mid - 1;
  }
  return strs[0].slice(0, lo);
}

// Approach 6, trie: insert every string, then walk down from the root while a node has one child and no string ends there.
type TrieNode = { next: Map<string, TrieNode>; end: boolean };

function byTrie(strs: string[]): string {
  const root: TrieNode = { next: new Map(), end: false };
  for (const s of strs) {
    let node = root;
    for (const c of s) {
      let child = node.next.get(c);
      if (!child) {
        child = { next: new Map(), end: false };
        node.next.set(c, child);
      }
      node = child;
    }
    node.end = true;
  }
  let out = "";
  let node = root;
  while (!node.end && node.next.size === 1) {
    const [c, child] = node.next.entries().next().value!;
    out += c;
    node = child;
  }
  return out;
}
```

```python
# Approach 1, horizontal scanning: keep the length k of the common prefix and shrink k string by string.
def horizontal(strs: list[str]) -> str:
    first = strs[0]
    k = len(first)
    for s in strs[1:]:
        if k == 0:
            break
        i = 0
        while i < k and i < len(s) and s[i] == first[i]:
            i += 1
        k = i
    return first[:k]


# Approach 2, vertical scanning: walk column i by column, compare column i of every string, stop at the first mismatch.
def vertical(strs: list[str]) -> str:
    first = strs[0]
    for i, c in enumerate(first):
        for s in strs[1:]:
            # i == len(s): string s has run out, do not read past its end.
            if i == len(s) or s[i] != c:
                return first[:i]
    return first


def common_of_two(a: str, b: str) -> str:
    i = 0
    while i < len(a) and i < len(b) and a[i] == b[i]:
        i += 1
    return a[:i]


# Approach 3, sorting: after a lexicographic sort, the first and last strings differ the most.
def by_sorting(strs: list[str]) -> str:
    # min and max give exactly those two strings without sorting the whole list.
    return common_of_two(min(strs), max(strs))


# Approach 4, divide and conquer: the common prefix of a range = the common prefix of its two halves.
def divide_conquer(strs: list[str], lo: int = 0, hi: int | None = None) -> str:
    if hi is None:
        hi = len(strs) - 1
    if lo == hi:
        return strs[lo]
    mid = (lo + hi) // 2
    return common_of_two(divide_conquer(strs, lo, mid), divide_conquer(strs, mid + 1, hi))


# Approach 5, binary search on the length L: "every string shares its first L characters" holds up to a point, then fails for good.
def all_share_prefix(strs: list[str], length: int) -> bool:
    p = strs[0][:length]
    return all(s.startswith(p) for s in strs)


def binary_search(strs: list[str]) -> str:
    lo, hi = 0, min(len(s) for s in strs)  # the answer always lies in [lo, hi]
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if all_share_prefix(strs, mid):
            lo = mid
        else:
            hi = mid - 1
    return strs[0][:lo]


# Approach 6, trie: insert every string, then walk down from the root while a node has one child and no string ends there.
def by_trie(strs: list[str]) -> str:
    END = "$"  # key that marks "a string ends here"; strings hold only lowercase letters, so it cannot clash
    root: dict = {}
    for s in strs:
        node = root
        for c in s:
            node = node.setdefault(c, {})
        node[END] = True
    out = []
    node = root
    while len(node) == 1 and END not in node:
        (c, child), = node.items()
        out.append(c)
        node = child
    return "".join(out)
```

```go
// Approach 1, horizontal scanning: keep the length k of the common prefix and shrink k string by string.
func horizontal(strs []string) string {
	first := strs[0]
	k := len(first)
	for _, s := range strs[1:] {
		i := 0
		for i < k && i < len(s) && s[i] == first[i] { // s[i] is one byte
			i++
		}
		k = i
	}
	return first[:k]
}

// Approach 2, vertical scanning: walk column i by column, compare column i of every string, stop at the first mismatch.
func vertical(strs []string) string {
	first := strs[0]
	for i := 0; i < len(first); i++ {
		for _, s := range strs[1:] {
			// i == len(s): string s has run out, do not read past its end.
			if i == len(s) || s[i] != first[i] {
				return first[:i]
			}
		}
	}
	return first
}

func commonOfTwo(a, b string) string {
	i := 0
	for i < len(a) && i < len(b) && a[i] == b[i] {
		i++
	}
	return a[:i]
}

// Approach 3, sorting: after a lexicographic sort, the first and last strings differ the most.
func bySorting(strs []string) string {
	sorted := append([]string(nil), strs...) // sort a copy, leave the input alone
	sort.Strings(sorted)
	return commonOfTwo(sorted[0], sorted[len(sorted)-1])
}

// Approach 4, divide and conquer: the common prefix of a range = the common prefix of its two halves.
func divideConquer(strs []string, lo, hi int) string {
	if lo == hi {
		return strs[lo]
	}
	mid := (lo + hi) / 2
	return commonOfTwo(divideConquer(strs, lo, mid), divideConquer(strs, mid+1, hi))
}

// Approach 5, binary search on the length L: "every string shares its first L characters" holds up to a point, then fails for good.
func binarySearch(strs []string) string {
	hi := len(strs[0])
	for _, s := range strs {
		hi = min(hi, len(s)) // length of the shortest string
	}
	lo := 0 // the answer always lies in [lo, hi]
	for lo < hi {
		mid := (lo + hi + 1) / 2
		p := strs[0][:mid] // slicing a string in Go copies no data
		all := true
		for _, s := range strs {
			if !strings.HasPrefix(s, p) {
				all = false
				break
			}
		}
		if all {
			lo = mid
		} else {
			hi = mid - 1
		}
	}
	return strs[0][:lo]
}

// Approach 6, trie: insert every string, then walk down from the root while a node has one child and no string ends there.
type trieNode struct {
	next  [26]*trieNode
	count int // number of non-nil children
	end   bool
}

func byTrie(strs []string) string {
	root := &trieNode{}
	for _, s := range strs {
		node := root
		for i := 0; i < len(s); i++ {
			c := s[i] - 'a'
			if node.next[c] == nil {
				node.next[c] = &trieNode{}
				node.count++
			}
			node = node.next[c]
		}
		node.end = true
	}
	var out []byte
	node := root
	for !node.end && node.count == 1 {
		for c, child := range node.next {
			if child != nil {
				out = append(out, byte('a'+c))
				node = child
				break
			}
		}
	}
	return string(out)
}
```

```java
// Approach 1, horizontal scanning: keep the length k of the common prefix and shrink k string by string.
static String horizontal(String[] strs) {
    String first = strs[0];
    int k = first.length();
    for (int j = 1; j < strs.length && k > 0; j++) {
        String s = strs[j];
        int i = 0;
        while (i < k && i < s.length() && s.charAt(i) == first.charAt(i)) i++;
        k = i;
    }
    return first.substring(0, k);
}

// Approach 2, vertical scanning: walk column i by column, compare column i of every string, stop at the first mismatch.
static String vertical(String[] strs) {
    String first = strs[0];
    for (int i = 0; i < first.length(); i++) {
        char c = first.charAt(i);
        for (int j = 1; j < strs.length; j++) {
            // i == length(): string j has run out, and charAt(i) would throw StringIndexOutOfBoundsException.
            if (i == strs[j].length() || strs[j].charAt(i) != c) return first.substring(0, i);
        }
    }
    return first;
}

static String commonOfTwo(String a, String b) {
    int i = 0;
    while (i < a.length() && i < b.length() && a.charAt(i) == b.charAt(i)) i++;
    return a.substring(0, i);
}

// Approach 3, sorting: after a lexicographic sort, the first and last strings differ the most.
static String bySorting(String[] strs) {
    String[] sorted = strs.clone(); // sort a copy, leave the input alone
    Arrays.sort(sorted);
    return commonOfTwo(sorted[0], sorted[sorted.length - 1]);
}

// Approach 4, divide and conquer: the common prefix of a range = the common prefix of its two halves.
static String divideConquer(String[] strs, int lo, int hi) {
    if (lo == hi) return strs[lo];
    int mid = (lo + hi) >>> 1;
    return commonOfTwo(divideConquer(strs, lo, mid), divideConquer(strs, mid + 1, hi));
}

// Approach 5, binary search on the length L: "every string shares its first L characters" holds up to a point, then fails for good.
static String binarySearch(String[] strs) {
    int hi = Integer.MAX_VALUE;
    for (String s : strs) hi = Math.min(hi, s.length()); // length of the shortest string
    int lo = 0; // the answer always lies in [lo, hi]
    while (lo < hi) {
        int mid = (lo + hi + 1) >>> 1;
        boolean all = true;
        // regionMatches compares in place, without building a new string like substring does.
        for (String s : strs) {
            if (!s.regionMatches(0, strs[0], 0, mid)) { all = false; break; }
        }
        if (all) lo = mid; else hi = mid - 1;
    }
    return strs[0].substring(0, lo);
}

// Approach 6, trie: insert every string, then walk down from the root while a node has one child and no string ends there.
static class TrieNode {
    TrieNode[] next = new TrieNode[26];
    int count; // number of non-null children
    boolean end;
}

static String byTrie(String[] strs) {
    TrieNode root = new TrieNode();
    for (String s : strs) {
        TrieNode node = root;
        for (int i = 0; i < s.length(); i++) {
            int c = s.charAt(i) - 'a';
            if (node.next[c] == null) { node.next[c] = new TrieNode(); node.count++; }
            node = node.next[c];
        }
        node.end = true;
    }
    StringBuilder out = new StringBuilder();
    TrieNode node = root;
    while (!node.end && node.count == 1) {
        for (int c = 0; c < 26; c++) {
            if (node.next[c] != null) { out.append((char) ('a' + c)); node = node.next[c]; break; }
        }
    }
    return out.toString();
}
```

```js
// Approach 1, horizontal scanning: keep the length k of the common prefix and shrink k string by string.
function horizontal(strs) {
  const first = strs[0];
  let k = first.length;
  for (let j = 1; j < strs.length && k > 0; j++) {
    const s = strs[j];
    let i = 0;
    while (i < k && i < s.length && s[i] === first[i]) i++;
    k = i;
  }
  return first.slice(0, k);
}

// Approach 2, vertical scanning: walk column i by column, compare column i of every string, stop at the first mismatch.
function vertical(strs) {
  const first = strs[0];
  for (let i = 0; i < first.length; i++) {
    const c = first[i];
    for (let j = 1; j < strs.length; j++) {
      // i === length: string j has run out, do not read past its end.
      if (i === strs[j].length || strs[j][i] !== c) return first.slice(0, i);
    }
  }
  return first;
}

function commonOfTwo(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return a.slice(0, i);
}

// Approach 3, sorting: after a lexicographic sort, the first and last strings differ the most.
function bySorting(strs) {
  const sorted = [...strs].sort(); // sort() compares UTF-16 code units by default
  return commonOfTwo(sorted[0], sorted[sorted.length - 1]);
}

// Approach 4, divide and conquer: the common prefix of a range = the common prefix of its two halves.
function divideConquer(strs, lo = 0, hi = strs.length - 1) {
  if (lo === hi) return strs[lo];
  const mid = (lo + hi) >> 1;
  return commonOfTwo(divideConquer(strs, lo, mid), divideConquer(strs, mid + 1, hi));
}

// Approach 5, binary search on the length L: "every string shares its first L characters" holds up to a point, then fails for good.
function allSharePrefix(strs, len) {
  const first = strs[0];
  for (const s of strs) {
    for (let i = 0; i < len; i++) if (s[i] !== first[i]) return false;
  }
  return true;
}

function binarySearch(strs) {
  let hi = Infinity;
  for (const s of strs) hi = Math.min(hi, s.length); // length of the shortest string
  let lo = 0; // the answer always lies in [lo, hi]
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (allSharePrefix(strs, mid)) lo = mid;
    else hi = mid - 1;
  }
  return strs[0].slice(0, lo);
}

// Approach 6, trie: insert every string, then walk down from the root while a node has one child and no string ends there.
function byTrie(strs) {
  const root = { next: new Map(), end: false };
  for (const s of strs) {
    let node = root;
    for (const c of s) {
      let child = node.next.get(c);
      if (!child) {
        child = { next: new Map(), end: false };
        node.next.set(c, child);
      }
      node = child;
    }
    node.end = true;
  }
  let out = "";
  let node = root;
  while (!node.end && node.next.size === 1) {
    const [c, child] = node.next.entries().next().value;
    out += c;
    node = child;
  }
  return out;
}
```

```php
// Approach 1, horizontal scanning: keep the length k of the common prefix and shrink k string by string.
function horizontal(array $strs): string {
    $first = $strs[0];
    $k = strlen($first);
    for ($j = 1; $j < count($strs) && $k > 0; $j++) {
        $s = $strs[$j];
        $i = 0;
        while ($i < $k && $i < strlen($s) && $s[$i] === $first[$i]) $i++;
        $k = $i;
    }
    return substr($first, 0, $k);
}

// Approach 2, vertical scanning: walk column i by column, compare column i of every string, stop at the first mismatch.
function vertical(array $strs): string {
    $first = $strs[0];
    $n = strlen($first);
    for ($i = 0; $i < $n; $i++) {
        for ($j = 1; $j < count($strs); $j++) {
            // $i === strlen: string j has run out; reading $s[$i] then only gives a warning and an empty string.
            if ($i === strlen($strs[$j]) || $strs[$j][$i] !== $first[$i]) return substr($first, 0, $i);
        }
    }
    return $first;
}

function commonOfTwo(string $a, string $b): string {
    $i = 0;
    $n = min(strlen($a), strlen($b));
    while ($i < $n && $a[$i] === $b[$i]) $i++;
    return substr($a, 0, $i);
}

// Approach 3, sorting: after a lexicographic sort, the first and last strings differ the most.
function bySorting(array $strs): string {
    sort($strs, SORT_STRING); // PHP arrays are passed by value: this is a copy. SORT_STRING keeps "10" from being compared as a number
    return commonOfTwo($strs[0], $strs[count($strs) - 1]);
}

// Approach 4, divide and conquer: the common prefix of a range = the common prefix of its two halves.
function divideConquer(array $strs, int $lo, int $hi): string {
    if ($lo === $hi) return $strs[$lo];
    $mid = intdiv($lo + $hi, 2);
    return commonOfTwo(divideConquer($strs, $lo, $mid), divideConquer($strs, $mid + 1, $hi));
}

// Approach 5, binary search on the length L: "every string shares its first L characters" holds up to a point, then fails for good.
function binarySearch(array $strs): string {
    $hi = min(array_map('strlen', $strs)); // length of the shortest string
    $lo = 0; // the answer always lies in [lo, hi]
    while ($lo < $hi) {
        $mid = intdiv($lo + $hi + 1, 2);
        $all = true;
        foreach ($strs as $s) {
            // strncmp compares the first mid bytes without building a substring
            if (strncmp($s, $strs[0], $mid) !== 0) { $all = false; break; }
        }
        if ($all) $lo = $mid; else $hi = $mid - 1;
    }
    return substr($strs[0], 0, $lo);
}

// Approach 6, trie: insert every string, then walk down from the root while a node has one child and no string ends there.
// A node is an array [character => child index]; $end[node] = true if a string ends there.
function byTrie(array $strs): string {
    $next = [[]];
    $end = [false];
    foreach ($strs as $s) {
        $node = 0;
        for ($i = 0; $i < strlen($s); $i++) {
            $c = $s[$i];
            if (!isset($next[$node][$c])) {
                $next[] = [];
                $end[] = false;
                $next[$node][$c] = count($next) - 1;
            }
            $node = $next[$node][$c];
        }
        $end[$node] = true;
    }
    $out = '';
    $node = 0;
    while (!$end[$node] && count($next[$node]) === 1) {
        $c = array_key_first($next[$node]);
        $out .= $c;
        $node = $next[$node][$c];
    }
    return $out;
}
```

```rust
// Approach 1, horizontal scanning: keep the length k of the common prefix and shrink k string by string.
fn horizontal(strs: &[String]) -> String {
    let first = strs[0].as_bytes();
    let mut k = first.len();
    for s in &strs[1..] {
        let s = s.as_bytes();
        let mut i = 0;
        while i < k && i < s.len() && s[i] == first[i] {
            i += 1;
        }
        k = i;
    }
    strs[0][..k].to_string() // slicing by byte: safe because the input is ASCII letters only
}

// Approach 2, vertical scanning: walk column i by column, compare column i of every string, stop at the first mismatch.
fn vertical(strs: &[String]) -> String {
    let first = strs[0].as_bytes();
    for i in 0..first.len() {
        for s in &strs[1..] {
            // s.get(i) returns None when the string has run out, instead of panicking like s[i].
            if s.as_bytes().get(i) != Some(&first[i]) {
                return strs[0][..i].to_string();
            }
        }
    }
    strs[0].clone()
}

fn common_of_two(a: &str, b: &str) -> String {
    let n = a.bytes().zip(b.bytes()).take_while(|(x, y)| x == y).count();
    a[..n].to_string()
}

// Approach 3, sorting: after a lexicographic sort, the first and last strings differ the most.
fn by_sorting(strs: &[String]) -> String {
    let mut sorted: Vec<&String> = strs.iter().collect(); // sort references, do not copy the strings
    sorted.sort();
    common_of_two(sorted[0], sorted[sorted.len() - 1])
}

// Approach 4, divide and conquer: the common prefix of a range = the common prefix of its two halves.
fn divide_conquer(strs: &[String]) -> String {
    if strs.len() == 1 {
        return strs[0].clone();
    }
    let (left, right) = strs.split_at(strs.len() / 2);
    common_of_two(&divide_conquer(left), &divide_conquer(right))
}

// Approach 5, binary search on the length L: "every string shares its first L characters" holds up to a point, then fails for good.
fn binary_search(strs: &[String]) -> String {
    let mut hi = strs.iter().map(|s| s.len()).min().unwrap(); // length of the shortest string
    let mut lo = 0; // the answer always lies in [lo, hi]
    while lo < hi {
        let mid = (lo + hi + 1) / 2;
        let p = &strs[0].as_bytes()[..mid];
        if strs.iter().all(|s| s.as_bytes().starts_with(p)) {
            lo = mid;
        } else {
            hi = mid - 1;
        }
    }
    strs[0][..lo].to_string()
}

// Approach 6, trie: insert every string, then walk down from the root while a node has one child and no string ends there.
// Nodes live in one Vec; a child is an index into it, 0 means none (node 0 is the root).
struct Trie {
    next: Vec<[usize; 26]>,
    count: Vec<usize>,
    end: Vec<bool>,
}

fn by_trie(strs: &[String]) -> String {
    let mut t = Trie { next: vec![[0; 26]], count: vec![0], end: vec![false] };
    for s in strs {
        let mut node = 0;
        for b in s.bytes() {
            let c = (b - b'a') as usize;
            if t.next[node][c] == 0 {
                t.next.push([0; 26]);
                t.count.push(0);
                t.end.push(false);
                t.next[node][c] = t.next.len() - 1;
                t.count[node] += 1;
            }
            node = t.next[node][c];
        }
        t.end[node] = true;
    }
    let mut out = String::new();
    let mut node = 0;
    while !t.end[node] && t.count[node] == 1 {
        let c = t.next[node].iter().position(|&x| x != 0).unwrap();
        out.push((b'a' + c as u8) as char);
        node = t.next[node][c];
    }
    out
}
```

The program prints in Vietnamese: the two timing lines (one per data set, then each approach and its milliseconds), and finally the case count, 20 of 20 correct.

```text
$ node solution.ts
19 999 chuỗi giống hệt, chuỗi cuối khác ở ký tự đầu: quét ngang 47.2 ms; quét dọc 0.2 ms; sắp xếp 1.6 ms; chia để trị 46.0 ms; tìm nhị phân 46.9 ms
20 000 chuỗi chung "ab", phần sau ngẫu nhiên: quét ngang 0.3 ms; quét dọc 0.2 ms; sắp xếp 6.7 ms; chia để trị 0.4 ms; tìm nhị phân 0.7 ms
20/20 ca đúng
```

The JavaScript version prints the same three lines (the milliseconds change from run to run). Python, Go, Java, PHP and Rust do not time anything and only print the 20/20 line.

## Misconceptions and common traps

- **Reading past the end of a shorter string.** With `["prefix", "pre", "prepare"]`, vertical scanning without the "has this string run out?" check asks for character 3 of `"pre"`. I tried that broken version: Java throws `StringIndexOutOfBoundsException`, Python raises `IndexError`, Go and Rust panic. JavaScript returns `undefined`, which differs from `"f"`, so it still gets `"pre"`; PHP prints an "Uninitialized string offset" warning and also gets `"pre"`. Those two are right by luck; do not rely on it.
- **Forgetting the empty string.** `["", "abc"]` must return `""`. Horizontal and vertical scanning handle it because their loops never run; the trie has to mark "a string ends at the root", or it walks down the branch of `"abc"`.
- **A list with one string.** The answer is that string. The sorting version is still right because the first and last strings are the same; the binary search version must take hi = the length of the shortest string, not 0.
- **Thinking sorting is the fastest.** It costs O(m · n log n) and copies the list. `min` and `max` are enough, and vertical scanning is better still.
- **"The i-th character" differs between languages.** `s[i]` in JavaScript and `charAt(i)` in Java are one UTF-16 code unit; `s[i]` in Go and `as_bytes()[i]` in Rust are one UTF-8 byte; `s[i]` in Python is one code point; PHP's `$s[$i]` is one byte. The problem only has lowercase English letters, so all of them agree. With `"é"` or an emoji, cutting by byte can split a character: Rust panics when `&s[..k]` is not on a character boundary.
- **Go: `strings.HasPrefix` in a shrinking loop.** Calling `HasPrefix(s, prefix)` and dropping one byte from `prefix` each time is O(m²) for a single string. Slicing a string in Go copies no data, so the cost is in the repeated comparisons, not in memory.
- **Java: `substring` copies.** Since Java 7u6, `substring` builds a new character array instead of sharing the original string's. Calling `substring` on every try of the binary search copies another O(L) each time; my version uses `regionMatches` to compare in place.
- **PHP: `sort` compares numeric strings as numbers by default.** With strings that look like numbers, `"10"` and `"9"` are compared by value. The problem has only letters, so it does not matter here, but pass `SORT_STRING` to be safe. `strncmp($a, $b, $len)` compares the first `$len` bytes without building a substring.
- **Python: `os.path.commonprefix` already exists.** It compares character by character, not by path component, so `commonprefix(["/usr/lib", "/usr/local"])` gives `"/usr/l"`. It works for this problem, but for a path prefix use `os.path.commonpath`.

## Self-check questions

> [!question]- For `["carpet", "carton", "card"]`, at which column does vertical scanning stop, and what does it return?
> Columns 0 to 2 are all `c`, `a`, `r`. In column 3, "carpet" has `p` and "carton" has `t`, so it stops at once and returns `"car"`. The loop never needs to look at "card".

> [!question]- Why does horizontal scanning slow down badly when the odd string is last, while vertical scanning does not?
> Horizontal scanning only shrinks k when it meets the odd string; before that, every identical string is compared over all k characters. Vertical scanning looks at every string in column 0 first, so it meets the last string in the very first column and stops after n comparisons.

> [!question]- Why is it enough, after sorting, to compare the first and last strings?
> Let P be the common prefix of the first and last strings. Every string between them in lexicographic order must also start with P, because a string that left P at some position would sort before the first string or after the last one. Conversely, the common prefix of the whole list cannot be longer than P, since it has to be a prefix of both of those strings.

> [!question]- You drop the "string has run out" check from vertical scanning, run it in JavaScript, and every case passes. Is the code safe?
> No. JavaScript returns `undefined` when reading past the end of a string, and `undefined` differs from every character, so it happens to come out right. The same algorithm in Java, Python, Go or Rust crashes. The intent "this string has run out" has to be written down.

> [!question]- When is a trie worth building instead of scanning vertically?
> When the same set of strings is queried many times, for example adding a string and asking for the common prefix again, or asking for the common prefix of the set with each query string. For a single question, the trie costs O(S) memory and reads no less than vertical scanning.

## References

- [LeetCode 14: Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix/)
- [CPython `Lib/genericpath.py`](https://github.com/python/cpython/blob/main/Lib/genericpath.py): `commonprefix` uses `min` and `max`, then compares those two strings.
- [Java SE 21: `String.regionMatches`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#regionMatches(int,java.lang.String,int,int))
- [The Go Programming Language Specification: String types](https://go.dev/ref/spec#String_types): indexing a string yields a byte.
- [Rust std: `slice::get`](https://doc.rust-lang.org/std/primitive.slice.html#method.get)
- [PHP manual: `strncmp`](https://www.php.net/manual/en/function.strncmp.php) and [`sort`](https://www.php.net/manual/en/function.sort.php) (the `SORT_STRING` flag)
