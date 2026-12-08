---
title: "Boats to Save People"
description: "Put people into boats that carry at most two people under a weight limit, by boarding the heaviest person first and taking the lightest along when they fit."
date: 2026-12-08
tags: [algorithms, neetcode, greedy, two-pointers, sorting]
type: problem
lc: 881
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/boats-to-save-people/
  - https://www.cs.princeton.edu/~wayne/kleinberg-tardos/pdf/04GreedyAlgorithmsI.pdf
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://go.dev/blog/slices-intro
---

> [!tldr] Quick read
> - Each boat carries **at most two people**, and their total weight may not exceed `limit`. Sort, put one pointer on the lightest person and one on the heaviest. The heaviest person always boards; the lightest goes along if they fit. O(n log n) time.
> - The heaviest person is the **forced** element: if even the lightest person cannot ride with them, nobody can, so they must go alone. If the lightest fits, an [[en/concepts/exchange-argument|exchange argument]] shows that pairing them never costs an extra boat.
> - Pairing the two lightest people is wrong: `[1, 1, 2, 2]` with `limit = 3` gives 3 boats, while `{1, 2}, {1, 2}` needs only 2.
> - Weights lie in `1..limit` with `limit ≤ 30,000`, so counting can replace sorting: O(n + limit).
> - Brute force over every pairing grows faster than exponential: 5.4 million calls at n = 14, while two pointers take 7 steps.

> [!info] Context
> This is LeetCode 881, at [[en/posts/2026-11-28-neetcode-greedy-grouping|station MISC-04: Greedy Grouping]] on **the NeetCode Line: Mixed Techniques**. This station looks for the element that has only one valid choice and makes that choice right away. Here that element is the heaviest person. You only need arrays and sorting.

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/greedy-choice|Greedy choice]]: decide at the current step and never revisit it, with an argument that the choice does not lose the answer.
> - [[en/concepts/exchange-argument|Exchange argument]]: take any optimal answer, swap a few elements so it does exactly what greedy does, and show the answer gets no worse.
> - [[en/concepts/two-pointers|Two pointers]]: two indices that move in from both ends of a sorted array, each step ruling out at least one element.
> - [[en/concepts/sort-then-scan|Sort then scan]]: sort first so that one pass meets the values in order.
> - [[en/concepts/counting-array|Counting array]]: an array indexed by the value itself, a good fit when the set of values is small and known in advance.

## Picture it first: loading riders onto a cable car

I am working the station of a cable car. Each cabin carries at most two riders and has a weight limit. The riders are already in line, and I want to use as few cabins as possible. I call the heaviest rider first: they are the hardest one to find a partner for. I look over at the lightest rider. If the two of them fit the limit together, they ride together. If not, the heaviest rider goes alone, because if even the lightest person does not fit, nobody does.

| Everyday life | Concept |
|---|---|
| Riders lined up by weight | The sorted `people` array |
| Cabin for at most two riders, with a weight limit | A boat, `limit` |
| The heaviest rider is called first | Pointer `j` at the end of the array |
| The lightest rider waits to be paired | Pointer `i` at the start of the array |
| Two riders within the limit go together | `p[i] + p[j] ≤ limit` so `i++` |
| The heaviest rider always boards | `j--`, `boats++` |
| A tally of riders at each weight | [[en/concepts/counting-array\|Counting array]] `count[w]` |

```mermaid
flowchart TB
  A["Riders left?<br/>i ≤ j"]
  B["Call heaviest p[j]"]
  C["p[i] + p[j] ≤ limit?"]
  D["Lightest rides along<br/>i++"]
  E["Heaviest rides alone"]
  F["Cabin leaves<br/>j--, boats++"]
  A -- "yes" --> B --> C
  C -- "yes" --> D --> F
  C -- "no" --> E --> F
```

## The problem: the fewest boats for everyone

You get an array `people` of n weights and a number `limit`. Each boat carries **at most two people** at once, and the total weight of the people on it may not exceed `limit`. Return the smallest number of boats that carries everyone. Limits: 1 ≤ n ≤ 5 · 10⁴, 1 ≤ `people[i]` ≤ `limit` ≤ 3 · 10⁴. Since nobody weighs more than `limit`, everyone can at least ride alone, so an answer always exists. [Original problem, LeetCode 881](https://leetcode.com/problems/boats-to-save-people/)

Example: weights `[3, 2, 2, 1]` with `limit = 3` need 3 boats: `{3}`, `{2}` and `{1, 2}`. Weights `[3, 5, 3, 4]` with `limit = 5` need 4 boats, because no pair fits.

I used to think I should pair the two lightest people first, to "save space". But with `[1, 1, 2, 2]` and `limit = 3`, pairing `{1, 1}` leaves `{2, 2}` weighing 4, which has to split into two boats: 3 boats in total. Pairing `{1, 2}` twice needs only 2. Light people are a precious resource: anyone can ride with them, so spend them on the people who are hardest to pair.

## How it works

### Why start from the heaviest person

Call H the heaviest person and L the lightest. There are two cases:

1. **`L + H > limit`.** Everyone else weighs at least as much as L, so nobody can ride with H. In **every** split, H rides alone. Sending H alone right away is a forced choice and loses nothing.
2. **`L + H ≤ limit`.** Take any optimal split. If H and L already share a boat, done. If not, H rides with X (or alone) and L rides with Y (or alone). Swap: put L in H's boat and X in L's old boat. The boat `{H, L}` fits by assumption. The boat `{X, Y}` fits too, because Y ≤ H, so `X + Y ≤ X + H ≤ limit`. If H was alone to begin with, L's old boat just loses one person. The number of boats does not grow.

That is an [[en/concepts/exchange-argument|exchange argument]]: every optimal answer can be edited into an optimal answer that does exactly what greedy does. After that step, H (and maybe L) leaves the line, and the rest is the same problem on a smaller array.

The argument depends on "at most two people": next to H there is only one seat, so the only question is who takes it.

### Approach 1: brute force over every pairing

The first person in the list rides alone, or rides with some person j who fits. Recurse on the rest and keep the fewest boats. The number of calls adds up the pairings over every subset visited, which grows faster than 2ⁿ when everyone can pair with everyone. Memory is an O(n) deep stack plus the array copies at each level.

### Approach 2: sort, then two pointers

Sort ascending and set `i = 0` (lightest) and `j = n − 1` (heaviest). On each round, person `j` boards a new boat; if `p[i] + p[j] ≤ limit`, person `i` rides along and `i` moves forward. The loop stops when `i > j`.

Run `[3, 2, 2, 1]` with `limit = 3`. After sorting: `[1, 2, 2, 3]`.

| Round | i, j | p[i] + p[j] | Boat |
|---|---|---|---|
| 1 | 0, 3 | 1 + 3 = 4 > 3 | `{3}` alone |
| 2 | 0, 2 | 1 + 2 = 3 | `{1, 2}`, i moves to 1 |
| 3 | 1, 1 | the same person | `{2}` alone |

When `i == j`, only one person is left. The comparison may be true (when `2 · p[i] ≤ limit`) and push `i` forward, but it still counts a single boat, so the result is right.

Each round removes at least one person, so the loop runs at most n times. Time is O(n log n) because of the sort. Memory is O(1) when sorting in place, O(n) when sorting a copy as the code below does.

### Approach 3: count by weight

Weights only lie in `1..limit`, with `limit ≤ 30,000`. Instead of sorting, count `count[w]`, the number of people who weigh w, then run two pointers over the **weights**: `hi` moves down to the heaviest weight that still has people, `lo` moves up to the lightest. Each pointer moves in one direction across `limit` weights, so the total time is O(n + limit), with O(limit) memory.

| Approach | Time | Extra memory |
|---|---|---|
| Brute force | faster than exponential | O(n) stack, plus array copies |
| Sort + two pointers | O(n log n) | O(1) to O(n) |
| Counting + two pointers | O(n + limit) | O(limit) |

### Measuring: brute force against two pointers

The measurement in `solution.ts` on Node 24, with n people weighing 1 and `limit = 2` (anyone can pair with anyone):

| n | Brute-force calls | Time | Two-pointer steps |
|---|---|---|---|
| 10 | 21,362 | 2.1 ms | 5 |
| 12 | 315,516 | 7.2 ms | 6 |
| 14 | 5,383,622 | 95.6 ms | 7 |

Every two extra people multiply the brute-force calls by about 15 to 17. At n = 5 · 10⁴ it could never finish.

## Runnable example

[TypeScript](../code/neetcode-boats-to-save-people/solution.ts) · [Python](../code/neetcode-boats-to-save-people/solution.py) · [Go](../code/neetcode-boats-to-save-people/solution.go) · [Java](../code/neetcode-boats-to-save-people/solution.java) · [JavaScript](../code/neetcode-boats-to-save-people/solution.js) · [PHP](../code/neetcode-boats-to-save-people/solution.php) · [Rust](../code/neetcode-boats-to-save-people/solution.rs)

```ts
// Approach 1: brute force. The first person rides alone, or with someone who fits.
function bruteForce(people: number[], limit: number): number {
    if (people.length === 0) return 0
    const [first, ...rest] = people
    let best = 1 + bruteForce(rest, limit) // ride alone
    for (let j = 0; j < rest.length; j++) {
        if (first + rest[j] <= limit) {
            const others = rest.filter((_, k) => k !== j)
            best = Math.min(best, 1 + bruteForce(others, limit))
        }
    }
    return best
}

// Approach 2: sort, then two pointers. The heaviest person always boards,
// and takes the lightest along if they fit.
function numRescueBoats(people: number[], limit: number): number {
    const p = [...people].sort((a, b) => a - b) // compare numbers, not strings
    let i = 0
    let j = p.length - 1
    let boats = 0
    while (i <= j) {
        if (p[i] + p[j] <= limit) i++ // the lightest rides along
        j-- // the heaviest always goes
        boats++
    }
    return boats
}

// Approach 3: count by weight (1 ≤ weight ≤ limit), then two pointers over the weights.
function numRescueBoatsCounting(people: number[], limit: number): number {
    const count = new Array<number>(limit + 1).fill(0)
    for (const w of people) count[w]++
    let lo = 1
    let hi = limit
    let left = people.length
    let boats = 0
    while (left > 0) {
        while (count[hi] === 0) hi--
        count[hi]-- // the heaviest person left
        left--
        boats++
        if (left === 0) break
        while (count[lo] === 0) lo++
        if (lo + hi <= limit) { // the lightest person left rides along
            count[lo]--
            left--
        }
    }
    return boats
}
```

```python
# Approach 1: brute force. The first person rides alone, or with someone who fits.
def brute_force(people: list[int], limit: int) -> int:
    if not people:
        return 0
    first, rest = people[0], people[1:]
    best = 1 + brute_force(rest, limit)  # ride alone
    for j, w in enumerate(rest):
        if first + w <= limit:
            best = min(best, 1 + brute_force(rest[:j] + rest[j + 1:], limit))
    return best


# Approach 2: sort, then two pointers. The heaviest person always boards,
# and takes the lightest along if they fit.
def num_rescue_boats(people: list[int], limit: int) -> int:
    p = sorted(people)  # do not modify the caller's list
    i, j = 0, len(p) - 1
    boats = 0
    while i <= j:
        if p[i] + p[j] <= limit:
            i += 1  # the lightest rides along
        j -= 1  # the heaviest always goes
        boats += 1
    return boats


# Approach 3: count by weight (1 ≤ weight ≤ limit), then two pointers over the weights.
def num_rescue_boats_counting(people: list[int], limit: int) -> int:
    count = [0] * (limit + 1)
    for w in people:
        count[w] += 1
    lo, hi = 1, limit
    left = len(people)
    boats = 0
    while left > 0:
        while count[hi] == 0:
            hi -= 1
        count[hi] -= 1  # the heaviest person left
        left -= 1
        boats += 1
        if left == 0:
            break
        while count[lo] == 0:
            lo += 1
        if lo + hi <= limit:  # the lightest person left rides along
            count[lo] -= 1
            left -= 1
    return boats
```

```go
// Approach 1: brute force. The first person rides alone, or with someone who fits.
func bruteForce(people []int, limit int) int {
	if len(people) == 0 {
		return 0
	}
	first, rest := people[0], people[1:]
	best := 1 + bruteForce(rest, limit) // ride alone
	for j := range rest {
		if first+rest[j] <= limit {
			// build a new slice: append(rest[:j], ...) would overwrite rest
			others := append(append([]int{}, rest[:j]...), rest[j+1:]...)
			best = min(best, 1+bruteForce(others, limit))
		}
	}
	return best
}

// Approach 2: sort, then two pointers. The heaviest person always boards,
// and takes the lightest along if they fit.
func numRescueBoats(people []int, limit int) int {
	p := slices.Clone(people) // do not modify the caller's slice
	slices.Sort(p)
	i, j, boats := 0, len(p)-1, 0
	for i <= j {
		if p[i]+p[j] <= limit {
			i++ // the lightest rides along
		}
		j-- // the heaviest always goes
		boats++
	}
	return boats
}

// Approach 3: count by weight (1 ≤ weight ≤ limit), then two pointers over the weights.
func numRescueBoatsCounting(people []int, limit int) int {
	count := make([]int, limit+1)
	for _, w := range people {
		count[w]++
	}
	lo, hi, left, boats := 1, limit, len(people), 0
	for left > 0 {
		for count[hi] == 0 {
			hi--
		}
		count[hi]-- // the heaviest person left
		left--
		boats++
		if left == 0 {
			break
		}
		for count[lo] == 0 {
			lo++
		}
		if lo+hi <= limit { // the lightest person left rides along
			count[lo]--
			left--
		}
	}
	return boats
}
```

```java
// Approach 1: brute force. The first person rides alone, or with someone who fits.
static int bruteForce(int[] people, int limit) {
    if (people.length == 0) return 0;
    int[] rest = Arrays.copyOfRange(people, 1, people.length);
    int best = 1 + bruteForce(rest, limit); // ride alone
    for (int j = 0; j < rest.length; j++) {
        if (people[0] + rest[j] <= limit) {
            int[] others = new int[rest.length - 1];
            for (int k = 0, m = 0; k < rest.length; k++) if (k != j) others[m++] = rest[k];
            best = Math.min(best, 1 + bruteForce(others, limit));
        }
    }
    return best;
}

// Approach 2: sort, then two pointers. The heaviest person always boards,
// and takes the lightest along if they fit.
static int numRescueBoats(int[] people, int limit) {
    int[] p = people.clone(); // Arrays.sort sorts in place: do not modify the caller's array
    Arrays.sort(p);
    int i = 0, j = p.length - 1, boats = 0;
    while (i <= j) {
        if (p[i] + p[j] <= limit) i++; // the lightest rides along
        j--; // the heaviest always goes
        boats++;
    }
    return boats;
}

// Approach 3: count by weight (1 ≤ weight ≤ limit), then two pointers over the weights.
static int numRescueBoatsCounting(int[] people, int limit) {
    int[] count = new int[limit + 1];
    for (int w : people) count[w]++;
    int lo = 1, hi = limit, left = people.length, boats = 0;
    while (left > 0) {
        while (count[hi] == 0) hi--;
        count[hi]--; // the heaviest person left
        left--;
        boats++;
        if (left == 0) break;
        while (count[lo] == 0) lo++;
        if (lo + hi <= limit) { // the lightest person left rides along
            count[lo]--;
            left--;
        }
    }
    return boats;
}
```

```js
// Approach 1: brute force. The first person rides alone, or with someone who fits.
function bruteForce(people, limit) {
    if (people.length === 0) return 0
    const [first, ...rest] = people
    let best = 1 + bruteForce(rest, limit) // ride alone
    for (let j = 0; j < rest.length; j++) {
        if (first + rest[j] <= limit) {
            const others = rest.filter((_, k) => k !== j)
            best = Math.min(best, 1 + bruteForce(others, limit))
        }
    }
    return best
}

// Approach 2: sort, then two pointers. The heaviest person always boards,
// and takes the lightest along if they fit.
function numRescueBoats(people, limit) {
    const p = [...people].sort((a, b) => a - b) // without a comparator, 10 sorts before 2
    let i = 0
    let j = p.length - 1
    let boats = 0
    while (i <= j) {
        if (p[i] + p[j] <= limit) i++ // the lightest rides along
        j-- // the heaviest always goes
        boats++
    }
    return boats
}

// Approach 3: count by weight (1 ≤ weight ≤ limit), then two pointers over the weights.
function numRescueBoatsCounting(people, limit) {
    const count = new Array(limit + 1).fill(0)
    for (const w of people) count[w]++
    let lo = 1
    let hi = limit
    let left = people.length
    let boats = 0
    while (left > 0) {
        while (count[hi] === 0) hi--
        count[hi]-- // the heaviest person left
        left--
        boats++
        if (left === 0) break
        while (count[lo] === 0) lo++
        if (lo + hi <= limit) { // the lightest person left rides along
            count[lo]--
            left--
        }
    }
    return boats
}
```

```php
<?php
// Approach 1: brute force. The first person rides alone, or with someone who fits.
function bruteForce(array $people, int $limit): int {
    if (count($people) === 0) return 0;
    $first = $people[0];
    $rest = array_slice($people, 1);
    $best = 1 + bruteForce($rest, $limit); // ride alone
    foreach ($rest as $j => $w) {
        if ($first + $w <= $limit) {
            $others = $rest;
            array_splice($others, $j, 1); // PHP arrays are passed by value: $rest stays unchanged
            $best = min($best, 1 + bruteForce($others, $limit));
        }
    }
    return $best;
}

// Approach 2: sort, then two pointers. The heaviest person always boards,
// and takes the lightest along if they fit.
function numRescueBoats(array $people, int $limit): int {
    sort($people); // sorts a copy: the array was passed by value
    $i = 0;
    $j = count($people) - 1;
    $boats = 0;
    while ($i <= $j) {
        if ($people[$i] + $people[$j] <= $limit) $i++; // the lightest rides along
        $j--; // the heaviest always goes
        $boats++;
    }
    return $boats;
}

// Approach 3: count by weight (1 ≤ weight ≤ limit), then two pointers over the weights.
function numRescueBoatsCounting(array $people, int $limit): int {
    $count = array_fill(0, $limit + 1, 0);
    foreach ($people as $w) $count[$w]++;
    $lo = 1;
    $hi = $limit;
    $left = count($people);
    $boats = 0;
    while ($left > 0) {
        while ($count[$hi] === 0) $hi--;
        $count[$hi]--; // the heaviest person left
        $left--;
        $boats++;
        if ($left === 0) break;
        while ($count[$lo] === 0) $lo++;
        if ($lo + $hi <= $limit) { // the lightest person left rides along
            $count[$lo]--;
            $left--;
        }
    }
    return $boats;
}
```

```rust
// Approach 1: brute force. The first person rides alone, or with someone who fits.
fn brute_force(people: &[i32], limit: i32) -> i32 {
    let Some((&first, rest)) = people.split_first() else {
        return 0;
    };
    let mut best = 1 + brute_force(rest, limit); // ride alone
    for j in 0..rest.len() {
        if first + rest[j] <= limit {
            let mut others = rest.to_vec();
            others.remove(j);
            best = best.min(1 + brute_force(&others, limit));
        }
    }
    best
}

// Approach 2: sort, then two pointers. The heaviest person always boards,
// and takes the lightest along if they fit.
fn num_rescue_boats(people: &[i32], limit: i32) -> i32 {
    let mut p = people.to_vec();
    p.sort_unstable();
    // use a signed i32 for j: with usize, j - 1 at j = 0 overflows
    let (mut i, mut j, mut boats) = (0i32, p.len() as i32 - 1, 0);
    while i <= j {
        if p[i as usize] + p[j as usize] <= limit {
            i += 1; // the lightest rides along
        }
        j -= 1; // the heaviest always goes
        boats += 1;
    }
    boats
}

// Approach 3: count by weight (1 ≤ weight ≤ limit), then two pointers over the weights.
fn num_rescue_boats_counting(people: &[i32], limit: i32) -> i32 {
    let mut count = vec![0usize; limit as usize + 1];
    for &w in people {
        count[w as usize] += 1;
    }
    let (mut lo, mut hi) = (1usize, limit as usize);
    let (mut left, mut boats) = (people.len(), 0);
    while left > 0 {
        while count[hi] == 0 {
            hi -= 1;
        }
        count[hi] -= 1; // the heaviest person left
        left -= 1;
        boats += 1;
        if left == 0 {
            break;
        }
        while count[lo] == 0 {
            lo += 1;
        }
        if (lo + hi) as i32 <= limit {
            // the lightest person left rides along
            count[lo] -= 1;
            left -= 1;
        }
    }
    boats
}
```

Each file checks 9 cases. The seven fixed cases include the two examples above, a single person, `[1, 1, 2, 2]` (the pair-the-light-ones trap) and `[10, 9, 2, 1]` with `limit = 11` (the sort-as-strings trap). The eighth case requires all three approaches to agree on 300 random arrays of up to 8 people. The ninth requires approaches 2 and 3 to agree on 50,000 people with `limit = 30,000`. The result in all seven languages:

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurement from the section above:

```text
n=10: brute force 21362 calls, 2.1 ms; two pointers 5 steps
n=12: brute force 315516 calls, 7.2 ms; two pointers 6 steps
n=14: brute force 5383622 calls, 95.6 ms; two pointers 7 steps
```

## Misconceptions and common traps

- **Pairing the two lightest people.** `[1, 1, 2, 2]`, `limit = 3`: pairing `{1, 1}` leaves `{2}`, `{2}`, 3 boats in total instead of 2. Light people should be saved for heavy ones.
- **Thinking a boat can take three people if the weight fits.** The problem caps a boat at two. With `[1, 1, 1]` and `limit = 3`, the answer is 2, not 1.
- **Stopping the loop at `i < j`.** When exactly one person is left in the middle, `i < j` is false and that person is forgotten. The condition must be `i <= j`.
- **JavaScript `sort()` without a comparator.** It compares numbers as strings, so `[10, 9, 2, 1]` becomes `[1, 10, 2, 9]`. Two pointers over that order give 3 boats instead of 2 with `limit = 11`. Always write `sort((a, b) => a - b)`.
- **Sorting in place changes the caller's array.** `people.sort()` in Python, `Arrays.sort` in Java and `slices.Sort` in Go all modify the original. The code here sorts a copy. PHP passes arrays by value, so `sort` only changes the copy inside the function, but `sort` returns `true`, not the array: `$p = sort($people)` is a bug.
- **Go `append(rest[:j], rest[j+1:]...)` overwrites `rest`.** The two slices share one backing array, so the next call in the loop reads data that has already been shifted. The brute-force version builds a new slice before appending.
- **Rust `usize` indices going below zero.** With one person, `j = 0` and then `j -= 1` overflows: a panic in a debug build, a wrap to a huge number in a release build. The Rust version uses `i32` for both pointers.

## Self-check questions

> [!question]- Why anchor on the heaviest person and not the lightest?
> The lightest person can ride with many people, so it is unclear whom to pair them with. The heaviest person has the fewest options: ride with the lightest, or ride alone. Their choice is forced, so making it first is safe.

> [!question]- How many boats do `[5, 1, 4, 2]` with `limit = 6` need?
> Sorted: `[1, 2, 4, 5]`. 5 rides with 1 (total 6), 4 rides with 2 (total 6). Two boats.

> [!question]- In the exchange argument, why is the new boat `{X, Y}` sure to fit?
> X used to ride with H, so `X + H ≤ limit`. Y is no heavier than H, because H is the heaviest person. So `X + Y ≤ X + H ≤ limit`.

> [!question]- When is counting faster than sorting?
> When `limit` is small compared with `n log n`. At the problem's limits, n = 5 · 10⁴ and `limit` = 3 · 10⁴, so counting takes about 8 · 10⁴ steps while sorting takes about 8 · 10⁵ comparisons. If `limit` went up to 10⁹, the counting array would be too large and sorting would be the way back.

## References

- [LeetCode 881, Boats to Save People](https://leetcode.com/problems/boats-to-save-people/)
- [Kleinberg and Tardos, Greedy Algorithms I (slides by Kevin Wayne)](https://www.cs.princeton.edu/~wayne/kleinberg-tardos/pdf/04GreedyAlgorithmsI.pdf), the section on exchange arguments
- [MDN, Array.prototype.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
- [Go blog, Go Slices: usage and internals](https://go.dev/blog/slices-intro)
