---
title: "Jump Game VII"
date: 2026-12-02
description: "Check whether the last tile is reachable by counting eligible reachable starts in a sliding window."
tags: [algorithms, neetcode, sliding-window]
draft: false
type: problem
level: intermediate
lc: 1871
lang: en
sources:
  - https://leetcode.com/problems/jump-game-vii/
---

> [!tldr] Quick read
> - Open tile i is reachable if at least one reachable tile lies in `[i-maxJump,i-minJump]`.
> - Advancing to the next tile admits one index and expires one index. A running count answers the reachability check.
> - BFS can also keep a right frontier so it checks each landing position at most once.

> [!info] Context
> LeetCode 1871 belongs to [[en/posts/2026-11-23-neetcode-sliding-window|station ARR-05 on sliding windows]] on **the NeetCode Arrays and Strings line**. I picture a path with intact and broken tiles, and each jump must fall within a range of lengths. You only need indices, boolean arrays, and the first-in, first-out order of a queue.

> [!abstract]- Quick glossary for this post (click to open)
> - **Reachable** means there is a valid sequence of jumps from position 0.
> - [[en/concepts/breadth-first-search|Breadth-first Search]] explores positions with a queue.
> - A [[en/concepts/sliding-window|Sliding Window]] here contains origins close enough to jump to the current tile.

## Picture it first: jump past broken tiles

The path `"0010010"` allows jumps of 2 or 3 tiles. Tile 2 is broken, so I jump from 0 to 3. From 3, tile 5 is broken and tile 6 is open, so I can reach the finish.

| Everyday life | Concept |
|---|---|
| Consider tiles 2 to 3 spaces from the destination | [[en/concepts/sliding-window\|Window of possible origins]] |
| Inspect each tile someone reached | Rescan earlier states |
| Ask how many occupied tiles are in range | Maintain a window count |
| From each reachable tile, inspect new destinations | BFS with a scan frontier |

```mermaid
flowchart TB
  A["Start at tile 0"] --> B["Tile 2 is broken<br/>Jump to tile 3"]
  B --> C["Tile 5 is broken<br/>Jump to tile 6"]
  C --> D["Reached the last tile"]
```

## The problem: reach the final tile without landing on a broken one

The binary string has 2 to 100,000 characters and starts with `'0'`. From i, choose an in-bounds destination j from `minJump` to `maxJump` positions ahead, with a `'0'` at j. The limits satisfy `1 ≤ minJump ≤ maxJump < n`. Return whether the last tile is reachable. With jumps of length 2–3, `"0011110"` returns `false` even though the final tile is open, because both initial destinations are blocked. [Original problem](https://leetcode.com/problems/jump-game-vii/)

## How it works

### Rescan possible origins

Set `reachable[0]=true`. For each open tile i, scan earlier positions from `max(0,i-maxJump)` through `i-minJump`. The first reachable origin is sufficient to mark i as reachable. Every index read is smaller than i because the minimum jump is at least 1. Worst-case time is O(nw), where `w=maxJump-minJump+1`, with O(n) space.

### BFS scans the new part on the right

Enqueue 0. For each dequeued i, its destinations are in `[i+minJump,min(n-1,i+maxJump)]`. Track `scanned` as the farthest right endpoint considered, and start at `max(i+minJump,scanned+1)`. Enqueue open tiles in increasing order and update the frontier. The queue stays ordered by index because each new tile lies to the right of the previous frontier. Any gaps left unscanned are below the current range’s left bound, and later left bounds only increase. No valid route is lost. Each tile is scanned at most once, so time and space are both O(n).

### Count reachable origins as the window moves

Before calculating i, add the state at `i-minJump` and remove the state at `i-maxJump-1` when those indices exist. Then `count` equals the number of reachable origins in the current interval. Set `reachable[i]` if the tile is open and `count>0`. Update the count even when tile i is blocked because the window still moves with the index. Each tile needs O(1) updates and the state array uses O(n) space.

I counted operations on 2,000 tiles with a zero first, followed by 500 blocked tiles, then 1,499 open tiles. All three methods return `false` with jump lengths 1–500. The rescan tests 749,500 origins. BFS looks at just 500 destinations from tile 0. The sliding method processes all 1,999 positions after tile 0. The two linear methods can do different amounts of work depending on the open stretches.

## Runnable example

Each file runs all three approaches against nine cases, including exact jump limits, a blocked destination, an unbridgeable gap, and `minJump=maxJump`. [TypeScript](../code/neetcode-jump-game-vii/solution.ts) · [Python](../code/neetcode-jump-game-vii/solution.py) · [Go](../code/neetcode-jump-game-vii/solution.go) · [Java](../code/neetcode-jump-game-vii/solution.java) · [JavaScript](../code/neetcode-jump-game-vii/solution.js) · [PHP](../code/neetcode-jump-game-vii/solution.php) · [Rust](../code/neetcode-jump-game-vii/solution.rs).

```ts
import assert from "node:assert/strict"

function scan(s: string, low: number, high: number): boolean {
  const reachable = Array<boolean>(s.length).fill(false)
  reachable[0] = true
  for (let i = 1; i < s.length; i++) {
    if (s[i] === "1") continue
    for (let j = Math.max(0, i - high); j <= i - low; j++) {
      if (reachable[j]) {
        reachable[i] = true
        break
      }
    }
  }
  return reachable[s.length - 1]
}

function frontier(s: string, low: number, high: number): boolean {
  const queue = [0]
  let scanned = 0
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head]
    if (i === s.length - 1) return true
    const end = Math.min(s.length - 1, i + high)
    for (let j = Math.max(i + low, scanned + 1); j <= end; j++) {
      if (s[j] === "0") queue.push(j)
    }
    scanned = end
  }
  return false
}

function window(s: string, low: number, high: number): boolean {
  const reachable = Array<boolean>(s.length).fill(false)
  reachable[0] = true
  let count = 0
  for (let i = 1; i < s.length; i++) {
    const enter = i - low
    const leave = i - high - 1
    if (enter >= 0 && reachable[enter]) count++
    if (leave >= 0 && reachable[leave]) count--
    reachable[i] = s[i] === "0" && count > 0
  }
  return reachable[s.length - 1]
}

const cases: [string, number, number, boolean][] = [
  ["0010010", 2, 3, true],
  ["0011110", 2, 3, false],
  ["00", 1, 1, true],
  ["01", 1, 1, false],
  ["000100", 2, 2, false],
  ["00100", 1, 2, true],
  ["0101000", 2, 3, true],
  ["0000001", 1, 5, false],
  ["0000000", 4, 4, false],
]
for (const [s, low, high, expected] of cases) {
  for (const solve of [scan, frontier, window]) assert.equal(solve(s, low, high), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```py
def scan(s, low, high):
    reachable = [True] + [False] * (len(s) - 1)
    for i in range(1, len(s)):
        if s[i] == "0":
            reachable[i] = any(reachable[j] for j in range(max(0, i - high), i - low + 1))
    return reachable[-1]


def frontier(s, low, high):
    queue = [0]
    head = scanned = 0
    while head < len(queue):
        i = queue[head]
        head += 1
        if i == len(s) - 1:
            return True
        end = min(len(s) - 1, i + high)
        for j in range(max(i + low, scanned + 1), end + 1):
            if s[j] == "0":
                queue.append(j)
        scanned = end
    return False


def window(s, low, high):
    reachable = [True] + [False] * (len(s) - 1)
    count = 0
    for i in range(1, len(s)):
        enter = i - low
        leave = i - high - 1
        if enter >= 0 and reachable[enter]:
            count += 1
        if leave >= 0 and reachable[leave]:
            count -= 1
        reachable[i] = s[i] == "0" and count > 0
    return reachable[-1]


cases = [
    ('0010010', 2, 3, True),
    ('0011110', 2, 3, False),
    ('00', 1, 1, True),
    ('01', 1, 1, False),
    ('000100', 2, 2, False),
    ('00100', 1, 2, True),
    ('0101000', 2, 3, True),
    ('0000001', 1, 5, False),
    ('0000000', 4, 4, False),
]
for s, low, high, expected in cases:
    for solve in (scan, frontier, window):
        assert solve(s, low, high) == expected
print(f"{len(cases)}/{len(cases)} ca đúng")
```
```go
package main

import "fmt"

func scan(s string, low, high int) bool {
	reachable := make([]bool, len(s))
	reachable[0] = true
	for i := 1; i < len(s); i++ {
		if s[i] == '1' {
			continue
		}
		for j := max(0, i-high); j <= i-low; j++ {
			if reachable[j] {
				reachable[i] = true
				break
			}
		}
	}
	return reachable[len(s)-1]
}

func frontier(s string, low, high int) bool {
	queue := []int{0}
	scanned := 0
	for head := 0; head < len(queue); head++ {
		i := queue[head]
		if i == len(s)-1 {
			return true
		}
		end := min(len(s)-1, i+high)
		for j := max(i+low, scanned+1); j <= end; j++ {
			if s[j] == '0' {
				queue = append(queue, j)
			}
		}
		scanned = end
	}
	return false
}

func window(s string, low, high int) bool {
	reachable := make([]bool, len(s))
	reachable[0] = true
	count := 0
	for i := 1; i < len(s); i++ {
		enter, leave := i-low, i-high-1
		if enter >= 0 && reachable[enter] {
			count++
		}
		if leave >= 0 && reachable[leave] {
			count--
		}
		reachable[i] = s[i] == '0' && count > 0
	}
	return reachable[len(s)-1]
}

func main() {
	cases := []struct {
		s         string
		low, high int
		expected  bool
	}{
		{"0010010", 2, 3, true},
		{"0011110", 2, 3, false},
		{"00", 1, 1, true},
		{"01", 1, 1, false},
		{"000100", 2, 2, false},
		{"00100", 1, 2, true},
		{"0101000", 2, 3, true},
		{"0000001", 1, 5, false},
		{"0000000", 4, 4, false},
	}
	for i, c := range cases {
		for _, solve := range []func(string, int, int) bool{scan, frontier, window} {
			if got := solve(c.s, c.low, c.high); got != c.expected {
				panic(fmt.Sprintf("ca %d: got %v, want %v", i+1, got, c.expected))
			}
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```
```java
class Main {
    static boolean scan(String s, int low, int high) {
        boolean[] reachable = new boolean[s.length()];
        reachable[0] = true;
        for (int i = 1; i < s.length(); i++) {
            if (s.charAt(i) == '1') continue;
            for (int j = Math.max(0, i - high); j <= i - low; j++) {
                if (reachable[j]) {
                    reachable[i] = true;
                    break;
                }
            }
        }
        return reachable[s.length() - 1];
    }

    static boolean frontier(String s, int low, int high) {
        int[] queue = new int[s.length()];
        int size = 1, scanned = 0;
        for (int head = 0; head < size; head++) {
            int i = queue[head];
            if (i == s.length() - 1) return true;
            int end = Math.min(s.length() - 1, i + high);
            for (int j = Math.max(i + low, scanned + 1); j <= end; j++) {
                if (s.charAt(j) == '0') queue[size++] = j;
            }
            scanned = end;
        }
        return false;
    }

    static boolean window(String s, int low, int high) {
        boolean[] reachable = new boolean[s.length()];
        reachable[0] = true;
        int count = 0;
        for (int i = 1; i < s.length(); i++) {
            int enter = i - low, leave = i - high - 1;
            if (enter >= 0 && reachable[enter]) count++;
            if (leave >= 0 && reachable[leave]) count--;
            reachable[i] = s.charAt(i) == '0' && count > 0;
        }
        return reachable[s.length() - 1];
    }

    record Case(String s, int low, int high, boolean expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case("0010010", 2, 3, true),
            new Case("0011110", 2, 3, false),
            new Case("00", 1, 1, true),
            new Case("01", 1, 1, false),
            new Case("000100", 2, 2, false),
            new Case("00100", 1, 2, true),
            new Case("0101000", 2, 3, true),
            new Case("0000001", 1, 5, false),
            new Case("0000000", 4, 4, false),
        };
        for (var c : cases) {
            if (scan(c.s(), c.low(), c.high()) != c.expected() || frontier(c.s(), c.low(), c.high()) != c.expected() || window(c.s(), c.low(), c.high()) != c.expected()) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```
```js
import assert from "node:assert/strict"

function scan(s, low, high) {
  const reachable = Array(s.length).fill(false)
  reachable[0] = true
  for (let i = 1; i < s.length; i++) {
    if (s[i] === "1") continue
    for (let j = Math.max(0, i - high); j <= i - low; j++) {
      if (reachable[j]) {
        reachable[i] = true
        break
      }
    }
  }
  return reachable[s.length - 1]
}

function frontier(s, low, high) {
  const queue = [0]
  let scanned = 0
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head]
    if (i === s.length - 1) return true
    const end = Math.min(s.length - 1, i + high)
    for (let j = Math.max(i + low, scanned + 1); j <= end; j++) {
      if (s[j] === "0") queue.push(j)
    }
    scanned = end
  }
  return false
}

function window(s, low, high) {
  const reachable = Array(s.length).fill(false)
  reachable[0] = true
  let count = 0
  for (let i = 1; i < s.length; i++) {
    const enter = i - low
    const leave = i - high - 1
    if (enter >= 0 && reachable[enter]) count++
    if (leave >= 0 && reachable[leave]) count--
    reachable[i] = s[i] === "0" && count > 0
  }
  return reachable[s.length - 1]
}

const cases = [
  ["0010010", 2, 3, true],
  ["0011110", 2, 3, false],
  ["00", 1, 1, true],
  ["01", 1, 1, false],
  ["000100", 2, 2, false],
  ["00100", 1, 2, true],
  ["0101000", 2, 3, true],
  ["0000001", 1, 5, false],
  ["0000000", 4, 4, false],
]
for (const [s, low, high, expected] of cases) {
  for (const solve of [scan, frontier, window]) assert.equal(solve(s, low, high), expected)
}
console.log(`${cases.length}/${cases.length} ca đúng`)
```
```php
<?php

function scan(string $s, int $low, int $high): bool {
    $n = strlen($s);
    $reachable = array_fill(0, $n, false);
    $reachable[0] = true;
    for ($i = 1; $i < $n; $i++) {
        if ($s[$i] === '1') continue;
        for ($j = max(0, $i - $high); $j <= $i - $low; $j++) {
            if ($reachable[$j]) {
                $reachable[$i] = true;
                break;
            }
        }
    }
    return $reachable[$n - 1];
}

function frontier(string $s, int $low, int $high): bool {
    $last = strlen($s) - 1;
    $queue = [0];
    $scanned = 0;
    for ($head = 0; $head < count($queue); $head++) {
        $i = $queue[$head];
        if ($i === $last) return true;
        $end = min($last, $i + $high);
        for ($j = max($i + $low, $scanned + 1); $j <= $end; $j++) {
            if ($s[$j] === '0') $queue[] = $j;
        }
        $scanned = $end;
    }
    return false;
}

function window(string $s, int $low, int $high): bool {
    $n = strlen($s);
    $reachable = array_fill(0, $n, false);
    $reachable[0] = true;
    $count = 0;
    for ($i = 1; $i < $n; $i++) {
        $enter = $i - $low;
        $leave = $i - $high - 1;
        if ($enter >= 0 && $reachable[$enter]) $count++;
        if ($leave >= 0 && $reachable[$leave]) $count--;
        $reachable[$i] = $s[$i] === '0' && $count > 0;
    }
    return $reachable[$n - 1];
}

$cases = [
    ["0010010", 2, 3, true],
    ["0011110", 2, 3, false],
    ["00", 1, 1, true],
    ["01", 1, 1, false],
    ["000100", 2, 2, false],
    ["00100", 1, 2, true],
    ["0101000", 2, 3, true],
    ["0000001", 1, 5, false],
    ["0000000", 4, 4, false],
];
foreach ($cases as [$s, $low, $high, $expected]) {
    foreach (['scan', 'frontier', 'window'] as $solve) {
        if ($solve($s, $low, $high) !== $expected) throw new RuntimeException('unexpected result');
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```
```rs
fn scan(s: &str, low: usize, high: usize) -> bool {
    let s = s.as_bytes();
    let mut reachable = vec![false; s.len()];
    reachable[0] = true;
    for i in low..s.len() {
        if s[i] == b'0' {
            reachable[i] = reachable[i.saturating_sub(high)..=i - low].contains(&true);
        }
    }
    reachable[s.len() - 1]
}

fn frontier(s: &str, low: usize, high: usize) -> bool {
    let s = s.as_bytes();
    let mut queue = vec![0];
    let (mut head, mut scanned) = (0, 0);
    while head < queue.len() {
        let i = queue[head];
        head += 1;
        if i == s.len() - 1 {
            return true;
        }
        let end = (s.len() - 1).min(i + high);
        for j in (i + low).max(scanned + 1)..=end {
            if s[j] == b'0' {
                queue.push(j);
            }
        }
        scanned = end;
    }
    false
}

fn window(s: &str, low: usize, high: usize) -> bool {
    let s = s.as_bytes();
    let mut reachable = vec![false; s.len()];
    reachable[0] = true;
    let mut count = 0;
    for i in 1..s.len() {
        if i >= low && reachable[i - low] {
            count += 1;
        }
        if i > high && reachable[i - high - 1] {
            count -= 1;
        }
        reachable[i] = s[i] == b'0' && count > 0;
    }
    reachable[s.len() - 1]
}

fn main() {
    let cases: &[(&str, usize, usize, bool)] = &[
        ("0010010", 2, 3, true),
        ("0011110", 2, 3, false),
        ("00", 1, 1, true),
        ("01", 1, 1, false),
        ("000100", 2, 2, false),
        ("00100", 1, 2, true),
        ("0101000", 2, 3, true),
        ("0000001", 1, 5, false),
        ("0000000", 4, 4, false),
    ];
    let solvers: [fn(&str, usize, usize) -> bool; 3] = [scan, frontier, window];
    for &(s, low, high, expected) in cases {
        for solve in solvers {
            assert_eq!(solve(s, low, high), expected);
        }
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- Expiring `i-maxJump` removes the still-eligible left endpoint. Expire `i-maxJump-1`.
- Skipping the count update for a `'1'` tile leaves the wrong state for the next tile.
- In Rust, test `i >= low` and `i > high` before subtraction so unsigned indices do not underflow.
- The JavaScript, Python, and PHP BFS implementations advance a head index instead of removing the first array element on every iteration.

## Self-check questions

> [!question]- Why update the window even when i is blocked?
> The window describes the eligible origins for each position by index. A blocked position has state false, and both boundaries still advance.

> [!question]- How many candidate origins are eligible if both jump limits are equal?
> At most one. If that index is before the start of the string, the window is empty.

## References

- [LeetCode 1871: Jump Game VII](https://leetcode.com/problems/jump-game-vii/)
