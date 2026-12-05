---
title: "Word Break II"
description: "List every way to put spaces into a run-together string so each word is in the dictionary, and cut dead branches before stepping into them."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, backtracking, string]
type: problem
level: advanced
draft: false
lc: 140
lang: en
sources:
  - https://leetcode.com/problems/word-break-ii/
  - https://leetcode.com/problems/word-break/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/Algorithms-JeffE.pdf
---

> [!tldr] Quick read
> - [[en/problems/word-break|Word Break]] asks whether a split exists. This problem wants **all** the sentences, so the answer can be exponentially long, and no approach can run faster than writing the answer out.
> - Plain [[en/concepts/backtracking|backtracking]] puts a space after each matching word, goes on, then takes it back. It is correct, but it can walk a huge number of branches where none reaches the end: with 19 `a`s followed by a `b`, it makes 521,984 calls to return an empty list.
> - Precompute `canFinish[i]` (can the part from i to the end be split completely?), then step only onto boundaries that still have a way through. Every branch taken then ends in at least one sentence, so the work is proportional to the answer.
> - A memoized DFS stores the list of sentences for each boundary and reuses it when several paths meet. Be careful to tell "not computed yet" from "computed as an empty list".

> [!info] Context
> LeetCode 140 (Hard) belongs to [[en/posts/2026-11-27-neetcode-word-break-lis|station DP-04: Word Break and Increasing Subsequences]] on the **NeetCode Dynamic Programming line**. That station keeps one flag per boundary to answer yes or no. Here I still use that flag, but as a gatekeeper for a search that lists the answers. You only need strings, sets and recursion.

> [!abstract]- Quick glossary for this post (click to open)
> - **Boundary i** is the position right before character i; boundary 0 is the start of the string and boundary n is its end.
> - `s[i:j]` is the piece that starts at boundary i and stops right before boundary j.
> - [[en/concepts/backtracking|Backtracking]]: make one choice, go on, then undo it to try another.
> - [[en/concepts/prefix-reachability|Prefix Reachability]]: knowing whether a boundary can be reached. Here I use the reverse version: can the end be reached from boundary i?
> - [[en/concepts/memoized-dfs|Memoized DFS]]: recursion that stores the result for each boundary so the next visit reads it at once.
> - **Output-sensitive cost**: a cost stated in terms of the answer's size too, because the answer has to be written out.

## Picture it first: reading a sign with no spaces

I have a sign written with no spaces, say `icecream`, and a dictionary. My job is to write down every way to read the sign as dictionary words: `ice cream`, `icecream`, `i ce cream`. I pencil in a space, read on, and if I get stuck I erase it and try somewhere else. A careful reader first walks from the end of the sign back to the start and marks every spot from which the rest "reads through to the end", so they never put the pencil down somewhere hopeless.

| Everyday life | Concept |
|---|---|
| The sign with no spaces | the string `s` |
| The dictionary | the set `words` |
| Pencil in a space after a dictionary word | pick the word `s[start:end]` and go on from boundary `end` |
| Erase the space just added | backtrack: `picked.pop()` |
| Dots marked in advance where the rest reads through | `canFinish[i]` |
| Writing down every reading of the tail from one spot | memoizing the list of sentences per boundary |

```mermaid
flowchart TB
  R["boundary 0: icecream"]
  A["i, left: cecream"]
  B["ice, left: cream"]
  C["icecream: done"]
  A2["ce, left: cream"]
  A3["cream: done"]
  B2["cream: done"]
  R --> A
  R --> B
  R --> C
  A --> A2 --> A3
  B --> B2
```

The three leaves are the three sentences. The piece `cream` is read twice, along two different paths: that is where memoization can help.

## The problem: not yes or no, but all of them

Given a string `s` of 1 to 20 lowercase letters and a dictionary of 1 to 1,000 distinct words, each 1 to 10 letters long, return every sentence you can make by inserting spaces into `s` so that each word is in the dictionary. A word may be reused, and the sentences may come in any order. The problem guarantees that the total length of the answer is at most 10⁵ characters. Original problem: [LeetCode 140](https://leetcode.com/problems/word-break-ii/).

My own example: `s = "sunrise"` with the dictionary `[sun, sunr, rise, sunrise]` gives `["sun rise", "sunrise"]`. The `sunr` branch gets stuck because `ise` is not a word. With `s = "bookx"` and `[book, boo, k]`, no sentence exists, because no word ends in `x`.

I used to think I could take the Word Break table and "trace back". It turns out that tracing back **every** path is exactly listing, and the number of sentences can be huge: a string of 20 `a`s with the dictionary `a` through `aaaaaaaaaa` has more than half a million splits. That is why the problem caps the answer size, and why every solution costs at least as much as writing the answer out.

## How it works

### Approach 1: plain backtracking

From boundary `start`, try every `end > start`. If `s[start:end]` is in the dictionary, push that word onto `picked`, recurse from `end`, then pop it. At boundary n, join `picked` with spaces and record one sentence.

This is correct because each sentence matches exactly one sequence of choices. Its weakness is that it cannot tell in advance which branch is dead. With `s = "aaaaaaaaaaaaaaaaaaab"` (19 `a`s then `b`) and the dictionary `a` through `aaaaaaaaaa`, every way of splitting the 19 `a`s is tried, and every branch dies at the `b`. The TypeScript version counts 521,984 calls to return `[]`. The worst case is O(2ⁿ · n) time for a string of length n.

### Approach 2: precompute which boundaries still have a way through, then backtrack

Let `canFinish[i]` mean "can `s[i:]` be split completely?". Set `canFinish[n] = true`, then scan i from n − 1 down to 0: `canFinish[i]` is true if some `end` has `s[i:end]` in the dictionary and `canFinish[end]` true. This is the Word Break table run backwards, costing O(n · L) dictionary lookups where L is the longest word length (each lookup hashes a string of length at most L).

While backtracking, I step onto `end` only when `canFinish[end]` is true. The invariant: **every call `go(start)` has `canFinish[start]` true**, so at least one sentence always remains from there. Every node of the search tree therefore lies on the path of at least one real sentence. With K sentences, the tree has at most K · n nodes, and each node tries at most L cut points. The total is O(n · L²) for the table plus O(K · n · L²) for the search, that is, proportional to the answer's size. On the 19-`a`s-then-`b` example, `canFinish[0]` is false, so the function returns `[]` at once without a single recursive call.

```mermaid
flowchart TB
  P["scan backwards: compute canFinish"]
  Q["canFinish[0] false?<br/>return an empty list"]
  D["backtrack from boundary 0"]
  E["only try end with canFinish[end]<br/>and s[start:end] a word"]
  F["at boundary n: record a sentence"]
  P --> Q
  Q -- "no" --> D --> E --> F
```

### Approach 3: memoized DFS that returns lists of sentences

Define `tail(start)` as the list of all sentences for `s[start:]`. `tail(n) = [""]` (one empty sentence, which is quite different from "no sentence at all"). For each word `s[start:end]`, put that word in front of each sentence in `tail(end)`. Store the result in `memo[start]`.

When several paths reach the same boundary, like the two paths to `cream` above, that boundary's list is built only once. A dead branch is also discovered only once: in the 19-`a`s-then-`b` example, each boundary is computed once and comes out `[]`. In exchange, this approach keeps the sentence list of every visited boundary in memory, and joining strings still costs as much as the answer.

| Approach | Dead branches | Time | Memory besides the output |
|---|---|---|---|
| Plain backtracking | walked to the end before noticed | O(2ⁿ · n) worst case | O(n) stack |
| Check first, then backtrack | never stepped into | O(n · L² + K · n · L²) | O(n) |
| Memoized DFS | each boundary computed once | follows the list sizes | the sentence lists of every boundary |

### Measured on a string with no sentence

```text
plain backtracking: 521984 calls, 21.2 ms
backtracking with the check first: 0 calls, 0.0 ms
memoized: 0.0 ms
```

*(Output labels translated; the files themselves print Vietnamese.)*

That is `node solution.ts --do` on Node 24, with `s` being 19 `a`s then `b` and the dictionary `a` through `aaaaaaaaaa`. Five runs gave 21–29 ms for plain backtracking. 21 ms sounds small, but the number of calls nearly doubles with every extra `a`, while the other two approaches barely change.

## Runnable example

[TypeScript](../code/neetcode-word-break-ii/solution.ts) · [Python](../code/neetcode-word-break-ii/solution.py) · [Go](../code/neetcode-word-break-ii/solution.go) · [Java](../code/neetcode-word-break-ii/solution.java) · [JavaScript](../code/neetcode-word-break-ii/solution.js) · [PHP](../code/neetcode-word-break-ii/solution.php) · [Rust](../code/neetcode-word-break-ii/solution.rs)

Each file runs all three approaches on six hand-written cases (with sentences, with none, one letter, the five sentences of `aaaa`, the 19-`a`s-then-`b` case) and one combined case of 300 random inputs, where the three approaches must return the same set of sentences. The sentences are sorted before comparing, because the problem allows any order. The TypeScript version has an extra `stats` parameter to count calls while measuring.

```ts
// Approach 1: plain backtracking, try every word at the start of what is left.
function wordBreakBacktrack(s: string, wordDict: string[], stats = { calls: 0 }): string[] {
  const words = new Set(wordDict)
  const sentences: string[] = []
  const picked: string[] = []
  const go = (start: number): void => {
    stats.calls++
    if (start === s.length) {
      sentences.push(picked.join(" "))
      return
    }
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      picked.push(word)
      go(end)
      picked.pop() // undo the choice before trying another word
    }
  }
  go(0)
  return sentences
}

// Approach 2: precompute which boundaries can still be cut through to the end, then only step onto those.
function wordBreakPruned(s: string, wordDict: string[], stats = { calls: 0 }): string[] {
  const words = new Set(wordDict)
  const maxLen = Math.max(...wordDict.map((w) => w.length))
  const n = s.length
  const canFinish: boolean[] = Array(n + 1).fill(false)
  canFinish[n] = true
  for (let i = n - 1; i >= 0; i--) {
    for (let end = i + 1; end <= Math.min(n, i + maxLen); end++) {
      if (canFinish[end] && words.has(s.slice(i, end))) {
        canFinish[i] = true
        break
      }
    }
  }
  const sentences: string[] = []
  const picked: string[] = []
  const go = (start: number): void => {
    stats.calls++
    if (start === n) {
      sentences.push(picked.join(" "))
      return
    }
    for (let end = start + 1; end <= Math.min(n, start + maxLen); end++) {
      if (!canFinish[end]) continue // this branch is certain to dead-end
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      picked.push(word)
      go(end)
      picked.pop()
    }
  }
  if (canFinish[0]) go(0)
  return sentences
}

// Approach 3: memoized DFS, each boundary returns every sentence for the rest.
function wordBreakMemo(s: string, wordDict: string[]): string[] {
  const words = new Set(wordDict)
  const memo = new Map<number, string[]>()
  const from = (start: number): string[] => {
    if (start === s.length) return [""]
    const saved = memo.get(start)
    if (saved !== undefined) return saved // [] is a stored answer too
    const result: string[] = []
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      for (const rest of from(end)) result.push(rest === "" ? word : `${word} ${rest}`)
    }
    memo.set(start, result)
    return result
  }
  return from(0)
}
```

```python
# Approach 1: plain backtracking, try every word at the start of what is left.
def word_break_backtrack(s: str, word_dict: list[str]) -> list[str]:
    words = set(word_dict)
    sentences: list[str] = []
    picked: list[str] = []

    def go(start: int) -> None:
        if start == len(s):
            sentences.append(" ".join(picked))
            return
        for end in range(start + 1, len(s) + 1):
            word = s[start:end]
            if word in words:
                picked.append(word)
                go(end)
                picked.pop()  # undo the choice before trying another word

    go(0)
    return sentences


# Approach 2: precompute which boundaries can still be cut through to the end, then only step onto those.
def word_break_pruned(s: str, word_dict: list[str]) -> list[str]:
    words = set(word_dict)
    max_len = max(len(w) for w in word_dict)
    n = len(s)
    can_finish = [False] * (n + 1)
    can_finish[n] = True
    for i in range(n - 1, -1, -1):
        for end in range(i + 1, min(n, i + max_len) + 1):
            if can_finish[end] and s[i:end] in words:
                can_finish[i] = True
                break
    sentences: list[str] = []
    picked: list[str] = []

    def go(start: int) -> None:
        if start == n:
            sentences.append(" ".join(picked))
            return
        for end in range(start + 1, min(n, start + max_len) + 1):
            if not can_finish[end]:
                continue  # this branch is certain to dead-end
            word = s[start:end]
            if word in words:
                picked.append(word)
                go(end)
                picked.pop()

    if can_finish[0]:
        go(0)
    return sentences


# Approach 3: memoized DFS, each boundary returns every sentence for the rest.
def word_break_memo(s: str, word_dict: list[str]) -> list[str]:
    words = set(word_dict)
    memo: dict[int, list[str]] = {}

    def tail(start: int) -> list[str]:
        if start == len(s):
            return [""]
        if start in memo:  # don't write `if memo.get(start)`: [] is falsy
            return memo[start]
        result: list[str] = []
        for end in range(start + 1, len(s) + 1):
            word = s[start:end]
            if word in words:
                for rest in tail(end):
                    result.append(word if rest == "" else f"{word} {rest}")
        memo[start] = result
        return result

    return tail(0)
```

```go
// Approach 1: plain backtracking, try every word at the start of what is left.
func wordBreakBacktrack(s string, wordDict []string) []string {
	words := map[string]bool{}
	for _, w := range wordDict {
		words[w] = true
	}
	sentences := []string{}
	picked := []string{}
	var goFrom func(start int)
	goFrom = func(start int) {
		if start == len(s) {
			sentences = append(sentences, strings.Join(picked, " "))
			return
		}
		for end := start + 1; end <= len(s); end++ {
			word := s[start:end]
			if !words[word] {
				continue
			}
			picked = append(picked, word)
			goFrom(end)
			picked = picked[:len(picked)-1] // undo the choice before trying another word
		}
	}
	goFrom(0)
	return sentences
}

// Approach 2: precompute which boundaries can still be cut through to the end, then only step onto those.
func wordBreakPruned(s string, wordDict []string) []string {
	words := map[string]bool{}
	maxLen := 0
	for _, w := range wordDict {
		words[w] = true
		maxLen = max(maxLen, len(w))
	}
	n := len(s)
	canFinish := make([]bool, n+1)
	canFinish[n] = true
	for i := n - 1; i >= 0; i-- {
		for end := i + 1; end <= min(n, i+maxLen); end++ {
			if canFinish[end] && words[s[i:end]] {
				canFinish[i] = true
				break
			}
		}
	}
	sentences := []string{}
	picked := []string{}
	var goFrom func(start int)
	goFrom = func(start int) {
		if start == n {
			sentences = append(sentences, strings.Join(picked, " "))
			return
		}
		for end := start + 1; end <= min(n, start+maxLen); end++ {
			if !canFinish[end] || !words[s[start:end]] {
				continue // this branch is certain to dead-end
			}
			picked = append(picked, s[start:end])
			goFrom(end)
			picked = picked[:len(picked)-1]
		}
	}
	if canFinish[0] {
		goFrom(0)
	}
	return sentences
}

// Approach 3: memoized DFS, each boundary returns every sentence for the rest.
func wordBreakMemo(s string, wordDict []string) []string {
	words := map[string]bool{}
	for _, w := range wordDict {
		words[w] = true
	}
	memo := map[int][]string{}
	var from func(start int) []string
	from = func(start int) []string {
		if start == len(s) {
			return []string{""}
		}
		if saved, seen := memo[start]; seen { // tell "not computed" from "computed as empty"
			return saved
		}
		result := []string{}
		for end := start + 1; end <= len(s); end++ {
			word := s[start:end]
			if !words[word] {
				continue
			}
			for _, rest := range from(end) {
				if rest == "" {
					result = append(result, word)
				} else {
					result = append(result, word+" "+rest)
				}
			}
		}
		memo[start] = result
		return result
	}
	return from(0)
}
```

```java
// Approach 1: plain backtracking, try every word at the start of what is left.
static List<String> wordBreakBacktrack(String s, List<String> wordDict) {
    Set<String> words = new HashSet<>(wordDict);
    List<String> sentences = new ArrayList<>();
    backtrack(s, 0, words, new ArrayDeque<>(), sentences);
    return sentences;
}

static void backtrack(String s, int start, Set<String> words, Deque<String> picked, List<String> out) {
    if (start == s.length()) {
        out.add(String.join(" ", picked));
        return;
    }
    for (int end = start + 1; end <= s.length(); end++) {
        String word = s.substring(start, end);
        if (!words.contains(word)) continue;
        picked.addLast(word);
        backtrack(s, end, words, picked, out);
        picked.removeLast(); // undo the choice before trying another word
    }
}

// Approach 2: precompute which boundaries can still be cut through to the end, then only step onto those.
static List<String> wordBreakPruned(String s, List<String> wordDict) {
    Set<String> words = new HashSet<>(wordDict);
    int maxLen = 0;
    for (String w : wordDict) maxLen = Math.max(maxLen, w.length());
    int n = s.length();
    boolean[] canFinish = new boolean[n + 1];
    canFinish[n] = true;
    for (int i = n - 1; i >= 0; i--) {
        for (int end = i + 1; end <= Math.min(n, i + maxLen); end++) {
            if (canFinish[end] && words.contains(s.substring(i, end))) {
                canFinish[i] = true;
                break;
            }
        }
    }
    List<String> sentences = new ArrayList<>();
    if (canFinish[0]) pruned(s, 0, maxLen, words, canFinish, new ArrayDeque<>(), sentences);
    return sentences;
}

static void pruned(String s, int start, int maxLen, Set<String> words, boolean[] canFinish,
                   Deque<String> picked, List<String> out) {
    if (start == s.length()) {
        out.add(String.join(" ", picked));
        return;
    }
    for (int end = start + 1; end <= Math.min(s.length(), start + maxLen); end++) {
        if (!canFinish[end]) continue; // this branch is certain to dead-end
        String word = s.substring(start, end);
        if (!words.contains(word)) continue;
        picked.addLast(word);
        pruned(s, end, maxLen, words, canFinish, picked, out);
        picked.removeLast();
    }
}

// Approach 3: memoized DFS, each boundary returns every sentence for the rest.
static List<String> wordBreakMemo(String s, List<String> wordDict) {
    return tail(s, 0, new HashSet<>(wordDict), new HashMap<>());
}

static List<String> tail(String s, int start, Set<String> words, Map<Integer, List<String>> memo) {
    if (start == s.length()) return List.of("");
    List<String> saved = memo.get(start);
    if (saved != null) return saved; // an empty list is still not null
    List<String> result = new ArrayList<>();
    for (int end = start + 1; end <= s.length(); end++) {
        String word = s.substring(start, end);
        if (!words.contains(word)) continue;
        for (String rest : tail(s, end, words, memo)) {
            result.add(rest.isEmpty() ? word : word + " " + rest);
        }
    }
    memo.put(start, result);
    return result;
}
```

```javascript
// Approach 1: plain backtracking, try every word at the start of what is left.
function wordBreakBacktrack(s, wordDict) {
  const words = new Set(wordDict)
  const sentences = []
  const picked = []
  const go = (start) => {
    if (start === s.length) {
      sentences.push(picked.join(" "))
      return
    }
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      picked.push(word)
      go(end)
      picked.pop() // undo the choice before trying another word
    }
  }
  go(0)
  return sentences
}

// Approach 2: precompute which boundaries can still be cut through to the end, then only step onto those.
function wordBreakPruned(s, wordDict) {
  const words = new Set(wordDict)
  const maxLen = Math.max(...wordDict.map((w) => w.length))
  const n = s.length
  const canFinish = Array(n + 1).fill(false)
  canFinish[n] = true
  for (let i = n - 1; i >= 0; i--) {
    for (let end = i + 1; end <= Math.min(n, i + maxLen); end++) {
      if (canFinish[end] && words.has(s.slice(i, end))) {
        canFinish[i] = true
        break
      }
    }
  }
  const sentences = []
  const picked = []
  const go = (start) => {
    if (start === n) {
      sentences.push(picked.join(" "))
      return
    }
    for (let end = start + 1; end <= Math.min(n, start + maxLen); end++) {
      if (!canFinish[end]) continue // this branch is certain to dead-end
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      picked.push(word)
      go(end)
      picked.pop()
    }
  }
  if (canFinish[0]) go(0)
  return sentences
}

// Approach 3: memoized DFS, each boundary returns every sentence for the rest.
function wordBreakMemo(s, wordDict) {
  const words = new Set(wordDict)
  const memo = new Map()
  const from = (start) => {
    if (start === s.length) return [""]
    if (memo.has(start)) return memo.get(start) // [] is a stored answer too
    const result = []
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end)
      if (!words.has(word)) continue
      for (const rest of from(end)) result.push(rest === "" ? word : `${word} ${rest}`)
    }
    memo.set(start, result)
    return result
  }
  return from(0)
}
```

```php
// Approach 1: plain backtracking, try every word at the start of what is left.
function wordBreakBacktrack(string $s, array $wordDict): array
{
    $words = array_fill_keys($wordDict, true);
    $sentences = [];
    $picked = [];
    $go = function (int $start) use (&$go, $s, $words, &$sentences, &$picked): void {
        if ($start === strlen($s)) {
            $sentences[] = implode(' ', $picked);
            return;
        }
        for ($end = $start + 1; $end <= strlen($s); $end++) {
            $word = substr($s, $start, $end - $start);
            if (!isset($words[$word])) continue;
            $picked[] = $word;
            $go($end);
            array_pop($picked); // undo the choice before trying another word
        }
    };
    $go(0);
    return $sentences;
}

// Approach 2: precompute which boundaries can still be cut through to the end, then only step onto those.
function wordBreakPruned(string $s, array $wordDict): array
{
    $words = array_fill_keys($wordDict, true);
    $maxLen = max(array_map('strlen', $wordDict));
    $n = strlen($s);
    $canFinish = array_fill(0, $n + 1, false);
    $canFinish[$n] = true;
    for ($i = $n - 1; $i >= 0; $i--) {
        for ($end = $i + 1; $end <= min($n, $i + $maxLen); $end++) {
            if ($canFinish[$end] && isset($words[substr($s, $i, $end - $i)])) {
                $canFinish[$i] = true;
                break;
            }
        }
    }
    $sentences = [];
    $picked = [];
    $go = function (int $start) use (&$go, $s, $n, $maxLen, $words, $canFinish, &$sentences, &$picked): void {
        if ($start === $n) {
            $sentences[] = implode(' ', $picked);
            return;
        }
        for ($end = $start + 1; $end <= min($n, $start + $maxLen); $end++) {
            if (!$canFinish[$end]) continue; // this branch is certain to dead-end
            $word = substr($s, $start, $end - $start);
            if (!isset($words[$word])) continue;
            $picked[] = $word;
            $go($end);
            array_pop($picked);
        }
    };
    if ($canFinish[0]) $go(0);
    return $sentences;
}

// Approach 3: memoized DFS, each boundary returns every sentence for the rest.
function wordBreakMemo(string $s, array $wordDict): array
{
    $words = array_fill_keys($wordDict, true);
    $memo = [];
    $from = function (int $start) use (&$from, $s, $words, &$memo): array {
        if ($start === strlen($s)) return [''];
        if (array_key_exists($start, $memo)) return $memo[$start]; // [] is a stored answer too
        $result = [];
        for ($end = $start + 1; $end <= strlen($s); $end++) {
            $word = substr($s, $start, $end - $start);
            if (!isset($words[$word])) continue;
            foreach ($from($end) as $rest) {
                $result[] = $rest === '' ? $word : "$word $rest";
            }
        }
        $memo[$start] = $result;
        return $result;
    };
    return $from(0);
}
```

```rust
// Approach 1: plain backtracking, try every word at the start of what is left.
fn word_break_backtrack(s: &str, word_dict: &[&str]) -> Vec<String> {
    fn go<'a>(s: &'a str, start: usize, words: &HashSet<&str>, picked: &mut Vec<&'a str>, out: &mut Vec<String>) {
        if start == s.len() {
            out.push(picked.join(" "));
            return;
        }
        for end in start + 1..=s.len() {
            let word = &s[start..end];
            if !words.contains(word) {
                continue;
            }
            picked.push(word);
            go(s, end, words, picked, out);
            picked.pop(); // undo the choice before trying another word
        }
    }
    let words: HashSet<&str> = word_dict.iter().copied().collect();
    let mut out = Vec::new();
    go(s, 0, &words, &mut Vec::new(), &mut out);
    out
}

// Approach 2: precompute which boundaries can still be cut through to the end, then only step onto those.
fn word_break_pruned(s: &str, word_dict: &[&str]) -> Vec<String> {
    let words: HashSet<&str> = word_dict.iter().copied().collect();
    let max_len = word_dict.iter().map(|w| w.len()).max().unwrap_or(0);
    let n = s.len();
    let mut can_finish = vec![false; n + 1];
    can_finish[n] = true;
    for i in (0..n).rev() {
        for end in i + 1..=n.min(i + max_len) {
            if can_finish[end] && words.contains(&s[i..end]) {
                can_finish[i] = true;
                break;
            }
        }
    }
    fn go<'a>(
        s: &'a str, start: usize, max_len: usize, words: &HashSet<&str>, can_finish: &[bool],
        picked: &mut Vec<&'a str>, out: &mut Vec<String>,
    ) {
        if start == s.len() {
            out.push(picked.join(" "));
            return;
        }
        for end in start + 1..=s.len().min(start + max_len) {
            if !can_finish[end] || !words.contains(&s[start..end]) {
                continue; // this branch is certain to dead-end
            }
            picked.push(&s[start..end]);
            go(s, end, max_len, words, can_finish, picked, out);
            picked.pop();
        }
    }
    let mut out = Vec::new();
    if can_finish[0] {
        go(s, 0, max_len, &words, &can_finish, &mut Vec::new(), &mut out);
    }
    out
}

// Approach 3: memoized DFS, each boundary returns every sentence for the rest.
fn word_break_memo(s: &str, word_dict: &[&str]) -> Vec<String> {
    fn tail(s: &str, start: usize, words: &HashSet<&str>, memo: &mut HashMap<usize, Vec<String>>) -> Vec<String> {
        if start == s.len() {
            return vec![String::new()];
        }
        if let Some(saved) = memo.get(&start) {
            return saved.clone(); // an empty Vec is a stored answer too
        }
        let mut result = Vec::new();
        for end in start + 1..=s.len() {
            let word = &s[start..end];
            if !words.contains(word) {
                continue;
            }
            for rest in tail(s, end, words, memo) {
                result.push(if rest.is_empty() { word.to_string() } else { format!("{word} {rest}") });
            }
        }
        memo.insert(start, result.clone());
        result
    }
    let words: HashSet<&str> = word_dict.iter().copied().collect();
    tail(s, 0, &words, &mut HashMap::new())
}
```

```text
7/7 cases passed
```

## Misconceptions and common traps

- **"Take the Word Break table and trace back one path."** One path gives one sentence. The problem needs every sentence, so it has to list them, and the cost can never be smaller than the answer.
- **"Memoization makes this polynomial."** Memoization avoids recomputing a boundary, but the sentence list at each boundary can still be exponentially long. What it guarantees is a cost proportional to the answer, not a polynomial in n.
- **Mixing up "not computed" with "computed as empty".** In Python, `if memo.get(start):` treats `[]` as missing, so a dead boundary is recomputed over and over. Use `if start in memo`. Go needs the form `saved, seen := memo[start]`; Java compares with `null`. In PHP, `empty($memo[$start])` repeats exactly the Python bug; `array_key_exists` is safe.
- **`tail(n)` returning `[]` instead of `[""]`.** Then every sentence disappears, because there is nothing to attach the last word to. A list holding one empty sentence means "reached the end, in exactly one way".
- **Forgetting to undo the choice.** Without `picked.pop()`, words from one branch leak into the next.
- **Trying every `end` up to the end of the string.** Correct but wasteful: the longest word is 10 letters, so `end ≤ start + L` is enough.
- **Go and Rust strings:** `s[start:end]` slices by byte. The problem has only lowercase ASCII letters, so this is safe; with accented letters you would have to slice by character.

## Self-check questions

> [!question]- Why does checking `canFinish` first make the cost proportional to the answer?
> Every call happens at a boundary where `canFinish` is true, so at least one sentence always remains from there. Every node of the search tree lies on the path of a real sentence, so the number of nodes cannot exceed the number of sentences times the string length.

> [!question]- In the 19-`a`s-then-`b` case, why is memoization fast too, even without the `canFinish` table?
> Each boundary is computed only once, and each comes out `[]`. There are about 20 boundaries and each tries at most 10 words, so it takes a few hundred steps instead of half a million calls.

> [!question]- What should `tail(n)` return, and why?
> `[""]`: one empty sentence. It says the end was reached in exactly one way, so the last word has something to attach to. Returning `[]` would wipe out every sentence.

> [!question]- What if you only need to count the sentences?
> Store a number instead of a list: `count[i] = Σ count[end]` over every word `s[i:end]`. The cost is then O(n · L) dictionary lookups, independent of the number of sentences.

## References

- [Word Break II (LeetCode 140)](https://leetcode.com/problems/word-break-ii/)
- [Word Break (LeetCode 139)](https://leetcode.com/problems/word-break/)
- [Jeff Erickson, *Algorithms*, chapters 2 (backtracking) and 3 (dynamic programming)](https://jeffe.cs.illinois.edu/teaching/algorithms/book/Algorithms-JeffE.pdf)
