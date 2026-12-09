---
title: "First Missing Positive"
description: "Find the smallest positive integer missing from an array in O(n) time and O(1) extra memory: the answer can only be in [1, n + 1], so each cell of the array itself is enough to mark one number."
date: 2026-12-09
tags: [algorithms, neetcode, arrays, in-place]
type: problem
lc: 41
level: advanced
draft: false
lang: en
sources:
  - https://leetcode.com/problems/first-missing-positive/
  - https://docs.python.org/3/reference/simple_stmts.html#assignment-statements
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
---

> [!tldr] Quick read
> - With n numbers, the answer always lies in `[1, n + 1]`: n numbers can fill at most the n slots `1..n`. Negatives, zero and numbers above n are never what we are looking for.
> - Sorting and then counting up costs O(n log n). A hash set gives O(n) but uses O(n) memory. The problem asks for O(n) **and** O(1) extra memory.
> - The main approach is [[en/concepts/cyclic-sort|cyclic sort]]. Swap until each number v sits in cell `v − 1`, then find the first cell that does not hold its own number. Every swap settles at least one number for good, so there are at most n swaps in total.
> - The biggest trap is duplicates: the stop test must ask "does the target cell already hold v?", not "is cell i correct?". Ask the wrong question and the loop spins forever.

> [!info] Context
> This is LeetCode problem 41, on [[en/posts/2026-12-09-neetcode-in-place-sorting|station 08: Sorting and In-place Rearrangement]] of **the NeetCode Line: Arrays and Strings**. The station teaches how to rearrange an array in place, without asking for a new one. This problem uses exactly that idea: the array's indices become a free "hash table". You only need arrays, loops and swapping two elements.

> [!abstract]- Quick glossary for this post (click to open)
> - A [[en/concepts/hash-set|Hash Set]] answers "have I seen this number?" in O(1) on average, at the cost of memory for every number.
> - [[en/concepts/sort-then-scan|Sort Then Scan]] means sorting first, then reading the result in one pass.
> - [[en/concepts/cyclic-sort|Cyclic Sort]] puts each number v in cell `v − 1` by swapping, when the values fall in a known range.
> - A [[en/concepts/space-time-tradeoff|Space-Time Tradeoff]] trades memory for speed or the other way round. This problem makes you get both without paying.
> - **O(1) extra memory** means only a few variables besides the input array. Changing the input array itself is allowed.

## Picture it first: a row of numbered lockers

A changing room has exactly n lockers, numbered 1 to n. In walk n people, each holding a ticket with a number: one ticket says 3, one says −1, one says 9000, and two people hold ticket 2. The manager wants to know: **what is the smallest locker number nobody has a ticket for?**

The neat way needs no notebook at all. Everyone whose ticket v is in `1..n` drops it into locker v. If locker v already holds someone else's ticket, the two swap tickets, and the other person goes looking for a locker for the new ticket. Negative tickets, ticket 0 and tickets above n have no locker, so they stay put. When everyone is done, the manager walks the row from locker 1: the first locker that does not hold its own ticket is the answer. If every locker is right, the answer is n + 1.

| Everyday life | Concept |
|---|---|
| A row of n lockers numbered 1..n | Cells `0..n−1` of the array itself |
| A ticket with number v | The value `nums[i]` |
| Dropping ticket v into locker v | Placing v in cell `v − 1` ([[en/concepts/cyclic-sort\|cyclic sort]]) |
| Swapping tickets with whoever holds the locker | Swapping `nums[i]` and `nums[v − 1]` |
| A ticket that is negative, 0 or above n | A value outside `[1, n]`, skipped |
| Locker v already holds ticket v (a duplicate) | Stop swapping, or it swaps forever |
| The first locker with the wrong ticket | Answer `i + 1` |
| Every locker is right | Answer `n + 1` |

```mermaid
flowchart TB
  A["Person at locker i<br/>holds ticket v"]
  B["v in 1..n?"]
  C["Locker v already<br/>holds ticket v?"]
  D["Swap with locker v,<br/>look at the new ticket"]
  E["Move to locker i + 1"]
  A --> B
  B -- "no" --> E
  B -- "yes" --> C
  C -- "yes" --> E
  C -- "no" --> D
  D --> A
```

## The problem: the smallest absent positive

You get an unsorted array `nums` of length n with 1 ≤ n ≤ 10⁵, each element a signed 32-bit integer (from −2³¹ to 2³¹ − 1), possibly repeated. Return the smallest positive integer that does not appear in the array. The problem asks for O(n) time and O(1) extra memory. [Original problem, LeetCode 41](https://leetcode.com/problems/first-missing-positive/)

For `[3, 4, −1, 1]`, the positives present are 1, 3 and 4, so the answer is 2. For `[7, 8, 9]`, 1 is already missing, so the answer is 1. For `[1, 2, 3]`, every number from 1 to 3 is there, so the answer is 4.

I used to think I had to look at the whole huge range from 1 to 2³¹. It turns out there is no need. An array of n numbers fills at most n slots among `1, 2, …, n`. So among the n + 1 numbers `1..n+1` at least one is surely absent, and the answer lies in `[1, n + 1]`. A number above n can never "block" the answer, so throwing it away is harmless. The range that matters is exactly as large as the array, and that is the key to the whole problem.

## How it works

### Approach 1: sort, then count up

Sort the array in increasing order and keep `want = 1`, the smallest positive not seen yet. Walk from left to right: meeting exactly `want` bumps `want`. Negatives, duplicates and numbers larger than `want` are skipped. At the end, `want` is the answer.

Why can numbers larger than `want` be skipped? The array is sorted, so if we meet a number larger than `want` before seeing `want`, then `want` does not appear further on. From then on `want` never grows again. Duplicates take care of themselves too: on the second sighting, `want` is already larger.

O(n log n) time, memory depending on the sort (usually O(log n) to O(n)). Correct, but not O(n) yet.

### Approach 2: hash set

Put every number into a [[en/concepts/hash-set|hash set]], then ask for 1, 2, 3, … in turn. The first number not in the set is the answer. Thanks to the `[1, n + 1]` bound, the asking loop runs at most n + 1 times.

O(n) time on average, O(n) memory. Fast, but it breaks the "O(1) extra memory" rule.

### Approach 3: put each number in its own cell (cyclic sort)

This is the locker row. The array has n cells, and the answer only needs to know which of `1..n` are present, so cell `v − 1` can store the number v. For each cell i, repeat:

1. Let `v = nums[i]`. If v is outside `[1, n]`, stop and move to the next cell.
2. If cell `v − 1` already holds v (`nums[v − 1] == v`), stop too. This covers both the case where i is `v − 1` itself and the case where v is a duplicate.
3. Otherwise swap `nums[i]` with `nums[v − 1]`. Now v sits in the right place, and cell i holds a new number that still needs a home, so go back to step 1 **without incrementing i**.

After the placing loop, walk from the start again: the first cell i with `nums[i] ≠ i + 1` gives the answer `i + 1`. If every cell is right, the answer is `n + 1`.

A `while` loop inside a `for` loop looks like O(n²), but it is not. Each swap puts some number v into its own cell `v − 1`. That number never moves again, because moving it requires cell `v − 1` to hold the wrong number. There are n cells, so the whole run makes at most n swaps. Add the n rounds of the `for` loop and the total time is O(n). Extra memory is a few variables, so O(1).

A hand run on `[3, 4, −1, 1]` (n = 4):

| Step | i | Action | Array after the step |
|---|---|---|---|
| 1 | 0 | 3 belongs in cell 2, which holds −1: swap | `[−1, 4, 3, 1]` |
| 2 | 0 | −1 is outside `[1, 4]`: next cell | `[−1, 4, 3, 1]` |
| 3 | 1 | 4 belongs in cell 3, which holds 1: swap | `[−1, 1, 3, 4]` |
| 4 | 1 | 1 belongs in cell 0, which holds −1: swap | `[1, −1, 3, 4]` |
| 5 | 1 | −1 is out of range: next cell | `[1, −1, 3, 4]` |
| 6 | 2, 3 | 3 and 4 are already in place | `[1, −1, 3, 4]` |
| 7 | scan | cell 1 holds −1, not 2 | answer **2** |

```mermaid
flowchart TB
  S["[3, 4, −1, 1]"]
  A["swap 3 to cell 2<br/>[−1, 4, 3, 1]"]
  B["swap 4 to cell 3<br/>[−1, 1, 3, 4]"]
  C["swap 1 to cell 0<br/>[1, −1, 3, 4]"]
  D["scan: cell 1<br/>does not hold 2"]
  E["answer 2"]
  S --> A --> B --> C --> D --> E
```

### Approach 4: mark with the minus sign

Another approach that is also O(n) and O(1): use the **sign** of `nums[v − 1]` as the flag "v is present", instead of moving v into that cell. Zero and negative numbers cannot carry this flag, so clean them up first:

1. Turn every number outside `[1, n]` into `n + 1`. Now every cell is positive.
2. For each cell, take `v = |nums[i]|` (the absolute value, because the cell may already have been negated). If `v ≤ n`, make cell `v − 1` negative. Write `−|…|` so a duplicate does not flip the sign back to positive.
3. The first cell still positive, at position i, gives the answer `i + 1`. With no positive cell, the answer is `n + 1`.

This approach never swaps, it only overwrites. It makes three straight passes, so it is easier to prove than approach 3: there is no `while` loop whose total count needs an argument.

| Approach | Time | Extra memory | Changes the input? |
|---|---|---|---|
| Sort, then count | O(n log n) | O(log n) to O(n) | depends (the version here sorts a copy) |
| Hash set | O(n) on average | O(n) | no |
| Cyclic sort | O(n) | O(1) | yes, by swapping |
| Sign marking | O(n) | O(1) | yes, by overwriting values |

### Measured: four approaches at n = 10⁵

The timing block at the end of `solution.ts`, Node 24. The input is a random permutation of `1..10⁵` with one number replaced by −1. Each approach runs 20 times on a copy of the array, and the time includes the copy:

| Approach | Time per run |
|---|---|
| Sort, then count | about 26 ms |
| Hash set | about 6.4 ms |
| Cyclic sort | about 2.3 ms |
| Sign marking | about 0.9 ms |

Sorting is slowest because it makes O(n log n) comparisons through a comparator function. The hash set has to hash and allocate for 10⁵ keys. The two in-place approaches only read and write a contiguous array of numbers. Sign marking beats cyclic sort in this run because it only overwrites, while cyclic sort swaps back and forth between distant cells. This is one run on one machine, so do not read it as a rule.

## Runnable example

[TypeScript](../code/neetcode-first-missing-positive/solution.ts) · [Python](../code/neetcode-first-missing-positive/solution.py) · [Go](../code/neetcode-first-missing-positive/solution.go) · [Java](../code/neetcode-first-missing-positive/solution.java) · [JavaScript](../code/neetcode-first-missing-positive/solution.js) · [PHP](../code/neetcode-first-missing-positive/solution.php) · [Rust](../code/neetcode-first-missing-positive/solution.rs)

```ts
// Approach 1: sort, then count up. `want` is the smallest positive not seen yet;
// meeting exactly `want` bumps it, duplicates and other numbers are skipped.
function firstMissingSort(nums: number[]): number {
    const a = [...nums].sort((x, y) => x - y)
    let want = 1
    for (const v of a) {
        if (v === want) want++
    }
    return want
}

// Approach 2: hash set. Put every number in a Set, then ask for 1, 2, 3… up to n + 1.
function firstMissingSet(nums: number[]): number {
    const seen = new Set(nums)
    let want = 1
    while (seen.has(want)) want++
    return want
}

// Approach 3: put each number v in cell v − 1 (cyclic sort), O(n) time, O(1) extra memory.
// The stop test must look at the target cell, not at index i: if the target already holds v
// (a duplicate) and we still swap, the while loop spins forever.
function firstMissingPositive(nums: number[]): number {
    const n = nums.length
    for (let i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
            const j = nums[i] - 1
            ;[nums[i], nums[j]] = [nums[j], nums[i]]
        }
    }
    for (let i = 0; i < n; i++) {
        if (nums[i] !== i + 1) return i + 1
    }
    return n + 1
}

// Approach 4: mark with the minus sign. Turn every number outside [1, n] into n + 1,
// then for each v in [1, n], make cell v − 1 negative. The first positive cell is the missing number.
function firstMissingSign(nums: number[]): number {
    const n = nums.length
    for (let i = 0; i < n; i++) {
        if (nums[i] <= 0 || nums[i] > n) nums[i] = n + 1
    }
    for (let i = 0; i < n; i++) {
        const v = Math.abs(nums[i])
        if (v <= n) nums[v - 1] = -Math.abs(nums[v - 1])
    }
    for (let i = 0; i < n; i++) {
        if (nums[i] > 0) return i + 1
    }
    return n + 1
}
```

```python
# Approach 1: sort, then count up. `want` is the smallest positive not seen yet;
# meeting exactly `want` bumps it, duplicates and other numbers are skipped.
def first_missing_sort(nums: list[int]) -> int:
    want = 1
    for v in sorted(nums):
        if v == want:
            want += 1
    return want


# Approach 2: hash set. Put every number in a set, then ask for 1, 2, 3… up to n + 1.
def first_missing_set(nums: list[int]) -> int:
    seen = set(nums)
    want = 1
    while want in seen:
        want += 1
    return want


# Approach 3: put each number v in cell v − 1 (cyclic sort), O(n) time, O(1) extra memory.
# The stop test must look at the target cell, not at index i: if the target already holds v
# (a duplicate) and we still swap, the while loop spins forever.
def first_missing_positive(nums: list[int]) -> int:
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            j = nums[i] - 1  # compute j first; writing nums[i], nums[nums[i]-1] = … assigns the wrong cell
            nums[i], nums[j] = nums[j], nums[i]
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
    return n + 1


# Approach 4: mark with the minus sign. Turn every number outside [1, n] into n + 1,
# then for each v in [1, n], make cell v − 1 negative. The first positive cell is the missing number.
def first_missing_sign(nums: list[int]) -> int:
    n = len(nums)
    for i in range(n):
        if nums[i] <= 0 or nums[i] > n:
            nums[i] = n + 1
    for i in range(n):
        v = abs(nums[i])
        if v <= n:
            nums[v - 1] = -abs(nums[v - 1])
    for i in range(n):
        if nums[i] > 0:
            return i + 1
    return n + 1
```

```go
// Approach 1: sort, then count up. `want` is the smallest positive not seen yet;
// meeting exactly `want` bumps it, duplicates and other numbers are skipped.
func firstMissingSort(nums []int) int {
	a := slices.Clone(nums)
	slices.Sort(a)
	want := 1
	for _, v := range a {
		if v == want {
			want++
		}
	}
	return want
}

// Approach 2: hash set. Put every number in a map, then ask for 1, 2, 3… up to n + 1.
func firstMissingSet(nums []int) int {
	seen := make(map[int]struct{}, len(nums))
	for _, v := range nums {
		seen[v] = struct{}{}
	}
	want := 1
	for {
		if _, ok := seen[want]; !ok {
			return want
		}
		want++
	}
}

// Approach 3: put each number v in cell v − 1 (cyclic sort), O(n) time, O(1) extra memory.
// The stop test must look at the target cell, not at index i: if the target already holds v
// (a duplicate) and we still swap, the for loop spins forever.
func firstMissingPositive(nums []int) int {
	n := len(nums)
	for i := 0; i < n; i++ {
		for nums[i] >= 1 && nums[i] <= n && nums[nums[i]-1] != nums[i] {
			j := nums[i] - 1
			nums[i], nums[j] = nums[j], nums[i]
		}
	}
	for i := 0; i < n; i++ {
		if nums[i] != i+1 {
			return i + 1
		}
	}
	return n + 1
}

// Approach 4: mark with the minus sign. Turn every number outside [1, n] into n + 1,
// then for each v in [1, n], make cell v − 1 negative. The first positive cell is the missing number.
func firstMissingSign(nums []int) int {
	n := len(nums)
	abs := func(x int) int {
		if x < 0 {
			return -x
		}
		return x
	}
	for i := range nums {
		if nums[i] <= 0 || nums[i] > n {
			nums[i] = n + 1
		}
	}
	for i := range nums {
		v := abs(nums[i])
		if v <= n {
			nums[v-1] = -abs(nums[v-1])
		}
	}
	for i := range nums {
		if nums[i] > 0 {
			return i + 1
		}
	}
	return n + 1
}
```

```java
// Approach 1: sort, then count up. `want` is the smallest positive not seen yet;
// meeting exactly `want` bumps it, duplicates and other numbers are skipped.
static int firstMissingSort(int[] nums) {
    int[] a = nums.clone();
    Arrays.sort(a);
    int want = 1;
    for (int v : a) {
        if (v == want) want++;
    }
    return want;
}

// Approach 2: hash set. Put every number in a HashSet, then ask for 1, 2, 3… up to n + 1.
static int firstMissingSet(int[] nums) {
    HashSet<Integer> seen = new HashSet<>();
    for (int v : nums) seen.add(v);
    int want = 1;
    while (seen.contains(want)) want++;
    return want;
}

// Approach 3: put each number v in cell v − 1 (cyclic sort), O(n) time, O(1) extra memory.
// The stop test must look at the target cell, not at index i: if the target already holds v
// (a duplicate) and we still swap, the while loop spins forever.
static int firstMissingPositive(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
            int j = nums[i] - 1;
            int tmp = nums[i];
            nums[i] = nums[j];
            nums[j] = tmp;
        }
    }
    for (int i = 0; i < n; i++) {
        if (nums[i] != i + 1) return i + 1;
    }
    return n + 1;
}

// Approach 4: mark with the minus sign. Turn every number outside [1, n] into n + 1,
// then for each v in [1, n], make cell v − 1 negative. The first positive cell is the missing number.
static int firstMissingSign(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        if (nums[i] <= 0 || nums[i] > n) nums[i] = n + 1;
    }
    for (int i = 0; i < n; i++) {
        int v = Math.abs(nums[i]);
        if (v <= n) nums[v - 1] = -Math.abs(nums[v - 1]);
    }
    for (int i = 0; i < n; i++) {
        if (nums[i] > 0) return i + 1;
    }
    return n + 1;
}
```

```js
// Approach 1: sort, then count up. `want` is the smallest positive not seen yet;
// meeting exactly `want` bumps it, duplicates and other numbers are skipped.
function firstMissingSort(nums) {
    // pass a comparator: sort() compares strings by default, "10" comes before "9"
    const a = [...nums].sort((x, y) => x - y)
    let want = 1
    for (const v of a) {
        if (v === want) want++
    }
    return want
}

// Approach 2: hash set. Put every number in a Set, then ask for 1, 2, 3… up to n + 1.
function firstMissingSet(nums) {
    const seen = new Set(nums)
    let want = 1
    while (seen.has(want)) want++
    return want
}

// Approach 3: put each number v in cell v − 1 (cyclic sort), O(n) time, O(1) extra memory.
// The stop test must look at the target cell, not at index i: if the target already holds v
// (a duplicate) and we still swap, the while loop spins forever.
function firstMissingPositive(nums) {
    const n = nums.length
    for (let i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
            const j = nums[i] - 1 // compute j first: after the swap nums[i] has changed
            ;[nums[i], nums[j]] = [nums[j], nums[i]]
        }
    }
    for (let i = 0; i < n; i++) {
        if (nums[i] !== i + 1) return i + 1
    }
    return n + 1
}

// Approach 4: mark with the minus sign. Turn every number outside [1, n] into n + 1,
// then for each v in [1, n], make cell v − 1 negative. The first positive cell is the missing number.
function firstMissingSign(nums) {
    const n = nums.length
    for (let i = 0; i < n; i++) {
        if (nums[i] <= 0 || nums[i] > n) nums[i] = n + 1
    }
    for (let i = 0; i < n; i++) {
        const v = Math.abs(nums[i])
        if (v <= n) nums[v - 1] = -Math.abs(nums[v - 1])
    }
    for (let i = 0; i < n; i++) {
        if (nums[i] > 0) return i + 1
    }
    return n + 1
}
```

```php
<?php
// Approach 1: sort, then count up. `want` is the smallest positive not seen yet;
// meeting exactly `want` bumps it, duplicates and other numbers are skipped.
function firstMissingSort(array $nums): int {
    sort($nums); // PHP arrays are passed by value, so the caller's copy is untouched
    $want = 1;
    foreach ($nums as $v) {
        if ($v === $want) $want++;
    }
    return $want;
}

// Approach 2: hash set. Use the keys of a PHP array as the set, then ask for 1, 2, 3… up to n + 1.
function firstMissingSet(array $nums): int {
    $seen = array_flip($nums);
    $want = 1;
    while (isset($seen[$want])) $want++;
    return $want;
}

// Approach 3: put each number v in cell v − 1 (cyclic sort), O(n) time, O(1) extra memory.
// The stop test must look at the target cell, not at index i: if the target already holds v
// (a duplicate) and we still swap, the while loop spins forever.
function firstMissingPositive(array $nums): int {
    $n = count($nums);
    for ($i = 0; $i < $n; $i++) {
        while ($nums[$i] >= 1 && $nums[$i] <= $n && $nums[$nums[$i] - 1] !== $nums[$i]) {
            $j = $nums[$i] - 1;
            [$nums[$i], $nums[$j]] = [$nums[$j], $nums[$i]];
        }
    }
    for ($i = 0; $i < $n; $i++) {
        if ($nums[$i] !== $i + 1) return $i + 1;
    }
    return $n + 1;
}

// Approach 4: mark with the minus sign. Turn every number outside [1, n] into n + 1,
// then for each v in [1, n], make cell v − 1 negative. The first positive cell is the missing number.
function firstMissingSign(array $nums): int {
    $n = count($nums);
    for ($i = 0; $i < $n; $i++) {
        if ($nums[$i] <= 0 || $nums[$i] > $n) $nums[$i] = $n + 1;
    }
    for ($i = 0; $i < $n; $i++) {
        $v = abs($nums[$i]);
        if ($v <= $n) $nums[$v - 1] = -abs($nums[$v - 1]);
    }
    for ($i = 0; $i < $n; $i++) {
        if ($nums[$i] > 0) return $i + 1;
    }
    return $n + 1;
}
```

```rust
// Approach 1: sort, then count up. `want` is the smallest positive not seen yet;
// meeting exactly `want` bumps it, duplicates and other numbers are skipped.
fn first_missing_sort(nums: &[i32]) -> i32 {
    let mut a = nums.to_vec();
    a.sort_unstable();
    let mut want = 1;
    for v in a {
        if v == want {
            want += 1;
        }
    }
    want
}

// Approach 2: hash set. Put every number in a HashSet, then ask for 1, 2, 3… up to n + 1.
fn first_missing_set(nums: &[i32]) -> i32 {
    let seen: HashSet<i32> = nums.iter().copied().collect();
    let mut want = 1;
    while seen.contains(&want) {
        want += 1;
    }
    want
}

// Approach 3: put each number v in cell v − 1 (cyclic sort), O(n) time, O(1) extra memory.
// The stop test must look at the target cell, not at index i: if the target already holds v
// (a duplicate) and we still swap, the while loop spins forever.
fn first_missing_positive(nums: &mut Vec<i32>) -> i32 {
    let n = nums.len();
    for i in 0..n {
        // compare with n as i64 so a negative number is never cast to usize
        while nums[i] >= 1 && (nums[i] as i64) <= n as i64 && nums[nums[i] as usize - 1] != nums[i] {
            let j = nums[i] as usize - 1;
            nums.swap(i, j); // the slice's swap, no temp variable needed
        }
    }
    for i in 0..n {
        if nums[i] != i as i32 + 1 {
            return i as i32 + 1;
        }
    }
    n as i32 + 1
}

// Approach 4: mark with the minus sign. Turn every number outside [1, n] into n + 1,
// then for each v in [1, n], make cell v − 1 negative. The first positive cell is the missing number.
fn first_missing_sign(nums: &mut Vec<i32>) -> i32 {
    let n = nums.len() as i32;
    for x in nums.iter_mut() {
        if *x <= 0 || *x > n {
            *x = n + 1;
        }
    }
    for i in 0..nums.len() {
        let v = nums[i].abs();
        if v <= n {
            let k = (v - 1) as usize;
            nums[k] = -nums[k].abs();
        }
    }
    for (i, &x) in nums.iter().enumerate() {
        if x > 0 {
            return i as i32 + 1;
        }
    }
    n + 1
}
```

Each file checks 11 cases. Ten fixed cases cover an answer of 1, an answer of n + 1, a one-element array, duplicates (`[1, 1]`, `[2, 2, 2, 1]`), an array with no positive numbers, and the two 32-bit extremes. The eleventh case generates 500 random arrays with negatives, zeros and duplicates using the same Park-Miller generator in every language, and requires all four approaches to agree. The result in all seven languages:

```text
11/11 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the timings from the section above (one run):

```text
n=100000, sort: 26.17 ms per run, answer 48981
n=100000, hash set: 6.38 ms per run, answer 48981
n=100000, place in cell: 2.29 ms per run, answer 48981
n=100000, minus sign: 0.94 ms per run, answer 48981
11/11 cases passed
```

## Misconceptions and common traps

- **A stop test against index i.** With `while nums[i] != i + 1`, `[1, 1]` spins forever: in cell 1, the 1 belongs in cell 0, cell 0 also holds 1, and swapping two 1s changes nothing. Ask `nums[nums[i] − 1] != nums[i]` instead.
- **A one-line swap in Python.** `nums[i], nums[nums[i] - 1] = nums[nums[i] - 1], nums[i]` looks right but is wrong. Python evaluates the right side first, then assigns from left to right. After `nums[i]` is assigned, the target `nums[nums[i] - 1]` on the left reads the **new** `nums[i]` and writes to the wrong cell. I tried it: `[3, 4, −1, 1]`, `[2, 1]` and `[2, 3, 1]` all spin forever. Compute `j = nums[i] - 1` first, then swap.
- **Incrementing i after every swap.** The number that just landed in cell i also needs a home. With `if` instead of `while`, some numbers are left in the wrong cell, and the scan returns an answer that is too small.
- **Sign marking without cleaning up zero and negatives.** Zero cannot carry a minus sign, and a number that is already negative looks "marked". The step that turns them into `n + 1` is required. In Java, `Math.abs(Integer.MIN_VALUE)` is still negative because its positive counterpart overflows `int`. The cleanup step also removes that value before `abs` is ever called.
- **Flipping the sign instead of forcing it negative.** With `nums[v − 1] = -nums[v − 1]`, a duplicate flips the sign twice and it ends up positive again, as if v were absent. Always write `-abs(...)`.
- **Forgetting the n + 1 answer.** For `[1, 2, 3]`, the scan finds no wrong cell. The function must return `n + 1`, not n and not −1.
- **Rust casting a negative to `usize`.** `nums[i] as usize` with `nums[i] = −1` gives a huge number, and that index stops the program with an out-of-bounds panic. Check `nums[i] >= 1` before the cast. `&&` short-circuits, so the later condition is never evaluated.
- **JavaScript `sort()` without a comparator.** By default it compares strings, so `[10, 9, 1]` becomes `[1, 10, 9]` and approach 1 goes wrong. Always pass `(a, b) => a - b`.
- **Changing the input array in real code.** Both O(1) approaches scramble the caller's array. LeetCode allows that. In a library function, document it or work on a copy, and then the extra memory is no longer O(1).

## Self-check questions

> [!question]- Why is the answer never larger than n + 1?
> The array has n elements, so at most n distinct numbers of `1..n+1` are present. Among those n + 1 numbers at least one is surely absent, and the smallest absent one is the answer.

> [!question]- At most how many swaps does the while loop of cyclic sort make in total?
> No more than n. Each swap puts some number v into cell `v − 1`, and that number never moves again. There are n cells, so there are at most n such swaps, even though the while loop sits inside the for loop.

> [!question]- Run approach 4 on `[2, 2]`. What does the array look like after each pass, and what is the answer?
> Pass 1 changes nothing because 2 is in `[1, 2]`. Pass 2: cell 0 has v = 2, so cell 1 becomes negative: `[2, −2]`. Cell 1 has v = 2, cell 1 is already negative and stays `−2`. Pass 3: cell 0 is still positive, so the answer is **1**.

> [!question]- If the problem allowed O(n) extra memory, which approach would you pick, and why?
> The hash set. It leaves the input alone, reads easily, and is still O(n) on average. The two in-place approaches are only worth it when memory is really tight, or when the problem demands it.

## References

- [LeetCode 41: First Missing Positive](https://leetcode.com/problems/first-missing-positive/)
- [Python Language Reference: Assignment statements](https://docs.python.org/3/reference/simple_stmts.html#assignment-statements). The left-to-right assignment order explains the one-line swap trap.
- [MDN: Array.prototype.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
