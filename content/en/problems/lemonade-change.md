---
title: "Lemonade Change"
description: "Sell $5 lemonade to each customer and give change only from the bills already received, by counting fives and tens and giving 10 + 5 before 5 + 5 + 5, because a five can do every job."
date: 2026-12-08
tags: [algorithms, neetcode, greedy]
type: problem
lc: 860
level: beginner
draft: false
lang: en
sources:
  - https://leetcode.com/problems/lemonade-change/
  - https://www.cs.princeton.edu/~wayne/kleinberg-tardos/pdf/04GreedyAlgorithmsI.pdf
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html
  - https://doc.rust-lang.org/book/ch13-01-closures.html
---

> [!tldr] Quick read
> - Each cup costs $5. Customers pay with a $5, $10 or $20 bill, one at a time, and the till starts empty. All you need is the **number of fives** and the **number of tens** on hand.
> - A five needs no change. A ten **must** get one five back. A twenty has two ways to make $15: `10 + 5` or `5 + 5 + 5`. Prefer `10 + 5`, because a five can do everything a ten can and a ten cannot. O(n) time, O(1) memory.
> - A twenty is never used as change (the largest change is 15), so there is no need to count it.
> - Counting the total money in the till is wrong: with `[5, 5, 10, 10, 20]`, the till holds $20 before the last customer, but all in tens, and it cannot make 15.
> - Backtracking over both options for every twenty takes almost 7 million calls for 121 customers; greedy takes exactly 121 steps.

> [!info] Context
> This is LeetCode 860, at [[en/posts/2026-11-28-neetcode-greedy-grouping|station MISC-04: Greedy Grouping]] on **the NeetCode Line: Mixed Techniques**. This station looks for the forced choice and makes it right away. Here, a ten has only one way to be changed, while a twenty has two and one of them is always at least as good. You only need loops and `if` statements.

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/greedy-choice|Greedy choice]]: decide at the current step and never revisit it, with an argument that the choice does not lose the answer.
> - [[en/concepts/exchange-argument|Exchange argument]]: take any valid way of doing it, swap a few steps so it does exactly what greedy does, and show it still works.
> - [[en/concepts/backtracking|Backtracking]]: try one option, keep going, and when you hit a dead end, step back and try another.
> - A **state** here is the pair (number of fives, number of tens) in the till. Two different ways of giving change lead to two different states.

## Picture it first: a lemonade stand with no small bills

I run a roadside lemonade stand at $5 a cup. In the morning the till is empty, and I can only give change from the bills customers hand me. When a customer pays with a ten there is nothing to think about: I hand back a five. When a customer pays with a twenty I have to choose: a ten and a five, or three fives. I keep fives whenever I can, because a later customer with a ten also needs a five, while a ten only helps a customer with a twenty.

| Everyday life | Concept |
|---|---|
| Empty till when the stand opens | `fives = 0`, `tens = 0` |
| Customer pays exactly $5 | `fives++` |
| Customer with a ten: one way to give change | Forced choice: `fives--`, `tens++` |
| Customer with a twenty: two ways to give change | `10 + 5` or `5 + 5 + 5` |
| Save fives for the next customers | Prefer `10 + 5` |
| Twenties just sit in the till | Do not count twenties |
| Cannot give one customer change | Return `false` right away |

```mermaid
flowchart TB
  A["Customer hands bill b"]
  B["b = 5?<br/>yes: fives++"]
  C["b = 10?<br/>have a five: give 5, tens++<br/>no five: false"]
  D["b = 20, have 10 and 5?<br/>yes: give 10 + 5"]
  E["have three fives?<br/>yes: give 5 + 5 + 5"]
  F["Cannot give change<br/>return false"]
  A --> B
  B -- "no" --> C
  C -- "b = 20" --> D
  D -- "no" --> E
  E -- "no" --> F
```

## The problem: give every customer correct change

You get an array `bills`, where `bills[i]` is the bill customer i hands over, in the order they queue. Each cup costs $5, each customer buys one cup and pays with exactly one $5, $10 or $20 bill. At the start there is no change. Return `true` if every customer gets correct change, `false` if some customer cannot. Limits: 1 ≤ n ≤ 10⁵. [Original problem, LeetCode 860](https://leetcode.com/problems/lemonade-change/)

Example: `[5, 5, 5, 10, 20]` works: the first three customers need no change, the customer with a ten gets a five, the customer with a twenty gets `10 + 5`. `[5, 5, 10, 10, 20]` does not: the second customer with a ten takes the last five, and the customer with a twenty finds no five left.

I used to think counting the total was enough: with $15 or more on hand, change is possible. The second example refutes that at once: before the last customer, the till holds two tens, $20 in total, yet it cannot make 15. You need to know **each kind of bill**, not just the sum.

## How it works

### Who has a choice, who is forced

- **A five**: no change, it goes into the till.
- **A ten**: needs $5 back, and the only way is one five. With no five, return `false`. A forced choice.
- **A twenty**: needs $15 back. A twenty in the till does not help, so there are only two ways: `10 + 5` or `5 + 5 + 5`. This is the only place where a decision is needed.

Since only fives and tens take part in change, the state of the stand is the pair `(fives, tens)`.

### Approach 1: backtrack over both options

At each twenty, try `10 + 5` first; if that branch reaches a dead end, step back and try `5 + 5 + 5`. When the answer is `true`, the first branch usually succeeds right away. When the answer is `false`, backtracking has to walk every branch before it can be sure. With k twenties, there are up to 2ᵏ branches. Memory is an O(n) deep stack.

### Approach 2: keep the set of reachable states

Many branches of approach 1 lead to the same pair `(fives, tens)`. Merge them: after each customer, keep the **set** of reachable pairs. An empty set means `false`.

This set stays small. After i customers, let a be the number of times `10 + 5` was chosen and b the number of times `5 + 5 + 5` was chosen. Then `a + b` equals the number of twenties seen so far, and `(fives, tens)` depends only on b. So the set has at most (number of twenties + 1) elements, the total time is O(n²) in the worst case, and memory is O(n).

### Approach 3: greedy, prefer 10 + 5

Compare the two states after changing a twenty from `(f, t)`:
- choosing `10 + 5` gives A = `(f − 1, t − 1)`;
- choosing `5 + 5 + 5` gives B = `(f − 3, t)`.

A has **two more fives** and **one fewer ten** than B. Everything B does afterwards, A can do too:
- Until B spends that "extra" ten, both tills move the same way, so A does exactly what B does.
- A ten is only spent when giving `10 + 5` for a twenty. At that moment A gives `5 + 5 + 5` instead: its two extra fives stand in for the ten, and the third five matches B's. From then on the two tills are equal.

If B never spends that ten, A still always has at least as many of each bill as B uses. So A never gets stuck where B gets through. This is an [[en/concepts/exchange-argument|exchange argument]]: take any valid way of giving change, swap one `5 + 5 + 5` for `10 + 5` (and swap back at the later use of the ten), and it still works. Repeat for every such choice and you get exactly the greedy plan.

Preferring `5 + 5 + 5` instead is wrong. Run `[5, 5, 5, 10, 5, 20, 10]`:

| Customer | Bill | Prefer 10 + 5: (f, t) | Prefer 5 + 5 + 5: (f, t) |
|---|---|---|---|
| 1–3 | 5, 5, 5 | (3, 0) | (3, 0) |
| 4 | 10 | (2, 1) | (2, 1) |
| 5 | 5 | (3, 1) | (3, 1) |
| 6 | 20 | give 10 + 5: (2, 0) | give 5 + 5 + 5: (0, 1) |
| 7 | 10 | give 5: (1, 1) | no five left: **false** |

One pass, O(n) time, O(1) memory.

| Approach | Time | Extra memory |
|---|---|---|
| Backtracking | O(2ᵏ · n), k is the number of twenties | O(n) stack |
| Set of states | O(n²) | O(n) |
| Greedy | O(n) | O(1) |

### Measuring: backtracking when the answer is false

The measurement in `solution.ts` on Node 24. The queue holds m groups of `5, 5, 5, 10`, then 2m + 1 customers with twenties. The till never has enough for the last customer, so backtracking must walk every branch.

| m | Customers | Backtracking calls | Time | Greedy steps |
|---|---|---|---|---|
| 12 | 73 | 15,502 | 0.5 ms | 73 |
| 16 | 97 | 320,263 | 2.1 ms | 97 |
| 20 | 121 | 6,996,734 | 36.5 ms | 121 |

Every 24 extra customers multiply the backtracking calls by more than 20. At n = 10⁵ it could never finish.

## Runnable example

[TypeScript](../code/neetcode-lemonade-change/solution.ts) · [Python](../code/neetcode-lemonade-change/solution.py) · [Go](../code/neetcode-lemonade-change/solution.go) · [Java](../code/neetcode-lemonade-change/solution.java) · [JavaScript](../code/neetcode-lemonade-change/solution.js) · [PHP](../code/neetcode-lemonade-change/solution.php) · [Rust](../code/neetcode-lemonade-change/solution.rs)

```ts
// Approach 1: backtracking. For a twenty, try both kinds of change: 10 + 5, or 5 + 5 + 5.
function bruteForce(bills: number[]): boolean {
    function go(i: number, fives: number, tens: number): boolean {
        if (i === bills.length) return true
        const b = bills[i]
        if (b === 5) return go(i + 1, fives + 1, tens)
        if (b === 10) return fives > 0 && go(i + 1, fives - 1, tens + 1)
        return (tens > 0 && fives > 0 && go(i + 1, fives - 1, tens - 1)) ||
            (fives >= 3 && go(i + 1, fives - 3, tens))
    }
    return go(0, 0, 0)
}

// Approach 2: keep the reachable states (fives, tens) after each customer.
function lemonadeChangeStates(bills: number[]): boolean {
    let states = new Set<string>(["0,0"])
    for (const b of bills) {
        const next = new Set<string>()
        for (const s of states) {
            const [f, t] = s.split(",").map(Number)
            if (b === 5) next.add(`${f + 1},${t}`)
            else if (b === 10) { if (f > 0) next.add(`${f - 1},${t + 1}`) }
            else {
                if (t > 0 && f > 0) next.add(`${f - 1},${t - 1}`)
                if (f >= 3) next.add(`${f - 3},${t}`)
            }
        }
        if (next.size === 0) return false
        states = next
    }
    return true
}

// Approach 3: greedy. For a twenty, prefer 10 + 5, because a five can do every job a ten can.
function lemonadeChange(bills: number[]): boolean {
    let fives = 0
    let tens = 0 // twenties are never given as change, so no need to count them
    for (const b of bills) {
        if (b === 5) fives++
        else if (b === 10) {
            if (fives === 0) return false
            fives--
            tens++
        } else if (tens > 0 && fives > 0) {
            tens--
            fives--
        } else if (fives >= 3) fives -= 3
        else return false
    }
    return true
}
```

```python
# Approach 1: backtracking. For a twenty, try both kinds of change: 10 + 5, or 5 + 5 + 5.
def brute_force(bills: list[int]) -> bool:
    def go(i: int, fives: int, tens: int) -> bool:
        if i == len(bills):
            return True
        b = bills[i]
        if b == 5:
            return go(i + 1, fives + 1, tens)
        if b == 10:
            return fives > 0 and go(i + 1, fives - 1, tens + 1)
        return (tens > 0 and fives > 0 and go(i + 1, fives - 1, tens - 1)) or \
            (fives >= 3 and go(i + 1, fives - 3, tens))
    return go(0, 0, 0)


# Approach 2: keep the reachable states (fives, tens) after each customer.
def lemonade_change_states(bills: list[int]) -> bool:
    states = {(0, 0)}  # tuples are hashable, so they go straight into the set
    for b in bills:
        nxt = set()
        for f, t in states:
            if b == 5:
                nxt.add((f + 1, t))
            elif b == 10:
                if f > 0:
                    nxt.add((f - 1, t + 1))
            else:
                if t > 0 and f > 0:
                    nxt.add((f - 1, t - 1))
                if f >= 3:
                    nxt.add((f - 3, t))
        if not nxt:
            return False
        states = nxt
    return True


# Approach 3: greedy. For a twenty, prefer 10 + 5, because a five can do every job a ten can.
def lemonade_change(bills: list[int]) -> bool:
    fives = tens = 0  # twenties are never given as change, so no need to count them
    for b in bills:
        if b == 5:
            fives += 1
        elif b == 10:
            if fives == 0:
                return False
            fives -= 1
            tens += 1
        elif tens > 0 and fives > 0:
            tens -= 1
            fives -= 1
        elif fives >= 3:
            fives -= 3
        else:
            return False
    return True
```

```go
// Approach 1: backtracking. For a twenty, try both kinds of change: 10 + 5, or 5 + 5 + 5.
func bruteForce(bills []int) bool {
	var goFrom func(i, fives, tens int) bool
	goFrom = func(i, fives, tens int) bool {
		if i == len(bills) {
			return true
		}
		switch bills[i] {
		case 5:
			return goFrom(i+1, fives+1, tens)
		case 10:
			return fives > 0 && goFrom(i+1, fives-1, tens+1)
		}
		return (tens > 0 && fives > 0 && goFrom(i+1, fives-1, tens-1)) ||
			(fives >= 3 && goFrom(i+1, fives-3, tens))
	}
	return goFrom(0, 0, 0)
}

// Approach 2: keep the reachable states (fives, tens) after each customer.
func lemonadeChangeStates(bills []int) bool {
	type state struct{ f, t int } // a comparable struct works directly as a map key
	states := map[state]bool{{0, 0}: true}
	for _, b := range bills {
		next := map[state]bool{}
		for s := range states {
			switch {
			case b == 5:
				next[state{s.f + 1, s.t}] = true
			case b == 10:
				if s.f > 0 {
					next[state{s.f - 1, s.t + 1}] = true
				}
			default:
				if s.t > 0 && s.f > 0 {
					next[state{s.f - 1, s.t - 1}] = true
				}
				if s.f >= 3 {
					next[state{s.f - 3, s.t}] = true
				}
			}
		}
		if len(next) == 0 {
			return false
		}
		states = next
	}
	return true
}

// Approach 3: greedy. For a twenty, prefer 10 + 5, because a five can do every job a ten can.
func lemonadeChange(bills []int) bool {
	fives, tens := 0, 0 // twenties are never given as change, so no need to count them
	for _, b := range bills {
		switch {
		case b == 5:
			fives++
		case b == 10:
			if fives == 0 {
				return false
			}
			fives--
			tens++
		case tens > 0 && fives > 0:
			tens--
			fives--
		case fives >= 3:
			fives -= 3
		default:
			return false
		}
	}
	return true
}
```

```java
// Approach 1: backtracking. For a twenty, try both kinds of change: 10 + 5, or 5 + 5 + 5.
static boolean bruteForce(int[] bills) {
    return go(bills, 0, 0, 0);
}

static boolean go(int[] bills, int i, int fives, int tens) {
    if (i == bills.length) return true;
    int b = bills[i];
    if (b == 5) return go(bills, i + 1, fives + 1, tens);
    if (b == 10) return fives > 0 && go(bills, i + 1, fives - 1, tens + 1);
    return (tens > 0 && fives > 0 && go(bills, i + 1, fives - 1, tens - 1))
        || (fives >= 3 && go(bills, i + 1, fives - 3, tens));
}

// Approach 2: keep the reachable states (fives, tens) after each customer.
record State(int f, int t) {} // a record comes with value-based equals and hashCode

static boolean lemonadeChangeStates(int[] bills) {
    Set<State> states = new HashSet<>(Set.of(new State(0, 0)));
    for (int b : bills) {
        Set<State> next = new HashSet<>();
        for (State s : states) {
            if (b == 5) next.add(new State(s.f() + 1, s.t()));
            else if (b == 10) {
                if (s.f() > 0) next.add(new State(s.f() - 1, s.t() + 1));
            } else {
                if (s.t() > 0 && s.f() > 0) next.add(new State(s.f() - 1, s.t() - 1));
                if (s.f() >= 3) next.add(new State(s.f() - 3, s.t()));
            }
        }
        if (next.isEmpty()) return false;
        states = next;
    }
    return true;
}

// Approach 3: greedy. For a twenty, prefer 10 + 5, because a five can do every job a ten can.
static boolean lemonadeChange(int[] bills) {
    int fives = 0, tens = 0; // twenties are never given as change, so no need to count them
    for (int b : bills) {
        if (b == 5) fives++;
        else if (b == 10) {
            if (fives == 0) return false;
            fives--;
            tens++;
        } else if (tens > 0 && fives > 0) {
            tens--;
            fives--;
        } else if (fives >= 3) fives -= 3;
        else return false;
    }
    return true;
}
```

```js
// Approach 1: backtracking. For a twenty, try both kinds of change: 10 + 5, or 5 + 5 + 5.
function bruteForce(bills) {
    function go(i, fives, tens) {
        if (i === bills.length) return true
        const b = bills[i]
        if (b === 5) return go(i + 1, fives + 1, tens)
        if (b === 10) return fives > 0 && go(i + 1, fives - 1, tens + 1)
        return (tens > 0 && fives > 0 && go(i + 1, fives - 1, tens - 1)) ||
            (fives >= 3 && go(i + 1, fives - 3, tens))
    }
    return go(0, 0, 0)
}

// Approach 2: keep the reachable states (fives, tens) after each customer.
function lemonadeChangeStates(bills) {
    let states = new Set(["0,0"]) // string keys: a Set compares arrays by reference, not by value
    for (const b of bills) {
        const next = new Set()
        for (const s of states) {
            const [f, t] = s.split(",").map(Number)
            if (b === 5) next.add(`${f + 1},${t}`)
            else if (b === 10) { if (f > 0) next.add(`${f - 1},${t + 1}`) }
            else {
                if (t > 0 && f > 0) next.add(`${f - 1},${t - 1}`)
                if (f >= 3) next.add(`${f - 3},${t}`)
            }
        }
        if (next.size === 0) return false
        states = next
    }
    return true
}

// Approach 3: greedy. For a twenty, prefer 10 + 5, because a five can do every job a ten can.
function lemonadeChange(bills) {
    let fives = 0
    let tens = 0 // twenties are never given as change, so no need to count them
    for (const b of bills) {
        if (b === 5) fives++
        else if (b === 10) {
            if (fives === 0) return false
            fives--
            tens++
        } else if (tens > 0 && fives > 0) {
            tens--
            fives--
        } else if (fives >= 3) fives -= 3
        else return false
    }
    return true
}
```

```php
<?php
// Approach 1: backtracking. For a twenty, try both kinds of change: 10 + 5, or 5 + 5 + 5.
function bruteForce(array $bills): bool {
    $go = function (int $i, int $fives, int $tens) use (&$go, $bills): bool {
        if ($i === count($bills)) return true;
        $b = $bills[$i];
        if ($b === 5) return $go($i + 1, $fives + 1, $tens);
        if ($b === 10) return $fives > 0 && $go($i + 1, $fives - 1, $tens + 1);
        return ($tens > 0 && $fives > 0 && $go($i + 1, $fives - 1, $tens - 1))
            || ($fives >= 3 && $go($i + 1, $fives - 3, $tens));
    };
    return $go(0, 0, 0);
}

// Approach 2: keep the reachable states (fives, tens) after each customer.
function lemonadeChangeStates(array $bills): bool {
    $states = ["0,0" => [0, 0]]; // string keys merge duplicate states
    foreach ($bills as $b) {
        $next = [];
        foreach ($states as [$f, $t]) {
            if ($b === 5) $next[($f + 1) . ",$t"] = [$f + 1, $t];
            elseif ($b === 10) {
                if ($f > 0) $next[($f - 1) . "," . ($t + 1)] = [$f - 1, $t + 1];
            } else {
                if ($t > 0 && $f > 0) $next[($f - 1) . "," . ($t - 1)] = [$f - 1, $t - 1];
                if ($f >= 3) $next[($f - 3) . ",$t"] = [$f - 3, $t];
            }
        }
        if (count($next) === 0) return false;
        $states = $next;
    }
    return true;
}

// Approach 3: greedy. For a twenty, prefer 10 + 5, because a five can do every job a ten can.
function lemonadeChange(array $bills): bool {
    $fives = 0;
    $tens = 0; // twenties are never given as change, so no need to count them
    foreach ($bills as $b) {
        if ($b === 5) $fives++;
        elseif ($b === 10) {
            if ($fives === 0) return false;
            $fives--;
            $tens++;
        } elseif ($tens > 0 && $fives > 0) {
            $tens--;
            $fives--;
        } elseif ($fives >= 3) $fives -= 3;
        else return false;
    }
    return true;
}
```

```rust
// Approach 1: backtracking. For a twenty, try both kinds of change: 10 + 5, or 5 + 5 + 5.
fn brute_force(bills: &[i32]) -> bool {
    fn go(bills: &[i32], i: usize, fives: i32, tens: i32) -> bool {
        if i == bills.len() {
            return true;
        }
        match bills[i] {
            5 => go(bills, i + 1, fives + 1, tens),
            10 => fives > 0 && go(bills, i + 1, fives - 1, tens + 1),
            _ => {
                (tens > 0 && fives > 0 && go(bills, i + 1, fives - 1, tens - 1))
                    || (fives >= 3 && go(bills, i + 1, fives - 3, tens))
            }
        }
    }
    go(bills, 0, 0, 0)
}

// Approach 2: keep the reachable states (fives, tens) after each customer.
fn lemonade_change_states(bills: &[i32]) -> bool {
    let mut states: HashSet<(i32, i32)> = HashSet::from([(0, 0)]);
    for &b in bills {
        let mut next = HashSet::new();
        for &(f, t) in &states {
            match b {
                5 => {
                    next.insert((f + 1, t));
                }
                10 => {
                    if f > 0 {
                        next.insert((f - 1, t + 1));
                    }
                }
                _ => {
                    if t > 0 && f > 0 {
                        next.insert((f - 1, t - 1));
                    }
                    if f >= 3 {
                        next.insert((f - 3, t));
                    }
                }
            }
        }
        if next.is_empty() {
            return false;
        }
        states = next;
    }
    true
}

// Approach 3: greedy. For a twenty, prefer 10 + 5, because a five can do every job a ten can.
fn lemonade_change(bills: &[i32]) -> bool {
    // twenties are never given as change, so no need to count them
    let (mut fives, mut tens) = (0, 0);
    for &b in bills {
        if b == 5 {
            fives += 1;
        } else if b == 10 {
            if fives == 0 {
                return false;
            }
            fives -= 1;
            tens += 1;
        } else if tens > 0 && fives > 0 {
            tens -= 1;
            fives -= 1;
        } else if fives >= 3 {
            fives -= 3;
        } else {
            return false;
        }
    }
    true
}
```

Each file checks 9 cases. The seven fixed cases include the two examples above, a ten at the front of the queue, a twenty at the front of the queue, and `[5, 5, 5, 10, 5, 20, 10]` (the prefer-`5 + 5 + 5` trap). The eighth case requires all three approaches to agree on 300 random queues of up to 14 customers. The ninth runs 100,000 customers in the repeating pattern `5, 5, 10, 20`. The result in all seven languages:

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurement from the section above:

```text
m=12: 73 customers, backtracking 15502 calls, 0.5 ms; greedy 73 steps
m=16: 97 customers, backtracking 320263 calls, 2.1 ms; greedy 97 steps
m=20: 121 customers, backtracking 6996734 calls, 36.5 ms; greedy 121 steps
```

## Misconceptions and common traps

- **Counting the total instead of each kind of bill.** `[5, 5, 10, 10, 20]` has a full $20 before the last customer but no five, so it cannot make 15.
- **Preferring `5 + 5 + 5` for a twenty.** It spends three fives when one would do, and then a later customer with a ten finds no five. See the table above.
- **Giving change with a twenty.** The largest change is $15, less than 20, so a twenty never leaves the till. Counting it is not wrong, just unnecessary.
- **Forgetting to check for a five when a customer pays with a ten.** Writing `fives--` without a check drives `fives` negative and returns a wrong `true` for `[10]`.
- **A JavaScript `Set` of arrays.** `new Set([[0, 0]])` compares arrays by reference, so two `[1, 0]` pairs are still two different elements and the state set balloons. The JS version uses the string key `"f,t"`. Java's `HashSet<int[]>` has the same flaw; the Java version uses a `record`, which comes with value-based `equals` and `hashCode`.
- **Go: do not name a function `go`.** `go` is the keyword that starts a goroutine. The Go version calls its recursive function `goFrom`.
- **Rust: a closure cannot call itself.** A closure cannot refer to itself, so the Rust version uses a nested `fn`.
- **PHP: a recursive closure needs `use (&$go)`.** Without the `&`, the closure captures the value of `$go` at creation time, before the variable has been assigned. The first recursive call fails.

## Self-check questions

> [!question]- Why does a ten need no decision?
> The change must be exactly $5, and the only way is one five. There is no choice, so there is nothing to get wrong; you just check that a five is left.

> [!question]- Does `[5, 5, 10, 20, 5, 5, 5, 5, 20, 5, 10, 20, 5]` work?
> Yes. With greedy: (2, 0) → (1, 1) → give 10 + 5: (0, 0) → four fives: (4, 0) → give 5 + 5 + 5: (1, 0) → (2, 0) → (1, 1) → give 10 + 5: (0, 0) → (1, 0). No step gets stuck.

> [!question]- Why is the state `(f − 1, t − 1)` always at least as good as `(f − 3, t)`?
> It has two more fives and one fewer ten. A ten only helps when giving `10 + 5`, and at that point the two extra fives can replace it with `5 + 5 + 5`. A five, on the other hand, works for both customers with tens and customers with twenties.

> [!question]- If a cup cost $10 and customers paid with $10, $20 or $50 bills, would greedy still be right?
> It needs to be rechecked from scratch. Change is now 10 or 40, and 40 can be `20 + 20`, `20 + 10 + 10` or four tens. The idea "a small bill can do every job of a large one" still suggests preferring large bills, but it has to be proved again for the new denominations, or compared with approach 2 on random cases.

## References

- [LeetCode 860, Lemonade Change](https://leetcode.com/problems/lemonade-change/)
- [Kleinberg and Tardos, Greedy Algorithms I (slides by Kevin Wayne)](https://www.cs.princeton.edu/~wayne/kleinberg-tardos/pdf/04GreedyAlgorithmsI.pdf), the section on exchange arguments
- [Java SE 21, `java.lang.Record`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html)
- [The Rust Book, Closures](https://doc.rust-lang.org/book/ch13-01-closures.html)
