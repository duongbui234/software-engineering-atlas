---
title: "Combinations"
description: "Generate every way to choose k numbers from 1..n with the backtracking template, and prune when too few numbers remain: the tree shrinks from a sum of C(n, d) nodes to exactly C(n + 1, k)."
date: 2026-12-08
tags: [algorithms, neetcode, backtracking]
type: problem
lc: 77
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/combinations/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf
  - https://docs.python.org/3/library/itertools.html#itertools.combinations
  - https://www.php.net/manual/en/function.key.php
---

> [!tldr] Quick read
> - The station's template applies as is: a child branch starts at `i + 1`, and it **records only when `path` holds k numbers**. Each combination is generated exactly once, in increasing order.
> - Prune by how many numbers are missing: with `need = k − path.length` still missing, the number picked at this level may not exceed `n − need + 1`, because `need − 1` numbers must still fit after it.
> - Without pruning, the tree has Σ C(n, d) nodes for d from 0 to k. With pruning, it has exactly C(n + 1, k) nodes. At n = 20, k = 19: from 1,048,575 calls down to 210.
> - The output holds C(n, k) combinations of length k, so nothing beats O(k · C(n, k)). Pruning only removes the wasted work of walking into dead ends.

> [!info] Context
> This is LeetCode 77, at [[en/posts/2026-11-28-neetcode-subsets-combinations|station MISC-01: Backtracking: Subsets and Combinations]] on **the NeetCode Line: Mixed Techniques**. This problem is Subsets with a different recording rule: record only at level k. That very rule opens up a kind of pruning Subsets does not have. You only need arrays, loops and recursive functions.

> [!abstract]- Quick glossary for this post (click to open)
> - A **k-combination of n** is a way to choose k distinct numbers from 1..n, ignoring order. There are C(n, k) = n! / (k! · (n − k)!) of them.
> - [[en/concepts/backtracking|Backtracking]] tries a choice, goes on, then removes it to try another choice.
> - A [[en/concepts/choice-tree|choice tree]] is a tree where each node is a partial solution, here an increasing sequence of the numbers chosen so far.
> - The [[en/concepts/start-index|start index]] is the first index the loop at a node considers, so `[2, 5]` is not generated again as `[5, 2]`.
> - [[en/concepts/search-space-pruning|Search space pruning]] drops a whole group of candidates once it is proven that none of them is an answer.
> - A [[en/concepts/bitmask|bitmask]] uses bit j of an integer to say "is the number j + 1 taken or not".
> - **path** is the list of numbers held on the way from the root to the current node.

## Picture it first: picking k people from a numbered line

n people stand in a line, wearing numbers 1 to n. I need to form every team of k people. So as not to form the same team twice, I always pick in increasing order: pick the first person, then look only behind that person for the next one. When the team has k people, I write it down, then send the last person back to the line to try someone else. A sharper observer also notices: if the team still needs 3 people and only 1 person stands behind the one I am looking at, picking this person can never complete a team. No need to go on.

| Everyday life | Concept |
|---|---|
| The line of people numbered 1..n | The numbers to choose from |
| The team being formed | `path` |
| Looking only behind the person just picked | [[en/concepts/start-index\|Start index]]: a child branch starts at `i + 1` |
| Writing the team down once it has k people | Record when `path.length === k` |
| Sending the last person back to try someone else | Undo the choice (`pop`) |
| Still `need` people short and not enough left behind: stop | Pruning: `i ≤ n − need + 1` |
| Writing every team on paper | The output of C(n, k) combinations, which cannot be cut down |

The choice tree for n = 4, k = 2 with pruning. Node `[4]` at the first level is pruned, because no number is left after 4 to pair with it:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  R["[ ] needs 2"]
  A["[1]"]
  B["[2]"]
  C["[3]"]
  X["[4] pruned"]
  D["[1,2]<br/>[1,3]<br/>[1,4]"]
  G["[2,3]<br/>[2,4]"]
  I["[3,4]"]
  R --> A
  R --> B
  R --> C
  R -.-> X
  A --> D
  B --> G
  C --> I
```

Each leaf box lists the combinations under its parent, six in all. Without pruning, the tree also has node `[4]`, a dead end that produces nothing.

## The problem: every way to choose k numbers from 1..n

Given two integers n and k with 1 ≤ k ≤ n ≤ 20, return every combination of k distinct numbers taken from 1..n, in any order. For example, n = 4, k = 2 gives six combinations: `[1, 2]`, `[1, 3]`, `[1, 4]`, `[2, 3]`, `[2, 4]`, `[3, 4]`. [Original problem, LeetCode 77](https://leetcode.com/problems/combinations/)

The largest output is C(20, 10) = 184,756 combinations of 10 numbers each.

I used to think k nested loops would do it, like two loops for k = 2. But k is an input, so the number of loops is not known in advance. Recursion is exactly "a variable number of nested loops": each level of recursion is one loop.

## How it works

### Approach 1: bitmask

Every subset of 1..n matches a number `mask` from 0 to 2ⁿ − 1. Keep the masks with exactly k bits set. It is simple, but it always takes 2ⁿ steps even when the output is small: n = 20, k = 19 has only 20 combinations yet still walks 1,048,576 masks. Time O(n · 2ⁿ), or O(2ⁿ) plus the output when bits are counted with a machine instruction (`Integer.bitCount`, `count_ones`).

### Approach 2: backtracking with the template

The function `walk(start)`:
1. If `path` already holds k numbers, record a **copy** and return.
2. For each `i` from `start` to n: add `i` to `path`, call `walk(i + 1)`, remove `i`.

A child branch starts at `i + 1`, so every `path` is increasing, and each combination appears exactly once. This tree holds every increasing sequence of length at most k, so it has Σ C(n, d) nodes for d from 0 to k. When k is close to n, that number approaches 2ⁿ: most nodes are dead ends, like `[18]` when 19 numbers are needed.

### Approach 3: backtracking with pruning

At a node holding `path.length` numbers, `need = k − path.length` numbers are still missing. If `i` is picked at this level, the rest must come from `i + 1..n`, which is `n − i` numbers. That requires `n − i ≥ need − 1`, meaning:

```text
i ≤ n − need + 1
```

Changing the loop's upper bound from `n` to `n − need + 1` is enough. Every remaining node of the tree leads to at least one combination, so there are no dead ends left.

Counting the nodes of the pruned tree: at depth d, a node is an increasing sequence of d numbers whose last element leaves room for `k − d` more, so the last number is ≤ n − k + d. There are C(n − k + d, d) such sequences. Summing over d from 0 to k, the "hockey stick" identity of Pascal's triangle gives:

```text
Σ C(n − k + d, d) = C(n + 1, k)
```

| Approach | Steps | Extra memory beyond the output |
|---|---|---|
| Bitmask | 2ⁿ masks, each reading n bits | O(n) |
| Backtracking | Σ C(n, d), d = 0..k | O(k) stack |
| Backtracking with pruning | C(n + 1, k) | O(k) stack |

All three must write the O(k · C(n, k)) output, so that is a shared lower bound.

### Measured: how much pruning saves

The measurement in `solution.ts` on Node 24 counts calls to `walk` and times building the full list:

| n, k | Combinations | No pruning | Pruning |
|---|---|---|---|
| 20, 10 | 184,756 | 616,666 calls, 8.9 ms | 352,716 calls, 7.2 ms |
| 20, 16 | 4,845 | 1,047,225 calls, 6.2 ms | 20,349 calls, 0.2 ms |
| 20, 19 | 20 | 1,048,575 calls, 6.3 ms | 210 calls, under 0.1 ms |

The call counts match the formulas exactly: 616,666 = (2²⁰ + C(20, 10)) / 2, and 352,716 = C(21, 10). When k is in the middle, most of the time goes into copying out 184,756 combinations, so pruning helps only a little. When k is close to n, the unpruned tree is nearly all 2ⁿ subsets, while the pruned tree has just a few hundred nodes.

## Runnable example

[TypeScript](../code/neetcode-combinations/solution.ts) · [Python](../code/neetcode-combinations/solution.py) · [Go](../code/neetcode-combinations/solution.go) · [Java](../code/neetcode-combinations/solution.java) · [JavaScript](../code/neetcode-combinations/solution.js) · [PHP](../code/neetcode-combinations/solution.php) · [Rust](../code/neetcode-combinations/solution.rs)

```ts
// Approach 1: bitmask. Walk every subset of 1..n and keep those with exactly k elements.
function combineBitmask(n: number, k: number): number[][] {
    const result: number[][] = []
    for (let mask = 0; mask < 1 << n; mask++) {
        const pick: number[] = []
        for (let j = 0; j < n; j++) {
            if (mask & (1 << j)) pick.push(j + 1)
        }
        if (pick.length === k) result.push(pick)
    }
    return result
}

// Approach 2: backtracking. Record when path holds k numbers; a child branch starts at i + 1.
function combineBasic(n: number, k: number): number[][] {
    const result: number[][] = []
    const path: number[] = []
    function walk(start: number): void {
        if (path.length === k) {
            result.push([...path]) // copy, because path keeps changing
            return
        }
        for (let i = start; i <= n; i++) {
            path.push(i)     // choose
            walk(i + 1)      // go deeper
            path.pop()       // undo the choice
        }
    }
    walk(1)
    return result
}

// Approach 3: backtracking with pruning. need = k - path.length numbers are still missing,
// so the number picked at this level may not exceed n - need + 1.
function combine(n: number, k: number): number[][] {
    const result: number[][] = []
    const path: number[] = []
    function walk(start: number): void {
        const need = k - path.length
        if (need === 0) {
            result.push([...path])
            return
        }
        for (let i = start; i <= n - need + 1; i++) {
            path.push(i)
            walk(i + 1)
            path.pop()
        }
    }
    walk(1)
    return result
}
```

```python
# Approach 1: bitmask. Walk every subset of 1..n and keep those with exactly k elements.
def combine_bitmask(n: int, k: int) -> list[list[int]]:
    result = []
    for mask in range(1 << n):
        pick = [j + 1 for j in range(n) if mask & (1 << j)]
        if len(pick) == k:
            result.append(pick)
    return result


# Approach 2: backtracking. Record when path holds k numbers; a child branch starts at i + 1.
def combine_basic(n: int, k: int) -> list[list[int]]:
    result = []
    path = []

    def walk(start: int) -> None:
        if len(path) == k:
            result.append(path[:])  # copy, because path keeps changing
            return
        for i in range(start, n + 1):
            path.append(i)  # choose
            walk(i + 1)     # go deeper
            path.pop()      # undo the choice

    walk(1)
    return result


# Approach 3: backtracking with pruning. need = k - len(path) numbers are still missing,
# so the number picked at this level may not exceed n - need + 1.
def combine(n: int, k: int) -> list[list[int]]:
    result = []
    path = []

    def walk(start: int) -> None:
        need = k - len(path)
        if need == 0:
            result.append(path[:])
            return
        for i in range(start, n - need + 2):  # range excludes its right end, hence + 2
            path.append(i)
            walk(i + 1)
            path.pop()

    walk(1)
    return result
```

```go
// Approach 1: bitmask. Walk every subset of 1..n and keep those with exactly k elements.
func combineBitmask(n, k int) [][]int {
	result := [][]int{}
	for mask := 0; mask < 1<<n; mask++ {
		pick := []int{}
		for j := 0; j < n; j++ {
			if mask&(1<<j) != 0 {
				pick = append(pick, j+1)
			}
		}
		if len(pick) == k {
			result = append(result, pick)
		}
	}
	return result
}

// Approach 2: backtracking. Record when path holds k numbers; a child branch starts at i + 1.
func combineBasic(n, k int) [][]int {
	result := [][]int{}
	path := []int{}
	var walk func(start int)
	walk = func(start int) {
		if len(path) == k {
			// Copy into a new slice: append(result, path) would share path's backing array.
			result = append(result, append([]int(nil), path...))
			return
		}
		for i := start; i <= n; i++ {
			path = append(path, i)    // choose
			walk(i + 1)               // go deeper
			path = path[:len(path)-1] // undo the choice
		}
	}
	walk(1)
	return result
}

// Approach 3: backtracking with pruning. need = k - len(path) numbers are still missing,
// so the number picked at this level may not exceed n - need + 1.
func combine(n, k int) [][]int {
	result := [][]int{}
	path := make([]int, 0, k)
	var walk func(start int)
	walk = func(start int) {
		need := k - len(path)
		if need == 0 {
			result = append(result, append([]int(nil), path...))
			return
		}
		for i := start; i <= n-need+1; i++ {
			path = append(path, i)
			walk(i + 1)
			path = path[:len(path)-1]
		}
	}
	walk(1)
	return result
}
```

```java
// Approach 1: bitmask. Walk every subset of 1..n and keep those with exactly k elements.
static List<List<Integer>> combineBitmask(int n, int k) {
    List<List<Integer>> result = new ArrayList<>();
    for (int mask = 0; mask < 1 << n; mask++) {
        if (Integer.bitCount(mask) != k) continue; // count set bits, skip early
        List<Integer> pick = new ArrayList<>();
        for (int j = 0; j < n; j++) {
            if ((mask & (1 << j)) != 0) pick.add(j + 1);
        }
        result.add(pick);
    }
    return result;
}

// Approach 2: backtracking. Record when path holds k numbers; a child branch starts at i + 1.
static List<List<Integer>> combineBasic(int n, int k) {
    List<List<Integer>> result = new ArrayList<>();
    walkBasic(n, k, 1, new ArrayList<>(), result);
    return result;
}

static void walkBasic(int n, int k, int start, List<Integer> path, List<List<Integer>> result) {
    if (path.size() == k) {
        result.add(new ArrayList<>(path)); // copy, because path keeps changing
        return;
    }
    for (int i = start; i <= n; i++) {
        path.add(i);                  // choose
        walkBasic(n, k, i + 1, path, result); // go deeper
        path.remove(path.size() - 1); // undo by index, not remove(Integer)
    }
}

// Approach 3: backtracking with pruning. need = k - path.size() numbers are still missing,
// so the number picked at this level may not exceed n - need + 1.
static List<List<Integer>> combine(int n, int k) {
    List<List<Integer>> result = new ArrayList<>();
    walk(n, k, 1, new ArrayList<>(), result);
    return result;
}

static void walk(int n, int k, int start, List<Integer> path, List<List<Integer>> result) {
    int need = k - path.size();
    if (need == 0) {
        result.add(new ArrayList<>(path));
        return;
    }
    for (int i = start; i <= n - need + 1; i++) {
        path.add(i);
        walk(n, k, i + 1, path, result);
        path.remove(path.size() - 1);
    }
}
```

```js
// Approach 1: bitmask. Walk every subset of 1..n and keep those with exactly k elements.
function combineBitmask(n, k) {
    const result = []
    for (let mask = 0; mask < 1 << n; mask++) {
        const pick = []
        for (let j = 0; j < n; j++) {
            if (mask & (1 << j)) pick.push(j + 1)
        }
        if (pick.length === k) result.push(pick)
    }
    return result
}

// Approach 2: backtracking. Record when path holds k numbers; a child branch starts at i + 1.
function combineBasic(n, k) {
    const result = []
    const path = []
    function walk(start) {
        if (path.length === k) {
            result.push([...path]) // copy, because path keeps changing
            return
        }
        for (let i = start; i <= n; i++) {
            path.push(i)     // choose
            walk(i + 1)      // go deeper
            path.pop()       // undo the choice
        }
    }
    walk(1)
    return result
}

// Approach 3: backtracking with pruning. need = k - path.length numbers are still missing,
// so the number picked at this level may not exceed n - need + 1.
function combine(n, k) {
    const result = []
    const path = []
    function walk(start) {
        const need = k - path.length
        if (need === 0) {
            result.push([...path])
            return
        }
        for (let i = start; i <= n - need + 1; i++) {
            path.push(i)
            walk(i + 1)
            path.pop()
        }
    }
    walk(1)
    return result
}
```

```php
<?php
// Approach 1: bitmask. Walk every subset of 1..n and keep those with exactly k elements.
function combineBitmask(int $n, int $k): array {
    $result = [];
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        $pick = [];
        for ($j = 0; $j < $n; $j++) {
            if ($mask & (1 << $j)) $pick[] = $j + 1;
        }
        if (count($pick) === $k) $result[] = $pick;
    }
    return $result;
}

// Approach 2: backtracking. Record when path holds k numbers; a child branch starts at i + 1.
function combineBasic(int $n, int $k): array {
    $result = [];
    $path = [];
    $walk = function (int $start) use (&$walk, &$result, &$path, $n, $k): void {
        if (count($path) === $k) {
            $result[] = $path; // PHP arrays are copied on assignment, so this is already a snapshot
            return;
        }
        for ($i = $start; $i <= $n; $i++) {
            $path[] = $i;     // choose
            $walk($i + 1);    // go deeper
            array_pop($path); // undo the choice
        }
    };
    $walk(1);
    return $result;
}

// Approach 3: backtracking with pruning. need = k - count(path) numbers are still missing,
// so the number picked at this level may not exceed n - need + 1.
function combine(int $n, int $k): array {
    $result = [];
    $path = [];
    $walk = function (int $start) use (&$walk, &$result, &$path, $n, $k): void {
        $need = $k - count($path);
        if ($need === 0) {
            $result[] = $path;
            return;
        }
        for ($i = $start; $i <= $n - $need + 1; $i++) {
            $path[] = $i;
            $walk($i + 1);
            array_pop($path);
        }
    };
    $walk(1);
    return $result;
}
```

```rust
// Approach 1: bitmask. Walk every subset of 1..n and keep those with exactly k elements.
fn combine_bitmask(n: i32, k: i32) -> Vec<Vec<i32>> {
    (0u32..1 << n)
        .filter(|mask| mask.count_ones() == k as u32) // count set bits, skip early
        .map(|mask| (0..n).filter(|j| mask & (1 << j) != 0).map(|j| j + 1).collect())
        .collect()
}

// Approach 2: backtracking. Record when path holds k numbers; a child branch starts at i + 1.
fn combine_basic(n: i32, k: i32) -> Vec<Vec<i32>> {
    fn walk(n: i32, k: usize, start: i32, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        if path.len() == k {
            result.push(path.clone()); // clone is required: a &mut cannot be pushed into the result
            return;
        }
        for i in start..=n {
            path.push(i);                     // choose
            walk(n, k, i + 1, path, result);  // go deeper
            path.pop();                       // undo the choice
        }
    }
    let mut result = Vec::new();
    walk(n, k as usize, 1, &mut Vec::new(), &mut result);
    result
}

// Approach 3: backtracking with pruning. need = k - path.len() numbers are still missing,
// so the number picked at this level may not exceed n - need + 1.
fn combine(n: i32, k: i32) -> Vec<Vec<i32>> {
    fn walk(n: i32, k: usize, start: i32, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        let need = (k - path.len()) as i32;
        if need == 0 {
            result.push(path.clone());
            return;
        }
        for i in start..=n - need + 1 {
            path.push(i);
            walk(n, k, i + 1, path, result);
            path.pop();
        }
    }
    let mut result = Vec::new();
    walk(n, k as usize, 1, &mut Vec::with_capacity(k as usize), &mut result);
    result
}
```

Each file checks 7 cases, compared without regard to order (the list of combinations is sorted before comparing). Five fixed cases cover (4, 2), (1, 1), (5, 5), (4, 1) and (5, 3). The sixth generates n = 20, k = 10 and checks for all 184,756 combinations, each increasing, with no repeats. The seventh requires the three approaches to agree, and the count to equal C(n, k), for every 1 ≤ k ≤ n ≤ 10. The result in all seven languages:

```text
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurement from the section above:

```text
n=20, k=10: 184756 combinations; no pruning 616666 calls, 8.9 ms; pruning 352716 calls, 7.2 ms
n=20, k=16: 4845 combinations; no pruning 1047225 calls, 6.2 ms; pruning 20349 calls, 0.2 ms
n=20, k=19: 20 combinations; no pruning 1048575 calls, 6.3 ms; pruning 210 calls, 0.0 ms
```

## Misconceptions and common traps

- **Recording `path` itself instead of a copy.** In TypeScript, JavaScript, Python and Java, every entry of the result points to the same list, which is empty once the recursion finishes. PHP needs no copy: arrays are copied on assignment. Rust requires `clone()`.
- **Go: `append(result, path)` shares the backing array.** The Go version preallocates `path` with capacity k, so every later `append` writes into the same memory, and every stored combination changes with it. Copy with `append([]int(nil), path...)`.
- **Off by one in the pruning bound.** `i ≤ n − need` drops the last valid branch: n = 4, k = 2 leaves only `[1, 2]`, `[1, 3]`, `[2, 3]`. The correct bound is `n − need + 1`. Python adds one more offset because `range` excludes its right end: `range(start, n − need + 2)`.
- **Starting the child branch at `start + 1` instead of `i + 1`.** This slip of the fingers generates non-increasing sequences such as `[3, 2]`, and repeated combinations.
- **Writing k nested loops.** That only works for a fixed k. With k as an input, each level of recursion plays the role of one loop.
- **Java `path.remove(i)` on a `List<Integer>`.** An `int` argument calls the remove-**by-index** overload, while an `Integer` calls remove-**by-value**. The Java version undoes with `path.remove(path.size() - 1)`, which is always by index. Writing `path.remove(i)` to mean "drop the number i" removes the element at position i instead, or throws `IndexOutOfBoundsException`.
- **PHP: naming a function after a built-in.** A helper named `key` fails with `Cannot redeclare key()`, because PHP already has [`key()`](https://www.php.net/manual/en/function.key.php) for arrays, and function names are case-insensitive. The PHP version names it `comboKey`.
- **Rust: a closure cannot call itself.** A closure also cannot cleanly borrow `&mut path` while pushing into `result` and still get past the borrow checker. The Rust version uses a nested `fn` that takes `path` and `result` as explicit `&mut` parameters.

## Self-check questions

> [!question]- For n = 5, k = 3, which numbers does the loop try at the root of the pruned tree?
> Three numbers are missing, so the bound is 5 − 3 + 1 = 3. The root tries 1, 2 and 3. Picking 4 leaves only 5 behind, not enough for two more numbers.

> [!question]- Why does the unpruned tree for n = 20, k = 19 have 1,048,575 nodes, nearly 2²⁰?
> The tree holds every increasing sequence of length at most 19, which is every subset of the 20 numbers except the full one. There are 2²⁰ − 1 = 1,048,575 of them. Only 20 of them are answers.

> [!question]- Does this pruning help Subsets?
> No. Subsets records at every node, so no node is a dead end; the condition "must reach k numbers" does not exist. Pruning only helps when answers sit at a fixed level or under a condition that can be known in advance to be out of reach.

> [!question]- Does it need sorting or duplicate skipping as in Subsets II?
> No. The numbers 1..n are already increasing and distinct, so the template with child branches from `i + 1` generates each combination exactly once.

## References

- [LeetCode 77, Combinations](https://leetcode.com/problems/combinations/)
- [Jeff Erickson, Algorithms, chapter 2: Backtracking](https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf)
- [Python itertools.combinations](https://docs.python.org/3/library/itertools.html#itertools.combinations), which generates combinations in the same lexicographic order as approach 3
- [PHP manual, the `key()` function](https://www.php.net/manual/en/function.key.php)
