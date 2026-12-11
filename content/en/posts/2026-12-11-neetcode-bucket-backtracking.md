---
title: "Backtracking with Buckets: Partition to K Equal Sum Subsets and Matchsticks to Square"
description: "Station 9 of the NeetCode Mixed Techniques line: split an array of positive numbers into k groups with equal sums by dropping each item into one of k buckets, and three prunings that take 447,777 nodes down to 295."
date: 2026-12-11T21:00:00+07:00
tags: [algorithms, neetcode, backtracking, bitmask]
type: learn
level: advanced
series: neetcode-misc
part: 9
draft: false
lang: en
sources:
  - https://leetcode.com/problems/partition-to-k-equal-sum-subsets/
  - https://leetcode.com/problems/matchsticks-to-square/
  - https://en.wikipedia.org/wiki/3-partition_problem
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf
---

> [!tldr] Quick read
> - Pattern: there are n items and k buckets, and each bucket must reach exactly the **per-bucket target** `target = total / k`. [[en/concepts/bucket-filling|Bucket filling]]: each item in turn picks a bucket with room, the search goes deeper, and the item comes back out at a dead end.
> - Two early rejects before searching: the total does not divide by k, or some item is larger than `target`.
> - Three prunings make the difference: [[en/concepts/largest-first-ordering|largest-first ordering]], [[en/concepts/empty-bucket-pruning|empty bucket pruning]] (only try the first empty bucket), and skipping a bucket whose load matches one already tried. On a 12-number input, the node count goes from 447,777 to 18,713, then 782, then 295.
> - Matchsticks to Square is exactly this problem with k = 4 and the perimeter divided by 4 as the target.
> - An approach that does not depend on luck: [[en/concepts/subset-bitmask-dp|subset bitmask DP]], O(n · 2ⁿ) time and O(2ⁿ) memory, fast enough because n ≤ 16.

> [!info] Context
> Station 9, the last station of [[en/series/neetcode-misc|the NeetCode Line: Mixed Techniques]]. At [[en/posts/2026-11-28-neetcode-subsets-combinations|station 1]] and [[en/posts/2026-11-28-neetcode-permutations-search|station 2]], each node of the backtracking tree decides *whether to take* an element. This station changes the question to *which group this element goes into*, and the hard part is that the tree has up to kⁿ leaves. You only need to know recursion; the other terms are in the glossary just below.

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/backtracking|Backtracking]]: try a choice, keep going, then undo it to try another choice.
> - **Bucket**: a group being collected; the **load** of a bucket is the sum of the items currently in it. A bucket is **full** when its load equals `target`.
> - **Node**: one call of the recursive function, that is, one state "the first i items are placed". Counting nodes measures a search independently of the machine.
> - **Branch, prune**: a branch is one choice at a node together with everything after it; pruning drops that branch entirely once it is certain to lead to no new answer. See [[en/concepts/search-space-pruning|Search Space Pruning]].
> - [[en/concepts/symmetry-pruning|Symmetry Pruning]]: two branches that differ only in naming give the same result, so only one is explored.
> - [[en/concepts/bitmask|Bitmask]]: bit i of an integer records "has item i been used"; n items have 2ⁿ masks.

## Picture it first: packing for a group trip

A group of k people on a backpacking trip wants every backpack to weigh exactly the same. There are n items on the floor, already weighed. Before packing, the leader adds up the total and divides by k: if it does not divide evenly, or if one item weighs more than each person's share, there is no point packing. Otherwise they pack **the heavy items first**, because a tent is harder to fit than a pair of socks. Each item is tried in each backpack that still has room; a backpack that would overflow is skipped. When an item fits nowhere, they take out the item they packed last and try another backpack. There are two tricks: the empty backpacks all look the same, so only the first empty one is tried; the same goes for two backpacks that currently weigh the same.

| Everyday life | Concept |
|---|---|
| k backpacks that must weigh the same | k buckets, per-bucket target `target = total / k` |
| The total does not divide, or one item outweighs a share | the two early rejects |
| Each item picks a backpack with room | [[en/concepts/bucket-filling\|bucket filling]] |
| Taking the last item back out when stuck | [[en/concepts/backtracking\|backtracking]] |
| Tent first, socks last | [[en/concepts/largest-first-ordering\|largest-first ordering]] |
| Empty backpacks look alike, so try only the first one | [[en/concepts/empty-bucket-pruning\|empty bucket pruning]] |
| Two backpacks weigh the same, so trying one is enough | skipping buckets with the same load |
| A notebook saying "this set of items was tried and does not fit" | [[en/concepts/subset-bitmask-dp\|subset bitmask DP]] |
| Four backpacks as the four sides of a square | Matchsticks to Square, k = 4 |

```mermaid
flowchart TB
  A["place(i): place item i"] --> B["no items left?"]
  B -->|"yes"| C["every bucket is full:<br/>return true"]
  B -->|"not yet"| D["try bucket b = 0, 1, …"]
  D --> E["bucket b overflows, or<br/>same load as earlier?"]
  E -->|"yes"| D
  E -->|"no"| F["put item in bucket b,<br/>call place(i + 1)"]
  F -->|"false"| G["take item out;<br/>bucket b empty: stop"]
  G --> D
```

The analogy stops here: a person can glance at a backpack and see whether something still fits, while a program has to try each branch and count. That is why the rest of the post measures in nodes.

## The problem: an even split is easy to check, hard to find

Partition to K Equal Sum Subsets gives an array of at most 16 positive integers (each up to 10⁴, and no value appears more than 4 times) and a number k from 1 to n. The question: can the array be split into k non-empty groups, each element in exactly one group, so that all groups have the same sum? Matchsticks to Square gives at most 15 matchsticks, each up to 10⁸ long, and asks whether all of them together can form a square: four equal sides, no stick broken.

I used to think this was a greedy problem: take the largest number, add smaller ones until reaching `target`, repeat. With `[5, 4, 3, 3, 2, 1]` and k = 3, that gives 5 + 1, 4 + 2, 3 + 3 right away. But with `[4, 3, 3, 2, 2, 2]` and k = 2 (target 8), it takes 4 then 3, reaching 7, still needs 1, finds no 1, and never goes back to try 4 + 2 + 2. The right answer is `{4, 2, 2}` and `{3, 3, 2}`. Checking a split is easy; finding one means trying. The general even-split problem is NP-hard (the 3-partition problem is a special case), so no greedy trick is always right; my job is to make the search tree smaller.

## How it works

### Step 0: two early rejects

Let S be the total. If S does not divide by k, there is no split. If it does, `target = S / k`, and an item larger than `target` fits in no bucket. Both checks cost O(n) and stop many inputs before the recursion even starts.

### The anchor, Partition to K Equal Sum Subsets: bucket filling

Keep an array `loads` of k loads, all 0 at the start. The function `place(i)` places item i:

| Step | What it does |
|---|---|
| 1 | all n items are placed: return `true` |
| 2 | for each bucket b: if `loads[b] + x > target`, skip it |
| 3 | if an earlier bucket has the same load as b, skip it |
| 4 | put x in bucket b and call `place(i + 1)`; on success return `true` |
| 5 | take x back out; if bucket b is empty again, stop the loop |
| 6 | every bucket tried without success: return `false` |

Step 1 does not need to check that each bucket is full. No bucket exceeds `target` (step 2 prevents it), and the loads add up to S = k · `target`. A bucket below the target would force another above it, and none is above, so every bucket holds exactly `target`.

<figure class="figure-map" style="--ar: 3 / 4">
<div class="frame"><iframe data-archify="../../diagrams/neetcode-bucket-backtracking/bucket-search.en.html" title="Six items into three buckets: a dead end at the fourth 6 and empty bucket pruning" loading="lazy"></iframe></div>
<figcaption><span><b>Figure 1.</b> With 6 6 6 6 3 3 and k = 3, the fourth 6 fits in no bucket; empty bucket pruning ends the search after 4 nodes instead of 16.</span><a href="../diagrams/neetcode-bucket-backtracking/bucket-search.en.html" target="_blank" rel="noopener">Open full screen</a></figcaption>
</figure>

### Three prunings, each cutting one kind of waste

**[[en/concepts/largest-first-ordering|Largest-first ordering]].** Large items have few places to go, so placing them near the root keeps the tree narrow from the first levels, and dead ends show up early. Small items are flexible; left for last, they fill whatever gaps remain. Placing small items first does the opposite: they fit in every bucket, the tree grows bushy in the top levels, and the failure only shows up when the large items arrive deep down.

**[[en/concepts/empty-bucket-pruning|Empty bucket pruning]].** All empty buckets are identical. Putting x into empty bucket 1 or empty bucket 2 gives two subtrees that differ only in bucket names, which is [[en/concepts/symmetry-pruning|symmetry]]. So once x has just failed in an empty bucket, it fails in every other empty bucket, and the loop stops. One consequence: the non-empty buckets always sit together at the front of the array, so every bucket after the first empty one is empty too, and the `break` never skips a bucket that holds items.

**Skipping buckets with the same load.** The same argument, wider: if two buckets both carry load 7, putting x into either gives two states that differ only in bucket order. I only try the first bucket with that load. An empty bucket is the case of load 0.

The code file runs the same search on one fixed input, `[9, 2, 4, 3, 3, 3, 3, 2, 5, 3, 6, 9]` with k = 4 (target 13, and it cannot be split), turning on one pruning at a time and counting nodes:

| Search | Nodes |
|---|---|
| no sorting, no pruning | 447,777 |
| largest first | 18,713 |
| \+ empty bucket pruning | 782 |
| \+ skip buckets with the same load | 295 |

An input that cannot be split is the worst case for backtracking, because the whole tree must be explored before it can say "no". The numbers are the same in all seven languages because they count calls rather than measure time. Pruning does not change the worst-case complexity, which is still up to O(kⁿ); it only makes common inputs far cheaper.

### Another way: fill one bucket at a time, then DP over subsets

Instead of letting each item pick a bucket, you can fill **one bucket until it is full** before moving to the next. The state is then the set of items already used, written as an n-bit [[en/concepts/bitmask|bitmask]]. The load of the bucket being filled always equals the sum of the items in the mask modulo `target`, so the mask says everything. Remembering results per mask gives [[en/concepts/subset-bitmask-dp|subset bitmask DP]]:

- `dp[mask]` is the load of the bucket being filled, or −1 if the mask cannot be reached.
- From a reachable mask, add an unused item i if `dp[mask] + nums[i] ≤ target`; a full bucket wraps the load back to 0.
- The answer is `dp[2ⁿ − 1] == 0`.

There are 2ⁿ masks and each tries n items: O(n · 2ⁿ) time, O(2ⁿ) memory. For n = 16 that is about a million steps, whatever the input. Pruned backtracking is usually much faster, but can be worse on a bad input; the DP is steady. The code file runs both and compares them with a reference answer.

### The shared template

```text
1. Early rejects: total % k != 0, or the
   largest item > target.
2. Sort items in decreasing order.
3. place(i): try each bucket b with room and
   no earlier bucket with the same load;
   place, recurse, take back out.
   If the bucket is empty after undoing, stop.
4. All items placed, no bucket overflowed:
   every bucket is full.
5. Small n and steady time needed: use
   subset bitmask DP, O(n · 2^n).
```

### Two problems, one template

| Problem | What differs |
|---|---|
| [[en/problems/partition-to-k-equal-sum-subsets\|Partition to K Equal Sum Subsets]] | The anchor. Any k from 1 to n, n ≤ 16. Bucket filling with three prunings, or subset bitmask DP in O(n · 2ⁿ). |
| [[en/problems/matchsticks-to-square\|Matchsticks to Square]] | The same template with k = 4: four sides are four buckets, the target is the perimeter divided by 4. Sticks reach 10⁸, but the sum of 15 sticks still fits a signed 32-bit integer. |

## Runnable example

Each file solves both problems, then runs 26 cases on its own. Thirteen hand-written cases cover an odd total, an item larger than the target, a total that divides but cannot be split, k = 1, sixteen 1s split into 16 groups, four sticks of 10⁸, and the fixed input above. Each case runs the main solution, the four pruning variants and the subset DP, and all must agree. Twelve random cases, 200 instances each (n up to 7, k up to 4, values 1 to 6), compare every approach with a reference that tries all kⁿ assignments. The last case checks the node-count table. The random generator is minstd (`seed · 48271 mod 2³¹ − 1`), so all seven languages run exactly the same instances.

Download [TypeScript](../code/neetcode-bucket-backtracking/station.ts), [Python](../code/neetcode-bucket-backtracking/station.py), [Go](../code/neetcode-bucket-backtracking/station.go), [Java](../code/neetcode-bucket-backtracking/station.java), [JavaScript](../code/neetcode-bucket-backtracking/station.js), [PHP](../code/neetcode-bucket-backtracking/station.php) or [Rust](../code/neetcode-bucket-backtracking/station.rs). The tabs show only the anchor and Matchsticks to Square; the node counting, the DP and the reference live in the files.

```ts
// 698. Partition to K Equal Sum Subsets: drop each item into one of k buckets.
function canPartitionKSubsets(nums: number[], k: number): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false; // total does not divide by k: reject right away
  const target = total / k;
  const items = [...nums].sort((a, b) => b - a); // largest items first
  if (items[0] > target) return false; // one item is already larger than the per-bucket target

  const loads = new Array<number>(k).fill(0);
  const place = (i: number): boolean => {
    // All items placed, no bucket over target, and the total is k * target: every bucket is full.
    if (i === items.length) return true;
    const x = items[i];
    for (let b = 0; b < k; b++) {
      if (loads[b] + x > target) continue; // this bucket would overflow
      if (loads.indexOf(loads[b]) < b) continue; // an earlier bucket has the same load: this branch was already tried
      loads[b] += x;
      if (place(i + 1)) return true;
      loads[b] -= x;
      if (loads[b] === 0) break; // if the first empty bucket fails, every other empty bucket fails too
    }
    return false;
  };
  return place(0);
}

// 473. Matchsticks to Square: four equal sides are four buckets, target = perimeter / 4.
function makesquare(matchsticks: number[]): boolean {
  return canPartitionKSubsets(matchsticks, 4);
}
```

```py
# 698. Partition to K Equal Sum Subsets: drop each item into one of k buckets.
def can_partition_k_subsets(nums: list[int], k: int) -> bool:
    total = sum(nums)
    if total % k != 0:
        return False  # total does not divide by k: reject right away
    target = total // k
    items = sorted(nums, reverse=True)  # largest items first
    if items[0] > target:
        return False  # one item is already larger than the per-bucket target

    loads = [0] * k

    def place(i: int) -> bool:
        # All items placed, no bucket over target, and the total is k * target: every bucket is full.
        if i == len(items):
            return True
        x = items[i]
        for b in range(k):
            if loads[b] + x > target:
                continue  # this bucket would overflow
            if loads.index(loads[b]) < b:
                continue  # an earlier bucket has the same load: this branch was already tried
            loads[b] += x
            if place(i + 1):
                return True
            loads[b] -= x
            if loads[b] == 0:
                break  # if the first empty bucket fails, every other empty bucket fails too
        return False

    return place(0)


# 473. Matchsticks to Square: four equal sides are four buckets, target = perimeter / 4.
def makesquare(matchsticks: list[int]) -> bool:
    return can_partition_k_subsets(matchsticks, 4)
```

```go
// 698. Partition to K Equal Sum Subsets: drop each item into one of k buckets.
func canPartitionKSubsets(nums []int, k int) bool {
	total := 0
	for _, x := range nums {
		total += x
	}
	if total%k != 0 {
		return false // total does not divide by k: reject right away
	}
	target := total / k
	items := slices.Clone(nums)
	sort.Sort(sort.Reverse(sort.IntSlice(items))) // largest items first
	if items[0] > target {
		return false // one item is already larger than the per-bucket target
	}

	loads := make([]int, k)
	var place func(i int) bool
	place = func(i int) bool {
		// All items placed, no bucket over target, and the total is k * target: every bucket is full.
		if i == len(items) {
			return true
		}
		x := items[i]
		for b := 0; b < k; b++ {
			if loads[b]+x > target {
				continue // this bucket would overflow
			}
			if slices.Index(loads, loads[b]) < b {
				continue // an earlier bucket has the same load: this branch was already tried
			}
			loads[b] += x
			if place(i + 1) {
				return true
			}
			loads[b] -= x
			if loads[b] == 0 {
				break // if the first empty bucket fails, every other empty bucket fails too
			}
		}
		return false
	}
	return place(0)
}

// 473. Matchsticks to Square: four equal sides are four buckets, target = perimeter / 4.
func makesquare(matchsticks []int) bool {
	return canPartitionKSubsets(matchsticks, 4)
}
```

```java
// 698. Partition to K Equal Sum Subsets: drop each item into one of k buckets.
static boolean canPartitionKSubsets(int[] nums, int k) {
    int total = Arrays.stream(nums).sum();
    if (total % k != 0) return false; // total does not divide by k: reject right away
    int target = total / k;
    int[] items = nums.clone();
    Arrays.sort(items); // ascending; place walks from the end of the array to take large items first
    if (items[items.length - 1] > target) return false; // one item is already larger than the per-bucket target
    return place(items, items.length - 1, new int[k], target);
}

static boolean place(int[] items, int i, int[] loads, int target) {
    // All items placed, no bucket over target, and the total is k * target: every bucket is full.
    if (i < 0) return true;
    int x = items[i];
    for (int b = 0; b < loads.length; b++) {
        if (loads[b] + x > target) continue; // this bucket would overflow
        if (firstIndex(loads, loads[b]) < b) continue; // an earlier bucket has the same load: this branch was already tried
        loads[b] += x;
        if (place(items, i - 1, loads, target)) return true;
        loads[b] -= x;
        if (loads[b] == 0) break; // if the first empty bucket fails, every other empty bucket fails too
    }
    return false;
}

static int firstIndex(int[] a, int v) {
    for (int j = 0; j < a.length; j++) if (a[j] == v) return j;
    return -1;
}

// 473. Matchsticks to Square: four equal sides are four buckets, target = perimeter / 4.
static boolean makesquare(int[] matchsticks) {
    return canPartitionKSubsets(matchsticks, 4);
}
```

```js
// 698. Partition to K Equal Sum Subsets: drop each item into one of k buckets.
function canPartitionKSubsets(nums, k) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % k !== 0) return false; // total does not divide by k: reject right away
  const target = total / k;
  const items = [...nums].sort((a, b) => b - a); // largest items first
  if (items[0] > target) return false; // one item is already larger than the per-bucket target

  const loads = new Array(k).fill(0);
  const place = (i) => {
    // All items placed, no bucket over target, and the total is k * target: every bucket is full.
    if (i === items.length) return true;
    const x = items[i];
    for (let b = 0; b < k; b++) {
      if (loads[b] + x > target) continue; // this bucket would overflow
      if (loads.indexOf(loads[b]) < b) continue; // an earlier bucket has the same load: this branch was already tried
      loads[b] += x;
      if (place(i + 1)) return true;
      loads[b] -= x;
      if (loads[b] === 0) break; // if the first empty bucket fails, every other empty bucket fails too
    }
    return false;
  };
  return place(0);
}

// 473. Matchsticks to Square: four equal sides are four buckets, target = perimeter / 4.
function makesquare(matchsticks) {
  return canPartitionKSubsets(matchsticks, 4);
}
```

```php
// 698. Partition to K Equal Sum Subsets: drop each item into one of k buckets.
function canPartitionKSubsets(array $nums, int $k): bool
{
    $total = array_sum($nums);
    if ($total % $k !== 0) return false; // total does not divide by k: reject right away
    $target = intdiv($total, $k);
    $items = $nums;
    rsort($items); // largest items first
    if ($items[0] > $target) return false; // one item is already larger than the per-bucket target

    $loads = array_fill(0, $k, 0);
    $place = function (int $i) use (&$place, &$loads, $items, $k, $target): bool {
        // All items placed, no bucket over target, and the total is k * target: every bucket is full.
        if ($i === count($items)) return true;
        $x = $items[$i];
        for ($b = 0; $b < $k; $b++) {
            if ($loads[$b] + $x > $target) continue; // this bucket would overflow
            if (array_search($loads[$b], $loads, true) < $b) continue; // an earlier bucket has the same load: this branch was already tried
            $loads[$b] += $x;
            if ($place($i + 1)) return true;
            $loads[$b] -= $x;
            if ($loads[$b] === 0) break; // if the first empty bucket fails, every other empty bucket fails too
        }
        return false;
    };
    return $place(0);
}

// 473. Matchsticks to Square: four equal sides are four buckets, target = perimeter / 4.
function makesquare(array $matchsticks): bool
{
    return canPartitionKSubsets($matchsticks, 4);
}
```

```rs
// 698. Partition to K Equal Sum Subsets: drop each item into one of k buckets.
fn can_partition_k_subsets(nums: Vec<i32>, k: i32) -> bool {
    let total: i32 = nums.iter().sum();
    if total % k != 0 {
        return false; // total does not divide by k: reject right away
    }
    let target = total / k;
    let mut items = nums;
    items.sort_unstable_by(|a, b| b.cmp(a)); // largest items first
    if items[0] > target {
        return false; // one item is already larger than the per-bucket target
    }
    let mut loads = vec![0; k as usize];
    place(&items, 0, &mut loads, target)
}

fn place(items: &[i32], i: usize, loads: &mut [i32], target: i32) -> bool {
    // All items placed, no bucket over target, and the total is k * target: every bucket is full.
    if i == items.len() {
        return true;
    }
    let x = items[i];
    for b in 0..loads.len() {
        if loads[b] + x > target {
            continue; // this bucket would overflow
        }
        if loads.iter().position(|&l| l == loads[b]).unwrap() < b {
            continue; // an earlier bucket has the same load: this branch was already tried
        }
        loads[b] += x;
        if place(items, i + 1, loads, target) {
            return true;
        }
        loads[b] -= x;
        if loads[b] == 0 {
            break; // if the first empty bucket fails, every other empty bucket fails too
        }
    }
    false
}

// 473. Matchsticks to Square: four equal sides are four buckets, target = perimeter / 4.
fn makesquare(matchsticks: Vec<i32>) -> bool {
    can_partition_k_subsets(matchsticks, 4)
}
```

```text
$ node station.ts
fixed nums of 12 numbers, k = 4, target 13, cannot be split:
no sorting, no pruning: 447777 nodes
largest first: 18713 nodes
+ empty bucket pruning: 782 nodes
+ skip buckets with the same load: 295 nodes
26/26 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

Python, Go, Java, JavaScript, PHP and Rust print exactly these six lines. I tried two bugs in a copy of the TypeScript file: dropping the line that takes the item back out (`loads[b] -= x`), or loosening the overflow check to `> target + 1`. Both times only 12 of 26 cases passed.

## Misconceptions and common traps

- **"Greedy is enough: take the largest number and fill with small ones."** The `[4, 3, 3, 2, 2, 2]` example above shows it missing the right split. Largest first is only an order of attempts, not a final decision; backtracking must still be able to take items back out.
- **Forgetting to take the item back out when backtracking.** Bucket loads pile up across branches and every later conclusion is wrong; my broken copy passed only 12 of 26 cases.
- **Checking every bucket for fullness once all items are placed.** Not wrong, just redundant: no bucket exceeds `target` and the total is k · `target`, so every bucket is already full. Conversely, forget the overflow check and that argument collapses.
- **Empty bucket pruning with `continue` instead of `break`.** The result is still correct, but the loop still walks over every remaining empty bucket; `break` is correct because the non-empty buckets always sit together at the front of the array.
- **Marking "this value was tried" with one set for the whole function.** Skipping a bucket with the same load is only valid *within one node*: the same load at two different nodes means two different states. I compare loads inside the loop of the current node.
- **Overflow when adding up matchsticks.** 15 sticks × 10⁸ = 1.5 × 10⁹, still below 2³¹ − 1 ≈ 2.147 × 10⁹, so Java's 32-bit `int` is enough. A variant with longer or more sticks would overflow; use `long` when the limits change.
- **PHP: `array_search` without `true`.** By default it compares loosely (`==`). With an array of integers that is harmless, but passing `true` for a strict comparison is the safe habit; the PHP version does that.
- **JavaScript and TypeScript: `sort()` without a comparator.** By default it compares as strings, so `[10, 9, 2].sort()` gives `[10, 2, 9]`. The "largest first" order breaks; the result stays correct but the benefit of sorting is lost. Write `sort((a, b) => b - a)`.

## Self-check questions

> [!question]- `[2, 2, 2, 2, 3, 3]`, k = 3: what do the two early rejects say?
> The total is 14, which does not divide by 3, so return `false` immediately without any recursion.

> [!question]- Why don't I need to check that every bucket is full once all items are placed?
> No bucket exceeds `target` because the overflow check stops it first, and the loads add up to k · `target`. A bucket below the target would force another one above it, which cannot happen, so every bucket holds exactly `target`.

> [!question]- Item x just failed in empty bucket 1. Why is there no need to try x in empty bucket 2?
> The two empty buckets are identical, so the subtree for x in bucket 2 is the subtree for bucket 1 with two bucket names swapped. That subtree already failed, so the other one fails too.

> [!question]- `[6, 6, 6, 6, 3, 3]`, k = 3: what is the result, and why can the search conclude without exploring everything?
> `false`. The target is 10 and two 6s already make 12, so the four 6s need four separate buckets while there are only three. The search with empty bucket pruning finds this after 4 nodes (Figure 1).

> [!question]- When would I pick subset DP over pruned backtracking?
> When n is small enough for 2ⁿ states to fit in memory (n ≤ 20 is about a million masks) and steady time is needed regardless of the input. Pruned backtracking is usually faster on common inputs but can be slow on bad ones, especially inputs that cannot be split.

## References

- LeetCode: [698. Partition to K Equal Sum Subsets](https://leetcode.com/problems/partition-to-k-equal-sum-subsets/), [473. Matchsticks to Square](https://leetcode.com/problems/matchsticks-to-square/)
- [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) (problem list and groups)
- Jeff Erickson, *Algorithms*, [chapter 2: Backtracking](https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf) (the backtracking template and recursion trees)
- Wikipedia, [3-partition problem](https://en.wikipedia.org/wiki/3-partition_problem): splitting into triples with equal sums is strongly NP-complete (Garey and Johnson), so the general even-split problem has no known polynomial algorithm
