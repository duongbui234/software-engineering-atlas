---
title: "Greatest Common Divisor Traversal"
description: "Check that every pair of indices can reach each other through steps whose GCD exceeds 1, by merging indices through prime factors instead of trying every pair."
date: 2026-12-05
tags: [algorithms, neetcode, graph, union-find, math]
type: problem
level: advanced
draft: false
lc: 2709
lang: en
sources:
  - https://leetcode.com/problems/greatest-common-divisor-traversal/
  - https://cp-algorithms.com/algebra/prime-sieve-linear.html
  - https://cp-algorithms.com/data_structures/disjoint_set_union.html
---

> [!tldr] Quick read
> - Each index is a vertex. Two indices share an edge when their values have a [[en/concepts/euclidean-algorithm|GCD]] above 1, that is, at least one common prime factor. The problem asks whether that graph has exactly one [[en/concepts/connected-component|connected component]].
> - Trying every pair and merging with [[en/concepts/disjoint-set-union|Union-Find]] is correct, but costs n(n−1)/2 GCD computations: 5·10⁹ when n = 10⁵.
> - Instead of linking two indices to each other, link each index to its **prime factors**. A table `owner[p]` remembers the first index containing p, and every later index containing p only merges with that one.
> - A [[en/concepts/smallest-prime-factor-sieve|smallest prime factor sieve]] factors each number in O(log V). On 10⁴ random numbers, trying every pair takes 6.3 seconds and merging by factor takes 2 ms.
> - Edge traps: a single element is always `true`; a 1 with n > 1 is always `false`, because 1 has no prime factor.

> [!info] Context
> LeetCode 2709 (Hard), from [[en/posts/2026-11-27-neetcode-union-find|station 4: Union-Find]] on [[en/series/neetcode-grph|the NeetCode Graphs line]]. That station merges groups when the edges are given. Here the edges are not given: I have to infer them from arithmetic, and the trick is to never list them all. You only need arrays, loops and the remainder operator.

> [!abstract]- Quick glossary for this post (click to open)
> - The **GCD** (greatest common divisor) of a and b is the largest number dividing both. A GCD above 1 means a and b share at least one prime. To compute it: the [[en/concepts/euclidean-algorithm|Euclidean algorithm]].
> - The **prime factors** of 60 are 2, 3 and 5, because 60 = 2² · 3 · 5. I only care about the *set* of factors, not the exponents.
> - [[en/concepts/disjoint-set-union|DSU]] (Union-Find) keeps disjoint groups, with `find` returning a group's root and `union` merging two groups. Here it also counts the groups left.
> - A **sieve** precomputes a table for every number from 2 to V by crossing out multiples. The table `spf[x]` stores the smallest prime factor of x.
> - V is the largest value in the array, at most 10⁵.

## Picture it first: clubs by prime factor

Each array element is a person. Each prime is a club. The person holding 15 joins club 3 and club 5; the person holding 7 joins only club 7. Two people know each other directly when they share a club, and a message passes through friends of friends. The question is whether a message from anyone can reach everyone else.

No club needs every pair of members to shake hands: each club only needs a **club leader**, the first person to arrive, and everyone who arrives later connects to the leader. Members of the same club are still connected through the leader.

| Everyday life | Concept |
|---|---|
| A person | an index i in `nums` |
| A club | a prime p |
| A person joins club p | p divides `nums[i]` |
| Two people share a club | `gcd(nums[i], nums[j]) > 1` |
| The leader of club p | `owner[p]`, the first index containing p |
| Connecting to the leader | `union(owner[p], i)` |
| A quick lookup of "which clubs does this number join" | the `spf` sieve |
| A person holding 1, in no club | an isolated index, answer `false` |

For the array `[15, 7, 21, 25]`, the three clubs 3, 5 and 7 tie all four people into one group, even though 7 and 25 share no factor:

```mermaid
flowchart LR
  A["i=0: 15"] --- P3(("3"))
  A --- P5(("5"))
  B["i=1: 7"] --- P7(("7"))
  C["i=2: 21"] --- P3
  C --- P7
  D["i=3: 25"] --- P5
```

## The problem: can every pair of indices reach each other

You get an array `nums` of 1 to 10⁵ elements, each from 1 to 10⁵. From index i you may step to index j (i ≠ j) when `gcd(nums[i], nums[j]) > 1`. Return `true` if for **every** pair i < j some sequence of steps leads from i to j, and `false` otherwise.

My own examples: `[10, 7, 21]` gives `false`, because 10 shares no factor with 7 or 21. `[5, 10, 7, 14]` gives `true`: 5–10 through factor 5, 7–14 through 7, and 10–14 through 2 joins the two groups. The original problem is [LeetCode 2709](https://leetcode.com/problems/greatest-common-divisor-traversal/).

"Every pair can reach each other" is exactly "the graph is connected". So the answer depends only on the final number of groups: 1 means `true`.

## How it works

### Approach 1: try every pair, O(n² log V)

Walk every pair i < j, compute the GCD with the Euclidean algorithm, and merge the two indices when the GCD exceeds 1. At the end, check that the DSU has exactly one group. This is correct and easy to verify, so I keep it as the reference solution in every file.

It costs n(n−1)/2 GCD calls, each O(log V). With n = 10⁵ that is about 5·10⁹ calls, far beyond the time limit.

### Approach 2: merge by prime factor, O(V log log V + n log V)

Two numbers have a GCD above 1 exactly when they share a prime p. So instead of asking each pair, I ask each number "which primes p do you contain", then connect through p:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  S["sieve spf[x]<br/>for x from 2 to V"] --> L["take the next index i"]
  L --> Q1["nums[i] = 1?<br/>yes: return false"]
  Q1 -->|"no"| F["p = spf[v]<br/>smallest factor left"]
  F --> U["owner[p] empty: store i<br/>else: union(owner[p], i)"]
  U --> D["divide v by p<br/>until none is left"]
  D -->|"v > 1"| F
  D -->|"v = 1"| L
  L -->|"array done"| E["exactly 1 group left?"]
```

Step by step:

| Step | What happens | Why |
|---|---|---|
| 1 | Sieve `spf` up to V = max(nums) | to factor each number without trial division |
| 2 | For each i, repeat `p = spf[v]` and divide v by p until no p is left | each round extracts one **distinct** prime factor |
| 3 | If `owner[p]` is empty, store i; otherwise `union(owner[p], i)` | every index containing p joins the first index containing p |
| 4 | On `nums[i] = 1` with n > 1, return `false` at once | 1 has no factor, so that index has no edge |
| 5 | Return `groups == 1` | connected when only one group is left |

Why is linking to `owner[p]` enough? Suppose k indices contain p. Approach 1 links k(k−1)/2 pairs; approach 2 links k − 1 times, each time to the same index. After k − 1 merges all k indices are in one group, so the remaining edges change nothing. The total number of `union` calls is at most the total count of distinct factors over all elements.

With V ≤ 10⁵, a number has at most 6 distinct prime factors, because 2 · 3 · 5 · 7 · 11 · 13 = 30,030, and multiplying by 17 goes past 10⁵. So each index causes at most 6 `union` calls.

**Complexity.** The sieve costs O(V log log V), each number is factored in O(log V) divisions, and a DSU with [[en/concepts/path-compression|path compression]] and [[en/concepts/union-by-size|union by size]] is nearly O(1) per operation. In total O(V log log V + n log V) time and O(n + V) memory.

### Measuring both approaches

The TypeScript file has a `--do` flag that times both approaches on n random numbers in [2, 10⁵] (Node 24, one machine):

| n | Try every pair | Merge by factor |
|---|---|---|
| 1,000 | 60.5 ms | 0.6 ms |
| 3,000 | 545.0 ms | 0.9 ms |
| 10,000 | 6,295.8 ms | 2.0 ms |
| 100,000 | not run (estimated about 10 minutes) | 16.8 ms |

The pairwise time grows about 9–12 times whenever n grows roughly 3 times, the shape of O(n²). The factor approach depends almost only on the cost of the sieve.

## Runnable example

[TypeScript](../code/neetcode-greatest-common-divisor-traversal/solution.ts) · [Python](../code/neetcode-greatest-common-divisor-traversal/solution.py) · [Go](../code/neetcode-greatest-common-divisor-traversal/solution.go) · [Java](../code/neetcode-greatest-common-divisor-traversal/solution.java) · [JavaScript](../code/neetcode-greatest-common-divisor-traversal/solution.js) · [PHP](../code/neetcode-greatest-common-divisor-traversal/solution.php) · [Rust](../code/neetcode-greatest-common-divisor-traversal/solution.rs)

Each file has both approaches and a DSU class (non-recursive root lookup, path compression, union by size, group count). Ten test cases:
- seven small arrays, each checked with both approaches: `[15, 7, 21, 25]` → true, `[10, 7, 21]` → false, `[9]` → true, `[1, 1]` → false, `[4, 1, 8]` → false, `[6, 35]` → false (two composites with no common factor), `[5, 10, 7, 14]` → true (joined indirectly through 2);
- 300 random arrays (n ≤ 60, values ≤ 60, from a MINSTD generator with seed 2709), where both approaches must agree;
- 10⁵ even numbers → true, and the same array with one element replaced by the prime 99,991 → false.

The tabs below show approach 2 from each file:

```ts
function canTraverseAllPairs(nums: number[]): boolean {
  const n = nums.length
  if (n === 1) return true
  let maxV = 0
  for (const v of nums) maxV = Math.max(maxV, v)
  const spf = new Int32Array(maxV + 1)
  for (let i = 2; i <= maxV; i++) {
    if (spf[i] !== 0) continue
    for (let j = i; j <= maxV; j += i) if (spf[j] === 0) spf[j] = i
  }
  const owner = new Int32Array(maxV + 1).fill(-1)
  const dsu = new DisjointSet(n)
  for (let i = 0; i < n; i++) {
    let v = nums[i]
    if (v === 1) return false
    while (v > 1) {
      const p = spf[v]
      if (owner[p] === -1) owner[p] = i
      else dsu.union(owner[p], i)
      while (v % p === 0) v /= p
    }
  }
  return dsu.groups === 1
}
```

```python
def can_traverse_all_pairs(nums):
    n = len(nums)
    if n == 1:
        return True
    max_v = max(nums)
    spf = [0] * (max_v + 1)
    for i in range(2, max_v + 1):
        if spf[i] == 0:
            for j in range(i, max_v + 1, i):
                if spf[j] == 0:
                    spf[j] = i
    owner = [-1] * (max_v + 1)
    dsu = DisjointSet(n)
    for i, v in enumerate(nums):
        if v == 1:
            return False
        while v > 1:
            p = spf[v]
            if owner[p] == -1:
                owner[p] = i
            else:
                dsu.union(owner[p], i)
            while v % p == 0:
                v //= p
    return dsu.groups == 1
```

```go
func canTraverseAllPairs(nums []int) bool {
	n := len(nums)
	if n == 1 {
		return true
	}
	maxV := 0
	for _, v := range nums {
		maxV = max(maxV, v)
	}
	spf := make([]int, maxV+1)
	for i := 2; i <= maxV; i++ {
		if spf[i] != 0 {
			continue
		}
		for j := i; j <= maxV; j += i {
			if spf[j] == 0 {
				spf[j] = i
			}
		}
	}
	owner := make([]int, maxV+1)
	for i := range owner {
		owner[i] = -1
	}
	d := newDisjointSet(n)
	for i, v := range nums {
		if v == 1 {
			return false
		}
		for v > 1 {
			p := spf[v]
			if owner[p] == -1 {
				owner[p] = i
			} else {
				d.union(owner[p], i)
			}
			for v%p == 0 {
				v /= p
			}
		}
	}
	return d.groups == 1
}
```

```java
static boolean canTraverseAllPairs(int[] nums) {
    int n = nums.length;
    if (n == 1) return true;
    int maxV = 0;
    for (int v : nums) maxV = Math.max(maxV, v);
    int[] spf = new int[maxV + 1];
    for (int i = 2; i <= maxV; i++) {
        if (spf[i] != 0) continue;
        for (int j = i; j <= maxV; j += i) if (spf[j] == 0) spf[j] = i;
    }
    int[] owner = new int[maxV + 1];
    Arrays.fill(owner, -1);
    DisjointSet dsu = new DisjointSet(n);
    for (int i = 0; i < n; i++) {
        int v = nums[i];
        if (v == 1) return false;
        while (v > 1) {
            int p = spf[v];
            if (owner[p] == -1) owner[p] = i;
            else dsu.union(owner[p], i);
            while (v % p == 0) v /= p;
        }
    }
    return dsu.groups == 1;
}
```

```javascript
function canTraverseAllPairs(nums) {
  const n = nums.length
  if (n === 1) return true
  let maxV = 0
  for (const v of nums) maxV = Math.max(maxV, v)
  const spf = new Int32Array(maxV + 1)
  for (let i = 2; i <= maxV; i++) {
    if (spf[i] !== 0) continue
    for (let j = i; j <= maxV; j += i) if (spf[j] === 0) spf[j] = i
  }
  const owner = new Int32Array(maxV + 1).fill(-1)
  const dsu = new DisjointSet(n)
  for (let i = 0; i < n; i++) {
    let v = nums[i]
    if (v === 1) return false
    while (v > 1) {
      const p = spf[v]
      if (owner[p] === -1) owner[p] = i
      else dsu.union(owner[p], i)
      while (v % p === 0) v /= p
    }
  }
  return dsu.groups === 1
}
```

```php
function canTraverseAllPairs(array $nums): bool {
    $n = count($nums);
    if ($n === 1) return true;
    $maxV = max($nums);
    $spf = array_fill(0, $maxV + 1, 0);
    for ($i = 2; $i <= $maxV; $i++) {
        if ($spf[$i] !== 0) continue;
        for ($j = $i; $j <= $maxV; $j += $i) if ($spf[$j] === 0) $spf[$j] = $i;
    }
    $owner = array_fill(0, $maxV + 1, -1);
    $dsu = new DisjointSet($n);
    foreach ($nums as $i => $v) {
        if ($v === 1) return false;
        while ($v > 1) {
            $p = $spf[$v];
            if ($owner[$p] === -1) $owner[$p] = $i;
            else $dsu->union($owner[$p], $i);
            while ($v % $p === 0) $v = intdiv($v, $p);
        }
    }
    return $dsu->groups === 1;
}
```

```rust
fn can_traverse_all_pairs(nums: &[i32]) -> bool {
    let n = nums.len();
    if n == 1 {
        return true;
    }
    let max_v = *nums.iter().max().unwrap() as usize;
    let mut spf = vec![0usize; max_v + 1];
    for i in 2..=max_v {
        if spf[i] != 0 {
            continue;
        }
        for j in (i..=max_v).step_by(i) {
            if spf[j] == 0 {
                spf[j] = i;
            }
        }
    }
    let mut owner: Vec<Option<usize>> = vec![None; max_v + 1];
    let mut dsu = DisjointSet::new(n);
    for (i, &value) in nums.iter().enumerate() {
        if value == 1 {
            return false;
        }
        let mut v = value as usize;
        while v > 1 {
            let p = spf[v];
            match owner[p] {
                None => owner[p] = Some(i),
                Some(first) => dsu.union(first, i),
            }
            while v % p == 0 {
                v /= p;
            }
        }
    }
    dsu.groups == 1
}
```


```text
10/10 ca đúng
```

All seven files print the same line ("10/10 cases correct"). Run as `node solution.ts --do`, the TypeScript file also prints the timing lines from the table above.

## Misconceptions and common traps

- **"I must build the graph and run BFS."** Building the graph pair by pair still means up to n²/2 edges. What matters is the number of groups, not the edges themselves, so DSU through factors skips listing edges entirely.
- **Linking every pair that contains p.** With 5·10⁴ even numbers, linking each pair through factor 2 is O(n²) again. Linking to `owner[p]` is enough.
- **Forgetting the 1.** No prime divides 1, so an index holding 1 has no edge. With n > 1 the answer is always `false`, even for `[1, 1]`: gcd(1, 1) = 1, which is not above 1.
- **Forgetting n = 1.** There is no pair to check, so `[1]` and `[9]` are both `true`. The code returns `true` before looking at 1.
- **Assuming two composites always connect.** 6 = 2 · 3 and 35 = 5 · 7 share no factor, so `[6, 35]` is `false`.
- **Counting exponents.** For 8 = 2³, the inner loop divides out every factor 2 before taking the next `spf`. If it divided only once, `spf[4] = 2` would return 2 again and merge needlessly with `owner[2]`; the result stays correct but costs extra rounds.
- **Java: `int` overflow when the sieve starts at i·i.** The familiar sieve crosses out from `i * i`, and for i > 46,340 `i * i` exceeds 2³¹ − 1 and turns negative. The Java file here crosses out from `j = i`, so it never hits this; starting from i·i needs a cast to `long`.
- **Python and PHP: recursive `find`.** A long merge chain can push a recursive `find` past Python's limit of 1,000 frames. Every file here finds the root with a loop, then compresses the path in a second pass.
- **Go: built-in `max` since Go 1.21.** Older Go needs a hand-written `max`.
- **Rust: `Option<usize>` for `owner`.** A `usize` index has no −1, so an empty slot is `None` instead of a special number.

## Self-check questions

> [!question]- Why is "every pair i < j can reach each other" equivalent to "the DSU has exactly one group"?
> Reaching each other in several steps means being in the same connected component. Every pair in the same component means there is only one component.

> [!question]- k indices contain factor 3. How many `union` calls does approach 2 make for this factor, and why is that enough?
> k − 1 calls, each between `owner[3]` and a new index. After that, all k indices share a group with `owner[3]`, so every pair among them is in the same group.

> [!question]- Without the sieve, would trial division from 2 to √v for each number pass?
> Yes. √10⁵ ≈ 316, so 10⁵ numbers cost about 3·10⁷ divisions, still within the limit. The sieve only makes factoring faster (O(log v) per number) in exchange for O(V) memory.

> [!question]- Why is `[5, 10, 7, 14]` `true` even though 5 and 7 share no factor?
> 5 links 10 through factor 5, 7 links 14 through 7, and 10 links 14 through 2. The path 5 → 10 → 14 → 7 goes through two intermediate steps.

## References

- [Greatest Common Divisor Traversal (LeetCode 2709)](https://leetcode.com/problems/greatest-common-divisor-traversal/)
- [cp-algorithms: Linear Sieve](https://cp-algorithms.com/algebra/prime-sieve-linear.html), on the smallest prime factor table
- [cp-algorithms: Disjoint Set Union](https://cp-algorithms.com/data_structures/disjoint_set_union.html)
- [[en/posts/2026-11-27-neetcode-union-find|Station 4: Union-Find]] and the [[en/concepts/euclidean-algorithm|Euclidean algorithm]]
