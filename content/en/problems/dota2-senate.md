---
title: "Dota2 Senate"
description: "Two parties take turns stripping each other's voting rights round after round; the greedy move is to ban the opponent who acts soonest, and two queues of indices simulate the match in O(n)."
date: 2026-12-08
tags: [algorithms, neetcode, greedy, string]
type: problem
lc: 649
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/dota2-senate/
  - https://docs.python.org/3/library/collections.html#collections.deque
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html
  - https://www.php.net/manual/en/class.splqueue.php
  - https://doc.rust-lang.org/std/collections/struct.VecDeque.html
---

> [!tldr] Quick read
> - Senators from two parties, R and D, act in string order, wrapping back to the start after each round. On their turn, each senator who still has rights strips the rights of someone else. A party that has only its own members left wins.
> - The greedy move: ban **the opponent who acts soonest** counted from your own seat, wrapping around. That person is the nearest threat. Banning someone later only lets the nearer one strike first.
> - Two queues of indices, one per party. Compare the two fronts: the smaller index acts sooner, so it bans the other and rejoins the back of its own queue with index `+ n`, meaning its turn in the next round.
> - Each comparison removes exactly one senator, so there are at most n − 1 comparisons: O(n). Simulating with a circular scan costs O(n²): 89 ms at n = 10⁴, versus 0.4 ms.
> - Numbers don't decide it. `RRDDD` has two Rs and three Ds, but R wins because R acts first.

> [!info] Context
> This is LeetCode problem 649, at [[en/posts/2026-11-28-neetcode-greedy-grouping|station MISC-04: Greedy Grouping]] on **the NeetCode Line: Mixed Techniques**. In the station's other problems, some element is forced into exactly one group. Here every senator is forced to pick exactly one person to ban: the nearest opposing threat. You only need strings, loops and queues.

> [!abstract]- Quick glossary for this post (click to open)
> - A [[en/concepts/greedy-choice|greedy choice]] decides at the current step without revisiting it, with an argument that the choice never loses the answer.
> - [[en/concepts/next-opponent-ban|Next Opponent Ban]] is this problem's rule: in a turn-based game, remove the opponent who gets to act soonest.
> - A [[en/concepts/queue|queue]] is a first-in, first-out list: add at the back, take from the front.
> - A **round** is one left-to-right pass over the whole string. A banned senator is skipped in every later round.
> - **Index + n** is a way to write "this senator's turn in the next round": it is larger than every index in the current round.

## Picture it first: collecting voting cards around a round table

A condo board meets around a round table, split into two factions fighting over a resolution. Each member holds a voting card. The chair calls on members in turn around the table. On your turn, if you still hold your card, you may take someone else's. A member who loses their card sits silent for the rest of the meeting. When it is someone's turn and only their faction still holds cards, they declare their faction the winner.

Whose card does a smart member take? The card of the member from the other faction **who will be called next**. That member, if they keep their card, will take a card from your faction before any other member of theirs can.

| Everyday life | Concept |
|---|---|
| The order the chair calls around the table | Index in the `senate` string |
| A member of faction R or D | Character `'R'` or `'D'` |
| Taking a voting card | Stripping rights (a ban) |
| The other faction's member called soonest | [[en/concepts/next-opponent-ban\|Next Opponent Ban]] |
| Each faction's speaking list | Two [[en/concepts/queue\|queues]] of indices |
| Writing your name back at the end for next round | Pushing `i + n` to the back |
| Only your faction still holds cards | One queue is empty, the other party wins |

```mermaid
flowchart TB
  A["Call whoever acts<br/>soonest in either faction"]
  B["They take the card<br/>of the other faction's<br/>soonest member"]
  C["They write their name<br/>back for next round"]
  D["Other faction out<br/>of card holders?"]
  E["Faction with cards wins"]
  A --> B --> C --> D
  D -- "not yet" --> A
  D -- "yes" --> E
```

## The problem: which party keeps its rights to the end

You get a string `senate` of length n, 1 ≤ n ≤ 10⁴, where each character is `'R'` (the Radiant party) or `'D'` (the Dire party). Senators act in order from left to right. At the end of the string a new round begins, skipping those who have lost their rights. On their turn, a senator who still has rights may:
- strip another senator of their rights, for this turn and every later round;
- declare victory, if everyone who still has rights belongs to their party.

Everyone plays optimally for their own party. Return `"Radiant"` or `"Dire"`, the winning party. [Original problem, LeetCode 649](https://leetcode.com/problems/dota2-senate/)

I used to think the bigger party would win. In `RRDDD`, party D has three senators, but the two Rs come first: the first R bans the first D, the second R bans the second D, and only one D remains. That D bans one R, and the remaining R then bans it. R wins. Turn order matters more than numbers.

## How it works

### Why ban the next opponent

Let x be the D senator who acts soonest, counted from the R senator who is acting, wrapping around. Suppose R bans some other D senator y instead. Then x keeps their rights and acts **before** y. Anything y could later do for party D, x can do too, and sooner. So swapping y for x never leaves party R worse off. Banning your own party or passing is clearly only harmful. This is [[en/concepts/next-opponent-ban|Next Opponent Ban]], a [[en/concepts/greedy-choice|greedy choice]] backed by an exchange argument.

"Soonest" counts from the acting senator's seat, wrapping around, not from the start of the string. A D senator earlier in the string than me has already acted this round, so their next turn is in the next round. If everyone banned the opponent at the front of the string, `RDDRDR` would give R the win. With correct play, D wins.

### Approach 1: simulate with a circular scan

Keep an `alive` array and each party's count of senators with rights. Go around the string. At a senator who still has rights:
- if the other party has nobody left, this senator wins;
- otherwise, scan forward around the circle from i + 1 to the first senator of the other party who still has rights, and ban them.

Each ban may scan almost the whole string. In `R…RD…D`, each R has to walk past the remaining Rs before it meets a D. There are at most n − 1 bans, each O(n): O(n²) in total. Memory is O(n).

### Approach 2: two queues of indices

Each party's turn order is a queue: the front of queue R is the R senator who acts soonest, and likewise for D. So comparing the two fronts is enough:
1. Take `a` from the front of queue R and `b` from the front of queue D.
2. If `a < b`, the R senator acts first and bans exactly the next D senator, which is `b`. The R senator rejoins the back of the queue as `a + n`.
3. Otherwise, the D senator bans `a` and rejoins as `b + n`.
4. The party whose queue empties first loses.

`a + n` is larger than every index still in this round, so the senator who just acted stands behind everyone who hasn't acted yet. The diagram below runs `RRDDD` with n = 5:

```mermaid
flowchart TB
  S["R: 0, 1<br/>D: 2, 3, 4"]
  A["0 < 2: R0 bans D2<br/>R: 1, 5 · D: 3, 4"]
  B["1 < 3: R1 bans D3<br/>R: 5, 6 · D: 4"]
  C["4 < 5: D4 bans R0<br/>R: 6 · D: 9"]
  D["6 < 9: R1 bans D4<br/>R: 11 · D: empty"]
  E["Queue D is empty<br/>return Radiant"]
  S --> A --> B --> C --> D --> E
```

Each comparison removes exactly one senator, so the loop runs at most n − 1 times. O(n) time, O(n) memory. This approach never needs to know which round it is in: the indices already encode the turn order.

| Approach | Time | Extra memory |
|---|---|---|
| Circular-scan simulation | O(n²) | O(n) |
| Two queues of indices | O(n) | O(n) |

### Measurement: circular scan vs two queues

The timing code in `solution.ts` on Node 24, with the string `R…RD…D` (half R, then half D):

| n | Circular scan | Two queues |
|---|---|---|
| 2,000 | 3.8 ms | 0.02 ms |
| 10,000 | 89.3 ms | 0.44 ms |

From 2,000 to 10,000, n grows 5 times and the circular scan slows down about 23 times, close to the 25 times O(n²) predicts.

## Runnable example

[TypeScript](../code/neetcode-dota2-senate/solution.ts) · [Python](../code/neetcode-dota2-senate/solution.py) · [Go](../code/neetcode-dota2-senate/solution.go) · [Java](../code/neetcode-dota2-senate/solution.java) · [JavaScript](../code/neetcode-dota2-senate/solution.js) · [PHP](../code/neetcode-dota2-senate/solution.php) · [Rust](../code/neetcode-dota2-senate/solution.rs)

```ts
// Approach 1: direct simulation. Go around the table; whoever still has rights bans
// the nearest remaining opponent after them (circular scan). O(n²).
function predictPartyVictoryBrute(senate: string): string {
    const n = senate.length
    const alive = new Array<boolean>(n).fill(true)
    let radiant = 0
    for (const ch of senate) if (ch === 'R') radiant++
    let dire = n - radiant
    for (let i = 0; ; i = (i + 1) % n) {
        if (!alive[i]) continue
        const mine = senate[i]
        if (mine === 'R' ? dire === 0 : radiant === 0) return mine === 'R' ? 'Radiant' : 'Dire'
        let j = (i + 1) % n
        while (!alive[j] || senate[j] === mine) j = (j + 1) % n
        alive[j] = false
        if (mine === 'R') dire--
        else radiant--
    }
}

// Approach 2: two queues of indices. Whoever acts sooner bans the other,
// then rejoins the back of the queue with index + n (their turn next round). O(n).
function predictPartyVictory(senate: string): string {
    const n = senate.length
    const r: number[] = []
    const d: number[] = []
    for (let i = 0; i < n; i++) (senate[i] === 'R' ? r : d).push(i)
    let hr = 0, hd = 0 // head pointers: avoid Array.shift, which costs O(n)
    while (hr < r.length && hd < d.length) {
        const a = r[hr++], b = d[hd++]
        if (a < b) r.push(a + n)
        else d.push(b + n)
    }
    return hr < r.length ? 'Radiant' : 'Dire'
}
```

```python
# Approach 1: direct simulation. Go around the table; whoever still has rights bans
# the nearest remaining opponent after them (circular scan). O(n²).
def predict_party_victory_brute(senate: str) -> str:
    n = len(senate)
    alive = [True] * n
    radiant = senate.count("R")
    dire = n - radiant
    i = 0
    while True:
        if alive[i]:
            mine = senate[i]
            if (dire if mine == "R" else radiant) == 0:
                return "Radiant" if mine == "R" else "Dire"
            j = (i + 1) % n
            while not alive[j] or senate[j] == mine:
                j = (j + 1) % n
            alive[j] = False
            if mine == "R":
                dire -= 1
            else:
                radiant -= 1
        i = (i + 1) % n


# Approach 2: two queues of indices. Whoever acts sooner bans the other,
# then rejoins the back of the queue with index + n (their turn next round). O(n).
def predict_party_victory(senate: str) -> str:
    n = len(senate)
    r = deque(i for i, ch in enumerate(senate) if ch == "R")
    d = deque(i for i, ch in enumerate(senate) if ch == "D")
    while r and d:
        a, b = r.popleft(), d.popleft()  # deque: taking the head is O(1), list.pop(0) is O(n)
        if a < b:
            r.append(a + n)
        else:
            d.append(b + n)
    return "Radiant" if r else "Dire"
```

```go
import "strings"

// Approach 1: direct simulation. Go around the table; whoever still has rights bans
// the nearest remaining opponent after them (circular scan). O(n²).
func predictPartyVictoryBrute(senate string) string {
	n := len(senate)
	alive := make([]bool, n)
	for i := range alive {
		alive[i] = true
	}
	radiant := strings.Count(senate, "R")
	dire := n - radiant
	for i := 0; ; i = (i + 1) % n {
		if !alive[i] {
			continue
		}
		mine := senate[i]
		if (mine == 'R' && dire == 0) || (mine == 'D' && radiant == 0) {
			if mine == 'R' {
				return "Radiant"
			}
			return "Dire"
		}
		j := (i + 1) % n
		for !alive[j] || senate[j] == mine {
			j = (j + 1) % n
		}
		alive[j] = false
		if mine == 'R' {
			dire--
		} else {
			radiant--
		}
	}
}

// Approach 2: two queues of indices. Whoever acts sooner bans the other,
// then rejoins the back of the queue with index + n (their turn next round). O(n).
func predictPartyVictory(senate string) string {
	n := len(senate)
	var r, d []int
	for i := 0; i < n; i++ {
		if senate[i] == 'R' {
			r = append(r, i)
		} else {
			d = append(d, i)
		}
	}
	for len(r) > 0 && len(d) > 0 {
		a, b := r[0], d[0]
		r, d = r[1:], d[1:] // slicing off the head is O(1); append allocates a new array when needed
		if a < b {
			r = append(r, a+n)
		} else {
			d = append(d, b+n)
		}
	}
	if len(r) > 0 {
		return "Radiant"
	}
	return "Dire"
}
```

```java
import java.util.ArrayDeque;

// Approach 1: direct simulation. Go around the table; whoever still has rights bans
// the nearest remaining opponent after them (circular scan). O(n²).
static String predictPartyVictoryBrute(String senate) {
    int n = senate.length();
    boolean[] alive = new boolean[n];
    java.util.Arrays.fill(alive, true);
    int radiant = 0;
    for (char ch : senate.toCharArray()) if (ch == 'R') radiant++;
    int dire = n - radiant;
    for (int i = 0; ; i = (i + 1) % n) {
        if (!alive[i]) continue;
        char mine = senate.charAt(i);
        if (mine == 'R' ? dire == 0 : radiant == 0) return mine == 'R' ? "Radiant" : "Dire";
        int j = (i + 1) % n;
        while (!alive[j] || senate.charAt(j) == mine) j = (j + 1) % n;
        alive[j] = false;
        if (mine == 'R') dire--;
        else radiant--;
    }
}

// Approach 2: two queues of indices. Whoever acts sooner bans the other,
// then rejoins the back of the queue with index + n (their turn next round). O(n).
static String predictPartyVictory(String senate) {
    int n = senate.length();
    ArrayDeque<Integer> r = new ArrayDeque<>(), d = new ArrayDeque<>();
    for (int i = 0; i < n; i++) (senate.charAt(i) == 'R' ? r : d).add(i);
    while (!r.isEmpty() && !d.isEmpty()) {
        int a = r.poll(), b = d.poll(); // unbox Integer to int before comparing
        if (a < b) r.add(a + n);
        else d.add(b + n);
    }
    return r.isEmpty() ? "Dire" : "Radiant";
}
```

```js
// Approach 1: direct simulation. Go around the table; whoever still has rights bans
// the nearest remaining opponent after them (circular scan). O(n²).
function predictPartyVictoryBrute(senate) {
    const n = senate.length
    const alive = new Array(n).fill(true)
    let radiant = 0
    for (const ch of senate) if (ch === 'R') radiant++
    let dire = n - radiant
    for (let i = 0; ; i = (i + 1) % n) {
        if (!alive[i]) continue
        const mine = senate[i]
        if (mine === 'R' ? dire === 0 : radiant === 0) return mine === 'R' ? 'Radiant' : 'Dire'
        let j = (i + 1) % n
        while (!alive[j] || senate[j] === mine) j = (j + 1) % n
        alive[j] = false
        if (mine === 'R') dire--
        else radiant--
    }
}

// Approach 2: two queues of indices. Whoever acts sooner bans the other,
// then rejoins the back of the queue with index + n (their turn next round). O(n).
function predictPartyVictory(senate) {
    const n = senate.length
    const r = []
    const d = []
    for (let i = 0; i < n; i++) (senate[i] === 'R' ? r : d).push(i)
    let hr = 0, hd = 0 // head pointers: avoid Array.shift, which costs O(n)
    while (hr < r.length && hd < d.length) {
        const a = r[hr++], b = d[hd++]
        if (a < b) r.push(a + n)
        else d.push(b + n)
    }
    return hr < r.length ? 'Radiant' : 'Dire'
}
```

```php
<?php
// Approach 1: direct simulation. Go around the table; whoever still has rights bans
// the nearest remaining opponent after them (circular scan). O(n²).
function predictPartyVictoryBrute(string $senate): string {
    $n = strlen($senate);
    $alive = array_fill(0, $n, true);
    $radiant = substr_count($senate, 'R');
    $dire = $n - $radiant;
    for ($i = 0; ; $i = ($i + 1) % $n) {
        if (!$alive[$i]) continue;
        $mine = $senate[$i];
        if (($mine === 'R' ? $dire : $radiant) === 0) return $mine === 'R' ? 'Radiant' : 'Dire';
        $j = ($i + 1) % $n;
        while (!$alive[$j] || $senate[$j] === $mine) $j = ($j + 1) % $n;
        $alive[$j] = false;
        if ($mine === 'R') $dire--;
        else $radiant--;
    }
}

// Approach 2: two queues of indices. Whoever acts sooner bans the other,
// then rejoins the back of the queue with index + n (their turn next round). O(n).
function predictPartyVictory(string $senate): string {
    $n = strlen($senate);
    $r = new SplQueue();
    $d = new SplQueue();
    for ($i = 0; $i < $n; $i++) ($senate[$i] === 'R' ? $r : $d)->enqueue($i);
    // SplQueue takes the head in O(1); array_shift on a plain array reindexes it, O(n)
    while (!$r->isEmpty() && !$d->isEmpty()) {
        $a = $r->dequeue();
        $b = $d->dequeue();
        if ($a < $b) $r->enqueue($a + $n);
        else $d->enqueue($b + $n);
    }
    return $r->isEmpty() ? 'Dire' : 'Radiant';
}
```

```rust
use std::collections::VecDeque;

// Approach 1: direct simulation. Go around the table; whoever still has rights bans
// the nearest remaining opponent after them (circular scan). O(n²).
fn predict_party_victory_brute(senate: &str) -> String {
    let s = senate.as_bytes(); // the string holds only 'R' and 'D', so byte indexing is safe
    let n = s.len();
    let mut alive = vec![true; n];
    let mut radiant = s.iter().filter(|&&ch| ch == b'R').count();
    let mut dire = n - radiant;
    let mut i = 0;
    loop {
        if alive[i] {
            let mine = s[i];
            if (mine == b'R' && dire == 0) || (mine == b'D' && radiant == 0) {
                return if mine == b'R' { "Radiant" } else { "Dire" }.to_string();
            }
            let mut j = (i + 1) % n;
            while !alive[j] || s[j] == mine {
                j = (j + 1) % n;
            }
            alive[j] = false;
            if mine == b'R' {
                dire -= 1;
            } else {
                radiant -= 1;
            }
        }
        i = (i + 1) % n;
    }
}

// Approach 2: two queues of indices. Whoever acts sooner bans the other,
// then rejoins the back of the queue with index + n (their turn next round). O(n).
fn predict_party_victory(senate: String) -> String {
    let n = senate.len();
    let mut r: VecDeque<usize> = VecDeque::new();
    let mut d: VecDeque<usize> = VecDeque::new();
    for (i, ch) in senate.bytes().enumerate() {
        if ch == b'R' { r.push_back(i) } else { d.push_back(i) }
    }
    while let (Some(&a), Some(&b)) = (r.front(), d.front()) {
        r.pop_front();
        d.pop_front();
        if a < b {
            r.push_back(a + n);
        } else {
            d.push_back(b + n);
        }
    }
    if r.is_empty() { "Dire" } else { "Radiant" }.to_string()
}
```

Each file checks 9 cases. Eight fixed cases cover a single senator, a smaller party winning because it comes first, an alternating string of length 11, and a 10⁴-character string `R…RD…D`. The ninth case generates 300 random strings of length up to 14 with the same Park-Miller generator in every language, and requires both approaches to name the same winner. The result in all seven languages:

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurement above:

```text
n=2000: circular scan 3.8 ms; two queues 0.02 ms
n=10000: circular scan 89.3 ms; two queues 0.44 ms
```

## Misconceptions and common traps

- **The bigger party wins.** `RRDDD` gives R the win despite fewer senators.
- **Banning the opponent at the front of the string.** The opponent to ban is the one who acts soonest **from your seat, wrapping around**. On `RDDRDR`, the front-of-string rule gives R the win; with correct play D wins.
- **Re-queuing with the old index instead of `+ n`.** The senator who just acted would stand ahead of those who haven't acted this round, and act twice in a row.
- **Stopping after exactly one round.** One round doesn't always settle it: in `RRDDD`, the last D still gets to ban R0 before round two starts.
- **JavaScript and TypeScript: `Array.prototype.shift` costs O(n).** It moves every remaining element forward one slot. The TS and JS versions keep head pointers `hr`, `hd` instead of calling `shift`.
- **Python: `list.pop(0)` also costs O(n).** The Python version uses `collections.deque` with O(1) `popleft`.
- **Java: comparing two `Integer`s with `==`.** `==` compares references and only works by luck of the cache for values from −128 to 127. The Java version assigns `poll()` to `int` variables before comparing.
- **PHP: `array_shift` reindexes the whole array, O(n).** The PHP version uses `SplQueue`.
- **Go: `r = r[1:]` doesn't free memory.** The backing array keeps the dropped head cells until `append` allocates a new one. For n ≤ 10⁴ that's fine.

## Self-check questions

> [!question]- Why should an R senator ban the D senator who acts soonest, rather than any D senator?
> If R bans a later D senator y, the soonest D senator x keeps their rights and acts before y. Anything y can do, x can do sooner. Swapping y for x never leaves party R worse off.

> [!question]- Run the two queues on DRRDR with n = 5. Which party wins?
> R: 1, 2, 4. D: 0, 3. 0 < 1, so D0 bans R1 and D requeues 5. 2 < 3, so R2 bans D3 and R requeues 7. 4 < 5, so R4 bans D0 (index 5) and R requeues 9. Queue D is empty: Radiant wins.

> [!question]- Why does the two-queue loop run at most n − 1 times?
> Each comparison bans exactly one senator. At least one senator remains when the match ends, so there are at most n − 1 bans.

> [!question]- In approach 1, what happens if you drop the two counters of senators with rights?
> Once the other party has nobody left, the `while` loop looking for the next opponent scans forever without finding one: the program hangs. The two counters say when to stop and declare victory.

## References

- [LeetCode 649: Dota2 Senate](https://leetcode.com/problems/dota2-senate/)
- [Python docs: collections.deque](https://docs.python.org/3/library/collections.html#collections.deque) · [Java 21 API: ArrayDeque](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
- [PHP manual: SplQueue](https://www.php.net/manual/en/class.splqueue.php) · [Rust std: VecDeque](https://doc.rust-lang.org/std/collections/struct.VecDeque.html)
