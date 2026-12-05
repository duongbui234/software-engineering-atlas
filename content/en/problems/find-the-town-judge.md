---
title: "Find the Town Judge"
description: "Find the person everyone else trusts who trusts nobody: count in-degree and out-degree on a directed graph, or fold them into a single score."
date: 2026-12-05
tags: [algorithms, neetcode, graph]
type: problem
level: beginner
draft: false
lc: 997
lang: en
sources:
  - https://leetcode.com/problems/find-the-town-judge/
  - https://en.wikipedia.org/wiki/Degree_(graph_theory)
---

> [!tldr] Quick read
> - Each pair `[a, b]` is an arrow "a trusts b". The judge is the person who **trusts nobody** and **is trusted by all n − 1 others**. If exactly one such person exists, return their number; otherwise return −1.
> - On a directed graph, that is the vertex with [[en/concepts/out-degree|out-degree]] 0 and [[en/concepts/in-degree|in-degree]] n − 1. Count both degree arrays in one pass: O(n + T).
> - Fold them into one score array = in-degree − out-degree. In-degree cannot exceed n − 1 and out-degree cannot be negative, so a score of n − 1 happens **only when** in-degree is n − 1 and out-degree is 0.
> - Trying each person and scanning the whole trust list also works, but costs O(n·T): 218 ms against 0.4 ms on a town of 1,000 people.

> [!info] Context
> LeetCode 997 (Easy) belongs to [[en/posts/2026-11-26-neetcode-topological-sort|station GRPH-03: Topological Sort]] on the **NeetCode Graphs line**. That station teaches counting [[en/concepts/in-degree|in-degree]] to run Kahn's algorithm. Here nothing needs ordering: counting in-degree and out-degree once is enough to answer. You only need arrays and loops.

> [!abstract]- Quick glossary for this post (click to open)
> - **Directed graph**: each edge is an arrow. Here each person is a vertex and `[a, b]` is the arrow a → b.
> - A vertex's [[en/concepts/in-degree|in-degree]] is the number of arrows coming into it: how many people trust that person.
> - [[en/concepts/out-degree|Out-degree]] is the number of arrows going out: how many people that person trusts.
> - n is the number of people, T the number of trust pairs (`trust.length`).

## Picture it first: a village vote of confidence

Each villager casts a vote for every person they trust, one vote per person. The real judge receives a vote from everyone else and casts no vote at all. The vote counter only has to write two numbers next to each name: votes received and votes cast.

| Everyday life | Concept |
|---|---|
| A villager | a vertex, numbered 1 to n |
| A "I trust you" vote | a directed edge a → b |
| Votes received | [[en/concepts/in-degree\|in-degree]] |
| Votes cast | [[en/concepts/out-degree\|out-degree]] |
| The judge | the vertex with in-degree n − 1 and out-degree 0 |
| One "received minus cast" number | the `score` array |

## The problem: who is the judge?

The town has n people, `1 ≤ n ≤ 1000`, numbered 1 to n. The list `trust` holds 0 to 10⁴ distinct pairs `[a, b]` with `a ≠ b`, meaning a trusts b. The judge, if there is one, trusts nobody and is trusted by everyone else. Return the judge's number, or −1 if no one meets both conditions.

My own example: n = 4 with `[1, 3]`, `[2, 3]`, `[4, 3]` gives 3. Add `[3, 2]` and 3 now trusts someone, so the answer becomes −1. The original problem is at [LeetCode 997](https://leetcode.com/problems/find-the-town-judge/).

## How it works

### At most one judge

For n ≥ 2, suppose there are two judges A and B. B is trusted by everyone else, A included, so A trusts B. But a judge trusts nobody: contradiction. So the answer is unique, and the search can stop at the first person who qualifies. For n = 1, the only person trusts nobody and "everyone else" is empty, so that person is the judge.

### Approach 1: try each person

For each p from 1 to n, scan all of `trust`: does any pair start with p, and how many pairs end with p? Correct, but it costs O(n·T) time and O(1) auxiliary space. With n = 1,000 and T = 10⁴, that is up to 10⁷ steps.

### Approach 2: count both degrees in one pass

```mermaid
flowchart TB
  A["visit each pair a → b<br/>once"]
  B["out-degree of a + 1<br/>in-degree of b + 1"]
  C["find p with out-degree 0<br/>and in-degree n − 1"]
  D["return p, or −1<br/>if there is none"]
  A --> B --> C --> D
```

One pass over `trust` (O(T)) and one pass over the n people (O(n)): O(n + T) time in total, O(n) auxiliary space for the two arrays.

### Approach 3: one score array

Each pair `a → b` takes 1 point from a and gives 1 point to b, so `score[p] = in-degree − out-degree`. Why is checking `score[p] = n − 1` enough?

- p's in-degree is at most n − 1, because the pairs are distinct and nobody trusts themselves.
- Out-degree is never negative.

So `in-degree − out-degree = n − 1` forces in-degree n − 1 and out-degree 0. This argument relies on the problem's "distinct pairs" condition. If a pair appeared twice, in-degree could exceed n − 1 and both approach 2 and approach 3 would count wrong.

### Measuring a town of 1,000 people

The TypeScript version builds a town of 1,000 people with person 777 as the judge and 10⁴ trust pairs, then times each approach 5 times and takes the median (Node 24 on my machine):

| Approach | Time |
|---|---|
| Try each person | 217.72 ms |
| Two degree arrays | 0.35 ms |
| One score array | 0.45 ms |

Trying each person stops at person 777, so it scanned `trust` 777 times, about 7.8 million pair reads. The two counting approaches read each pair once. The gap between 0.35 ms and 0.45 ms is within measurement noise.

## Runnable example

[TypeScript](../code/neetcode-find-the-town-judge/solution.ts) · [Python](../code/neetcode-find-the-town-judge/solution.py) · [Go](../code/neetcode-find-the-town-judge/solution.go) · [Java](../code/neetcode-find-the-town-judge/solution.java) · [JavaScript](../code/neetcode-find-the-town-judge/solution.js) · [PHP](../code/neetcode-find-the-town-judge/solution.php) · [Rust](../code/neetcode-find-the-town-judge/solution.rs)

Each file runs all three approaches on nine cases: a single person with no trust at all, two people who don't trust each other, a clear judge, a judge who trusts someone, one missing vote, everyone trusting everyone, in-degree n − 1 but nonzero out-degree, the town of 1,000 people, and 300 random towns (half with a planted judge) where the three approaches must agree.

```ts
// Approach 1: try each person as the judge, scanning the whole trust list each time. O(n·T).
function findJudgeBrute(n: number, trust: number[][]): number {
  for (let p = 1; p <= n; p++) {
    let trustsSomeone = false
    let trustedBy = 0
    for (const [a, b] of trust) {
      if (a === p) trustsSomeone = true
      if (b === p) trustedBy++
    }
    if (!trustsSomeone && trustedBy === n - 1) return p
  }
  return -1
}

// Approach 2: count in-degree (trusted by) and out-degree (trusts others). O(n + T).
function findJudgeDegrees(n: number, trust: number[][]): number {
  const inDeg = new Array<number>(n + 1).fill(0)
  const outDeg = new Array<number>(n + 1).fill(0)
  for (const [a, b] of trust) {
    outDeg[a]++
    inDeg[b]++
  }
  for (let p = 1; p <= n; p++) {
    if (outDeg[p] === 0 && inDeg[p] === n - 1) return p
  }
  return -1
}

// Approach 3: one score array = in-degree − out-degree. Only the judge reaches n − 1.
function findJudge(n: number, trust: number[][]): number {
  const score = new Array<number>(n + 1).fill(0)
  for (const [a, b] of trust) {
    score[a]--
    score[b]++
  }
  for (let p = 1; p <= n; p++) {
    if (score[p] === n - 1) return p
  }
  return -1
}
```

```python
# Approach 1: try each person as the judge, scanning the whole trust list each time. O(n·T).
def find_judge_brute(n, trust):
    for p in range(1, n + 1):
        trusts_someone = any(a == p for a, _ in trust)
        trusted_by = sum(1 for _, b in trust if b == p)
        if not trusts_someone and trusted_by == n - 1:
            return p
    return -1


# Approach 2: count in-degree (trusted by) and out-degree (trusts others). O(n + T).
def find_judge_degrees(n, trust):
    in_deg = [0] * (n + 1)
    out_deg = [0] * (n + 1)
    for a, b in trust:
        out_deg[a] += 1
        in_deg[b] += 1
    for p in range(1, n + 1):
        if out_deg[p] == 0 and in_deg[p] == n - 1:
            return p
    return -1


# Approach 3: one score array = in-degree − out-degree. Only the judge reaches n − 1.
def find_judge(n, trust):
    score = [0] * (n + 1)
    for a, b in trust:
        score[a] -= 1
        score[b] += 1
    for p in range(1, n + 1):
        if score[p] == n - 1:
            return p
    return -1
```

```go
// Approach 1: try each person as the judge, scanning the whole trust list each time. O(n·T).
func findJudgeBrute(n int, trust [][]int) int {
	for p := 1; p <= n; p++ {
		trustsSomeone, trustedBy := false, 0
		for _, t := range trust {
			if t[0] == p {
				trustsSomeone = true
			}
			if t[1] == p {
				trustedBy++
			}
		}
		if !trustsSomeone && trustedBy == n-1 {
			return p
		}
	}
	return -1
}

// Approach 2: count in-degree (trusted by) and out-degree (trusts others). O(n + T).
func findJudgeDegrees(n int, trust [][]int) int {
	inDeg := make([]int, n+1)
	outDeg := make([]int, n+1)
	for _, t := range trust {
		outDeg[t[0]]++
		inDeg[t[1]]++
	}
	for p := 1; p <= n; p++ {
		if outDeg[p] == 0 && inDeg[p] == n-1 {
			return p
		}
	}
	return -1
}

// Approach 3: one score array = in-degree − out-degree. Only the judge reaches n − 1.
func findJudge(n int, trust [][]int) int {
	score := make([]int, n+1)
	for _, t := range trust {
		score[t[0]]--
		score[t[1]]++
	}
	for p := 1; p <= n; p++ {
		if score[p] == n-1 {
			return p
		}
	}
	return -1
}
```

```java
// Approach 1: try each person as the judge, scanning the whole trust list each time. O(n·T).
static int findJudgeBrute(int n, int[][] trust) {
    for (int p = 1; p <= n; p++) {
        boolean trustsSomeone = false;
        int trustedBy = 0;
        for (int[] t : trust) {
            if (t[0] == p) trustsSomeone = true;
            if (t[1] == p) trustedBy++;
        }
        if (!trustsSomeone && trustedBy == n - 1) return p;
    }
    return -1;
}

// Approach 2: count in-degree (trusted by) and out-degree (trusts others). O(n + T).
static int findJudgeDegrees(int n, int[][] trust) {
    int[] inDeg = new int[n + 1];
    int[] outDeg = new int[n + 1];
    for (int[] t : trust) {
        outDeg[t[0]]++;
        inDeg[t[1]]++;
    }
    for (int p = 1; p <= n; p++) {
        if (outDeg[p] == 0 && inDeg[p] == n - 1) return p;
    }
    return -1;
}

// Approach 3: one score array = in-degree − out-degree. Only the judge reaches n − 1.
static int findJudge(int n, int[][] trust) {
    int[] score = new int[n + 1];
    for (int[] t : trust) {
        score[t[0]]--;
        score[t[1]]++;
    }
    for (int p = 1; p <= n; p++) {
        if (score[p] == n - 1) return p;
    }
    return -1;
}
```

```js
// Approach 1: try each person as the judge, scanning the whole trust list each time. O(n·T).
function findJudgeBrute(n, trust) {
  for (let p = 1; p <= n; p++) {
    let trustsSomeone = false
    let trustedBy = 0
    for (const [a, b] of trust) {
      if (a === p) trustsSomeone = true
      if (b === p) trustedBy++
    }
    if (!trustsSomeone && trustedBy === n - 1) return p
  }
  return -1
}

// Approach 2: count in-degree (trusted by) and out-degree (trusts others). O(n + T).
function findJudgeDegrees(n, trust) {
  const inDeg = new Array(n + 1).fill(0)
  const outDeg = new Array(n + 1).fill(0)
  for (const [a, b] of trust) {
    outDeg[a]++
    inDeg[b]++
  }
  for (let p = 1; p <= n; p++) {
    if (outDeg[p] === 0 && inDeg[p] === n - 1) return p
  }
  return -1
}

// Approach 3: one score array = in-degree − out-degree. Only the judge reaches n − 1.
function findJudge(n, trust) {
  const score = new Array(n + 1).fill(0)
  for (const [a, b] of trust) {
    score[a]--
    score[b]++
  }
  for (let p = 1; p <= n; p++) {
    if (score[p] === n - 1) return p
  }
  return -1
}
```

```php
<?php
// Approach 1: try each person as the judge, scanning the whole trust list each time. O(n·T).
function findJudgeBrute(int $n, array $trust): int
{
    for ($p = 1; $p <= $n; $p++) {
        $trustsSomeone = false;
        $trustedBy = 0;
        foreach ($trust as [$a, $b]) {
            if ($a === $p) $trustsSomeone = true;
            if ($b === $p) $trustedBy++;
        }
        if (!$trustsSomeone && $trustedBy === $n - 1) return $p;
    }
    return -1;
}

// Approach 2: count in-degree (trusted by) and out-degree (trusts others). O(n + T).
function findJudgeDegrees(int $n, array $trust): int
{
    $inDeg = array_fill(0, $n + 1, 0);
    $outDeg = array_fill(0, $n + 1, 0);
    foreach ($trust as [$a, $b]) {
        $outDeg[$a]++;
        $inDeg[$b]++;
    }
    for ($p = 1; $p <= $n; $p++) {
        if ($outDeg[$p] === 0 && $inDeg[$p] === $n - 1) return $p;
    }
    return -1;
}

// Approach 3: one score array = in-degree − out-degree. Only the judge reaches n − 1.
function findJudge(int $n, array $trust): int
{
    $score = array_fill(0, $n + 1, 0);
    foreach ($trust as [$a, $b]) {
        $score[$a]--;
        $score[$b]++;
    }
    for ($p = 1; $p <= $n; $p++) {
        if ($score[$p] === $n - 1) return $p;
    }
    return -1;
}
```

```rust
// Approach 1: try each person as the judge, scanning the whole trust list each time. O(n·T).
fn find_judge_brute(n: i32, trust: &[Vec<i32>]) -> i32 {
    for p in 1..=n {
        let trusts_someone = trust.iter().any(|t| t[0] == p);
        let trusted_by = trust.iter().filter(|t| t[1] == p).count() as i32;
        if !trusts_someone && trusted_by == n - 1 {
            return p;
        }
    }
    -1
}

// Approach 2: count in-degree (trusted by) and out-degree (trusts others). O(n + T).
fn find_judge_degrees(n: i32, trust: &[Vec<i32>]) -> i32 {
    let mut in_deg = vec![0; n as usize + 1];
    let mut out_deg = vec![0; n as usize + 1];
    for t in trust {
        out_deg[t[0] as usize] += 1;
        in_deg[t[1] as usize] += 1;
    }
    (1..=n)
        .find(|&p| out_deg[p as usize] == 0 && in_deg[p as usize] == n - 1)
        .unwrap_or(-1)
}

// Approach 3: one score array = in-degree − out-degree. Only the judge reaches n − 1.
fn find_judge(n: i32, trust: &[Vec<i32>]) -> i32 {
    let mut score = vec![0i32; n as usize + 1];
    for t in trust {
        score[t[0] as usize] -= 1;
        score[t[1] as usize] += 1;
    }
    (1..=n).find(|&p| score[p as usize] == n - 1).unwrap_or(-1)
}
```

The TypeScript version also prints the measurement:

```text
9/9 cases passed
findJudgeBrute: 217.72 ms (median of 5 runs)
findJudgeDegrees: 0.35 ms (median of 5 runs)
findJudge: 0.45 ms (median of 5 runs)
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **Checking only in-degree.** A person trusted by n − 1 others can still trust someone. In the case `[[1, 5], [2, 5], [3, 5], [4, 5], [5, 1]]`, person 5 is trusted by four people but trusts person 1, so the answer is −1.
- **Forgetting n = 1.** There are no trust pairs, and the only person is the judge. The loop "find the person with in-degree n − 1 = 0 and out-degree 0" handles it correctly; a special case "no trust pairs means −1" is wrong.
- **An array of size n instead of n + 1.** People are numbered from 1. An array of size n overflows on person n: Python raises `IndexError`, Java, Go and Rust stop the program, and JavaScript silently creates a new slot holding `undefined`, and `undefined + 1` becomes `NaN`.
- **The score array with duplicate pairs.** The condition `score = n − 1` only holds because the problem guarantees distinct pairs. With generated data that may repeat, remove duplicates first, like the big-town generator in the sample files.
- **PHP `===` between a number and a string.** If `trust` comes from JSON or the command line as strings, `$a === $p` is always `false` because the types differ. The PHP version receives integer arrays, so strict comparison is safe.

## Self-check questions

> [!question]- Why can't there be two judges when n ≥ 2?
> Judge B is trusted by everyone else, including judge A. So A trusts B, which contradicts a judge trusting nobody.

> [!question]- Why is a score of `in-degree − out-degree = n − 1` enough to conclude?
> In-degree is at most n − 1 and out-degree at least 0. The difference reaches n − 1 only when both hit their bounds, i.e. in-degree n − 1 and out-degree 0.

> [!question]- How does this problem relate to the station's Kahn's algorithm?
> Both start by counting each vertex's degree in one pass over the edge list. Kahn's algorithm uses in-degree to decide which vertex comes out next; here in-degree and out-degree answer the question directly, with no queue.

## References

- [Find the Town Judge (LeetCode 997)](https://leetcode.com/problems/find-the-town-judge/)
- [Degree (graph theory), Wikipedia](https://en.wikipedia.org/wiki/Degree_%28graph_theory%29)
