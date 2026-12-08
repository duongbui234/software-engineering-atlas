---
title: "Sum of All Subset XOR Totals"
description: "Add up the XOR of every subset: walk the whole choice tree in 2ⁿ steps, or count by bit to get the array's OR times 2ⁿ⁻¹ at once."
date: 2026-12-08
tags: [algorithms, neetcode, backtracking, bit-manipulation]
type: problem
lc: 1863
level: beginner
draft: false
lang: en
sources:
  - https://leetcode.com/problems/sum-of-all-subset-xor-totals/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence
---

> [!tldr] Quick read
> - The problem has to visit **every subset**, so this station's backtracking template applies as is: record at every node, and a child branch starts at `i + 1`. Instead of copying `path` at each node, I carry just one number: the XOR of the subset in hand.
> - Because that XOR is a number passed by value, the "undo the choice" step happens on its own when the function returns. The tree has exactly 2ⁿ nodes, so the time is O(2ⁿ).
> - The bit-counting trick: if bit b is set in at least one element, it is set in the XOR of **exactly half** of the subsets. Summed up, the answer is `(OR of the array) · 2ⁿ⁻¹`, computed in O(n).
> - For `[5, 1, 6]`: the OR is 7, times 4 gives 28, exactly the total of the eight subsets added by hand.

> [!info] Context
> This is LeetCode 1863, at [[en/posts/2026-11-28-neetcode-subsets-combinations|station MISC-01: Backtracking: Subsets and Combinations]] on **the NeetCode Line: Mixed Techniques**. It is the easiest problem on the station: the choice tree is the same as in Subsets, except that recording a list becomes adding a number. You only need loops, recursive functions and XOR on integers.

> [!abstract]- Quick glossary for this post (click to open)
> - **XOR** (`^`) compares bits pairwise: different gives 1, equal gives 0. The XOR of a set is every element XORed in turn; the empty set has XOR 0.
> - **OR** (`|`) compares bits pairwise: one side being 1 is enough to give 1.
> - [[en/concepts/backtracking|Backtracking]] tries a choice, goes on, then removes it to try another choice.
> - A [[en/concepts/choice-tree|choice tree]] is a tree where each node is a partial solution, here a subset.
> - The [[en/concepts/start-index|start index]] is the first index the loop at a node considers, so each subset is generated once.
> - A [[en/concepts/bitmask|bitmask]] uses bit j of an integer to say "is element j taken or not".
> - [[en/concepts/bit-contribution|Bit contribution]] counts each bit separately: ask how many times bit b adds to the total, then add the bits up.
> - **`1 << k`** is 2ᵏ: the number 1 shifted left by k bits.

## Picture it first: a light panel and cards that flip switches

A panel has a few bulbs, and bulb b costs 2ᵇ units of power per hour. Each element of the array is a card; swiping a card flips a fixed set of bulbs (the set bits of that number). I try every way to pick a group of cards, swipe the whole group on a dark panel, and write down the power cost of the bulbs left on. The problem asks for the total over every possible group.

| Everyday life | Concept |
|---|---|
| A card | One element `nums[i]` |
| Bulb b that some card can flip | Bit b set in at least one element, that is, set in the OR of the array |
| Swiping a group of cards on a dark panel | The XOR of a subset |
| Power cost of the bulbs left on | The XOR value of the subset |
| Trying every group of cards | Visiting every node of the choice tree |
| Asking about one bulb alone: lit in how many groups? | [[en/concepts/bit-contribution\|Bit contribution]] |
| A bulb some card can flip is lit in exactly half the groups | That bit adds 2ᵇ · 2ⁿ⁻¹ to the total |

```mermaid
flowchart TB
  A["One bulb b"]
  B["Can any card flip bulb b?"]
  C["no: the bulb is off in<br/>every group, adds 0"]
  D["yes: the bulb is on in exactly<br/>2ⁿ⁻¹ of the 2ⁿ groups"]
  E["adds 2ᵇ · 2ⁿ⁻¹"]
  A --> B
  B -- "no" --> C
  B -- "yes" --> D --> E
```

Whether a bulb ends up on depends only on whether it was flipped an **even or odd** number of times. So the question "total cost over every group" splits into one question per bulb.

## The problem: add up the XOR of every subset

Given an array `nums` of length 1 to 12, each element from 1 to 20. For each subset (the empty one included, and two equal values at different positions still count as different choices), compute the XOR of its elements, then return the sum of those XORs. For example, `[1, 3]` has four subsets with XORs 0, 1, 3 and 2, for a total of 6. [Original problem, LeetCode 1863](https://leetcode.com/problems/sum-of-all-subset-xor-totals/)

The longest array has 2¹² = 4096 subsets. The largest answer is 31 · 2¹¹ = 63,488, which fits any integer type.

I used to think I could XOR the whole array once and multiply by something. But the XOR of all of `[5, 1, 6]` is 2, while the answer is 28 = 7 · 4, and 7 is the **OR**, not the XOR. The difference comes from each subset being chosen independently, as the section below explains.

## How it works

### Approach 1: backtracking with the subsets template

The station's template applies as is: `walk(start, cur)` adds `cur` to the total at **every node**, then tries each `i` from `start` and calls `walk(i + 1, cur ^ nums[i])`. The choice tree of `[5, 1, 6]`, with each node showing its subset and XOR:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  R["{ }: 0"]
  A["{5}: 5"]
  B["{1}: 1"]
  C["{6}: 6"]
  D["{5,1}: 4"]
  E["{5,6}: 3"]
  F["{1,6}: 7"]
  G["{5,1,6}: 2"]
  R --> A
  R --> B
  R --> C
  A --> D
  A --> E
  B --> F
  D --> G
```

Adding the eight nodes: 0 + 5 + 1 + 6 + 4 + 3 + 7 + 2 = 28.

Unlike Subsets, there is no `path` to copy or undo. The partial solution is just **a number**, passed by value, so each call gets its own `cur`. When the function returns, the parent still holds its old `cur`. The undo step comes for free. To write it out explicitly, XOR once more: applying `cur ^= nums[i]` twice restores the original, because `x ^ x = 0`.

The tree has 2ⁿ nodes, each costing O(1) outside the loop, so the time is O(2ⁿ) and the stack is O(n) deep.

### Approach 2: bitmask

Each subset of n elements matches one number `mask` from 0 to 2ⁿ − 1: bit j set means `nums[j]` is taken. Walk every `mask`, XOR the chosen elements, and add. This needs no recursion but costs O(n · 2ⁿ), since each mask reads n bits again. With n ≤ 12 both approaches finish instantly.

### Approach 3: count by bit

Change the question: instead of asking "what is each subset's XOR", ask "in how many subsets is bit b set in the XOR". This is [[en/concepts/bit-contribution|bit contribution]].

Take one bit b. Let m be the number of elements with bit b set.
- If m = 0, no subset has bit b in its XOR. Bit b adds 0.
- If m ≥ 1, a subset's XOR has bit b exactly when the subset takes an **odd** number of those m elements. Of the 2ᵐ ways to choose from that group, exactly half are odd: fix one element of the group, and for each choice of the others, exactly one of "take it" or "leave it" makes the count odd. That gives 2ᵐ⁻¹ odd choices. The n − m elements without bit b are free, for another 2ⁿ⁻ᵐ ways. Altogether 2ᵐ⁻¹ · 2ⁿ⁻ᵐ = **2ⁿ⁻¹** subsets, independent of m.

Bit b is present in at least one element exactly when it is set in the OR of the whole array. So:

```text
answer = Σ (bit b of OR) · 2ᵇ · 2ⁿ⁻¹ = OR · 2ⁿ⁻¹ = OR << (n − 1)
```

For `[5, 1, 6]`: 5 = `101`, 1 = `001`, 6 = `110`, OR = `111` = 7, n = 3, so 7 · 4 = 28. Time O(n), memory O(1).

| Approach | Time | Extra memory |
|---|---|---|
| Backtracking | O(2ⁿ) | O(n) stack |
| Bitmask | O(n · 2ⁿ) | O(1) |
| Count by bit | O(n) | O(1) |

With n ≤ 12, the difference between the three approaches is not visible to the eye. No measurement here is worth printing. The value of approach 3 is the argument: it shows that the total depends only on the array's OR and its length.

## Runnable example

[TypeScript](../code/neetcode-sum-of-all-subset-xor-totals/solution.ts) · [Python](../code/neetcode-sum-of-all-subset-xor-totals/solution.py) · [Go](../code/neetcode-sum-of-all-subset-xor-totals/solution.go) · [Java](../code/neetcode-sum-of-all-subset-xor-totals/solution.java) · [JavaScript](../code/neetcode-sum-of-all-subset-xor-totals/solution.js) · [PHP](../code/neetcode-sum-of-all-subset-xor-totals/solution.php) · [Rust](../code/neetcode-sum-of-all-subset-xor-totals/solution.rs)

```ts
// Approach 1: backtracking with the subsets template. Every node of the choice tree is a subset,
// cur is that subset's XOR, so add cur at every node.
function xorSumBacktrack(nums: number[]): number {
    let total = 0
    function walk(start: number, cur: number): void {
        total += cur // record at every node, the root too (empty set, XOR = 0)
        for (let i = start; i < nums.length; i++) {
            walk(i + 1, cur ^ nums[i]) // cur is a number passed by value, so no undo is needed
        }
    }
    walk(0, 0)
    return total
}

// Approach 2: bitmask. Bit j of mask set means nums[j] is taken.
function xorSumBitmask(nums: number[]): number {
    const n = nums.length
    let total = 0
    for (let mask = 0; mask < 1 << n; mask++) {
        let x = 0
        for (let j = 0; j < n; j++) {
            if (mask & (1 << j)) x ^= nums[j]
        }
        total += x
    }
    return total
}

// Approach 3: count by bit. If bit b appears in the OR of the array, it is set
// in exactly half of the subsets, that is 2^(n-1) of them. Answer = OR · 2^(n-1).
function subsetXORSum(nums: number[]): number {
    let or = 0
    for (const x of nums) or |= x
    return or << (nums.length - 1)
}
```

```python
# Approach 1: backtracking with the subsets template. Every node of the choice tree is a subset,
# cur is that subset's XOR, so add cur at every node.
def xor_sum_backtrack(nums: list[int]) -> int:
    total = 0

    def walk(start: int, cur: int) -> None:
        nonlocal total  # without this line, total += cur raises UnboundLocalError
        total += cur  # record at every node, the root too (empty set, XOR = 0)
        for i in range(start, len(nums)):
            walk(i + 1, cur ^ nums[i])  # cur is a number passed by value, so no undo is needed

    walk(0, 0)
    return total


# Approach 2: bitmask. Bit j of mask set means nums[j] is taken.
def xor_sum_bitmask(nums: list[int]) -> int:
    n = len(nums)
    total = 0
    for mask in range(1 << n):
        x = 0
        for j in range(n):
            if mask & (1 << j):
                x ^= nums[j]
        total += x
    return total


# Approach 3: count by bit. If bit b appears in the OR of the array, it is set
# in exactly half of the subsets, that is 2^(n-1) of them. Answer = OR · 2^(n-1).
def subset_xor_sum(nums: list[int]) -> int:
    acc = 0
    for x in nums:
        acc |= x
    return acc << (len(nums) - 1)
```

```go
// Approach 1: backtracking with the subsets template. Every node of the choice tree is a subset,
// cur is that subset's XOR, so add cur at every node.
func xorSumBacktrack(nums []int) int {
	total := 0
	var walk func(start, cur int)
	walk = func(start, cur int) { // declare first so the function can call itself
		total += cur // record at every node, the root too (empty set, XOR = 0)
		for i := start; i < len(nums); i++ {
			walk(i+1, cur^nums[i]) // cur is a number passed by value, so no undo is needed
		}
	}
	walk(0, 0)
	return total
}

// Approach 2: bitmask. Bit j of mask set means nums[j] is taken.
func xorSumBitmask(nums []int) int {
	n := len(nums)
	total := 0
	for mask := 0; mask < 1<<n; mask++ {
		x := 0
		for j := 0; j < n; j++ {
			if mask&(1<<j) != 0 {
				x ^= nums[j]
			}
		}
		total += x
	}
	return total
}

// Approach 3: count by bit. If bit b appears in the OR of the array, it is set
// in exactly half of the subsets, that is 2^(n-1) of them. Answer = OR · 2^(n-1).
func subsetXORSum(nums []int) int {
	or := 0
	for _, x := range nums {
		or |= x
	}
	return or << (len(nums) - 1)
}
```

```java
// Approach 1: backtracking with the subsets template. Every node of the choice tree is a subset,
// cur is that subset's XOR, so add cur at every node.
static int xorSumBacktrack(int[] nums) {
    return walk(nums, 0, 0);
}

// Return the XOR total of this node and all its descendants, so no shared variable is needed.
static int walk(int[] nums, int start, int cur) {
    int total = cur; // record at every node, the root too (empty set, XOR = 0)
    for (int i = start; i < nums.length; i++) {
        total += walk(nums, i + 1, cur ^ nums[i]); // cur is a number passed by value, so no undo is needed
    }
    return total;
}

// Approach 2: bitmask. Bit j of mask set means nums[j] is taken.
static int xorSumBitmask(int[] nums) {
    int n = nums.length, total = 0;
    for (int mask = 0; mask < 1 << n; mask++) {
        int x = 0;
        for (int j = 0; j < n; j++) {
            if ((mask & (1 << j)) != 0) x ^= nums[j];
        }
        total += x;
    }
    return total;
}

// Approach 3: count by bit. If bit b appears in the OR of the array, it is set
// in exactly half of the subsets, that is 2^(n-1) of them. Answer = OR · 2^(n-1).
static int subsetXORSum(int[] nums) {
    int or = 0;
    for (int x : nums) or |= x;
    return or << (nums.length - 1);
}
```

```js
// Approach 1: backtracking with the subsets template. Every node of the choice tree is a subset,
// cur is that subset's XOR, so add cur at every node.
function xorSumBacktrack(nums) {
    let total = 0
    function walk(start, cur) {
        total += cur // record at every node, the root too (empty set, XOR = 0)
        for (let i = start; i < nums.length; i++) {
            walk(i + 1, cur ^ nums[i]) // cur is a number passed by value, so no undo is needed
        }
    }
    walk(0, 0)
    return total
}

// Approach 2: bitmask. Bit j of mask set means nums[j] is taken.
function xorSumBitmask(nums) {
    const n = nums.length
    let total = 0
    for (let mask = 0; mask < 1 << n; mask++) {
        let x = 0
        for (let j = 0; j < n; j++) {
            if (mask & (1 << j)) x ^= nums[j]
        }
        total += x
    }
    return total
}

// Approach 3: count by bit. If bit b appears in the OR of the array, it is set
// in exactly half of the subsets, that is 2^(n-1) of them. Answer = OR · 2^(n-1).
function subsetXORSum(nums) {
    let or = 0
    for (const x of nums) or |= x
    return or << (nums.length - 1)
}
```

```php
<?php
// Approach 1: backtracking with the subsets template. Every node of the choice tree is a subset,
// $cur is that subset's XOR, so add $cur at every node.
function xorSumBacktrack(array $nums): int {
    $total = 0;
    $walk = function (int $start, int $cur) use (&$walk, &$total, $nums): void {
        $total += $cur; // record at every node, the root too (empty set, XOR = 0)
        for ($i = $start; $i < count($nums); $i++) {
            $walk($i + 1, $cur ^ $nums[$i]); // $cur is a number passed by value, so no undo is needed
        }
    };
    $walk(0, 0);
    return $total;
}

// Approach 2: bitmask. Bit j of mask set means nums[j] is taken.
function xorSumBitmask(array $nums): int {
    $n = count($nums);
    $total = 0;
    for ($mask = 0; $mask < (1 << $n); $mask++) {
        $x = 0;
        for ($j = 0; $j < $n; $j++) {
            if ($mask & (1 << $j)) $x ^= $nums[$j];
        }
        $total += $x;
    }
    return $total;
}

// Approach 3: count by bit. If bit b appears in the OR of the array, it is set
// in exactly half of the subsets, that is 2^(n-1) of them. Answer = OR · 2^(n-1).
function subsetXORSum(array $nums): int {
    $or = 0;
    foreach ($nums as $x) $or |= $x;
    return $or << (count($nums) - 1);
}
```

```rust
// Approach 1: backtracking with the subsets template. Every node of the choice tree is a subset,
// cur is that subset's XOR, so add cur at every node.
fn xor_sum_backtrack(nums: &[i32]) -> i32 {
    // A Rust closure cannot call itself, so use a nested function.
    fn walk(nums: &[i32], start: usize, cur: i32) -> i32 {
        let mut total = cur; // record at every node, the root too (empty set, XOR = 0)
        for i in start..nums.len() {
            total += walk(nums, i + 1, cur ^ nums[i]); // cur is a number passed by value, so no undo is needed
        }
        total
    }
    walk(nums, 0, 0)
}

// Approach 2: bitmask. Bit j of mask set means nums[j] is taken.
fn xor_sum_bitmask(nums: &[i32]) -> i32 {
    let n = nums.len();
    let mut total = 0;
    for mask in 0u32..(1 << n) {
        let mut x = 0;
        for j in 0..n {
            if mask & (1 << j) != 0 {
                x ^= nums[j];
            }
        }
        total += x;
    }
    total
}

// Approach 3: count by bit. If bit b appears in the OR of the array, it is set
// in exactly half of the subsets, that is 2^(n-1) of them. Answer = OR · 2^(n-1).
fn subset_xor_sum(nums: &[i32]) -> i32 {
    let or = nums.iter().fold(0, |acc, &x| acc | x);
    or << (nums.len() - 1)
}
```

Each file checks 7 cases. Six fixed cases cover `[1, 3]`, `[5, 1, 6]`, `[3, 4, 5, 6, 7, 8]`, a single element, all zeros, and twelve 20s (the problem's largest input). The seventh requires the three approaches to agree on 12 prebuilt arrays of length 1 to 12. The result in all seven languages:

```text
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **XOR the whole array, then multiply.** The XOR of `[5, 1, 6]` is 2, which gives 8, not 28. What matters is which bits are **present** in the array (OR), not which bits appear an odd number of times (XOR).
- **Forgetting the empty set or skipping the root.** The empty set adds 0, so it does not change the total, but wrongly skipping the whole first level (recording only when `start > 0`, say) loses the one-element subsets.
- **Recording at leaves instead of every node.** In a tree built with the [[en/concepts/start-index|start index]], every node is a subset. Recording only at nodes with no children misses `{5}`, `{5, 1}` and many others.
- **Merging subsets with repeated values.** The problem counts every choice by position. `[1, 1]` has four subsets with XORs 0, 1, 1, 0, totaling 2, which equals 1 · 2¹. Do not apply duplicate skipping as in Subsets II.
- **Python without `nonlocal`.** In a nested function, `total += cur` makes `total` a local variable, and the first read raises `UnboundLocalError`. The Python version declares `nonlocal total`.
- **A PHP closure that does not capture by reference.** `use ($total)` copies the value when the closure is created, so the outer total stays 0. It needs `use (&$total, &$walk)`; `$walk` must also be by reference for the closure to call itself.
- **A recursive Go closure.** `walk := func(...) { walk(...) }` does not compile, because `walk` does not exist yet when the right-hand side is read. Declare `var walk func(start, cur int)` first, then assign.
- **A Java lambda cannot modify an outer local variable.** A captured variable must be "effectively final". The Java version has `walk` return the total of its whole branch instead of adding into a shared variable.
- **A Rust closure cannot call itself.** The Rust version uses a nested `fn` and passes `nums` in.
- **Precedence of `&` in JavaScript and Java.** `mask & 1 << j !== 0` is read as `mask & ((1 << j) !== 0)`, because comparison binds tighter than `&`. JavaScript gives a wrong result silently; Java reports a type error. Always add parentheses: `(mask & (1 << j)) !== 0`. In Go, `&` binds tighter than `!=`, so this trap does not arise.
- **`<<` in JavaScript truncates to 32-bit signed.** Here the OR is at most 31 and n ≤ 12, so it is safe, but `1 << 31` is already negative. If the problem allowed longer arrays, use `OR * 2 ** (n - 1)` or `BigInt`.

## Self-check questions

> [!question]- Why does the backtracking here need no undo step?
> The partial solution is a number `cur`, passed by value. Each child call receives `cur ^ nums[i]` as its own copy, and the parent's `cur` is not changed. Subsets needs an undo because the whole tree shares one `path` list.

> [!question]- What is the answer for `[2, 2, 2]`? Compute it with the formula, then check by hand.
> The OR is 2 and n = 3, so 2 · 4 = 8. By hand: subsets that take an odd number of elements have XOR 2, and there are 3 + 1 = 4 of them (three single-element subsets and the full set), for a total of 8.

> [!question]- Why does the number of subsets with bit b in the XOR not depend on m, the number of elements with bit b?
> Among the m elements with bit b, exactly half of the choices take an odd number of them (for m ≥ 1). The other elements are chosen freely. The product is 2ᵐ⁻¹ · 2ⁿ⁻ᵐ = 2ⁿ⁻¹, and m cancels out.

> [!question]- If the problem changed XOR to OR, could the total OR over all subsets still be computed with a short formula?
> Yes, also by counting per bit. Bit b is set in a subset's OR when the subset takes at least one of the m elements with bit b, so there are 2ⁿ − 2ⁿ⁻ᵐ such subsets. This time the count depends on m, so m must be counted for each bit.

## References

- [LeetCode 1863, Sum of All Subset XOR Totals](https://leetcode.com/problems/sum-of-all-subset-xor-totals/)
- [Jeff Erickson, Algorithms, chapter 2: Backtracking](https://jeffe.cs.illinois.edu/teaching/algorithms/book/02-backtracking.pdf)
- [MDN, operator precedence in JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence)
