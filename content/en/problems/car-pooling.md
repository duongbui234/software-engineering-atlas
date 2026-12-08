---
title: "Car Pooling"
description: "One car driving one way, groups of passengers getting on and off at different kilometers: turn each trip into two events +p and −p, take a running sum, and return false the first time it exceeds the capacity."
date: 2026-12-08
tags: [algorithms, neetcode, intervals, prefix-sum]
type: problem
lc: 1094
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/car-pooling/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
  - https://docs.python.org/3/howto/sorting.html
---

> [!tldr] Quick read
> - Each trip `[p, from, to]` is a half-open interval `[from, to)`: a group of p passengers sits in the car from kilometer `from` up to **just before** kilometer `to`. The only question: is there ever a moment when the total on board exceeds `capacity`?
> - It is the overlap-counting problem of [[en/posts/2026-11-28-neetcode-intervals|station MISC-05]] with weights: each trip becomes two events `(from, +p)` and `(to, −p)`, sorted by position, then summed. At the same position, passengers **get off first, then get on**.
> - Positions only go from 0 to 1000, so skip the sort: write `+p` into cell `from` and `−p` into cell `to` of a **difference array**, then take a running sum from left to right. O(n + 1001) time, O(1001) memory.
> - Brute force over every kilometer is correct but costs O(n · 1000). With 1000 trips it takes about 30 ms, the sweep line about 0.5 ms, the difference array about 0.1 ms.

> [!info] Context
> This is LeetCode problem 1094, on [[en/posts/2026-11-28-neetcode-intervals|station MISC-05: Intervals]] of **the NeetCode Line: Mixed Techniques**. The station's anchor problem merges overlapping intervals. This one does not merge anything; it only counts how many "passengers" sit inside the intervals at each point. You only need arrays, loops and sorting with your own comparison function.

> [!abstract]- Quick glossary for this post (click to open)
> - A [[en/concepts/half-open-interval|half-open interval]] `[from, to)` includes `from` but not `to`. Passengers get off at `to`, so they no longer take a seat at that kilometer.
> - [[en/concepts/sweep-line|Sweep Line]] turns each interval into two events, add on entry, subtract on exit, then walks through the events in order with one counter.
> - A [[en/concepts/difference-array|Difference Array]] records only **where values change**: `+p` at the start of a range, `−p` right after its end. Its running sum gives the value at each position.
> - [[en/concepts/prefix-sum|Prefix Sum]] is the left-to-right running sum. A difference array and a prefix sum are two directions of the same operation.
> - **Capacity** (`capacity`) is the number of empty seats when the car sets off.

## Picture it first: the shuttle driver's notebook

A driver runs a shuttle along a straight road, always in one direction. In the morning the driver gets a stack of booking slips: "group of 3, get on at kilometer 2, get off at kilometer 7". The driver does not care who sits next to whom. The driver only needs to know on which stretch the car is fullest, to see whether there are enough seats.

The neatest way is to open a notebook with one page per kilometer. Each slip adds just two lines: page `from` gets "+3 on", page `to` gets "−3 off". Then the driver flips through from the first page, adding up the lines. The running total is exactly the number of passengers on board. The easy mistake: a group getting off at kilometer 5 and a group getting on at kilometer 5 are never in the car together. The old passengers get off first, then the new ones get on.

| Everyday life | Concept |
|---|---|
| A booking slip | A trip `[p, from, to]` |
| The group sits from `from` until just before `to` | [[en/concepts/half-open-interval\|Half-open interval]] `[from, to)` |
| The car's seats | `capacity` |
| One notebook page per kilometer | Array `diff[0..1000]` |
| Writing "+p on" and "−p off" | [[en/concepts/difference-array\|Difference Array]] |
| Flipping through and adding up | [[en/concepts/prefix-sum\|Prefix Sum]] |
| Passengers get off before others get on at the same kilometer | Sort `−p` before `+p` at the same position |
| The running total exceeds the seats | Return `false` |

```mermaid
flowchart TB
  A["Each slip writes<br/>+p on page from<br/>−p on page to"]
  B["Flip from<br/>kilometer 0"]
  C["Running total:<br/>passengers on board"]
  D["Over the seats?"]
  E["Return false"]
  F["Next page;<br/>at the end, return true"]
  A --> B --> C --> D
  D -- "yes" --> E
  D -- "no" --> F
```

## The problem: is the car ever overloaded?

The car has `capacity` seats and drives in one direction (no U-turns). There are n trips, 1 ≤ n ≤ 1000. Trip i is `[p, from, to]`: p passengers (1 ≤ p ≤ 100) get on at kilometer `from` and off at kilometer `to`, with 0 ≤ from < to ≤ 1000. Capacity is between 1 and 10⁵. Return `true` if every trip can be served without the number of passengers ever exceeding `capacity`. [Original problem, LeetCode 1094](https://leetcode.com/problems/car-pooling/)

With `[[2, 1, 5], [3, 5, 7]]` and 3 seats, the answer is `true`. The group of 2 gets off at kilometer 5 exactly as the group of 3 gets on, so the car never carries more than 3 people. With `[[2, 1, 5], [3, 4, 7]]` and 4 seats it is `false`: from kilometer 4 to 5, the car carries 5 people.

I used to think I had to compare every pair of trips for overlap. But three trips can overlap pairwise without all three overlapping at once, so comparing pairs does not tell you "how full is it at the busiest point". What needs counting is **the total passengers at each point**, not pairs of trips.

## How it works

### Approach 1: brute force over every kilometer

At each kilometer `km` from 0 to the farthest point, add up p for every trip with `from ≤ km < to`. If it exceeds capacity, return `false`. Integer points are enough, because the number of passengers only changes at the integer kilometers `from` and `to`.

Time is O(n · L), where L is the farthest point (up to 1000), so up to about 10⁶ comparisons. Memory is O(1). It is correct and still passes within the problem's limits, but it depends on L: if the road were 10⁹ kilometers long, it would be unusable.

### Approach 2: sweep line over events

This is the [[en/concepts/sweep-line|Sweep Line]] of Meeting Rooms II with weights added. Each trip gives two events `(from, +p)` and `(to, −p)`. Sort the 2n events by the pair `(position, change)` and take a running sum. If the running sum exceeds `capacity` at any event, return `false`.

The secondary key `change` decides ties at the same position: `−p < +p`, so drop-offs come first. Without that key, the case `[[2, 1, 5], [3, 5, 7]]` with 3 seats could add `+3` before `−2` and touch 5 for a moment that never happens. Checking after **every** event is safe, because every drop-off at a position has been subtracted before the first pick-up there is added.

O(n log n) time for the sort, O(n) memory for the event list. This approach does not depend on the length of the road.

### Approach 3: difference array, no sort

Positions are integers from 0 to 1000, so every position already has a cell. That is a [[en/concepts/difference-array|Difference Array]]:

1. `diff = [0] * 1001`.
2. For each trip: `diff[from] += p`, `diff[to] −= p`.
3. Take a running sum from left to right: `load += diff[km]`. If `load > capacity`, return `false`.

Why does the running sum give the right count? A trip adds `+p` to every running total from cell `from` onward, and `−p` to every running total from cell `to` onward. The two cancel from `to` on, so the trip contributes p only to cells `from ≤ km < to`, exactly the half-open interval. Several trips writing into the same cell also settle "off first, then on" by themselves: at cell 5 of the example, `diff[5] = −2 + 3 = +1`, and there is no moment with 5 people on board.

O(n + 1001) time, O(1001) memory. This is the fastest approach for this problem.

```mermaid
flowchart TB
  T["Trips [2,1,5] and [3,4,7]<br/>capacity 4"]
  D["diff[1] = +2, diff[4] = +3<br/>diff[5] = −2, diff[7] = −3"]
  K1["km 1..3: running sum 2"]
  K4["km 4: running sum 2 + 3 = 5"]
  X["5 > 4: return false"]
  T --> D --> K1 --> K4 --> X
```

| Approach | Time | Extra memory | Depends on road length? |
|---|---|---|---|
| Brute force per kilometer | O(n · L) | O(1) | yes |
| Sweep line | O(n log n) | O(n) | no |
| Difference array | O(n + L) | O(L) | yes |

The sweep line fits when positions are large or sparse (coordinates up to 10⁹); the difference array fits when positions are small and dense, as here. One more option is a min-[[en/concepts/heap|heap]] keyed by `to`: sort trips by `from`, and before letting a new trip on, pop every trip with `to ≤ from`. It is also O(n log n) and gives the same answer.

### Measurement: three approaches at the problem's limits

The measurement at the end of `solution.ts`, Node 24, 1000 trips each covering almost the whole stretch 0..1000, with a capacity large enough that no approach stops early. Average of 20 runs:

| Approach | Time per run |
|---|---|
| Brute force per kilometer | about 30 ms |
| Sweep line | about 0.5 ms |
| Difference array | about 0.1 ms |

Brute force does about 10⁶ comparisons, so it is roughly 60 times slower than the sweep line. The difference array is about 5 times faster than the sweep line because it does not sort and walks one 1001-cell array.

## Runnable example

[TypeScript](../code/neetcode-car-pooling/solution.ts) · [Python](../code/neetcode-car-pooling/solution.py) · [Go](../code/neetcode-car-pooling/solution.go) · [Java](../code/neetcode-car-pooling/solution.java) · [JavaScript](../code/neetcode-car-pooling/solution.js) · [PHP](../code/neetcode-car-pooling/solution.php) · [Rust](../code/neetcode-car-pooling/solution.rs)

```ts
// Approach 1: brute force. At each kilometer from 0 to the farthest point, add up the passengers
// of every trip on board (from ≤ km < to). Passengers get off at `to`, so that kilometer does not count.
function carPoolingBrute(trips: number[][], capacity: number): boolean {
    let far = 0
    for (const [, , to] of trips) far = Math.max(far, to)
    for (let km = 0; km < far; km++) {
        let load = 0
        for (const [p, from, to] of trips) {
            if (from <= km && km < to) load += p
        }
        if (load > capacity) return false
    }
    return true
}

// Approach 2: sweep line. Each trip becomes two events (from, +p) and (to, −p),
// sorted by (position, change) so that at the same position drop-offs come before pick-ups.
function carPoolingSweep(trips: number[][], capacity: number): boolean {
    const events: [number, number][] = []
    for (const [p, from, to] of trips) {
        events.push([from, p])
        events.push([to, -p])
    }
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1])
    let load = 0
    for (const [, delta] of events) {
        load += delta
        if (load > capacity) return false
    }
    return true
}

// Approach 3: difference array. Positions only go from 0 to 1000, so write +p at from, −p at to,
// then take a running sum from left to right: the running sum at km is the number of passengers on board.
function carPooling(trips: number[][], capacity: number): boolean {
    const diff = new Array<number>(1001).fill(0)
    for (const [p, from, to] of trips) {
        diff[from] += p
        diff[to] -= p
    }
    let load = 0
    for (const d of diff) {
        load += d
        if (load > capacity) return false
    }
    return true
}
```

```python
# Approach 1: brute force. At each kilometer from 0 to the farthest point, add up the passengers
# of every trip on board (from ≤ km < to). Passengers get off at `to`, so that kilometer does not count.
def car_pooling_brute(trips: list[list[int]], capacity: int) -> bool:
    far = max(to for _, _, to in trips)
    for km in range(far):
        load = sum(p for p, frm, to in trips if frm <= km < to)
        if load > capacity:
            return False
    return True


# Approach 2: sweep line. Each trip becomes two events (from, +p) and (to, −p),
# sorted by (position, change) so that at the same position drop-offs come before pick-ups.
def car_pooling_sweep(trips: list[list[int]], capacity: int) -> bool:
    events = []
    for p, frm, to in trips:
        events.append((frm, p))
        events.append((to, -p))
    events.sort()  # tuples compare by the first item, then by the next on ties: −p < +p
    load = 0
    for _, delta in events:
        load += delta
        if load > capacity:
            return False
    return True


# Approach 3: difference array. Positions only go from 0 to 1000, so write +p at from, −p at to,
# then take a running sum from left to right: the running sum at km is the number of passengers on board.
def car_pooling(trips: list[list[int]], capacity: int) -> bool:
    diff = [0] * 1001
    for p, frm, to in trips:  # `from` is a Python keyword, so it needs another name
        diff[frm] += p
        diff[to] -= p
    load = 0
    for d in diff:
        load += d
        if load > capacity:
            return False
    return True
```

```go
// Approach 1: brute force. At each kilometer from 0 to the farthest point, add up the passengers
// of every trip on board (from ≤ km < to). Passengers get off at `to`, so that kilometer does not count.
func carPoolingBrute(trips [][]int, capacity int) bool {
	far := 0
	for _, t := range trips {
		far = max(far, t[2])
	}
	for km := 0; km < far; km++ {
		load := 0
		for _, t := range trips {
			if t[1] <= km && km < t[2] {
				load += t[0]
			}
		}
		if load > capacity {
			return false
		}
	}
	return true
}

// Approach 2: sweep line. Each trip becomes two events (from, +p) and (to, −p),
// sorted by (position, change) so that at the same position drop-offs come before pick-ups.
func carPoolingSweep(trips [][]int, capacity int) bool {
	events := make([][2]int, 0, 2*len(trips))
	for _, t := range trips {
		events = append(events, [2]int{t[1], t[0]}, [2]int{t[2], -t[0]})
	}
	sort.Slice(events, func(i, j int) bool {
		if events[i][0] != events[j][0] {
			return events[i][0] < events[j][0]
		}
		return events[i][1] < events[j][1]
	})
	load := 0
	for _, e := range events {
		load += e[1]
		if load > capacity {
			return false
		}
	}
	return true
}

// Approach 3: difference array. Positions only go from 0 to 1000, so write +p at from, −p at to,
// then take a running sum from left to right: the running sum at km is the number of passengers on board.
func carPooling(trips [][]int, capacity int) bool {
	var diff [1001]int // fixed-size array, every cell starts at 0
	for _, t := range trips {
		diff[t[1]] += t[0]
		diff[t[2]] -= t[0]
	}
	load := 0
	for _, d := range diff {
		load += d
		if load > capacity {
			return false
		}
	}
	return true
}
```

```java
// Approach 1: brute force. At each kilometer from 0 to the farthest point, add up the passengers
// of every trip on board (from ≤ km < to). Passengers get off at `to`, so that kilometer does not count.
static boolean carPoolingBrute(int[][] trips, int capacity) {
    int far = 0;
    for (int[] t : trips) far = Math.max(far, t[2]);
    for (int km = 0; km < far; km++) {
        int load = 0;
        for (int[] t : trips) {
            if (t[1] <= km && km < t[2]) load += t[0];
        }
        if (load > capacity) return false;
    }
    return true;
}

// Approach 2: sweep line. Each trip becomes two events (from, +p) and (to, −p),
// sorted by (position, change) so that at the same position drop-offs come before pick-ups.
static boolean carPoolingSweep(int[][] trips, int capacity) {
    int[][] events = new int[2 * trips.length][];
    for (int i = 0; i < trips.length; i++) {
        events[2 * i] = new int[] {trips[i][1], trips[i][0]};
        events[2 * i + 1] = new int[] {trips[i][2], -trips[i][0]};
    }
    Arrays.sort(events, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
    int load = 0;
    for (int[] e : events) {
        load += e[1];
        if (load > capacity) return false;
    }
    return true;
}

// Approach 3: difference array. Positions only go from 0 to 1000, so write +p at from, −p at to,
// then take a running sum from left to right: the running sum at km is the number of passengers on board.
static boolean carPooling(int[][] trips, int capacity) {
    int[] diff = new int[1001];
    for (int[] t : trips) {
        diff[t[1]] += t[0];
        diff[t[2]] -= t[0];
    }
    int load = 0;
    for (int d : diff) {
        load += d;
        if (load > capacity) return false;
    }
    return true;
}
```

```js
// Approach 1: brute force. At each kilometer from 0 to the farthest point, add up the passengers
// of every trip on board (from ≤ km < to). Passengers get off at `to`, so that kilometer does not count.
function carPoolingBrute(trips, capacity) {
    let far = 0
    for (const [, , to] of trips) far = Math.max(far, to)
    for (let km = 0; km < far; km++) {
        let load = 0
        for (const [p, from, to] of trips) {
            if (from <= km && km < to) load += p
        }
        if (load > capacity) return false
    }
    return true
}

// Approach 2: sweep line. Each trip becomes two events (from, +p) and (to, −p),
// sorted by (position, change) so that at the same position drop-offs come before pick-ups.
function carPoolingSweep(trips, capacity) {
    const events = []
    for (const [p, from, to] of trips) {
        events.push([from, p])
        events.push([to, -p])
    }
    // a comparison function is required: sort() compares strings by default, so "10" comes before "9"
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1])
    let load = 0
    for (const [, delta] of events) {
        load += delta
        if (load > capacity) return false
    }
    return true
}

// Approach 3: difference array. Positions only go from 0 to 1000, so write +p at from, −p at to,
// then take a running sum from left to right: the running sum at km is the number of passengers on board.
function carPooling(trips, capacity) {
    const diff = new Array(1001).fill(0)
    for (const [p, from, to] of trips) {
        diff[from] += p
        diff[to] -= p
    }
    let load = 0
    for (const d of diff) {
        load += d
        if (load > capacity) return false
    }
    return true
}
```

```php
<?php
// Approach 1: brute force. At each kilometer from 0 to the farthest point, add up the passengers
// of every trip on board (from ≤ km < to). Passengers get off at `to`, so that kilometer does not count.
function carPoolingBrute(array $trips, int $capacity): bool {
    $far = max(array_column($trips, 2));
    for ($km = 0; $km < $far; $km++) {
        $load = 0;
        foreach ($trips as [$p, $from, $to]) {
            if ($from <= $km && $km < $to) $load += $p;
        }
        if ($load > $capacity) return false;
    }
    return true;
}

// Approach 2: sweep line. Each trip becomes two events (from, +p) and (to, −p),
// sorted by (position, change) so that at the same position drop-offs come before pick-ups.
function carPoolingSweep(array $trips, int $capacity): bool {
    $events = [];
    foreach ($trips as [$p, $from, $to]) {
        $events[] = [$from, $p];
        $events[] = [$to, -$p];
    }
    // <=> on two arrays compares element by element in order: position first, then change
    usort($events, fn($a, $b) => $a <=> $b);
    $load = 0;
    foreach ($events as [, $delta]) {
        $load += $delta;
        if ($load > $capacity) return false;
    }
    return true;
}

// Approach 3: difference array. Positions only go from 0 to 1000, so write +p at from, −p at to,
// then take a running sum from left to right: the running sum at km is the number of passengers on board.
function carPooling(array $trips, int $capacity): bool {
    $diff = array_fill(0, 1001, 0);
    foreach ($trips as [$p, $from, $to]) {
        $diff[$from] += $p;
        $diff[$to] -= $p;
    }
    $load = 0;
    foreach ($diff as $d) {
        $load += $d;
        if ($load > $capacity) return false;
    }
    return true;
}
```

```rust
// Approach 1: brute force. At each kilometer from 0 to the farthest point, add up the passengers
// of every trip on board (from ≤ km < to). Passengers get off at `to`, so that kilometer does not count.
fn car_pooling_brute(trips: &[Vec<i32>], capacity: i32) -> bool {
    let far = trips.iter().map(|t| t[2]).max().unwrap_or(0);
    for km in 0..far {
        let load: i32 = trips
            .iter()
            .filter(|t| t[1] <= km && km < t[2])
            .map(|t| t[0])
            .sum();
        if load > capacity {
            return false;
        }
    }
    true
}

// Approach 2: sweep line. Each trip becomes two events (from, +p) and (to, −p),
// sorted by (position, change) so that at the same position drop-offs come before pick-ups.
fn car_pooling_sweep(trips: &[Vec<i32>], capacity: i32) -> bool {
    let mut events: Vec<(i32, i32)> = Vec::with_capacity(2 * trips.len());
    for t in trips {
        events.push((t[1], t[0]));
        events.push((t[2], -t[0]));
    }
    events.sort_unstable(); // tuples compare the first item, then the next on ties
    let mut load = 0;
    for (_, delta) in events {
        load += delta;
        if load > capacity {
            return false;
        }
    }
    true
}

// Approach 3: difference array. Positions only go from 0 to 1000, so write +p at from, −p at to,
// then take a running sum from left to right: the running sum at km is the number of passengers on board.
fn car_pooling(trips: &[Vec<i32>], capacity: i32) -> bool {
    let mut diff = [0i32; 1001];
    for t in trips {
        diff[t[1] as usize] += t[0]; // array indices must be usize
        diff[t[2] as usize] -= t[0];
    }
    let mut load = 0;
    for d in diff {
        load += d;
        if load > capacity {
            return false;
        }
    }
    true
}
```

Each file checks 10 cases. Nine fixed cases cover passengers getting off exactly as others get on, a trip spanning the whole stretch 0..1000 with just enough seats and with one seat short, a first trip that overloads the car on its own, and three groups getting on and off together. The tenth case generates 300 random sets of trips with the same Park-Miller generator in every language and requires all three approaches to agree. The result in all seven languages:

```text
10/10 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurement from the section above (one run):

```text
n=1000, brute force: 30.808 ms per run
n=1000, sweep line: 0.504 ms per run
n=1000, difference array: 0.109 ms per run
10/10 cases passed
```

## Misconceptions and common traps

- **Counting passengers at kilometer `to` too.** Writing `from ≤ km ≤ to` makes `[[2, 1, 5], [3, 5, 7]]` with 3 seats look overloaded at kilometer 5. Passengers get off at `to`, so the interval is half-open.
- **Sorting the sweep line by position only.** Two events at the same position can then come out in any order. If `+3` comes before `−2` at kilometer 5, the running sum touches 5 and the function wrongly returns `false`. The secondary key must put `−p` before `+p`.
- **A difference array of size 1000 instead of 1001.** `to` can be 1000, so `diff[1000]` must exist. Java and Rust report an out-of-bounds index. JavaScript quietly grows the array to 1001 cells, and the new cell is `NaN` (because `undefined − p`). The running-sum loop reads it, the total becomes `NaN`, and `NaN > capacity` is always `false`. At kilometer 1000 nobody is on board anymore, so the answer is still right, and the bug lies dormant until someone changes the code.
- **Checking capacity only at the end.** You have to check after every step of the running sum: if the car is overloaded halfway and then empties, the final total is still 0.
- **JavaScript `sort()` without a comparison function.** By default it compares as strings, so `[10, ...]` comes before `[9, ...]`. Always pass a numeric comparison.
- **Naming a Python variable `from`.** `from` is a keyword, and `for p, from, to in trips` is a syntax error. The Python version uses `frm`.
- **Indexing in Rust with an `i32`.** You have to cast `t[1] as usize`. Casting a negative number to `usize` would give a huge value, but the problem guarantees `from ≥ 0`.

## Self-check questions

> [!question]- Why does the running sum of the difference array give the right number of passengers at each kilometer?
> Trip `[p, from, to]` adds `+p` to every running total from cell `from` onward and `−p` to every running total from cell `to` onward. The two cancel from `to` on, so the trip only counts at `from ≤ km < to`.

> [!question]- If positions could reach 10⁹, which approach should you pick?
> The sweep line over events, O(n log n). A difference array needs one cell per position, that is 10⁹ cells. You could compress coordinates (keep only the positions that appear), but that needs a sort again, which brings you back to the sweep line.

> [!question]- With `[[1, 0, 3], [2, 3, 6], [1, 2, 4]]` and 3 seats, what is the answer?
> `diff[0] = +1`, `diff[2] = +1`, `diff[3] = −1 + 2 = +1`, `diff[4] = −1`, `diff[6] = −2`. The running sum goes 1, 1, 2, 3, 2, 2, 0 and never exceeds 3, so `true`.

> [!question]- If the car could turn around (drive both ways), would the solution still hold?
> No. Both the difference array and the sweep line rely on each position being passed exactly once, in one order. Driving both ways, a kilometer could be passed several times with different numbers of passengers, and it becomes a different problem.

## References

- [LeetCode 1094: Car Pooling](https://leetcode.com/problems/car-pooling/)
- [MDN: Array.prototype.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
- [Python docs: Sorting Techniques](https://docs.python.org/3/howto/sorting.html)
