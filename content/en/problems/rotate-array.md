---
title: "Rotate Array"
description: "Rotate an array right by k steps in place: reduce k to k mod n, then reverse the whole array and reverse each part, or follow gcd(n, k) cycles of moves. Both are O(n) time and O(1) extra memory."
date: 2026-12-09
tags: [algorithms, neetcode, arrays, in-place, two-pointers]
type: problem
lc: 189
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/rotate-array/
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#arraycopy(java.lang.Object,int,java.lang.Object,int,int)
  - https://doc.rust-lang.org/std/primitive.slice.html#method.rotate_right
---

> [!tldr] Quick read
> - Rotating right by k steps means the number in cell i moves to cell `(i + k) mod n`. Rotating by n steps changes nothing, so the first thing to do is always `k %= n`.
> - An extra array makes it easy: write each number to its new place, then copy back. O(n) time but O(n) memory.
> - The neatest in-place approach is [[en/concepts/reversal-rotation|three reversals]]: reverse the whole array, reverse the first k numbers, reverse the other n − k. Each reversal is two pointers walking toward the middle.
> - The second in-place approach follows cycles: pick up a number, put it in its new place, pick up the number pushed out, and keep going. There are exactly gcd(n, k) cycles. Following only one cycle is wrong when gcd > 1.

> [!info] Context
> This is LeetCode problem 189, on [[en/posts/2026-12-09-neetcode-in-place-sorting|station 08: Sorting and In-place Rearrangement]] of **the NeetCode Line: Arrays and Strings**. The station teaches how to rearrange an array without asking for a new one. In this problem, what gets rearranged is the circular order of the elements, not their values. You only need arrays, loops, the remainder operation and swapping two elements.

> [!abstract]- Quick glossary for this post (click to open)
> - **Rotating right by k steps**: the last k numbers move to the front, the rest shift right, and the order within each part stays the same.
> - **The remainder** `a mod n` (`a % n`) is what is left after dividing a by n. Here it "wraps" an index past the end of the array back to the start.
> - [[en/concepts/two-pointers|Two Pointers]] are two indices moving toward each other. Reversing a range is swapping its two ends and stepping both inward.
> - [[en/concepts/reversal-rotation|Reversal Rotation]] rotates an array with three range reversals.
> - The [[en/concepts/euclidean-algorithm|greatest common divisor]] `gcd(n, k)` is the largest number that divides both n and k. It sets the number of cycles in the cycle-following approach.

## Picture it first: moving books on a full shelf

A shelf holds n books packed tight, with no gap and no spare shelf. The shop owner wants the last k books at the front of the shelf, the rest moved back, and the order inside each group unchanged. Taking every book down to the floor and shelving them again is easy, but it takes a stretch of floor as long as the shelf.

There is a trick that only needs two hands. First flip the whole row: the last book becomes the first. Now the k books that belong at the front are at the front, only in reverse order. The rest is reversed too. Flip the first k books on their own, then flip the rest on their own, and you are done. Each flip just swaps the books at the two ends and steps both hands inward.

| Everyday life | Concept |
|---|---|
| A shelf of n books, no gaps | An array of n elements, rotated in place |
| The last k books move to the front | Rotating right by k steps |
| Rotating n books brings the shelf back | `k %= n` |
| Laying everything on the floor and reshelving | An extra array, O(n) memory |
| Flipping the whole row | Reversing the whole array |
| Flipping each group on its own | Reversing the first k, then the other n − k |
| Two hands swapping the books at both ends | [[en/concepts/two-pointers\|Two pointers]] |
| Picking up a book, placing it, picking up the one pushed out | Following the cycles |

```mermaid
flowchart TB
  A["1 2 3 4 5 6 7<br/>k = 3"]
  B["Reverse all<br/>7 6 5 4 3 2 1"]
  C["Reverse first 3<br/>5 6 7 4 3 2 1"]
  D["Reverse last 4<br/>5 6 7 1 2 3 4"]
  A --> B --> C --> D
```

## The problem: rotating in place

You get an array `nums` of length n with 1 ≤ n ≤ 10⁵, its elements signed 32-bit integers, and a step count k with 0 ≤ k ≤ 10⁵. Rotate the array to the right by k steps, changing `nums` directly and returning nothing. The problem suggests finding an approach with O(1) extra memory. [Original problem, LeetCode 189](https://leetcode.com/problems/rotate-array/)

For `[1, 2, 3, 4, 5, 6, 7]` and k = 3, the result is `[5, 6, 7, 1, 2, 3, 4]`. For `[1, 2]` and k = 3, two steps bring the array back, so only 1 real step is left: `[2, 1]`. Note that k can be many times larger than n.

I used to think rotating in place meant moving every element one step, k times over. It turns out that looking at the result as two blocks is easier. Call A the first n − k numbers and B the last k. The array is `A B` and the result is `B A`. Rotating an array is just swapping two adjacent blocks of different lengths.

## How it works

### Approach 1: rotate one step, k times

Each step lifts the last number out, shifts the whole array right by one (from the end toward the start, so nothing is overwritten), then puts the lifted number in cell 0. Do it `k mod n` times.

O(n · k) time, O(1) memory. With n = 10⁵ and k = 5 · 10⁴, that is 5 · 10⁹ assignments, far too slow.

### Approach 2: extra array

The number in cell i goes to cell `(i + k) mod n`. Write everything into a new array `out`, then copy `out` back into `nums`. The remainder also takes care of k being larger than n.

O(n) time, O(n) memory. The copy back is required: the judge checks the array `nums` itself, and assigning `nums = out` inside the function only changes a local variable (see the traps).

### Approach 3: three reversals

This is [[en/concepts/reversal-rotation|Reversal Rotation]]. Write `rev(X)` for X backwards. The array is `A B` and we need `B A`:

1. Reverse the whole array: `rev(A B) = rev(B) rev(A)`. Reversing a concatenation swaps the two blocks, and each block is also reversed.
2. Reverse the first k numbers: `rev(rev(B)) = B`.
3. Reverse the other n − k numbers: `rev(rev(A)) = A`.

The result is `B A`. Each reversal of a range `[lo, hi]` is [[en/concepts/two-pointers|two pointers]]: swap `nums[lo]` and `nums[hi]`, then `lo++`, `hi--`, until they meet. The three reversals swap about `n/2 + k/2 + (n − k)/2 = n` pairs in total, so the time is O(n) and the memory O(1).

The order of the reversals decides the direction. Reversing the whole array **first**, then the two blocks `[0, k)` and `[k, n)`, rotates right. Reversing the blocks `[0, k)` and `[k, n)` first, then the whole array, rotates **left** by k steps.

### Approach 4: follow the cycles

No reversing: put each number straight into its final place. Start at cell `start = 0` and pick up its number. Put it in cell `(start + k) mod n`, pick up the number that was pushed out, put that one k steps further on, and so on until you are back at `start`. Every number is written exactly once.

Does one cycle visit every cell? Not always. From `start`, the cells visited are `start + m·k mod n`. They are exactly the cells `start + m·g mod n`, where `g = gcd(n, k)`. So one cycle has `n / g` cells, and exactly g cycles are needed, starting at 0, 1, …, g − 1. With n = 6 and k = 2, g = 2: the cycle from cell 0 goes `0 → 2 → 4 → 0`, the cycle from cell 1 goes `1 → 3 → 5 → 1`. The code here does not compute the gcd. It counts placements and opens a new cycle at `start + 1` until there have been n of them. The Python version uses `math.gcd` directly.

```mermaid
flowchart TB
  subgraph V1["cycle from cell 0"]
    direction LR
    a0["cell 0"] --> a2["cell 2"] --> a4["cell 4"] --> a0
  end
  subgraph V2["cycle from cell 1"]
    direction LR
    b1["cell 1"] --> b3["cell 3"] --> b5["cell 5"] --> b1
  end
  V1 ~~~ V2
```

O(n) time, O(1) memory, and only n writes, fewer than three reversals (n swaps, so 2n writes). In exchange, this approach jumps k cells at every step, so it is less friendly to the CPU cache than two pointers walking in sequence.

| Approach | Time | Extra memory | Note |
|---|---|---|---|
| One step at a time | O(n · k) | O(1) | slow when k is large |
| Extra array | O(n) | O(n) | easiest to write |
| Three reversals | O(n) | O(1) | n swaps, sequential |
| Follow the cycles | O(n) | O(1) | n writes, jumps k cells |

Standard libraries ship this operation. Rust has `slice::rotate_right`. C++ has `std::rotate`, which rotates left around a given middle position.

### Measured: four approaches

The timing block at the end of `solution.ts`, Node 24, array `0..n−1`, timing only the rotation:

| Input | Approach | Time per run |
|---|---|---|
| n = 10⁴, k = 5000 | One step at a time | about 40 ms |
| n = 10⁴, k = 5000 | Three reversals | about 0.2 ms |
| n = 10⁶, k = 333333 | Extra array | about 15 ms |
| n = 10⁶, k = 333333 | Three reversals | about 10 ms |
| n = 10⁶, k = 333333 | Follow the cycles | about 14 ms |

At n = 10⁴, one step at a time is already about 200 times slower than three reversals, because it makes 5 · 10⁷ assignments. At n = 10⁶, the three O(n) approaches are in the same range. Three reversals were fastest in this run even though they write more than following the cycles. My guess is that they read and write in sequence. I have not measured the cache effect on its own to be sure.

## Runnable example

[TypeScript](../code/neetcode-rotate-array/solution.ts) · [Python](../code/neetcode-rotate-array/solution.py) · [Go](../code/neetcode-rotate-array/solution.go) · [Java](../code/neetcode-rotate-array/solution.java) · [JavaScript](../code/neetcode-rotate-array/solution.js) · [PHP](../code/neetcode-rotate-array/solution.php) · [Rust](../code/neetcode-rotate-array/solution.rs)

```ts
// Approach 1: rotate one step, k times. Each step lifts the last number, shifts the whole array right by one
// and puts that number at the front. O(n · k) time, O(1) extra memory.
function rotateStep(nums: number[], k: number): void {
    const n = nums.length
    k %= n
    for (let s = 0; s < k; s++) {
        const last = nums[n - 1]
        for (let i = n - 1; i > 0; i--) nums[i] = nums[i - 1]
        nums[0] = last
    }
}

// Approach 2: extra array. The number in cell i goes to cell (i + k) % n, then copy back into nums.
// O(n) time, O(n) extra memory.
function rotateCopy(nums: number[], k: number): void {
    const n = nums.length
    const out = new Array<number>(n)
    for (let i = 0; i < n; i++) out[(i + k) % n] = nums[i]
    for (let i = 0; i < n; i++) nums[i] = out[i] // assigning `nums = out` only changes the local variable
}

// Approach 3: three reversals. Reverse the whole array, then the first k numbers, then the other n − k.
// O(n) time, O(1) extra memory.
function reverse(nums: number[], lo: number, hi: number): void {
    while (lo < hi) {
        ;[nums[lo], nums[hi]] = [nums[hi], nums[lo]]
        lo++
        hi--
    }
}

function rotate(nums: number[], k: number): void {
    const n = nums.length
    k %= n // k can exceed n; n steps bring the array back
    reverse(nums, 0, n - 1)
    reverse(nums, 0, k - 1)
    reverse(nums, k, n - 1)
}

// Approach 4: follow the cycles. Hold the number in cell start, put it in cell (start + k) % n, pick up the one pushed out,
// and repeat until back at start. There are gcd(n, k) such cycles; stop after n placements.
function rotateCycles(nums: number[], k: number): void {
    const n = nums.length
    k %= n
    let moved = 0
    for (let start = 0; moved < n; start++) {
        let cur = start
        let carry = nums[start]
        do {
            const next = (cur + k) % n
            const tmp = nums[next]
            nums[next] = carry
            carry = tmp
            cur = next
            moved++
        } while (cur !== start)
    }
}
```

```python
# Approach 1: rotate one step, k times. Each step lifts the last number, shifts the whole array right by one
# and puts that number at the front. O(n · k) time, O(1) extra memory.
def rotate_step(nums: list[int], k: int) -> None:
    n = len(nums)
    for _ in range(k % n):
        last = nums[n - 1]
        for i in range(n - 1, 0, -1):
            nums[i] = nums[i - 1]
        nums[0] = last


# Approach 2: extra array, written with slices. Assign to nums[:] to change the list
# that was passed in; `nums = …` only binds the local name to a new list.
# O(n) time, O(n) extra memory.
def rotate_copy(nums: list[int], k: int) -> None:
    k %= len(nums)
    nums[:] = nums[-k:] + nums[:-k]  # k = 0: nums[0:] + nums[:0], still correct


# Approach 3: three reversals. Reverse the whole array, then the first k numbers, then the other n − k.
# O(n) time, O(1) extra memory.
def reverse(nums: list[int], lo: int, hi: int) -> None:
    while lo < hi:
        nums[lo], nums[hi] = nums[hi], nums[lo]
        lo += 1
        hi -= 1


def rotate(nums: list[int], k: int) -> None:
    n = len(nums)
    k %= n  # k can exceed n; n steps bring the array back
    reverse(nums, 0, n - 1)
    reverse(nums, 0, k - 1)
    reverse(nums, k, n - 1)


# Approach 4: follow the cycles. Hold the number in cell start, put it in cell (start + k) % n, pick up the one pushed out,
# and repeat until back at start. There are exactly gcd(n, k) such cycles, starting at 0, 1, …
def rotate_cycles(nums: list[int], k: int) -> None:
    n = len(nums)
    k %= n
    for start in range(gcd(n, k) if k else 0):
        cur, carry = start, nums[start]
        while True:
            nxt = (cur + k) % n
            nums[nxt], carry = carry, nums[nxt]
            cur = nxt
            if cur == start:
                break
```

```go
// Approach 1: rotate one step, k times. Each step lifts the last number, shifts the whole array right by one
// and puts that number at the front. O(n · k) time, O(1) extra memory.
func rotateStep(nums []int, k int) {
	n := len(nums)
	k %= n
	for s := 0; s < k; s++ {
		last := nums[n-1]
		for i := n - 1; i > 0; i-- {
			nums[i] = nums[i-1]
		}
		nums[0] = last
	}
}

// Approach 2: extra array. The number in cell i goes to cell (i + k) % n, then copy back into nums.
// O(n) time, O(n) extra memory.
func rotateCopy(nums []int, k int) {
	n := len(nums)
	out := make([]int, n)
	for i, v := range nums {
		out[(i+k)%n] = v
	}
	copy(nums, out) // assigning `nums = out` only changes the local slice header
}

// Approach 3: three reversals. Reverse the whole array, then the first k numbers, then the other n − k.
// O(n) time, O(1) extra memory.
func reverse(nums []int, lo, hi int) {
	for lo < hi {
		nums[lo], nums[hi] = nums[hi], nums[lo]
		lo++
		hi--
	}
}

func rotate(nums []int, k int) {
	n := len(nums)
	k %= n // k can exceed n; n steps bring the array back
	reverse(nums, 0, n-1)
	reverse(nums, 0, k-1)
	reverse(nums, k, n-1)
}

// Approach 4: follow the cycles. Hold the number in cell start, put it in cell (start + k) % n, pick up the one pushed out,
// and repeat until back at start. There are gcd(n, k) such cycles; stop after n placements.
func rotateCycles(nums []int, k int) {
	n := len(nums)
	k %= n
	moved := 0
	for start := 0; moved < n; start++ {
		cur, carry := start, nums[start]
		for {
			next := (cur + k) % n
			nums[next], carry = carry, nums[next]
			cur = next
			moved++
			if cur == start {
				break
			}
		}
	}
}
```

```java
// Approach 1: rotate one step, k times. Each step lifts the last number, shifts the whole array right by one
// and puts that number at the front. O(n · k) time, O(1) extra memory.
static void rotateStep(int[] nums, int k) {
    int n = nums.length;
    k %= n;
    for (int s = 0; s < k; s++) {
        int last = nums[n - 1];
        System.arraycopy(nums, 0, nums, 1, n - 1); // an overlapping copy is still correct
        nums[0] = last;
    }
}

// Approach 2: extra array. The number in cell i goes to cell (i + k) % n, then copy back into nums.
// O(n) time, O(n) extra memory.
static void rotateCopy(int[] nums, int k) {
    int n = nums.length;
    int[] out = new int[n];
    for (int i = 0; i < n; i++) out[(i + k) % n] = nums[i];
    System.arraycopy(out, 0, nums, 0, n); // assigning `nums = out` only changes the local reference
}

// Approach 3: three reversals. Reverse the whole array, then the first k numbers, then the other n − k.
// O(n) time, O(1) extra memory.
static void reverse(int[] nums, int lo, int hi) {
    while (lo < hi) {
        int tmp = nums[lo];
        nums[lo++] = nums[hi];
        nums[hi--] = tmp;
    }
}

static void rotate(int[] nums, int k) {
    int n = nums.length;
    k %= n; // k can exceed n; n steps bring the array back
    reverse(nums, 0, n - 1);
    reverse(nums, 0, k - 1);
    reverse(nums, k, n - 1);
}

// Approach 4: follow the cycles. Hold the number in cell start, put it in cell (start + k) % n, pick up the one pushed out,
// and repeat until back at start. There are gcd(n, k) such cycles; stop after n placements.
static void rotateCycles(int[] nums, int k) {
    int n = nums.length;
    k %= n;
    int moved = 0;
    for (int start = 0; moved < n; start++) {
        int cur = start, carry = nums[start];
        do {
            int next = (cur + k) % n;
            int tmp = nums[next];
            nums[next] = carry;
            carry = tmp;
            cur = next;
            moved++;
        } while (cur != start);
    }
}
```

```js
// Approach 1: rotate one step, k times. Each step lifts the last number, shifts the whole array right by one
// and puts that number at the front. O(n · k) time, O(1) extra memory.
function rotateStep(nums, k) {
    const n = nums.length
    k %= n
    for (let s = 0; s < k; s++) {
        const last = nums[n - 1]
        for (let i = n - 1; i > 0; i--) nums[i] = nums[i - 1]
        nums[0] = last
    }
}

// Approach 2: extra array. The number in cell i goes to cell (i + k) % n, then copy back into nums.
// O(n) time, O(n) extra memory.
function rotateCopy(nums, k) {
    const n = nums.length
    const out = new Array(n)
    for (let i = 0; i < n; i++) out[(i + k) % n] = nums[i]
    for (let i = 0; i < n; i++) nums[i] = out[i] // assigning `nums = out` only changes the local variable
}

// Approach 3: three reversals. Reverse the whole array, then the first k numbers, then the other n − k.
// O(n) time, O(1) extra memory.
function reverse(nums, lo, hi) {
    while (lo < hi) {
        ;[nums[lo], nums[hi]] = [nums[hi], nums[lo]]
        lo++
        hi--
    }
}

function rotate(nums, k) {
    const n = nums.length
    k %= n // k can exceed n; n steps bring the array back
    reverse(nums, 0, n - 1)
    reverse(nums, 0, k - 1)
    reverse(nums, k, n - 1)
}

// Approach 4: follow the cycles. Hold the number in cell start, put it in cell (start + k) % n, pick up the one pushed out,
// and repeat until back at start. There are gcd(n, k) such cycles; stop after n placements.
function rotateCycles(nums, k) {
    const n = nums.length
    k %= n
    let moved = 0
    for (let start = 0; moved < n; start++) {
        let cur = start
        let carry = nums[start]
        do {
            const next = (cur + k) % n
            const tmp = nums[next]
            nums[next] = carry
            carry = tmp
            cur = next
            moved++
        } while (cur !== start)
    }
}
```

```php
<?php
// PHP arrays are passed by value: to change the caller's array the parameter must be &$nums.

// Approach 1: rotate one step, k times. Each step lifts the last number, shifts the whole array right by one
// and puts that number at the front. O(n · k) time, O(1) extra memory.
function rotateStep(array &$nums, int $k): void {
    $n = count($nums);
    $k %= $n;
    for ($s = 0; $s < $k; $s++) {
        $last = $nums[$n - 1];
        for ($i = $n - 1; $i > 0; $i--) $nums[$i] = $nums[$i - 1];
        $nums[0] = $last;
    }
}

// Approach 2: extra array. The number in cell i goes to cell (i + k) % n.
// O(n) time, O(n) extra memory.
function rotateCopy(array &$nums, int $k): void {
    $n = count($nums);
    $out = array_fill(0, $n, 0); // create every cell first so the keys stay in order 0..n−1
    foreach ($nums as $i => $v) $out[($i + $k) % $n] = $v;
    $nums = $out; // with &$nums, this assignment changes the caller's array
}

// Approach 3: three reversals. Reverse the whole array, then the first k numbers, then the other n − k.
// O(n) time, O(1) extra memory.
function reverseRange(array &$nums, int $lo, int $hi): void {
    while ($lo < $hi) {
        [$nums[$lo], $nums[$hi]] = [$nums[$hi], $nums[$lo]];
        $lo++;
        $hi--;
    }
}

function rotate(array &$nums, int $k): void {
    $n = count($nums);
    $k %= $n; // k can exceed n; n steps bring the array back
    reverseRange($nums, 0, $n - 1);
    reverseRange($nums, 0, $k - 1);
    reverseRange($nums, $k, $n - 1);
}

// Approach 4: follow the cycles. Hold the number in cell start, put it in cell (start + k) % n, pick up the one pushed out,
// and repeat until back at start. There are gcd(n, k) such cycles; stop after n placements.
function rotateCycles(array &$nums, int $k): void {
    $n = count($nums);
    $k %= $n;
    $moved = 0;
    for ($start = 0; $moved < $n; $start++) {
        $cur = $start;
        $carry = $nums[$start];
        do {
            $next = ($cur + $k) % $n;
            [$nums[$next], $carry] = [$carry, $nums[$next]];
            $cur = $next;
            $moved++;
        } while ($cur !== $start);
    }
}
```

```rust
// Approach 1: rotate one step, k times. Each step lifts the last number, shifts the whole array right by one
// and puts that number at the front. O(n · k) time, O(1) extra memory.
fn rotate_step(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n;
    for _ in 0..k {
        let last = nums[n - 1];
        for i in (1..n).rev() {
            nums[i] = nums[i - 1];
        }
        nums[0] = last;
    }
}

// Approach 2: extra array. The number in cell i goes to cell (i + k) % n, then copy back into nums.
// O(n) time, O(n) extra memory.
fn rotate_copy(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n;
    let mut out = vec![0; n];
    for (i, &v) in nums.iter().enumerate() {
        out[(i + k) % n] = v;
    }
    nums.copy_from_slice(&out);
}

// Approach 3: three reversals. Reverse the whole array, then the first k numbers, then the other n − k.
// O(n) time, O(1) extra memory. The slice's reverse() works in place.
fn rotate(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n; // k can exceed n; n steps bring the array back
    nums.reverse();
    nums[..k].reverse();
    nums[k..].reverse();
}

// Approach 4: follow the cycles. Hold the number in cell start, put it in cell (start + k) % n, pick up the one pushed out,
// and repeat until back at start. There are gcd(n, k) such cycles; stop after n placements.
fn rotate_cycles(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n;
    let mut moved = 0;
    let mut start = 0;
    while moved < n {
        let mut cur = start;
        let mut carry = nums[start];
        loop {
            let next = (cur + k) % n;
            std::mem::swap(&mut nums[next], &mut carry);
            cur = next;
            moved += 1;
            if cur == start {
                break;
            }
        }
        start += 1;
    }
}
```

Each file checks 10 cases. Nine fixed cases cover k = 0, k = n, k larger than n (`[1, 2]` with k = 3, a 9-number array with k = 100000), a one-element array, and two cases with n = 6 and k = 2 or k = 4, where gcd(n, k) = 2 and two cycles are needed. The tenth case generates 500 random arrays with k from 0 to 39 using the same Park-Miller generator in every language, and requires all four approaches to agree. The result in all seven languages:

```text
10/10 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the timings from the section above (one run):

```text
n=10000, k=5000: one step at a time 39.19 ms, three reversals 0.20 ms
n=1000000, k=333333: extra array 14.59 ms
n=1000000, k=333333: three reversals 9.29 ms
n=1000000, k=333333: follow the cycles 14.71 ms
10/10 cases passed
```

## Misconceptions and common traps

- **Forgetting `k %= n`.** With `[1, 2]` and k = 3, the "reverse the first k" step reverses the range `[0, 2]`, and cell 2 does not exist. Python raises `IndexError: list index out of range`. JavaScript quietly swaps with `undefined` and grows the array: I tried it and got `[undefined, 1, 2]`, length 3.
- **Reassigning the variable instead of changing the array.** In JS/TS, Java, Go and Python, `nums = out` only points the local variable at the new array. The caller's array does not change, and the answer is wrong even though the function looks "right". Copy cell by cell, use `System.arraycopy`, `copy(nums, out)`, or `nums[:] = …` in Python.
- **PHP passes arrays by value.** A function taking `array $nums` changes a copy. The parameter must be `array &$nums` to change the caller's array.
- **Following only one cycle.** When gcd(n, k) > 1, one cycle does not cover the array. I tried `[1, 2, 3, 4, 5, 6]` with k = 2: a single cycle from cell 0 gives `[5, 2, 1, 4, 3, 6]`, with the odd cells untouched. Follow all g cycles, or count n placements.
- **Reversing in the wrong order, rotating the wrong way.** Reversing the blocks `[0, k)` and `[k, n)` first and the whole array last rotates left. Check with `[1, 2, 3]` and k = 1: a right rotation must give `[3, 1, 2]`.
- **Python slices and k.** `nums[-k:] + nums[:-k]` is correct for k = 0: `nums[-0:]` is the whole list because −0 equals 0, and `nums[:-0]` is empty. But it needs `k %= n` first. With `[1, 2]` and k = 3, `nums[-3:]` is the whole list and `nums[:-3]` is empty, so the result is `[1, 2]` instead of `[2, 1]`, and no error is raised.
- **Java `System.arraycopy` within one array.** An overlapping copy inside the same array is still correct, because the Java docs guarantee it copies as if through a temporary array. A hand-written `for` loop going left to right is not: it overwrites numbers before reading them. That is why the hand-written one-step rotation runs from the end toward the start.

## Self-check questions

> [!question]- Why do three reversals give exactly a right rotation?
> The array is `A B` with B the last k numbers. Reversing the whole array gives `rev(B) rev(A)`. Reversing the first block (length k) again gives B, reversing the second block again gives A. The result is `B A`, which is the right rotation by k steps.

> [!question]- With n = 12 and k = 8, how many cycles does the cycle approach have, and how long is each?
> gcd(12, 8) = 4, so there are 4 cycles of 12 / 4 = 3 cells each. For example, the cycle from cell 0 is `0 → 8 → 4 → 0`.

> [!question]- How do you rotate **left** by k steps with three reversals?
> Reverse the first k numbers, reverse the other n − k, then reverse the whole array. Or keep the right-rotation code and call it with `n − (k mod n)` steps.

> [!question]- When should you pick the extra array over three reversals?
> When memory is not tight and the reader of the code matters more than a few milliseconds. The extra array reads easily and is hard to get wrong. At n = 10⁶ it was only about 1.5 times slower than three reversals in the run above.

## References

- [LeetCode 189: Rotate Array](https://leetcode.com/problems/rotate-array/)
- [Java SE 21: System.arraycopy](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#arraycopy(java.lang.Object,int,java.lang.Object,int,int)). The part describing source and destination being the same array.
- [Rust std: slice::rotate_right](https://doc.rust-lang.org/std/primitive.slice.html#method.rotate_right)
