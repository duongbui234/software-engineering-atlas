---
title: "Extra Characters in a String"
description: "Split a string into dictionary words so the fewest characters are left over, using dynamic programming over suffixes and a trie that lists the words starting at each position."
date: 2026-12-05
tags: [algorithms, neetcode, trie, dynamic-programming, string]
type: problem
level: intermediate
draft: false
lc: 2707
lang: en
sources:
  - https://leetcode.com/problems/extra-characters-in-a-string/
  - https://github.com/kevin-wayne/algs4/blob/master/src/main/java/edu/princeton/cs/algs4/TrieST.java
---

> [!tldr] Quick read
> - Let `dp[i]` be the fewest extra characters in the suffix `s[i..]`. Each position has only two kinds of choice: skip `s[i]` (one more extra), or match a word `s[i..j]` and jump to `j + 1`.
> - Greedy choices (always take the first word, or the longest) give wrong answers. Every word starting at `i` has to be compared, which makes this a [[en/concepts/dp-state|dynamic programming]] problem.
> - Looking up each substring in a [[en/concepts/hash-set|hash set]] costs O(n³), because cutting each substring costs O(n). Walking a [[en/concepts/trie|trie]] from `i` costs one step per character and stops as soon as an edge is missing.
> - Finding a word is not a reason to stop: `car` and `cart` can both be words, and the shorter one sometimes gives the better answer.

> [!info] Context
> LeetCode 2707 belongs to [[en/posts/2026-11-26-neetcode-trie|station LINK-07: Tries]] on **The NeetCode Line: Linked Structures**. That station uses a trie to look up words and to prune prefixes on a letter board. Here I combine the trie with dynamic programming: the trie quickly lists the words that start at a position, and the `dp` table remembers the answer for each suffix. The problem is a close relative of [[en/problems/word-break|Word Break]]; it only swaps the question "can the string be split completely?" for "how few characters can be left over?".

> [!abstract]- Quick glossary for this post (click to open)
> - A **suffix** `s[i..]` is the part of the string from position `i` to the end. The empty suffix corresponds to `i = n`.
> - **Dynamic programming** stores the answers to smaller subproblems and reuses them instead of recomputing them. See [[en/concepts/dp-state|DP state]] and [[en/concepts/memoization|memoization]].
> - A **trie** is a tree whose edges each carry one character; a node with a [[en/concepts/terminal-marker|terminal marker]] means the path from the root to it spells a dictionary word.
> - **Greedy** means always taking the option that looks best at the current step without looking at what it costs later.

## Picture it first: putting labels on a letter strip

I have a paper strip printed with letters run together, and a box of labels, each of which covers exactly one word. Labels may not overlap. Any letter no label covers is extra. I want to place labels so as few letters as possible stay visible.

| Everyday life | Concept |
|---|---|
| The printed letter strip | The string `s` |
| The box of labels, one word per label | `dictionary` |
| A letter left uncovered | An extra character |
| A note saying "from here to the end of the strip, at least k letters stay visible" | `dp[i]` |
| Searching the label box letter by letter, giving up as soon as no label matches | Walking the trie, [[en/concepts/trie-prefix-pruning\|trie prefix pruning]] |

```mermaid
flowchart TB
  A["At letter i"]
  B["Option 1: leave it visible<br/>1 + dp[i+1]"]
  C["Option 2: label s[i..j]<br/>dp[j+1]"]
  D["dp[i] = smallest<br/>of the options"]
  A --> B --> D
  A --> C --> D
```

## The problem: label the strip so the fewest letters show

You get a string `s` of lowercase letters, 1 to 50 long, and a dictionary of 1 to 50 distinct words, each 1 to 50 lowercase letters. Choose some non-overlapping substrings of `s`, each of which must be a dictionary word. Return the smallest number of characters that belong to no chosen substring. For example, `s = "carts"` with the dictionary `["cart", "car", "ts"]`: splitting it as `car | ts` leaves nothing over, while `cart | s` leaves 1.

I used to think I could go left to right and take whatever word I met. With `"abcde"` and the dictionary `["ab", "bcde"]`, taking `ab` first leaves `cde` showing, 3 extra. Skipping `a` and taking `bcde` leaves only 1. A choice at one position affects everything after it, so every possibility has to be compared.

## How it works

### Brute-force recursion: O(2ⁿ)

Write `f(i)` = the fewest extra characters in `s[i..]`. At position `i`, either skip `s[i]`: `1 + f(i + 1)`, or, for each `j` where `s[i..j]` is a word: `f(j + 1)`. `f(n) = 0`. Plain recursion computes the same `f(k)` again along many different paths. With `"aaaa…"` and the dictionary `["a", "aa"]`, the number of calls grows exponentially in n. The function depends only on `i`, so there are only n + 1 distinct answers: storing them is enough.

### Dynamic programming with a hash set: O(n³)

Fill `dp` from right to left, because `dp[i]` only needs cells to its right:

```text
dp[n] = 0
dp[i] = min(1 + dp[i+1],  dp[j+1] for every j where s[i..j] is in the dictionary)
```

Put the dictionary in a hash set and try every `j` from `i` to `n - 1`. There are about n²/2 pairs `(i, j)`, and each pair has to cut a substring and hash it, which costs O(j − i). The total time is O(n³) plus O(S) to build the set, where S is the total length of the words. Memory is O(n + S). With n ≤ 50, n³ is only about 10⁵ operations, so this approach passes easily.

Take `"carts"` with the dictionary `["cart", "car", "ts"]`, filled from the right:

```mermaid
flowchart TB
  A["dp[5] = 0<br/>empty suffix"]
  B["dp[4] = 1<br/>s: no word, skip s"]
  C["dp[3] = 0<br/>ts is a word: dp[5]"]
  D["dp[2] = 1<br/>rts: skip r, 1 + dp[3]"]
  E["dp[1] = 2<br/>arts: skip a, 1 + dp[2]"]
  F["dp[0] = 0<br/>car: dp[3] = 0<br/>cart: dp[4] = 1"]
  A --> B --> C --> D --> E --> F
```

At `dp[0]` there are three candidates: skip `c` (1 + 2 = 3), label `car` (0), and label `cart` (1). If I stopped at the first word found, or took only the longest word `cart`, I would either miss the answer or get it right by luck. Only comparing all three is safe.

### Dynamic programming with a trie: O(n · L + S)

The hash set wastes work here: once `s[i..j]` is no longer a prefix of any word, every larger `j` is useless too, yet it keeps cutting and hashing. A trie knows this after every character. Build a trie for the dictionary, then for each `i` walk from the root along `s[i]`, `s[i+1]`, …:

- no edge for the next character: stop the `j` loop, because no word starts with `s[i..j]` (this is the [[en/concepts/trie-prefix-pruning|trie prefix pruning]] from the trie station);
- a node with a terminal marker: `s[i..j]` is a word, so update `dp[i]` with `dp[j + 1]`, then **keep going** to look for longer words.

Each step on the trie is one child lookup, O(1) with a 26-slot array. The `j` loop runs at most L steps, where L is the length of the longest word, so the time is O(n · min(n, L) + S) and memory is O(n + S) for the `dp` table and the trie nodes. Within the problem's limits both approaches are equally fast. The difference only shows on long strings: the TypeScript version measures a 2,000-character random string over `abcd` with 200 words of length 3–8:

| Approach | Time | Result |
|---|---|---|
| Hash set, try every `j` | 1,588 ms | 339 |
| Trie, stop at a missing edge | 1 ms | 339 |

The hash set creates and hashes about two million substrings, most of them hundreds of characters long. The trie almost always stops after a few characters, because few words keep matching for long.

## Runnable example

[TypeScript](../code/neetcode-extra-characters-in-a-string/solution.ts) · [Python](../code/neetcode-extra-characters-in-a-string/solution.py) · [Go](../code/neetcode-extra-characters-in-a-string/solution.go) · [Java](../code/neetcode-extra-characters-in-a-string/solution.java) · [JavaScript](../code/neetcode-extra-characters-in-a-string/solution.js) · [PHP](../code/neetcode-extra-characters-in-a-string/solution.php) · [Rust](../code/neetcode-extra-characters-in-a-string/solution.rs)

Each file runs both approaches on seven cases: a complete split, a word in the middle of junk, no matching word, the greedy trap `abcde`, the `carts` case where a shorter word beats a longer one, nested words `a`/`aa`, and a 50-character string. The TypeScript version also times both approaches on the 2,000-character string from the table above. Below is the solution part; the full files add the test cases.

```ts
function minExtraSet(s: string, dictionary: string[]): number {
  const words = new Set(dictionary)
  const n = s.length
  const dp = new Array<number>(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1] // skip s[i], count it as extra
    for (let j = i + 1; j <= n; j++) {
      if (words.has(s.slice(i, j))) dp[i] = Math.min(dp[i], dp[j])
    }
  }
  return dp[0]
}

type TrieNode = { children: Map<string, TrieNode>; end: boolean }
const makeNode = (): TrieNode => ({ children: new Map(), end: false })

function minExtraTrie(s: string, dictionary: string[]): number {
  const root = makeNode()
  for (const word of dictionary) {
    let node = root
    for (const ch of word) {
      let next = node.children.get(ch)
      if (!next) node.children.set(ch, (next = makeNode()))
      node = next
    }
    node.end = true
  }
  const n = s.length
  const dp = new Array<number>(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1]
    let node: TrieNode | undefined = root
    for (let j = i; j < n; j++) {
      node = node.children.get(s[j])
      if (!node) break // no word starts with s[i..j]
      if (node.end) dp[i] = Math.min(dp[i], dp[j + 1])
    }
  }
  return dp[0]
}
```

```python
def min_extra_set(s, dictionary):
    words = set(dictionary)
    n = len(s)
    dp = [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        dp[i] = 1 + dp[i + 1]  # skip s[i], count it as extra
        for j in range(i + 1, n + 1):
            if s[i:j] in words:
                dp[i] = min(dp[i], dp[j])
    return dp[0]


def min_extra_trie(s, dictionary):
    root = {}
    for word in dictionary:
        node = root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True  # terminal marker; "$" is not a lowercase letter
    n = len(s)
    dp = [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        dp[i] = 1 + dp[i + 1]
        node = root
        for j in range(i, n):
            node = node.get(s[j])
            if node is None:
                break  # no word starts with s[i..j]
            if "$" in node:
                dp[i] = min(dp[i], dp[j + 1])
    return dp[0]
```

```go
func minExtraSet(s string, dictionary []string) int {
	words := make(map[string]bool, len(dictionary))
	for _, w := range dictionary {
		words[w] = true
	}
	n := len(s)
	dp := make([]int, n+1)
	for i := n - 1; i >= 0; i-- {
		dp[i] = 1 + dp[i+1] // skip s[i], count it as extra
		for j := i + 1; j <= n; j++ {
			if words[s[i:j]] {
				dp[i] = min(dp[i], dp[j])
			}
		}
	}
	return dp[0]
}

type trieNode struct {
	children [26]*trieNode
	end      bool
}

func minExtraTrie(s string, dictionary []string) int {
	root := &trieNode{}
	for _, w := range dictionary {
		node := root
		for i := 0; i < len(w); i++ {
			c := w[i] - 'a'
			if node.children[c] == nil {
				node.children[c] = &trieNode{}
			}
			node = node.children[c]
		}
		node.end = true
	}
	n := len(s)
	dp := make([]int, n+1)
	for i := n - 1; i >= 0; i-- {
		dp[i] = 1 + dp[i+1]
		node := root
		for j := i; j < n; j++ {
			node = node.children[s[j]-'a']
			if node == nil {
				break // no word starts with s[i..j]
			}
			if node.end {
				dp[i] = min(dp[i], dp[j+1])
			}
		}
	}
	return dp[0]
}
```

```java
static int minExtraSet(String s, String[] dictionary) {
    var words = new HashSet<>(Arrays.asList(dictionary));
    int n = s.length();
    int[] dp = new int[n + 1];
    for (int i = n - 1; i >= 0; i--) {
        dp[i] = 1 + dp[i + 1]; // skip s[i], count it as extra
        for (int j = i + 1; j <= n; j++) {
            if (words.contains(s.substring(i, j))) dp[i] = Math.min(dp[i], dp[j]);
        }
    }
    return dp[0];
}

static final class TrieNode {
    final TrieNode[] children = new TrieNode[26];
    boolean end;
}

static int minExtraTrie(String s, String[] dictionary) {
    var root = new TrieNode();
    for (String w : dictionary) {
        var node = root;
        for (char ch : w.toCharArray()) {
            int c = ch - 'a';
            if (node.children[c] == null) node.children[c] = new TrieNode();
            node = node.children[c];
        }
        node.end = true;
    }
    int n = s.length();
    int[] dp = new int[n + 1];
    for (int i = n - 1; i >= 0; i--) {
        dp[i] = 1 + dp[i + 1];
        var node = root;
        for (int j = i; j < n; j++) {
            node = node.children[s.charAt(j) - 'a'];
            if (node == null) break; // no word starts with s[i..j]
            if (node.end) dp[i] = Math.min(dp[i], dp[j + 1]);
        }
    }
    return dp[0];
}
```

```javascript
function minExtraSet(s, dictionary) {
  const words = new Set(dictionary)
  const n = s.length
  const dp = new Array(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1] // skip s[i], count it as extra
    for (let j = i + 1; j <= n; j++) {
      if (words.has(s.slice(i, j))) dp[i] = Math.min(dp[i], dp[j])
    }
  }
  return dp[0]
}

function minExtraTrie(s, dictionary) {
  const makeNode = () => ({ children: new Map(), end: false })
  const root = makeNode()
  for (const word of dictionary) {
    let node = root
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, makeNode())
      node = node.children.get(ch)
    }
    node.end = true
  }
  const n = s.length
  const dp = new Array(n + 1).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1 + dp[i + 1]
    let node = root
    for (let j = i; j < n; j++) {
      node = node.children.get(s[j])
      if (!node) break // no word starts with s[i..j]
      if (node.end) dp[i] = Math.min(dp[i], dp[j + 1])
    }
  }
  return dp[0]
}
```

```php
function minExtraSet(string $s, array $dictionary): int {
    $words = array_fill_keys($dictionary, true);
    $n = strlen($s);
    $dp = array_fill(0, $n + 1, 0);
    for ($i = $n - 1; $i >= 0; $i--) {
        $dp[$i] = 1 + $dp[$i + 1]; // skip s[i], count it as extra
        for ($j = $i + 1; $j <= $n; $j++) {
            if (isset($words[substr($s, $i, $j - $i)])) $dp[$i] = min($dp[$i], $dp[$j]);
        }
    }
    return $dp[0];
}

function minExtraTrie(string $s, array $dictionary): int {
    // Nested arrays as a trie: keys are letters, "$" is the terminal marker.
    $root = [];
    foreach ($dictionary as $word) {
        $node = &$root;
        foreach (str_split($word) as $ch) {
            $node[$ch] ??= [];
            $node = &$node[$ch];
        }
        $node['$'] = true;
        unset($node); // drop the reference before reusing the variable
    }
    $n = strlen($s);
    $dp = array_fill(0, $n + 1, 0);
    for ($i = $n - 1; $i >= 0; $i--) {
        $dp[$i] = 1 + $dp[$i + 1];
        $node = $root;
        for ($j = $i; $j < $n; $j++) {
            if (!isset($node[$s[$j]])) break; // no word starts with s[i..j]
            $node = $node[$s[$j]];
            if (isset($node['$'])) $dp[$i] = min($dp[$i], $dp[$j + 1]);
        }
    }
    return $dp[0];
}
```

```rust
fn min_extra_set(s: &str, dictionary: &[&str]) -> i32 {
    let words: HashSet<&str> = dictionary.iter().copied().collect();
    let n = s.len();
    let mut dp = vec![0; n + 1];
    for i in (0..n).rev() {
        dp[i] = 1 + dp[i + 1]; // skip s[i], count it as extra
        for j in i + 1..=n {
            if words.contains(&s[i..j]) {
                dp[i] = dp[i].min(dp[j]);
            }
        }
    }
    dp[0]
}

// Trie in a Vec: nodes are indices, 0 is the root, 0 in children means no edge yet.
struct Trie {
    children: Vec<[usize; 26]>,
    end: Vec<bool>,
}

fn min_extra_trie(s: &str, dictionary: &[&str]) -> i32 {
    let mut t = Trie { children: vec![[0; 26]], end: vec![false] };
    for w in dictionary {
        let mut node = 0;
        for b in w.bytes() {
            let c = (b - b'a') as usize;
            if t.children[node][c] == 0 {
                t.children.push([0; 26]);
                t.end.push(false);
                t.children[node][c] = t.children.len() - 1;
            }
            node = t.children[node][c];
        }
        t.end[node] = true;
    }
    let s = s.as_bytes();
    let n = s.len();
    let mut dp = vec![0; n + 1];
    for i in (0..n).rev() {
        dp[i] = 1 + dp[i + 1];
        let mut node = 0;
        for j in i..n {
            node = t.children[node][(s[j] - b'a') as usize];
            if node == 0 {
                break; // no word starts with s[i..j]
            }
            if t.end[node] {
                dp[i] = dp[i].min(dp[j + 1]);
            }
        }
    }
    dp[0]
}
```

```text
7/7 cases passed
hash set: result 339, 1588 ms
trie: result 339, 1 ms
```

*(Output labels translated; the files themselves print Vietnamese.)*

The other six files print only the `7/7` line; the timings come from the TypeScript version alone.

## Misconceptions and common traps

- **Greedy by first word or by longest word.** `abcde` with `["ab", "bcde"]` breaks first-word greedy; `carts` with `["cart", "car", "ts"]` breaks longest-word greedy. Take the minimum over every word starting at `i`.
- **Stopping the `j` loop at the first terminal marker.** The `car` node has a terminal marker but still has an edge toward `cart`. Stop only when an **edge is missing**, not when a word is found.
- **Forgetting the skip option.** If only words are considered, a position where no word starts has no value. `dp[i] = 1 + dp[i + 1]` is a starting value that is always valid.
- **Off-by-one between the two approaches.** With the hash set, `s.slice(i, j)` uses `j` as the index past the end, so it reads `dp[j]`. With the trie, `j` is the character just read, so it reads `dp[j + 1]`.
- **Cutting strings is not free.** `slice`, `substring`, `s[i:j]` and `substr` all copy and then hash in O(length). Go and Rust take slices without copying, but hashing still reads the whole slice. Capping `j` at `i + L` helps the hash set approach, but it still reads every candidate up to length L.
- **A dangling reference in PHP.** The PHP version builds the trie with `$node = &$node[$ch]`. Without `unset($node)`, `$node` remains a reference to the leaf node of the last word. The `$node = $root` statement in the DP loop then **overwrites** that leaf with a copy of the root and corrupts the trie (I tried it: `json_encode` of the trie returns `false` because the structure becomes recursive). While reading the trie, `$node = $node[$s[$j]]` is a value assignment; PHP copies on write, so it costs no extra memory.
- **Rust and index 0.** The Rust version stores the trie in a `Vec` and uses 0 both for the root and for "no edge yet". That works because no edge ever points back to the root.

## Self-check questions

> [!question]- Why fill `dp` from right to left?
> `dp[i]` uses `dp[i + 1]` and `dp[j + 1]` with `j ≥ i`, that is, only cells to its right. Filling from `n` down to 0 means every cell `dp[i]` needs is already there.

> [!question]- If the dictionary contains `"a"`, what is the largest possible answer for `s = "abab"`?
> At most 2: each `a` is covered by the `a` label, leaving only the two `b` letters. The exact answer depends on the other dictionary words.

> [!question]- When is the trie no faster than the hash set?
> When the dictionary lets the walk go very deep at every position, such as `"a"`, `"aa"`, …, `"a"`·50 on a string of all `a`. The trie then also walks up to L steps at each `i`. It still avoids copying and rehashing each substring.

> [!question]- How does this problem differ from Word Break?
> Word Break asks whether the string can be split completely, so `dp` is true/false and there is no skip option. Here each character may be skipped at a cost of 1, so `dp` is a minimum and always has a value.

## References

- [Extra Characters in a String (LeetCode 2707)](https://leetcode.com/problems/extra-characters-in-a-string/)
- [Princeton Algorithms · TrieST](https://github.com/kevin-wayne/algs4/blob/master/src/main/java/edu/princeton/cs/algs4/TrieST.java): an R-way trie with terminal markers, the same structure as the 26-slot array used here.
- [[en/posts/2026-11-27-neetcode-word-break-lis|Station DP-04: Word Break and Increasing Subsequences]] for the split-point form of dynamic programming.
