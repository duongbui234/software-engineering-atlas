---
title: "Permutations II"
description: "List every distinct permutation of an array with repeated numbers, by sorting and forcing equal copies to go left to right, or with a table of occurrence counts."
date: 2026-12-08
tags: [algorithms, neetcode, backtracking]
type: problem
lc: 47
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/permutations-ii/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://docs.python.org/3/library/collections.html#collections.Counter
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(int)
  - https://go.dev/ref/spec#Map_types
---

> [!tldr] Quick read
> - When the array has repeated numbers, the [[en/problems/permutations|Permutations]] template produces many identical sequences. For `[1, 1, 2, 2, 3, 3, 4, 4]`, the tree has 40,320 leaves but only 2,520 distinct sequences.
> - Sort so equal copies sit next to each other. Then set a rule: within a group of equal values, the right copy may be chosen only once the left copy is already in `path`. The skip condition is `a[i] == a[i − 1] && !used[i − 1]`. Each distinct sequence is generated exactly once, with no dead branches.
> - A second approach needs no sorting: count occurrences, and at each level try each distinct **value** once. The tree visits exactly the same nodes as above.
> - Measured on the 8 numbers above: brute force filtered through a Set makes 109,601 recursive calls, the left-to-right rule only 7,365. The `used[i − 1]` variant (without the `!`) is still correct but makes 16,201.

> [!info] Context
> LeetCode problem 47, on [[en/posts/2026-11-28-neetcode-permutations-search|station MISC-02: Backtracking: Permutations and Search]] of the **NeetCode Line: Mixed Techniques**. It is [[en/problems/permutations|Permutations]] with one extra condition: the array may contain repeats. I met the duplicate-skipping trick in [[en/problems/subsets-ii|Subsets II]], but here there is no start index, so the condition has to be rewritten. You only need arrays, sorting and recursive functions.

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/backtracking|Backtracking]] means trying a choice, going deeper, then undoing it to try another.
> - The [[en/concepts/choice-tree|choice tree]] has the empty sequence at its root; each level picks the element for one position.
> - A [[en/concepts/used-marker|Used Marker]] is the flag array `used[i]` recording whether element i is in `path` right now.
> - [[en/concepts/duplicate-skipping|Duplicate Skipping]] means sorting so equal copies sit side by side, then skipping a copy by comparing it with the element right before it.
> - [[en/concepts/frequency-counting|Frequency Counting]] means counting how many times each value appears, then working on the count table.
> - **Distinct permutations of an array with repeats.** An array of n elements where value j repeats kⱼ times has n! / (k₁! · k₂! · …) distinct permutations. For example `[1, 1, 2]` has 3! / 2! = 3.

## Picture it first: seating two sets of twins

I am seating guests in a row of chairs as in [[en/problems/permutations|Permutations]], but this time there are twins dressed exactly alike. From a distance, if the two swap seats, the photo looks the same. To take each photo only once, I set a rule: within a pair of twins, **the older one always sits first**. The younger twin is invited to sit only after the older one already has.

| Everyday life | Concept |
|---|---|
| A row of chairs filled left to right | Each level picks the element for one position |
| Two twins dressed alike | Two copies of the same value, `a[i − 1] == a[i]` |
| Twins standing next to each other in the queue | Sorting the array |
| The "seated" badge | `used[i]` |
| The younger twin sits only after the older one | Skip `i` when `a[i] == a[i − 1]` and `!used[i − 1]` |
| Only tracking "how many people in red are left" | The occurrence count table |
| One photo | One distinct permutation |

The tree for `[1, 1, 2]`, writing the two copies of 1 as `1a` and `1b`. The two skipped branches are the two places where the younger twin tries to sit before the older one:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 10, "rankSpacing": 30, "padding": 6}}}%%
flowchart TB
  R["[ ]"]
  A["[1a]"]
  B["1b: skip<br/>1a not seated"]
  C["[2]"]
  A1["[1a, 1b]<br/>→ [1, 1, 2]"]
  A2["[1a, 2]<br/>→ [1, 2, 1]"]
  C1["[2, 1a]<br/>→ [2, 1, 1]"]
  C2["2, 1b: skip"]
  R --> A
  R --> B
  R --> C
  A --> A1
  A --> A2
  C --> C1
  C --> C2
```

## The problem: permutations with repeated numbers

Given an array `nums` of length 1 to 8, each element between −10 and 10 and **possibly repeated**, return every distinct permutation of it, in any order. For example `[3, 3, 0, 3]` has exactly 4 distinct permutations, differing in where the 0 sits. `[2, 2, 2]` has only one. [Original problem, LeetCode 47](https://leetcode.com/problems/permutations-ii/)

I used to think I could just run the Permutations solution and pass the result through a Set. That works. But it still walks the whole tree of n! leaves before throwing duplicates away. With 8 numbers split evenly into four pairs, 37,800 of the 40,320 leaves are thrown away.

## How it works

### Approach 1: brute force, then filter with a set of keys

Run exactly the [[en/concepts/used-marker|Used Marker]] template from Permutations. At a leaf, turn `path` into a key (the string `"1,2,1"`, a tuple in Python) and record it only if the key is not in the Set yet.

The tree still has e · n! nodes and n! leaves. Each leaf costs O(n) to build its key. Time is O(n · n!), and the Set holds U extra keys of length n, where U is the number of distinct permutations.

### Approach 2: sort and force an order within each group

Two duplicate sequences differ only in which equal copies play which role. If I force the copies of one value to always appear in `path` in index order, each distinct sequence has exactly one way to assign copies. That is the "older twin sits first" rule.

After sorting, equal copies sit next to each other. When considering index i:
- `a[i] == a[i − 1]` means i is a later copy in its group;
- `!used[i − 1]` means the earlier copy is **not** in `path` yet.

Placing i now would seat the younger twin first, so skip it. This is [[en/concepts/duplicate-skipping|Duplicate Skipping]], but the condition is no longer `i > start` as in Subsets II, because permutations have no start index. The `used` flag of the left copy plays that role.

This rule never creates a dead branch. At every node, the first unused copy of each group can always be chosen, so every prefix can reach a leaf. The number of nodes therefore equals exactly the number of distinct prefixes, and there are U leaves.

- **Time:** each node loops over n indexes, and each leaf copies O(n). There are at most n · U + 1 nodes, so O(n² · U). When all numbers differ, U = n! and the problem reduces to Permutations.
- **Extra memory:** O(n) for `used`, `path` and the stack, not counting the output.

### Why `used[i − 1]` is also correct but slower

Drop the `!` and the rule becomes "the younger twin sits first": the right copy is skipped when the left copy **is** used. Each distinct sequence is still generated exactly once, just with the opposite assignment order. But if some branch picks the left copy first, the right copy is locked out for good. That branch goes a few levels deeper before it dead-ends with nothing left to place. For the 8 numbers above, calls go up from 7,365 to 16,201.

### Approach 3: a table of occurrence counts

Instead of looking at each copy, look at each **value**. The table `count` records how many copies of each value remain. At each level, try each value with `count > 0` exactly once: decrement, go deeper, increment back.

Two copies of the same value are never two sibling branches, so there is no sorting and no skip condition. The tree visits exactly the same 7,365 nodes as approach 2. Each node loops over d distinct values instead of n indexes, with d ≤ n. The count table costs O(d).

| Approach | Time | Extra memory (not counting output) |
|---|---|---|
| Brute force + Set | O(n · n!) | O(n · U) for the Set |
| Sort + `!used[i − 1]` | O(n² · U) | O(n) |
| Count table | O(n · d · U) | O(n + d) |

### Counting nodes

The TypeScript version counts recursive calls for `[1, 1, 2, 2, 3, 3, 4, 4]`, which has 8! / 2⁴ = 2,520 distinct permutations:

| Approach | Calls | Leaves | Time |
|---|---|---|---|
| Brute force + Set | 109,601 | 40,320 | 10.4 ms |
| Skip when the left copy is unused (`!used[i − 1]`) | 7,365 | 2,520 | 2.1 ms |
| Skip when the left copy is in use (`used[i − 1]`) | 16,201 | 2,520 | 1.8 ms |
| Count table | 7,365 | 2,520 | |

At the largest input size (n = 8), all three approaches finish in a few milliseconds. The times are too small to compare, so I compare call counts.

## Runnable example

[TypeScript](../code/neetcode-permutations-ii/solution.ts) · [Python](../code/neetcode-permutations-ii/solution.py) · [Go](../code/neetcode-permutations-ii/solution.go) · [Java](../code/neetcode-permutations-ii/solution.java) · [JavaScript](../code/neetcode-permutations-ii/solution.js) · [PHP](../code/neetcode-permutations-ii/solution.php) · [Rust](../code/neetcode-permutations-ii/solution.rs)

```ts
// Approach 1: brute force. Generate every permutation as in Permutations, then drop repeats with a set of keys.
function permuteUniqueBrute(nums: number[]): number[][] {
    const seen = new Set<string>()
    const result: number[][] = []
    const path: number[] = []
    const used = new Array<boolean>(nums.length).fill(false)
    function walk(): void {
        if (path.length === nums.length) {
            const key = path.join(',')
            if (!seen.has(key)) {
                seen.add(key)
                result.push([...path])
            }
            return
        }
        for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue
            used[i] = true
            path.push(nums[i])
            walk()
            path.pop()
            used[i] = false
        }
    }
    walk()
    return result
}

// Approach 2: sort, then within a group of equal numbers use them only left to right.
function permuteUnique(nums: number[]): number[][] {
    const a = [...nums].sort((x, y) => x - y) // compare numbers, not strings
    const result: number[][] = []
    const path: number[] = []
    const used = new Array<boolean>(a.length).fill(false)
    function walk(): void {
        if (path.length === a.length) {
            result.push([...path])
            return
        }
        for (let i = 0; i < a.length; i++) {
            if (used[i]) continue
            // The left copy is unused: placing a[i] here would repeat its branch.
            if (i > 0 && a[i] === a[i - 1] && !used[i - 1]) continue
            used[i] = true
            path.push(a[i])
            walk()
            path.pop()
            used[i] = false
        }
    }
    walk()
    return result
}

// Approach 3: count occurrences. Each level tries each distinct value exactly once.
function permuteUniqueCount(nums: number[]): number[][] {
    const count = new Map<number, number>()
    for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1)
    const values = [...count.keys()]
    const result: number[][] = []
    const path: number[] = []
    function walk(): void {
        if (path.length === nums.length) {
            result.push([...path])
            return
        }
        for (const v of values) {
            const c = count.get(v)!
            if (c === 0) continue
            count.set(v, c - 1)
            path.push(v)
            walk()
            path.pop()
            count.set(v, c) // give one copy back
        }
    }
    walk()
    return result
}
```

```python
from collections import Counter


# Approach 1: brute force. Generate every permutation as in Permutations, then drop repeats with a set of keys.
def permute_unique_brute(nums: list[int]) -> list[list[int]]:
    seen: set[tuple[int, ...]] = set()
    result: list[list[int]] = []
    path: list[int] = []
    used = [False] * len(nums)

    def walk() -> None:
        if len(path) == len(nums):
            key = tuple(path)  # a list is not hashable, a tuple is
            if key not in seen:
                seen.add(key)
                result.append(path[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            walk()
            path.pop()
            used[i] = False

    walk()
    return result


# Approach 2: sort, then within a group of equal numbers use them only left to right.
def permute_unique(nums: list[int]) -> list[list[int]]:
    a = sorted(nums)
    result: list[list[int]] = []
    path: list[int] = []
    used = [False] * len(a)

    def walk() -> None:
        if len(path) == len(a):
            result.append(path[:])
            return
        for i in range(len(a)):
            if used[i]:
                continue
            # The left copy is unused: placing a[i] here would repeat its branch.
            if i > 0 and a[i] == a[i - 1] and not used[i - 1]:
                continue
            used[i] = True
            path.append(a[i])
            walk()
            path.pop()
            used[i] = False

    walk()
    return result


# Approach 3: count occurrences. Each level tries each distinct value exactly once.
def permute_unique_count(nums: list[int]) -> list[list[int]]:
    count = Counter(nums)
    values = list(count)
    result: list[list[int]] = []
    path: list[int] = []

    def walk() -> None:
        if len(path) == len(nums):
            result.append(path[:])
            return
        for v in values:
            if count[v] == 0:
                continue
            count[v] -= 1
            path.append(v)
            walk()
            path.pop()
            count[v] += 1  # give one copy back

    walk()
    return result
```

```go
// Approach 1: brute force. Generate every permutation as in Permutations, then drop repeats with a set of keys.
func permuteUniqueBrute(nums []int) [][]int {
	seen := map[string]bool{}
	result := [][]int{}
	path := []int{}
	used := make([]bool, len(nums))
	var walk func()
	walk = func() {
		if len(path) == len(nums) {
			key := fmt.Sprint(path) // a slice cannot be a map key, a string can
			if !seen[key] {
				seen[key] = true
				result = append(result, slices.Clone(path))
			}
			return
		}
		for i := range nums {
			if used[i] {
				continue
			}
			used[i] = true
			path = append(path, nums[i])
			walk()
			path = path[:len(path)-1]
			used[i] = false
		}
	}
	walk()
	return result
}

// Approach 2: sort, then within a group of equal numbers use them only left to right.
func permuteUnique(nums []int) [][]int {
	a := slices.Clone(nums) // do not modify the caller's slice
	sort.Ints(a)
	result := [][]int{}
	path := []int{}
	used := make([]bool, len(a))
	var walk func()
	walk = func() {
		if len(path) == len(a) {
			result = append(result, slices.Clone(path))
			return
		}
		for i := range a {
			if used[i] {
				continue
			}
			// The left copy is unused: placing a[i] here would repeat its branch.
			if i > 0 && a[i] == a[i-1] && !used[i-1] {
				continue
			}
			used[i] = true
			path = append(path, a[i])
			walk()
			path = path[:len(path)-1]
			used[i] = false
		}
	}
	walk()
	return result
}

// Approach 3: count occurrences. Each level tries each distinct value exactly once.
func permuteUniqueCount(nums []int) [][]int {
	count := map[int]int{}
	values := []int{} // keep our own order, because Go map iteration order is random
	for _, x := range nums {
		if count[x] == 0 {
			values = append(values, x)
		}
		count[x]++
	}
	result := [][]int{}
	path := []int{}
	var walk func()
	walk = func() {
		if len(path) == len(nums) {
			result = append(result, slices.Clone(path))
			return
		}
		for _, v := range values {
			if count[v] == 0 {
				continue
			}
			count[v]--
			path = append(path, v)
			walk()
			path = path[:len(path)-1]
			count[v]++ // give one copy back
		}
	}
	walk()
	return result
}
```

```java
// Approach 1: brute force. Generate every permutation as in Permutations, then drop repeats with a set of keys.
static List<List<Integer>> permuteUniqueBrute(int[] nums) {
    Set<List<Integer>> seen = new HashSet<>(); // List has content-based equals and hashCode
    List<List<Integer>> result = new ArrayList<>();
    walkBrute(nums, new boolean[nums.length], new ArrayList<>(), seen, result);
    return result;
}
static void walkBrute(int[] nums, boolean[] used, List<Integer> path, Set<List<Integer>> seen, List<List<Integer>> result) {
    if (path.size() == nums.length) {
        List<Integer> copy = new ArrayList<>(path);
        if (seen.add(copy)) result.add(copy);
        return;
    }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        path.add(nums[i]);
        walkBrute(nums, used, path, seen, result);
        path.remove(path.size() - 1); // remove by position, not by value
        used[i] = false;
    }
}

// Approach 2: sort, then within a group of equal numbers use them only left to right.
static List<List<Integer>> permuteUnique(int[] nums) {
    int[] a = nums.clone();
    Arrays.sort(a);
    List<List<Integer>> result = new ArrayList<>();
    walk(a, new boolean[a.length], new ArrayList<>(), result);
    return result;
}
static void walk(int[] a, boolean[] used, List<Integer> path, List<List<Integer>> result) {
    if (path.size() == a.length) {
        result.add(new ArrayList<>(path));
        return;
    }
    for (int i = 0; i < a.length; i++) {
        if (used[i]) continue;
        // The left copy is unused: placing a[i] here would repeat its branch.
        if (i > 0 && a[i] == a[i - 1] && !used[i - 1]) continue;
        used[i] = true;
        path.add(a[i]);
        walk(a, used, path, result);
        path.remove(path.size() - 1);
        used[i] = false;
    }
}

// Approach 3: count occurrences. Each level tries each distinct value exactly once.
static List<List<Integer>> permuteUniqueCount(int[] nums) {
    Map<Integer, Integer> count = new LinkedHashMap<>();
    for (int x : nums) count.merge(x, 1, Integer::sum);
    List<List<Integer>> result = new ArrayList<>();
    walkCount(nums.length, count, new ArrayList<>(), result);
    return result;
}
static void walkCount(int n, Map<Integer, Integer> count, List<Integer> path, List<List<Integer>> result) {
    if (path.size() == n) {
        result.add(new ArrayList<>(path));
        return;
    }
    for (Map.Entry<Integer, Integer> e : count.entrySet()) {
        int c = e.getValue();
        if (c == 0) continue;
        e.setValue(c - 1); // changing the value through the entry does not break the loop
        path.add(e.getKey());
        walkCount(n, count, path, result);
        path.remove(path.size() - 1);
        e.setValue(c); // give one copy back
    }
}
```

```js
// Approach 1: brute force. Generate every permutation as in Permutations, then drop repeats with a set of keys.
function permuteUniqueBrute(nums) {
    const seen = new Set()
    const result = []
    const path = []
    const used = new Array(nums.length).fill(false)
    function walk() {
        if (path.length === nums.length) {
            const key = path.join(',')
            if (!seen.has(key)) {
                seen.add(key)
                result.push([...path])
            }
            return
        }
        for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue
            used[i] = true
            path.push(nums[i])
            walk()
            path.pop()
            used[i] = false
        }
    }
    walk()
    return result
}

// Approach 2: sort, then within a group of equal numbers use them only left to right.
function permuteUnique(nums) {
    const a = [...nums].sort((x, y) => x - y) // compare numbers, not strings
    const result = []
    const path = []
    const used = new Array(a.length).fill(false)
    function walk() {
        if (path.length === a.length) {
            result.push([...path])
            return
        }
        for (let i = 0; i < a.length; i++) {
            if (used[i]) continue
            // The left copy is unused: placing a[i] here would repeat its branch.
            if (i > 0 && a[i] === a[i - 1] && !used[i - 1]) continue
            used[i] = true
            path.push(a[i])
            walk()
            path.pop()
            used[i] = false
        }
    }
    walk()
    return result
}

// Approach 3: count occurrences. Each level tries each distinct value exactly once.
function permuteUniqueCount(nums) {
    const count = new Map()
    for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1)
    const values = [...count.keys()]
    const result = []
    const path = []
    function walk() {
        if (path.length === nums.length) {
            result.push([...path])
            return
        }
        for (const v of values) {
            const c = count.get(v)
            if (c === 0) continue
            count.set(v, c - 1)
            path.push(v)
            walk()
            path.pop()
            count.set(v, c) // give one copy back
        }
    }
    walk()
    return result
}
```

```php
<?php
// Approach 1: brute force. Generate every permutation as in Permutations, then drop repeats with a set of keys.
function permuteUniqueBrute(array $nums): array {
    $seen = [];
    $result = [];
    $path = [];
    $used = array_fill(0, count($nums), false);
    $walk = function () use (&$walk, &$seen, &$result, &$path, &$used, $nums): void {
        if (count($path) === count($nums)) {
            $key = implode(',', $path);
            if (!isset($seen[$key])) {
                $seen[$key] = true;
                $result[] = $path; // PHP arrays are copied on assignment, no manual copy needed
            }
            return;
        }
        for ($i = 0; $i < count($nums); $i++) {
            if ($used[$i]) continue;
            $used[$i] = true;
            $path[] = $nums[$i];
            $walk();
            array_pop($path);
            $used[$i] = false;
        }
    };
    $walk();
    return $result;
}

// Approach 2: sort, then within a group of equal numbers use them only left to right.
function permuteUnique(array $nums): array {
    $a = $nums;
    sort($a); // sort works in place and renumbers keys 0..n-1
    $result = [];
    $path = [];
    $used = array_fill(0, count($a), false);
    $walk = function () use (&$walk, &$result, &$path, &$used, $a): void {
        if (count($path) === count($a)) {
            $result[] = $path;
            return;
        }
        for ($i = 0; $i < count($a); $i++) {
            if ($used[$i]) continue;
            // The left copy is unused: placing a[i] here would repeat its branch.
            if ($i > 0 && $a[$i] === $a[$i - 1] && !$used[$i - 1]) continue;
            $used[$i] = true;
            $path[] = $a[$i];
            $walk();
            array_pop($path);
            $used[$i] = false;
        }
    };
    $walk();
    return $result;
}

// Approach 3: count occurrences. Each level tries each distinct value exactly once.
function permuteUniqueCount(array $nums): array {
    $count = array_count_values($nums);
    $values = array_keys($count);
    $n = count($nums);
    $result = [];
    $path = [];
    $walk = function () use (&$walk, &$count, &$result, &$path, $values, $n): void {
        if (count($path) === $n) {
            $result[] = $path;
            return;
        }
        foreach ($values as $v) {
            if ($count[$v] === 0) continue;
            $count[$v]--;
            $path[] = $v;
            $walk();
            array_pop($path);
            $count[$v]++; // give one copy back
        }
    };
    $walk();
    return $result;
}
```

```rust
// Approach 1: brute force. Generate every permutation as in Permutations, then drop repeats with a set of keys.
fn permute_unique_brute(nums: &[i32]) -> Vec<Vec<i32>> {
    fn walk(nums: &[i32], used: &mut Vec<bool>, path: &mut Vec<i32>,
            seen: &mut HashSet<Vec<i32>>, result: &mut Vec<Vec<i32>>) {
        if path.len() == nums.len() {
            if seen.insert(path.clone()) { // insert returns false if already present
                result.push(path.clone());
            }
            return;
        }
        for i in 0..nums.len() {
            if used[i] { continue; }
            used[i] = true;
            path.push(nums[i]);
            walk(nums, used, path, seen, result);
            path.pop();
            used[i] = false;
        }
    }
    let mut result = Vec::new();
    walk(nums, &mut vec![false; nums.len()], &mut Vec::new(), &mut HashSet::new(), &mut result);
    result
}

// Approach 2: sort, then within a group of equal numbers use them only left to right.
fn permute_unique(nums: Vec<i32>) -> Vec<Vec<i32>> {
    fn walk(a: &[i32], used: &mut Vec<bool>, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        if path.len() == a.len() {
            result.push(path.clone());
            return;
        }
        for i in 0..a.len() {
            if used[i] { continue; }
            // The left copy is unused: placing a[i] here would repeat its branch.
            if i > 0 && a[i] == a[i - 1] && !used[i - 1] { continue; }
            used[i] = true;
            path.push(a[i]);
            walk(a, used, path, result);
            path.pop();
            used[i] = false;
        }
    }
    let mut a = nums;
    a.sort_unstable();
    let mut result = Vec::new();
    walk(&a, &mut vec![false; a.len()], &mut Vec::new(), &mut result);
    result
}

// Approach 3: count occurrences. Each level tries each distinct value exactly once.
fn permute_unique_count(nums: &[i32]) -> Vec<Vec<i32>> {
    fn walk(n: usize, counts: &mut Vec<(i32, usize)>, path: &mut Vec<i32>, result: &mut Vec<Vec<i32>>) {
        if path.len() == n {
            result.push(path.clone());
            return;
        }
        for k in 0..counts.len() {
            if counts[k].1 == 0 { continue; }
            counts[k].1 -= 1;
            path.push(counts[k].0);
            walk(n, counts, path, result);
            path.pop();
            counts[k].1 += 1; // give one copy back
        }
    }
    let mut map = BTreeMap::new();
    for &x in nums { *map.entry(x).or_insert(0usize) += 1; }
    // Copy into a Vec so the loop can read and modify it without fighting the borrow checker.
    let mut counts: Vec<(i32, usize)> = map.into_iter().collect();
    let mut result = Vec::new();
    walk(nums.len(), &mut counts, &mut Vec::new(), &mut result);
    result
}
```

Each file checks 8 cases. Seven fixed cases are `[1, 1, 2]`, `[1, 2, 3]`, `[1]`, `[2, 2, 2]`, `[1, 1, 2, 2]`, `[3, 3, 0, 3]` and an array with negative numbers. In each case, all three approaches must return exactly the expected set of permutations. The eighth case uses `[-1, 2, -1, 2, 1, -1, 2, 1]`, which has 8! / (3! · 3! · 2!) = 560 distinct permutations: approach 2 must return all 560 sequences without repeats and match the other two approaches. The result in all seven languages:

```text
8/8 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurements from the section above:

```text
brute force + key set: 109601 calls, 40320 leaves, 2520 distinct, 10.4 ms
skip when left copy unused: 7365 calls, 2520 leaves, 2520 distinct, 2.1 ms
skip when left copy in use: 16201 calls, 2520 leaves, 2520 distinct, 1.8 ms
count occurrences: 7365 calls
```

## Misconceptions and common traps

- **Forgetting to sort.** The condition `a[i] == a[i − 1]` only sees duplicates when they are adjacent. With `[1, 2, 1]` unsorted, I got 6 sequences, each repeated twice.
- **Dropping the `!used[i − 1]` part and only comparing `a[i] == a[i − 1]`.** The second copy of a group can never be chosen, even when the first is already in `path`. For `[1, 1, 2]` the result is an empty list.
- **Thinking the sort must be truly ascending.** All that matters is that equal copies are adjacent. JavaScript's default `sort()` compares as strings, so `[10, -10, 2, -10]` becomes `[-10, -10, 10, 2]`. The order is wrong, but equal copies are still adjacent, and `[10, -10, 2, -10, 10]` still gives exactly 30 sequences. The JavaScript file compares numbers anyway, to make the intent clear.
- **Using `used[i − 1]` and believing it is wrong.** It is correct, only slower because of dead branches (16,201 against 7,365 calls above).
- **Set keys.** Python does not allow a `list` in a `set` (`TypeError: unhashable type: 'list'`), so use a `tuple`. Go does not allow a slice as a map key, so the Go file turns `path` into a string with `fmt.Sprint`. Java can use a `List` as a key because `equals` and `hashCode` are content-based, but it must insert a copy, not the `path` that keeps changing.
- **Java `path.remove(a[i])` with `a[i]` of type `int`.** Java picks `remove(int index)`, which removes by **position**, not by value. To drop the last element, write `path.remove(path.size() - 1)` explicitly.
- **Go iterates maps in random order.** Approach 3 is still correct, but the order of the sequences changes between runs. The Go file keeps a separate `values` slice in first-seen order so the output is stable.
- **Rust and the borrow checker.** Iterating over a `HashMap` while modifying it in the loop does not compile. The Rust file copies the count table into a `Vec<(i32, usize)>` and modifies it by index.

## Self-check questions

> [!question]- How many distinct permutations does `[1, 1, 1, 2]` have?
> 4! / 3! = 4. The 2 sits in one of four positions, and the other three are 1s.

> [!question]- Why does the skip condition use `!used[i − 1]` rather than `i > start` as in Subsets II?
> Permutations have no start index: every level scans again from 0. If copy i − 1 is not in `path`, it was either already tried as a left sibling at this very level, or it would have to come after copy i. Both cases produce a duplicate or break the order, so skip i.

> [!question]- Does the count-table approach need sorting?
> No. Each level tries each value once, so two copies of the same value are never two sibling branches. The order of the values only changes the order of the output.

> [!question]- With the `!used[i − 1]` rule, does the tree have dead branches?
> No. At every node, the first unused copy of each group can always be chosen, so every prefix reaches a leaf. That is why the number of calls (7,365) equals exactly the number of distinct prefixes.

## References

- [LeetCode 47, Permutations II](https://leetcode.com/problems/permutations-ii/)
- [Jeff Erickson, Algorithms, chapter 2: Backtracking](https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf)
- [MDN: Array.prototype.sort, default order compares strings](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) · [Python collections.Counter](https://docs.python.org/3/library/collections.html#collections.Counter) · [Java List.remove(int)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#remove(int)) · [Go spec: map types](https://go.dev/ref/spec#Map_types)
