---
title: "Array and String Scans: Longest Common Prefix and Concatenation of Array"
description: "Station 11 of the NeetCode Arrays and Strings line: work out which input slot each output slot comes from, and read strings column by column so you stop at the first mismatch."
date: 2026-12-11T18:00:00+07:00
tags: [algorithms, neetcode, arrays, strings]
type: learn
level: beginner
series: neetcode-arr
part: 11
draft: false
lang: en
sources:
  - https://leetcode.com/problems/longest-common-prefix/
  - https://leetcode.com/problems/concatenation-of-array/
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#charAt(int)
  - https://go.dev/ref/spec#String_types
  - https://docs.python.org/3/tutorial/datastructures.html#comparing-sequences-and-other-types
---

> [!tldr] Quick read
> - Pattern: scanning by index. Before writing the loop, I answer two questions: which input slot does each output slot take its value from, and how far do I have to read before I can stop.
> - The anchor, Longest Common Prefix: [[en/concepts/vertical-scanning|vertical scanning]]. Stack the strings as rows, read column by column from the left, and stop at the first column where a string has run out or holds a different character from the first string.
> - The reading order decides the number of comparisons. With 1000 strings of length 1000 where only the last one differs at the first character, vertical scanning makes 999 comparisons; [[en/concepts/horizontal-scanning|horizontal scanning]] (shrinking the prefix string by string) makes 998,001.
> - Concatenation of Array: [[en/concepts/index-mapping|index mapping]]. Output slots i and i + n both hold `nums[i]`, so [[en/concepts/preallocation|preallocate]] 2n slots and write them in one pass.
> - Both problems are O(total input size). The lesson is to write them so nothing is read or copied for nothing.

> [!info] Context
> Station 11, the last station of [[en/series/neetcode-arr|the NeetCode line: Arrays and Strings]]. The earlier stations used hashing, two pointers, stacks, and data structures I built myself; this one goes back to the most basic move: walking through arrays and strings by index. You only need `for` loops and how to get character i of a string; the other terms are in the glossary right below.

> [!abstract]- Quick glossary for this post (click to open)
> - **Index**: the position of a slot in an array or a character in a string, starting at 0.
> - **Prefix**: a piece at the start of a string. `"inter"` is a prefix of `"internet"`; the empty string is a prefix of every string.
> - **Longest common prefix**: the longest prefix that every string in the list starts with.
> - **S, total characters**: the lengths of all strings added up. An algorithm that has to read characters costs about S steps in the worst case.
> - **Allocate**: request memory for an array. A dynamic array such as a Python `list` or a JavaScript array **reallocates** (requests a bigger block and copies over) when it runs out of room.
> - **Lexicographic order**: comparing two strings the way a dictionary orders words: compare character by character from the left, and the first mismatch decides. See [[en/concepts/sort-then-scan|Sort Then Scan]].

## Picture it first: a teacher and the class list

A teacher has a list of n students and needs to copy it twice onto one sheet, for the morning and the afternoon session. The clumsy way is to copy onto a small sheet, run out of room, then take a bigger sheet and start over. The tidy way is to take a sheet already ruled with 2n lines: student i goes on line i and line i + n, done in one pass. The teacher also wants to know whether the whole class's ID codes share a common start. She writes the codes lined up, one per line, and reads column by column from the left. If everyone has the same letter in a column, she moves on; at the first column where someone has a different letter, or someone's code has ended, she stops.

| Everyday life | Concept |
|---|---|
| The list of n students | the array `nums` |
| A sheet already ruled with 2n lines | [[en/concepts/preallocation\|preallocating]] the output array |
| Student i written on line i and line i + n | [[en/concepts/index-mapping\|index mapping]]: `ans[i] = ans[i + n] = nums[i]` |
| Running out of room and copying to a bigger sheet | a dynamic array reallocating |
| ID codes lined up, one per line | strings stacked as rows, characters with the same index in one column |
| Reading column by column from the left | [[en/concepts/vertical-scanning\|vertical scanning]] |
| Stopping at the first column where someone differs or a code ends | early exit at the first mismatch |
| Taking the first code as a template, comparing it with each student in turn and crossing off the tail | [[en/concepts/horizontal-scanning\|horizontal scanning]] |

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 12, "rankSpacing": 30, "padding": 6}}}%%
flowchart TB
  A["c = 0"] --> B["first string has<br/>a character c?"]
  B -->|"no"| R1["return the whole<br/>first string"]
  B -->|"yes"| C["every other string has<br/>character c, equal to it?"]
  C -->|"one ended<br/>or differs"| R2["return the first<br/>c characters"]
  C -->|"all equal"| D["c = c + 1"]
  D --> B
```

Where the analogy stops: the teacher takes in a column at a glance, while the machine compares one pair of characters at a time. That is why the rest of this post counts comparisons, not columns.

## The problem: two "easy" problems that still invite extra reading

Longest Common Prefix gives a list of 1 to 200 strings, each 0 to 200 characters long and made only of lowercase English letters; return the longest common prefix, or the empty string if there is none. Concatenation of Array gives an array `nums` of length n (1 to 1000, values 1 to 1000) and asks for an array of length 2n that is `nums` followed by itself.

I used to think there was nothing to think about in these two: any loop gets the answer. Every loop does get the right answer, but not every reading order is equal. Take the first string as a template and compare it against each other string in full, and you may read almost the whole input only to find, at the very last string, that everything went wrong at the first character. Read by column and you hit the mismatch in column 0.

## How it works

### The anchor, Longest Common Prefix: vertical scanning

Call the first string the **reference string**. The common prefix cannot be longer than it, so I only need to walk through its columns c = 0, 1, 2…:

| Step | What it does | When it stops |
|---|---|---|
| 1 | take character c of the reference string | the reference string has run out: return all of it |
| 2 | for each other string: does it still have a character c? | one has run out: return the first c characters |
| 3 | is its character c equal to the reference's? | different: return the first c characters |
| 4 | every string is equal: move to column c + 1 | |

Step 2 is the one people forget. When the shortest string ends, the common prefix ends too, even if the other strings still match. With `["ab", "a"]`, column 1 of `"a"` does not exist, so the answer is `"a"`.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/neetcode-array-string-scans/column-scan.en.html" title="Vertical scanning of interview, internet, interval across six columns" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> Three strings, interview, internet, interval: the first five columns match, column 5 meets v and n so the scan stops at once, 11 comparisons in all, and column 5 of interval is never read.</span><a href="../diagrams/neetcode-array-string-scans/column-scan.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Counting the cost in S

Let n be the number of strings, m the length of the shortest one, and S the total number of characters. Vertical scanning stops at column m at the latest, and each column makes at most n − 1 comparisons, so it makes at most n · m comparisons, and n · m ≤ S. O(S) time is the worst case, when every string is identical; extra memory is O(1) apart from the result string.

[[en/concepts/horizontal-scanning|Horizontal scanning]] is also O(S) in the worst case: keep a candidate prefix, starting as the first string, then shrink it against the second string, the third… The difference is **when** it finds the mismatch. The code file builds 1000 strings of length 1000: the first 999 are identical and the last one differs at the first character. Then it counts how many times two characters are compared:

| Reading order | Character comparisons | Why |
|---|---|---|
| vertical scanning | 999 | column 0 compares the reference with the 999 others, the last one differs, stop |
| horizontal scanning | 998,001 | 998 strings equal the candidate prefix and cost 1000 comparisons each, then the last string adds 1 |

998,001 = 998 × 1000 + 1. The numbers are the same in all seven languages because they count operations rather than measure time. Reverse the input (the different string second) and horizontal scanning stops quickly too: no method wins on every input, but vertical scanning never reads past the column it needs.

### Other approaches, and when they are worth it

| Approach | Main idea | Cost |
|---|---|---|
| vertical scanning (anchor) | read by column, stop at the first mismatch | O(S) time, O(1) extra memory |
| horizontal scanning | shrink the prefix string by string | O(S) time, O(1) extra memory |
| [[en/concepts/sort-then-scan\|sort, then compare the two ends]] | after sorting in lexicographic order, the common prefix of the whole list is the common prefix of the smallest and the largest string | O(n log n) string comparisons, each up to O(m) |
| divide and conquer | common prefix of the left half, of the right half, then of the two results | O(S) time, O(m log n) memory for the recursion |
| binary search on the length | guess a length L, check that every string shares the first L characters | O(S log m) |
| [[en/concepts/trie\|trie]] | insert every string into the tree, walk down from the root while a node has one child | O(S) to build, more memory; worth it when the same set of strings is asked many times |

Why is comparing only the smallest and largest string enough? Every string sits between those two in lexicographic order, so if both ends start with a prefix p, every string in between starts with p too. It is neat, but it pays for a sort that vertical scanning does not need.

### Concatenation of Array: index mapping and preallocation

Instead of thinking "concatenate the array", I ask the reverse: where does output slot j get its value from? The answer is `nums[j % n]`, or, seen from the input: `nums[i]` goes to slots i and i + n. That is [[en/concepts/index-mapping|index mapping]]. Since I know the output is exactly 2n long, I [[en/concepts/preallocation|preallocate]] 2n slots and write them in one pass: n steps, two slots per step, O(n) time and memory equal to the output.

"Push onto the end of the array" (`push`, `append`) is O(n) in total too, because a dynamic array doubles its capacity whenever it fills up and [[en/concepts/amortized-o1|the cost spread over each push is still O(1)]]. Preallocating only removes those reallocations and copies, and states in the code that the size is known. Built-ins such as Python's `nums + nums` also know the size they need, so they allocate the result once and copy. Go's `append(nums, nums...)` also allocates only once when it runs out of room, but if `nums` still has enough capacity it writes straight into `nums`'s backing array; the [[en/problems/concatenation-of-array|Concatenation of Array]] page runs exactly this trap.

### The common template

```text
1. Write down: which input slot does output slot j come from?
   (ans[j] = nums[j % n]; character c of every string)
2. If the output size is known, allocate once.
3. Pick the reading order so the place that can fail is read first:
   by column, not string by string.
4. Stop as soon as the answer is certain:
   the first mismatch, or a string running out.
```

### Two problems, two questions about indices

| Problem | What differs |
|---|---|
| [[en/problems/longest-common-prefix\|Longest Common Prefix]] | The anchor. Read character c of every string before moving to column c + 1; stop when a string runs out or differs from the reference. O(S), no extra memory. |
| [[en/problems/concatenation-of-array\|Concatenation of Array]] | Nothing to stop early on: all 2n slots must be written. The lesson is the index mapping `ans[i] = ans[i + n] = nums[i]` and preallocating exactly 2n slots. |

## Runnable example

Each file solves both problems, then runs 26 cases. Ten hand-written cases cover three strings sharing `"inter"`, a single string, an empty string, the shortest string running out first, two strings that differ at the first character, and three arrays for problem 1929. Every problem 14 case runs vertical scanning, horizontal scanning, sort-then-compare-the-ends, and a brute-force version (try each length L) as the reference answer; all four must agree. Fifteen cases run random data: 10 rounds × 200 string lists over the alphabet {a, b} for problem 14, and 5 rounds × 200 arrays checked against the language's built-in concatenation for problem 1929. The last case checks the comparison count above.

Download [TypeScript](../code/neetcode-array-string-scans/station.ts), [Python](../code/neetcode-array-string-scans/station.py), [Go](../code/neetcode-array-string-scans/station.go), [Java](../code/neetcode-array-string-scans/station.java), [JavaScript](../code/neetcode-array-string-scans/station.js), [PHP](../code/neetcode-array-string-scans/station.php) or [Rust](../code/neetcode-array-string-scans/station.rs). The tabs show only the anchor; the `compares` counter is only there for the measurement, and removing it does not change the solution.

```ts
// 14. Longest Common Prefix (the anchor): vertical scanning, read every string column by column.
// Stop at the first column where a string has run out or holds a different character from the first string.
function longestCommonPrefix(strs: string[]): string {
  const first = strs[0];
  for (let c = 0; c < first.length; c++) {
    const ch = first[c];
    for (let i = 1; i < strs.length; i++) {
      if (c === strs[i].length) return first.slice(0, c); // string i has run out
      compares++;
      if (strs[i][c] !== ch) return first.slice(0, c); // first mismatch
    }
  }
  return first; // the first string is a prefix of every string
}
```

```py
# 14. Longest Common Prefix (the anchor): vertical scanning, read every string column by column.
# Stop at the first column where a string has run out or holds a different character from the first string.
def longest_common_prefix(strs: list[str]) -> str:
    global compares
    first = strs[0]
    for c, ch in enumerate(first):
        for s in strs[1:]:
            if c == len(s):
                return first[:c]  # this string has run out
```

```go
// 14. Longest Common Prefix (the anchor): vertical scanning, read every string column by column.
// Stop at the first column where a string has run out or holds a different character from the first string.
// A Go string is a sequence of bytes; the problem only has lowercase English letters, so each byte is one character.
func longestCommonPrefix(strs []string) string {
	first := strs[0]
	for c := 0; c < len(first); c++ {
		for _, s := range strs[1:] {
			if c == len(s) {
				return first[:c] // this string has run out
			}
			compares++
			if s[c] != first[c] {
				return first[:c] // first mismatch
			}
		}
	}
	return first // the first string is a prefix of every string
}
```

```java
// 14. Longest Common Prefix (the anchor): vertical scanning, read every string column by column.
// Stop at the first column where a string has run out or holds a different character from the first string.
static String longestCommonPrefix(String[] strs) {
    String first = strs[0];
    for (int c = 0; c < first.length(); c++) {
        char ch = first.charAt(c);
        for (int i = 1; i < strs.length; i++) {
            if (c == strs[i].length()) return first.substring(0, c); // string i has run out
            compares++;
            if (strs[i].charAt(c) != ch) return first.substring(0, c); // first mismatch
        }
    }
    return first; // the first string is a prefix of every string
}
```

```js
// 14. Longest Common Prefix (the anchor): vertical scanning, read every string column by column.
// Stop at the first column where a string has run out or holds a different character from the first string.
function longestCommonPrefix(strs) {
  const first = strs[0];
  for (let c = 0; c < first.length; c++) {
    const ch = first[c];
    for (let i = 1; i < strs.length; i++) {
      if (c === strs[i].length) return first.slice(0, c); // string i has run out
      compares++;
      if (strs[i][c] !== ch) return first.slice(0, c); // first mismatch
    }
  }
  return first; // the first string is a prefix of every string
}
```

```php
// 14. Longest Common Prefix (the anchor): vertical scanning, read every string column by column.
// Stop at the first column where a string has run out or holds a different character from the first string.
// A PHP string is a sequence of bytes; the problem only has lowercase English letters, so each byte is one character.
function longestCommonPrefix(array $strs): string
{
    global $compares;
    $first = $strs[0];
    $len = strlen($first);
    $n = count($strs);
    for ($c = 0; $c < $len; $c++) {
        for ($i = 1; $i < $n; $i++) {
            if ($c === strlen($strs[$i])) return substr($first, 0, $c); // string i has run out
            $compares++;
            if ($strs[$i][$c] !== $first[$c]) return substr($first, 0, $c); // first mismatch
        }
    }
    return $first; // the first string is a prefix of every string
}
```

```rs
// 14. Longest Common Prefix (the anchor): vertical scanning, read every string column by column.
// Stop at the first column where a string has run out or holds a different character from the first string.
// Compare by byte: the problem only has lowercase English letters, so each byte is one character.
fn longest_common_prefix(strs: &[String]) -> String {
    let first = strs[0].as_bytes();
    for c in 0..first.len() {
        for s in &strs[1..] {
            let s = s.as_bytes();
            if c == s.len() {
                return strs[0][..c].to_string(); // this string has run out
            }
            count_compare();
            if s[c] != first[c] {
                return strs[0][..c].to_string(); // first mismatch
            }
        }
    }
    strs[0].clone() // the first string is a prefix of every string
}
```

```text
$ node station.ts
1000 strings of length 1000, only the last one differs at the first character:
vertical scanning: 999 character comparisons
horizontal scanning: 998001 character comparisons
26/26 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

Python, Go, Java, JavaScript, PHP and Rust print exactly these four lines.

## Misconceptions and common traps

- **Forgetting strings shorter than the reference.** Loop over the first string's length and read `s[c]` from a shorter string: Python and Java throw an index error, Go and Rust panic, and JavaScript returns `undefined` and happens to give the right answer anyway. Check `c == len(s)` before reading.
- **"You have to sort to find the common prefix."** Sorting is one correct way, but it costs O(n log n) string comparisons; vertical scanning reads each column once and needs no sort. Also note: JavaScript's `sort()` compares UTF-16 code units, and PHP's `sort()` by default may compare two strings that look like numbers by their numeric value; the PHP version uses `SORT_STRING`.
- **"Character i" is not the same across languages.** JavaScript and Java index by UTF-16 code unit, Go, Rust and PHP by byte, and Python by code point. The problem only has lowercase English letters, so every way gives one character per slot; with accented Vietnamese or emoji, a prefix cut by byte can split a letter in half.
- **Slicing strings inside the loop.** Horizontal scanning that builds a new substring on every comparison spends extra memory and copying time. Keep the prefix length as an integer and slice once at the end, as the Rust version does.
- **Thinking that pushing elements one by one is O(n²).** A dynamic array doubles when it fills up, so the total is still O(n). Preallocation is faster by a constant factor; it does not change the complexity class.
- **Java: comparing strings with `==`.** `==` compares two references, not contents; use `equals`. The Java version compares characters with `charAt`, of type `char`, so `!=` is correct there.

## Self-check questions

> [!question]- Vertical scanning on `["carpet", "car", "cart"]`: what does it return, and how many comparisons does it make?
> Columns 0, 1 and 2 all match, 2 comparisons each. At column 3, `"car"` has run out, so the scan stops without another comparison. The answer is `"car"`, after 6 comparisons.

> [!question]- Why can the common prefix never be longer than the shortest string?
> The common prefix must be a prefix of every string, including the shortest one, and a prefix is never longer than the string that contains it. That is why vertical scanning stops at the column equal to the shortest string's length at the latest.

> [!question]- Concatenation of Array with n = 3: which output slots does `nums[2]` go to?
> Slot 2 and slot 2 + 3 = 5. The other way round, output slot j takes `nums[j % 3]`.

> [!question]- What input makes horizontal scanning read far more than vertical scanning?
> Almost every string is identical and long, and the different string sits at the end of the list. Horizontal scanning has to compare each identical string in full before it reaches it; vertical scanning meets the mismatch at the first column where that string deviates.

> [!question]- When would I pick a trie over vertical scanning?
> When the same set of strings is asked for its common prefix many times, or the set grows and shrinks over time. Building a trie costs O(S) once plus extra memory; for a single question, vertical scanning is cheaper.

## References

- LeetCode: [14. Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix/), [1929. Concatenation of Array](https://leetcode.com/problems/concatenation-of-array/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (list and grouping of problems)
- Java docs, [`String.charAt`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#charAt(int)): indices are UTF-16 code units
- Go spec, [String types](https://go.dev/ref/spec#String_types): a string is a sequence of bytes, and `s[i]` is byte i
- Python docs, [Comparing sequences](https://docs.python.org/3/tutorial/datastructures.html#comparing-sequences-and-other-types): strings compare in lexicographic order, element by element from the left
- PHP docs, [`sort`](https://www.php.net/manual/en/function.sort.php): the `SORT_STRING` flag
