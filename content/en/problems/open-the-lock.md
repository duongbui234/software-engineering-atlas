---
title: "Open the Lock"
description: "Find the fewest turns to open a four-wheel combination lock with BFS on an implicit graph of 10,000 states, and measure when bidirectional BFS is really faster."
date: 2026-12-05
tags: [algorithms, neetcode, graph, bfs]
type: problem
level: intermediate
draft: false
lc: 752
lang: en
sources:
  - https://leetcode.com/problems/open-the-lock/
  - https://www.php.net/manual/en/language.types.array.php
---

> [!tldr] Quick read
> - Each combination `"0000"` … `"9999"` is a vertex; turning one wheel up or down by one notch is an edge. Every vertex has exactly 8 neighbors. This is an [[en/concepts/implicit-graph|implicit graph]]: nobody hands you an edge list, you generate it.
> - All edges have the same length, so the fewest turns is the number of [[en/concepts/breadth-first-search|BFS]] levels from `"0000"`. Deadends are vertices removed from the graph.
> - Two edge cases: if `"0000"` is a deadend, return −1 right away; if the target is `"0000"`, return 0.
> - [[en/concepts/bidirectional-bfs|Bidirectional BFS]] takes out far fewer states when the target is close (172 against 1,390 for a target 8 turns away), but saves only about a quarter at the farthest target, because the space holds only 10,000 states.

> [!info] Context
> LeetCode problem 752 (Medium), on [[en/posts/2026-11-26-neetcode-graph-bfs|station GRPH-02: Graph Traversal and BFS]] of **the NeetCode Line: Graphs**. The anchor problem [[en/problems/word-ladder|Word Ladder]] generates a word's neighbors by changing one letter at a time; here I change one digit at a time, and the number of states is capped at 10⁴. You only need queues and sets; BFS is recapped below.

> [!abstract]- Quick glossary for this post (click to open)
> - A **state** is the four-digit combination currently showing on the lock, for example `"0429"`.
> - A **deadend** is a combination that jams the lock: you may not pass through it.
> - **Wrapping** means 9 turned up one notch becomes 0, and 0 turned down one notch becomes 9.
> - A **BFS level** is the set of states exactly k steps from the start. See [[en/concepts/breadth-first-search|Breadth-First Search]].
> - **Integer encoding** stores `"0429"` as the integer 429, so a 10,000-element array can replace a set of strings.

## Picture it first: a suitcase lock with forbidden combinations

The suitcase has four number wheels. Each move turns one wheel by exactly one notch. A few combinations are rigged as traps: land on one and the lock jams. I want the fewest turns to reach the code without touching a trap.

| Everyday life | Concept |
|---|---|
| A combination showing on the lock | a vertex of an [[en/concepts/implicit-graph\|implicit graph]] |
| Turning one wheel one notch | an edge; every vertex has 8 |
| A trap combination | a deadend: a removed vertex |
| Trying every combination 1 turn away, then 2 turns… | the levels of [[en/concepts/breadth-first-search\|BFS]] |
| Writing a combination down as soon as you plan to try it | [[en/concepts/mark-on-enqueue\|mark on enqueue]] |
| Two people searching from `0000` and from the code, meeting in the middle | [[en/concepts/bidirectional-bfs\|bidirectional BFS]] |

```mermaid
flowchart TB
  A["level 0: 0000"]
  B["level 1: 8 combinations<br/>1000, 9000, 0100, 0900,<br/>0010, 0090, 0001, 0009"]
  C["level 2: new combinations<br/>generated from level 1,<br/>minus deadends and seen ones"]
  D["code found at level k<br/>return k"]
  E["queue empty<br/>return −1"]
  A --> B --> C --> D
  C -. "not found" .-> E
```

## The problem: fewest turns, avoiding every deadend

The lock starts at `"0000"`. You get a list of deadends (1 to 500 strings, each exactly 4 digits) and a `target` code (4 digits, not a deadend). Each step turns one wheel up or down by one notch, wrapping between 9 and 0. Return the fewest steps to show `target` without ever showing a deadend, or −1 if it is impossible. For example, with no deadends and target `"0009"` the answer is 1: turn the last wheel down from 0 to 9. Original problem: [LeetCode 752](https://leetcode.com/problems/open-the-lock/).

At first I thought I could just add up the distance per wheel: each wheel needs `min(|a − b|, 10 − |a − b|)` turns. That number is right when there are no deadends, and a lower bound when there are. Deadends force detours, and finding the detour takes a search.

## How it works

### Generating neighbors without an edge table

Encode a state as a number `s` from 0 to 9,999. The digit on the wheel with weight `pw` (1, 10, 100, 1,000) is `d = ⌊s / pw⌋ mod 10`. Removing that digit gives `base = s − d·pw`; the two neighbors are `base + ((d+1) mod 10)·pw` and `base + ((d+9) mod 10)·pw`. Adding 9 instead of subtracting 1 avoids negative numbers when `d = 0`.

### Approach 1: one-directional BFS

1. If `0000` is a deadend: return −1. If the target is `0000`: return 0.
2. Put `0000` in the queue with distance 0.
3. Take a state out and generate its 8 neighbors. Skip neighbors that are deadends or already have a distance. Each remaining neighbor gets distance + 1 and joins the queue; if it is the target, return its distance immediately.
4. If the queue empties without reaching the target: return −1.

BFS takes states out in increasing order of distance, so the first time it reaches the target is a shortest path. There are N = 10⁴ states, each generating 8 neighbors, so the time is O(N·8) plus O(D) to read D deadends, and the space is O(N). If states are kept as strings, each neighbor generation also pays for slicing and joining four-character strings.

### Approach 2: bidirectional BFS

Run two BFS searches, one from `0000` and one from the target, and in each round expand one full level of whichever side currently holds fewer states. When a freshly generated neighbor has already been recorded by the other side, the two sides have met: the answer is the total number of levels expanded on both sides, which is exactly the `steps` variable counting rounds. Each side needs its own record; in the code, the `side` array stores 1 for the `0000` side and 2 for the target side.

```mermaid
flowchart TB
  A["0000 side: {0000}<br/>target side: {target}"]
  B["pick the smaller side<br/>expand one full level"]
  C["new neighbor already<br/>on the other side?"]
  D["yes: return the number<br/>of levels expanded"]
  E["no: record it on<br/>this side, repeat"]
  A --> B --> C
  C -- "yes" --> D
  C -- "no" --> E
```

Each round expands **one full level** of one side before rebalancing the two sides. That keeps `steps` equal to the total depth expanded on both sides, so the first meeting gives a shortest path. The tests compare the two approaches on 300 random sets (300 deadends and one target each).

### Measurement: when meeting in the middle pays off

With no deadends, I measured how many states each approach takes out (one-directional BFS stops as soon as the target enters the queue) and the time for 200 calls, taking the median of 5 runs on Node 24:

| Target | Steps | One-directional BFS | Bidirectional BFS |
|---|---|---|---|
| `0202` | 4 | 45 states, 2.7 ms | 11 states, 1.0 ms |
| `2222` | 8 | 1,390 states, 19.6 ms | 172 states, 2.9 ms |
| `5555` | 20 | 9,992 states, 128.3 ms | 7,491 states, 102.7 ms |

For close targets, bidirectional BFS takes out 4 to 8 times fewer states, because each side only travels half the distance and the number of states per level grows quickly with the radius. At `5555`, the point farthest from `0000`, each side must go 10 levels, and two "balls" of radius 10 already cover nearly all 10,000 states. The finite space shrinks the advantage. Within this problem's limits, both take under 1 ms per call; one-directional BFS is enough.

## Runnable example

[TypeScript](../code/neetcode-open-the-lock/solution.ts) · [Python](../code/neetcode-open-the-lock/solution.py) · [Go](../code/neetcode-open-the-lock/solution.go) · [Java](../code/neetcode-open-the-lock/solution.java) · [JavaScript](../code/neetcode-open-the-lock/solution.js) · [PHP](../code/neetcode-open-the-lock/solution.php) · [Rust](../code/neetcode-open-the-lock/solution.rs)

Each file implements both approaches and checks 7 cases: target `0000`, target `0009` (wrapping), the farthest target `5555` (20 steps), `0000` as a deadend, a target walled in by 8 deadends, a single way out of `0000` (answer 6), and 300 random sets where both approaches must agree. The TypeScript and JavaScript versions also print the measurement table above.

```ts
// Eight neighbors: turn one wheel up or down a notch; 9 up becomes 0, 0 down becomes 9.
function neighbors(state: number): number[] {
  const out: number[] = []
  for (const pw of POW) {
    const d = Math.floor(state / pw) % 10
    const base = state - d * pw
    out.push(base + ((d + 1) % 10) * pw, base + ((d + 9) % 10) * pw)
  }
  return out
}

// Approach 1: one-directional BFS from "0000". `expanded` counts the states taken out of the queue.
function openLockBfs(deadends: string[], target: string): Result {
  const blocked = new Uint8Array(10000)
  for (const d of deadends) blocked[Number(d)] = 1
  const goal = Number(target)
  if (blocked[0]) return { steps: -1, expanded: 0 }
  if (goal === 0) return { steps: 0, expanded: 0 }
  const dist = new Int16Array(10000).fill(-1)
  dist[0] = 0
  const queue = [0]
  let head = 0
  while (head < queue.length) {
    const state = queue[head++]
    for (const next of neighbors(state)) {
      if (blocked[next] || dist[next] !== -1) continue
      dist[next] = dist[state] + 1 // mark on enqueue
      if (next === goal) return { steps: dist[next], expanded: head }
      queue.push(next)
    }
  }
  return { steps: -1, expanded: head }
}

// Approach 2: bidirectional BFS. Each round expands one full level of the currently smaller side.
function openLockBidirectional(deadends: string[], target: string): Result {
  const blocked = new Uint8Array(10000)
  for (const d of deadends) blocked[Number(d)] = 1
  const goal = Number(target)
  if (blocked[0]) return { steps: -1, expanded: 0 }
  if (goal === 0) return { steps: 0, expanded: 0 }
  // side[s] = 1 if the "0000" side has seen s, 2 if the target side has.
  const side = new Uint8Array(10000)
  side[0] = 1
  side[goal] = 2
  let front = [0], back = [goal]
  let frontSide = 1, steps = 0, expanded = 0
  while (front.length > 0 && back.length > 0) {
    if (front.length > back.length) {
      ;[front, back] = [back, front]
      frontSide = 3 - frontSide
    }
    steps++
    const nextLayer: number[] = []
    for (const state of front) {
      expanded++
      for (const next of neighbors(state)) {
        if (blocked[next]) continue
        if (side[next] === 3 - frontSide) return { steps, expanded } // the two sides meet
        if (side[next] === 0) {
          side[next] = frontSide
          nextLayer.push(next)
        }
      }
    }
    front = nextLayer
  }
  return { steps: -1, expanded }
}
```
```python
def neighbors(state):
    """Eight neighbors: turn one wheel up or down a notch; 9 up becomes 0."""
    out = []
    for pw in POW:
        d = state // pw % 10
        base = state - d * pw
        out.append(base + (d + 1) % 10 * pw)
        out.append(base + (d + 9) % 10 * pw)
    return out

def open_lock_bfs(deadends, target):
    """One-directional BFS from 0000; mark on enqueue."""
    blocked = {int(d) for d in deadends}
    goal = int(target)
    if 0 in blocked:
        return -1
    if goal == 0:
        return 0
    dist = {0: 0}
    queue = deque([0])
    while queue:
        state = queue.popleft()
        for nxt in neighbors(state):
            if nxt in blocked or nxt in dist:
                continue
            dist[nxt] = dist[state] + 1
            if nxt == goal:
                return dist[nxt]
            queue.append(nxt)
    return -1

def open_lock_bidirectional(deadends, target):
    """Bidirectional BFS: each round expands one full level of the smaller side."""
    blocked = {int(d) for d in deadends}
    goal = int(target)
    if 0 in blocked:
        return -1
    if goal == 0:
        return 0
    front, back = {0}, {goal}
    seen_front, seen_back = {0}, {goal}
    steps = 0
    while front and back:
        if len(front) > len(back):
            front, back = back, front
            seen_front, seen_back = seen_back, seen_front
        steps += 1
        layer = set()
        for state in front:
            for nxt in neighbors(state):
                if nxt in blocked:
                    continue
                if nxt in seen_back:  # the two sides meet
                    return steps
                if nxt not in seen_front:
                    seen_front.add(nxt)
                    layer.add(nxt)
        front = layer
    return -1
```
```go
// Eight neighbors: turn one wheel up or down a notch; 9 up becomes 0, 0 down becomes 9.
func neighbors(state int) [8]int {
	var out [8]int
	for i, pw := range pow {
		d := state / pw % 10
		base := state - d*pw
		out[2*i] = base + (d+1)%10*pw
		out[2*i+1] = base + (d+9)%10*pw
	}
	return out
}

func parse(deadends []string, target string) ([]bool, int) {
	blocked := make([]bool, 10000)
	for _, d := range deadends {
		n, _ := strconv.Atoi(d) // Atoi reads "0042" as 42
		blocked[n] = true
	}
	goal, _ := strconv.Atoi(target)
	return blocked, goal
}

// Approach 1: one-directional BFS from "0000"; mark on enqueue.
func openLockBfs(deadends []string, target string) int {
	blocked, goal := parse(deadends, target)
	if blocked[0] {
		return -1
	}
	if goal == 0 {
		return 0
	}
	dist := make([]int, 10000)
	for i := range dist {
		dist[i] = -1
	}
	dist[0] = 0
	queue := []int{0}
	for head := 0; head < len(queue); head++ {
		state := queue[head]
		for _, next := range neighbors(state) {
			if blocked[next] || dist[next] != -1 {
				continue
			}
			dist[next] = dist[state] + 1
			if next == goal {
				return dist[next]
			}
			queue = append(queue, next)
		}
	}
	return -1
}

// Approach 2: bidirectional BFS. Each round expands one full level of the currently smaller side.
func openLockBidirectional(deadends []string, target string) int {
	blocked, goal := parse(deadends, target)
	if blocked[0] {
		return -1
	}
	if goal == 0 {
		return 0
	}
	side := make([]byte, 10000) // 1: seen by the 0000 side, 2: seen by the target side
	side[0], side[goal] = 1, 2
	front, back := []int{0}, []int{goal}
	var frontSide byte = 1
	steps := 0
	for len(front) > 0 && len(back) > 0 {
		if len(front) > len(back) {
			front, back = back, front
			frontSide = 3 - frontSide
		}
		steps++
		var layer []int
		for _, state := range front {
			for _, next := range neighbors(state) {
				if blocked[next] {
					continue
				}
				if side[next] == 3-frontSide { // the two sides meet
					return steps
				}
				if side[next] == 0 {
					side[next] = frontSide
					layer = append(layer, next)
				}
			}
		}
		front = layer
	}
	return -1
}
```
```java
// Eight neighbors: turn one wheel up or down a notch; 9 up becomes 0, 0 down becomes 9.
static int[] neighbors(int state) {
    int[] out = new int[8];
    for (int i = 0; i < 4; i++) {
        int d = state / POW[i] % 10;
        int base = state - d * POW[i];
        out[2 * i] = base + (d + 1) % 10 * POW[i];
        out[2 * i + 1] = base + (d + 9) % 10 * POW[i];
    }
    return out;
}

static boolean[] blockedOf(String[] deadends) {
    boolean[] blocked = new boolean[10000];
    for (String d : deadends) blocked[Integer.parseInt(d)] = true; // "0042" → 42
    return blocked;
}

// Approach 1: one-directional BFS from "0000"; mark on enqueue.
static int openLockBfs(String[] deadends, String target) {
    boolean[] blocked = blockedOf(deadends);
    int goal = Integer.parseInt(target);
    if (blocked[0]) return -1;
    if (goal == 0) return 0;
    int[] dist = new int[10000];
    Arrays.fill(dist, -1);
    dist[0] = 0;
    int[] queue = new int[10000];
    int head = 0, tail = 0;
    queue[tail++] = 0;
    while (head < tail) {
        int state = queue[head++];
        for (int next : neighbors(state)) {
            if (blocked[next] || dist[next] != -1) continue;
            dist[next] = dist[state] + 1;
            if (next == goal) return dist[next];
            queue[tail++] = next;
        }
    }
    return -1;
}

// Approach 2: bidirectional BFS. Each round expands one full level of the currently smaller side.
static int openLockBidirectional(String[] deadends, String target) {
    boolean[] blocked = blockedOf(deadends);
    int goal = Integer.parseInt(target);
    if (blocked[0]) return -1;
    if (goal == 0) return 0;
    byte[] side = new byte[10000]; // 1: seen by the 0000 side, 2: seen by the target side
    side[0] = 1;
    side[goal] = 2;
    List<Integer> front = new ArrayList<>(List.of(0)), back = new ArrayList<>(List.of(goal));
    int frontSide = 1, steps = 0;
    while (!front.isEmpty() && !back.isEmpty()) {
        if (front.size() > back.size()) {
            List<Integer> tmp = front;
            front = back;
            back = tmp;
            frontSide = 3 - frontSide;
        }
        steps++;
        List<Integer> layer = new ArrayList<>();
        for (int state : front) {
            for (int next : neighbors(state)) {
                if (blocked[next]) continue;
                if (side[next] == 3 - frontSide) return steps; // the two sides meet
                if (side[next] == 0) {
                    side[next] = (byte) frontSide;
                    layer.add(next);
                }
            }
        }
        front = layer;
    }
    return -1;
}
```
```javascript
// Eight neighbors: turn one wheel up or down a notch; 9 up becomes 0, 0 down becomes 9.
function neighbors(state) {
  const out = []
  for (const pw of POW) {
    const d = Math.floor(state / pw) % 10
    const base = state - d * pw
    out.push(base + ((d + 1) % 10) * pw, base + ((d + 9) % 10) * pw)
  }
  return out
}

// Approach 1: one-directional BFS from "0000". `expanded` counts the states taken out of the queue.
function openLockBfs(deadends, target) {
  const blocked = new Uint8Array(10000)
  for (const d of deadends) blocked[Number(d)] = 1
  const goal = Number(target)
  if (blocked[0]) return { steps: -1, expanded: 0 }
  if (goal === 0) return { steps: 0, expanded: 0 }
  const dist = new Int16Array(10000).fill(-1)
  dist[0] = 0
  const queue = [0]
  let head = 0
  while (head < queue.length) {
    const state = queue[head++]
    for (const next of neighbors(state)) {
      if (blocked[next] || dist[next] !== -1) continue
      dist[next] = dist[state] + 1 // mark on enqueue
      if (next === goal) return { steps: dist[next], expanded: head }
      queue.push(next)
    }
  }
  return { steps: -1, expanded: head }
}

// Approach 2: bidirectional BFS. Each round expands one full level of the currently smaller side.
function openLockBidirectional(deadends, target) {
  const blocked = new Uint8Array(10000)
  for (const d of deadends) blocked[Number(d)] = 1
  const goal = Number(target)
  if (blocked[0]) return { steps: -1, expanded: 0 }
  if (goal === 0) return { steps: 0, expanded: 0 }
  // side[s] = 1 if the "0000" side has seen s, 2 if the target side has.
  const side = new Uint8Array(10000)
  side[0] = 1
  side[goal] = 2
  let front = [0], back = [goal]
  let frontSide = 1, steps = 0, expanded = 0
  while (front.length > 0 && back.length > 0) {
    if (front.length > back.length) {
      ;[front, back] = [back, front]
      frontSide = 3 - frontSide
    }
    steps++
    const nextLayer = []
    for (const state of front) {
      expanded++
      for (const next of neighbors(state)) {
        if (blocked[next]) continue
        if (side[next] === 3 - frontSide) return { steps, expanded } // the two sides meet
        if (side[next] === 0) {
          side[next] = frontSide
          nextLayer.push(next)
        }
      }
    }
    front = nextLayer
  }
  return { steps: -1, expanded }
}
```
```php
// Eight neighbors: turn one wheel up or down a notch; 9 up becomes 0, 0 down becomes 9.
function neighbors(int $state): array {
    $out = [];
    foreach (POW as $pw) {
        $d = intdiv($state, $pw) % 10;
        $base = $state - $d * $pw;
        $out[] = $base + ($d + 1) % 10 * $pw;
        $out[] = $base + ($d + 9) % 10 * $pw;
    }
    return $out;
}

// Cast "0042" to the number 42. A PHP array key like "0042" stays a string, not the number 42.
function blockedOf(array $deadends): array {
    $blocked = [];
    foreach ($deadends as $d) $blocked[(int) $d] = true;
    return $blocked;
}

// Approach 1: one-directional BFS from "0000"; mark on enqueue.
function openLockBfs(array $deadends, string $target): int {
    $blocked = blockedOf($deadends);
    $goal = (int) $target;
    if (isset($blocked[0])) return -1;
    if ($goal === 0) return 0;
    $dist = [0 => 0];
    $queue = new SplQueue();
    $queue->enqueue(0);
    while (!$queue->isEmpty()) {
        $state = $queue->dequeue();
        foreach (neighbors($state) as $next) {
            if (isset($blocked[$next]) || isset($dist[$next])) continue;
            $dist[$next] = $dist[$state] + 1;
            if ($next === $goal) return $dist[$next];
            $queue->enqueue($next);
        }
    }
    return -1;
}

// Approach 2: bidirectional BFS. Each round expands one full level of the currently smaller side.
function openLockBidirectional(array $deadends, string $target): int {
    $blocked = blockedOf($deadends);
    $goal = (int) $target;
    if (isset($blocked[0])) return -1;
    if ($goal === 0) return 0;
    $side = [0 => 1, $goal => 2]; // 1: seen by the 0000 side, 2: seen by the target side
    $front = [0];
    $back = [$goal];
    $frontSide = 1;
    $steps = 0;
    while ($front && $back) {
        if (count($front) > count($back)) {
            [$front, $back] = [$back, $front];
            $frontSide = 3 - $frontSide;
        }
        $steps++;
        $layer = [];
        foreach ($front as $state) {
            foreach (neighbors($state) as $next) {
                if (isset($blocked[$next])) continue;
                $seenBy = $side[$next] ?? 0;
                if ($seenBy === 3 - $frontSide) return $steps; // the two sides meet
                if ($seenBy === 0) {
                    $side[$next] = $frontSide;
                    $layer[] = $next;
                }
            }
        }
        $front = $layer;
    }
    return -1;
}
```
```rust
// Eight neighbors: turn one wheel up or down a notch; 9 up becomes 0, 0 down becomes 9.
fn neighbors(state: usize) -> [usize; 8] {
    let mut out = [0; 8];
    for (i, &pw) in POW.iter().enumerate() {
        let d = state / pw % 10;
        let base = state - d * pw;
        out[2 * i] = base + (d + 1) % 10 * pw;
        out[2 * i + 1] = base + (d + 9) % 10 * pw;
    }
    out
}

fn parse(deadends: &[String], target: &str) -> (Vec<bool>, usize) {
    let mut blocked = vec![false; 10000];
    for d in deadends {
        blocked[d.parse::<usize>().unwrap()] = true; // "0042" → 42
    }
    (blocked, target.parse().unwrap())
}

// Approach 1: one-directional BFS from "0000"; mark on enqueue.
fn open_lock_bfs(deadends: &[String], target: &str) -> i32 {
    let (blocked, goal) = parse(deadends, target);
    if blocked[0] {
        return -1;
    }
    if goal == 0 {
        return 0;
    }
    let mut dist = vec![-1i32; 10000];
    dist[0] = 0;
    let mut queue = VecDeque::from([0usize]);
    while let Some(state) = queue.pop_front() {
        for next in neighbors(state) {
            if blocked[next] || dist[next] != -1 {
                continue;
            }
            dist[next] = dist[state] + 1;
            if next == goal {
                return dist[next];
            }
            queue.push_back(next);
        }
    }
    -1
}

// Approach 2: bidirectional BFS. Each round expands one full level of the currently smaller side.
fn open_lock_bidirectional(deadends: &[String], target: &str) -> i32 {
    let (blocked, goal) = parse(deadends, target);
    if blocked[0] {
        return -1;
    }
    if goal == 0 {
        return 0;
    }
    let mut side = vec![0u8; 10000]; // 1: seen by the 0000 side, 2: seen by the target side
    side[0] = 1;
    side[goal] = 2;
    let (mut front, mut back) = (vec![0usize], vec![goal]);
    let (mut front_side, mut steps) = (1u8, 0);
    while !front.is_empty() && !back.is_empty() {
        if front.len() > back.len() {
            std::mem::swap(&mut front, &mut back);
            front_side = 3 - front_side;
        }
        steps += 1;
        let mut layer = Vec::new();
        for &state in &front {
            for next in neighbors(state) {
                if blocked[next] {
                    continue;
                }
                if side[next] == 3 - front_side {
                    return steps; // the two sides meet
                }
                if side[next] == 0 {
                    side[next] = front_side;
                    layer.push(next);
                }
            }
        }
        front = layer;
    }
    -1
}
```

```text
target 0202 (4 steps): BFS took out 45 states, 2.7 ms; bidirectional 11 states, 1.0 ms (200 calls)
target 2222 (8 steps): BFS took out 1390 states, 19.6 ms; bidirectional 172 states, 2.9 ms (200 calls)
target 5555 (20 steps): BFS took out 9992 states, 128.3 ms; bidirectional 7491 states, 102.7 ms (200 calls)
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)* That is the TypeScript output; the other five languages print only the `7/7` line.

## Misconceptions and common traps

- **Forgetting to check whether `0000` is a deadend.** BFS puts `0000` in the queue before looking at the deadend list, so it can return a path that goes through that very first deadend. Check before starting.
- **Marking on dequeue.** A state can be generated in up to 8 ways; marking it late lets it enter the queue several times. The answer stays right but the queue balloons. Record it the moment it is enqueued.
- **`(d − 1) % 10` with d = 0.** JavaScript, Java, Go, PHP and Rust (on signed numbers) return −1, not 9; Python returns 9. Use `(d + 9) % 10` in every language.
- **Bidirectional BFS switching sides mid-level.** If you expand half a level on one side and jump to the other, `steps` no longer matches the real depth of the two records and the answer can be wrong. The code expands a full level, increments `steps` once for that level, and only then compares the two sides' sizes.
- **PHP: the array key `"0042"` is not the number 42.** PHP only turns numeric strings **without a leading zero** into integer keys. `$blocked["0000"]` is a string key, so `isset($blocked[0])` returns `false` and the `0000` deadend slips through. Cast with `(int)` before using it as a key, as `blockedOf` does.
- **Java: comparing strings with `==`.** A string-based version must compare with `equals`; `==` compares references and is almost always false for freshly built strings. Integer encoding avoids the trap entirely.
- **Python: a queue built on `list.pop(0)`.** Each removal costs O(n) to shift the list. Use `collections.deque`.

## Self-check questions

> [!question]- In the "single way out" case, deadends block 7 of the 8 neighbors of `0000`, leaving only `0009`, and the target is `0011`. Why is the answer 6 and not 4?
> Without deadends it takes 2 steps. Going through `0009` needs at least 1 + 3 = 4. A 4-step path would have to go `0009 → 0019 → 0010 → 0011` or back through `0000`, but `0010` is a deadend and `0000` was already used. Every turn flips the parity of the digit sum (±1 or ±9), and `0011` has an even sum, so the answer must be even: 6, for example `0000 → 0009 → 0109 → 0119 → 0110 → 0111 → 0011`.

> [!question]- When does the answer become −1 even though `0000` is not a deadend?
> When every path from `0000` to the target is blocked: the target is walled in by 8 deadends, or `0000` is. BFS then exhausts the component containing `0000` and the queue empties.

> [!question]- If turning each wheel had a different cost (wheel 1 costs 1, wheel 4 costs 3), would BFS still work?
> No. BFS is only correct when all edges have the same length. With different weights you need Dijkstra, as on [[en/posts/2026-11-27-neetcode-shortest-path|station GRPH-05]].

## References

- [Open the Lock (LeetCode 752)](https://leetcode.com/problems/open-the-lock/)
- [PHP Manual: Arrays](https://www.php.net/manual/en/language.types.array.php), the section on valid decimal numeric strings being cast to integer keys.
