---
title: "4Sum: fix two anchors and widen before adding"
description: "Find distinct quadruplets with two pointers, skip duplicates in sorted order, and avoid integer overflow."
date: 2026-12-02
tags: [algorithms, neetcode, two-pointers]
type: problem
lc: 18
level: intermediate
draft: false
lang: en
sources:
  - https://leetcode.com/problems/4sum/
  - https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2
  - https://www.php.net/manual/en/language.types.integer.php
---

> [!tldr] Quick read
> - Sort the input, fix two positions `i < j`, and use two pointers for the remaining range.
> - If the sum is too small, advance the left pointer. If it is too large, move the right pointer back. Sorted order lets each step eliminate a row of candidates.
> - Skip duplicate anchors within the corresponding loop. Once you record a match, move both pointers past duplicate values.
> - Four numbers can sum to four billion. Java, Go, and Rust widen to 64 bits before the first addition.

> [!info] Context
> This is LeetCode 18 at [[en/posts/2026-11-23-neetcode-two-pointers|station ARR-04: Two Pointers]] on **the NeetCode line: Arrays and Strings**. I reuse the [[en/concepts/k-sum-reduction|k-Sum reduction]] from [[en/problems/3sum|3Sum]]. You only need sorted arrays and integer addition.

> [!abstract]- Quick glossary for this post (click to open)
> - A **quadruplet** uses four distinct indices. Their values may repeat when the array contains enough copies.
> - An **anchor** is a temporarily fixed element that reduces the number of remaining elements to find.
> - **Overflow** occurs when a result lies outside the range of the type used for the calculation.

## Picture it first: select four vouchers

I arrange vouchers from smallest value to largest. After fixing two, I try the ends of the remaining row. If their total is too low, I swap the lowest voucher for the next one in line. Once the total matches, I move both vouchers and skip copies of the same values.

| Everyday life | Concept |
|---|---|
| Hold two vouchers fixed | [[en/concepts/k-sum-reduction\|Reduce 4Sum to 2Sum]] |
| Swap the voucher at either end | Two pointers |
| Pass identical copies after recording a match | [[en/concepts/duplicate-skipping\|Duplicate skipping]] |

```mermaid
flowchart TB
  A["Sort values"] --> B["Fix two anchors"]
  B --> C["Compare with target"]
  C --> D["Mismatch<br/>Move one end"]
  C --> E["Match<br/>Record and skip copies"]
```

## The problem: find every distinct quadruplet

There are 1 to 200 elements, with each value and `target` in `−10⁹..10⁹`. Return every value quadruplet whose sum equals the target and whose elements come from four distinct indices. Report each value quadruplet once even if there are several ways to select it. With `[3,0,1,-1,2,-2]` and target 2, the three answers are `[-2,-1,2,3]`, `[-2,0,1,3]`, and `[-1,0,1,2]`. [LeetCode 18](https://leetcode.com/problems/4sum/)

## How it works

### Brute force gives a reference answer

Choose four increasing indices and check each sum. Sorting the input makes every quadruplet nondecreasing, so a value key can combine duplicates. This takes O(n⁴) time and O(n + u) space to retain the sorted copy and u distinct quadruplets in a set or map.

### Fix two anchors and find a pair

For each pair of anchors, set `lo = j + 1` and `hi = n - 1`. If the sum is below the target, every position to the left of `hi` with the current `lo` is also too small. Drop `lo` and move right. If the sum is above the target, every position from `lo` onward with the current `hi` is also too large. Move `hi` left.

On a match, the two endpoint values are determined. Keeping the same left value requires the right value you just found, so duplicate copies only repeat that quadruplet. Move both ends inward, then skip duplicate values. Skip duplicate `i` anchors in the outer loop. For `j`, compare with the previous value only when `j > i+1`. A copy right after the first anchor can be required.

After sorting, O(n²) anchor pairs each take O(n) pointer steps, for O(n³) time. The anchor and pointer variables take O(1) space. The versions here also retain an O(n) copy to preserve the caller's input, plus the library's sorting workspace and the result.

I counted comparisons on the integers from −50 through 49 with target 47. Brute force checked 3,921,225 index quadruplets and the pointer scan checked 138,653 sums. They returned the same 19,136 value quadruplets. The counts cover only sum comparisons in the loops and exclude sorting and allocation.

## Runnable example

The seven cases check duplicate values, too few elements, valid cancellation of extreme values, and overflow in both directions. For four copies of `1,000,000,000`, the result for target `−294,967,296` is empty. Java `int` addition would wrap 4,000,000,000 to exactly that incorrect value.

```typescript
import assert from "node:assert/strict";

type Quad = [number, number, number, number];

function brute(nums: number[], target: number): Quad[] {
  const a = [...nums].sort((x, y) => x - y);
  const distinct = new Map<string, Quad>();
  for (let i = 0; i < a.length - 3; i++) {
    for (let j = i + 1; j < a.length - 2; j++) {
      for (let lo = j + 1; lo < a.length - 1; lo++) {
        for (let hi = lo + 1; hi < a.length; hi++) {
          const q: Quad = [a[i], a[j], a[lo], a[hi]];
          if (q[0] + q[1] + q[2] + q[3] === target) distinct.set(q.join(","), q);
        }
      }
    }
  }
  return [...distinct.values()];
}

function fourSum(nums: number[], target: number): Quad[] {
  const a = [...nums].sort((x, y) => x - y);
  const out: Quad[] = [];
  for (let i = 0; i < a.length - 3; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;
    for (let j = i + 1; j < a.length - 2; j++) {
      if (j > i + 1 && a[j] === a[j - 1]) continue;
      let lo = j + 1;
      let hi = a.length - 1;
      while (lo < hi) {
        const sum = a[i] + a[j] + a[lo] + a[hi];
        if (sum < target) lo++;
        else if (sum > target) hi--;
        else {
          out.push([a[i], a[j], a[lo], a[hi]]);
          lo++;
          hi--;
          while (lo < hi && a[lo] === a[lo - 1]) lo++;
          while (lo < hi && a[hi] === a[hi + 1]) hi--;
        }
      }
    }
  }
  return out;
}

const tests: [number[], number, Quad[]][] = [
        [[3, 0, 1, -1, 2, -2], 2, [[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]]],
        [[1, 1, 1, 1, 1], 4, [[1, 1, 1, 1]]],
        [[1, 2, 3], 6, []],
        [[1000000000, 1000000000, 1000000000, 1000000000], -294967296, []],
        [[-1000000000, -1000000000, -1000000000, -1000000000], 294967296, []],
        [[-1000000000, 1000000000, -1000000000, 1000000000], 0, [[-1000000000, -1000000000, 1000000000, 1000000000]]],
        [[1, 1, 2, 2, 3, 3], 8, [[1, 1, 3, 3], [1, 2, 2, 3]]],
    ];
const canonical = (rows: Quad[]) => rows.map(q => q.join(",")).sort();
for (const [nums, target, expected] of tests) {
  assert.deepEqual(canonical(brute(nums, target)), canonical(expected));
  assert.deepEqual(canonical(fourSum(nums, target)), canonical(expected));
}
console.log(`${tests.length}/${tests.length} ca đúng`);
```
```python
from itertools import combinations


def brute(nums, target):
    return {q for q in combinations(sorted(nums), 4) if sum(q) == target}


def four_sum(nums, target):
    a = sorted(nums)
    out = []
    for i in range(len(a) - 3):
        if i > 0 and a[i] == a[i - 1]:
            continue
        for j in range(i + 1, len(a) - 2):
            if j > i + 1 and a[j] == a[j - 1]:
                continue
            lo, hi = j + 1, len(a) - 1
            while lo < hi:
                total = a[i] + a[j] + a[lo] + a[hi]
                if total < target:
                    lo += 1
                elif total > target:
                    hi -= 1
                else:
                    out.append((a[i], a[j], a[lo], a[hi]))
                    lo += 1
                    hi -= 1
                    while lo < hi and a[lo] == a[lo - 1]:
                        lo += 1
                    while lo < hi and a[hi] == a[hi + 1]:
                        hi -= 1
    return out


if __name__ == "__main__":
    tests = [
        [[3, 0, 1, -1, 2, -2], 2, [[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]]],
        [[1, 1, 1, 1, 1], 4, [[1, 1, 1, 1]]],
        [[1, 2, 3], 6, []],
        [[1000000000, 1000000000, 1000000000, 1000000000], -294967296, []],
        [[-1000000000, -1000000000, -1000000000, -1000000000], 294967296, []],
        [[-1000000000, 1000000000, -1000000000, 1000000000], 0, [[-1000000000, -1000000000, 1000000000, 1000000000]]],
        [[1, 1, 2, 2, 3, 3], 8, [[1, 1, 3, 3], [1, 2, 2, 3]]],
    ]
    for nums, target, expected in tests:
        expected = sorted(map(tuple, expected))
        assert sorted(brute(nums, target)) == expected
        assert sorted(four_sum(nums, target)) == expected
    print(f"{len(tests)}/{len(tests)} ca đúng")
```
```go
package main

import (
	"fmt"
	"slices"
)

func brute(nums []int, target int) [][4]int {
	a := slices.Clone(nums)
	slices.Sort(a)
	distinct := make(map[[4]int]struct{})
	for i := 0; i < len(a)-3; i++ {
		for j := i + 1; j < len(a)-2; j++ {
			for lo := j + 1; lo < len(a)-1; lo++ {
				for hi := lo + 1; hi < len(a); hi++ {
					sum := int64(a[i]) + int64(a[j]) + int64(a[lo]) + int64(a[hi])
					if sum == int64(target) {
						distinct[[4]int{a[i], a[j], a[lo], a[hi]}] = struct{}{}
					}
				}
			}
		}
	}
	out := make([][4]int, 0, len(distinct))
	for q := range distinct {
		out = append(out, q)
	}
	return out
}

func fourSum(nums []int, target int) [][4]int {
	a := slices.Clone(nums)
	slices.Sort(a)
	out := make([][4]int, 0)
	for i := 0; i < len(a)-3; i++ {
		if i > 0 && a[i] == a[i-1] {
			continue
		}
		for j := i + 1; j < len(a)-2; j++ {
			if j > i+1 && a[j] == a[j-1] {
				continue
			}
			lo, hi := j+1, len(a)-1
			for lo < hi {
				sum := int64(a[i]) + int64(a[j]) + int64(a[lo]) + int64(a[hi])
				if sum < int64(target) {
					lo++
				} else if sum > int64(target) {
					hi--
				} else {
					out = append(out, [4]int{a[i], a[j], a[lo], a[hi]})
					lo++
					hi--
					for lo < hi && a[lo] == a[lo-1] {
						lo++
					}
					for lo < hi && a[hi] == a[hi+1] {
						hi--
					}
				}
			}
		}
	}
	return out
}

func same(got, expected [][4]int) bool {
	if len(got) != len(expected) {
		return false
	}
	seen := make(map[[4]int]bool, len(got))
	for _, q := range got {
		seen[q] = true
	}
	for _, q := range expected {
		if !seen[q] {
			return false
		}
	}
	return true
}

func main() {
	tests := []struct {
		nums     []int
		target   int
		expected [][4]int
	}{
		{[]int{3, 0, 1, -1, 2, -2}, 2, [][4]int{{-2, -1, 2, 3}, {-2, 0, 1, 3}, {-1, 0, 1, 2}}},
		{[]int{1, 1, 1, 1, 1}, 4, [][4]int{{1, 1, 1, 1}}},
		{[]int{1, 2, 3}, 6, [][4]int{}},
		{[]int{1000000000, 1000000000, 1000000000, 1000000000}, -294967296, [][4]int{}},
		{[]int{-1000000000, -1000000000, -1000000000, -1000000000}, 294967296, [][4]int{}},
		{[]int{-1000000000, 1000000000, -1000000000, 1000000000}, 0, [][4]int{{-1000000000, -1000000000, 1000000000, 1000000000}}},
		{[]int{1, 1, 2, 2, 3, 3}, 8, [][4]int{{1, 1, 3, 3}, {1, 2, 2, 3}}},
	}
	for _, t := range tests {
		if !same(brute(t.nums, t.target), t.expected) || !same(fourSum(t.nums, t.target), t.expected) {
			panic(fmt.Sprintf("failed: %v", t))
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(tests), len(tests))
}
```
```java
import java.util.*;

class Quadruplets {
    static List<List<Integer>> brute(int[] nums, int target) {
        int[] a = nums.clone();
        Arrays.sort(a);
        var distinct = new HashSet<List<Integer>>();
        for (int i = 0; i < a.length - 3; i++)
            for (int j = i + 1; j < a.length - 2; j++)
                for (int lo = j + 1; lo < a.length - 1; lo++)
                    for (int hi = lo + 1; hi < a.length; hi++)
                        if ((long) a[i] + a[j] + a[lo] + a[hi] == target)
                            distinct.add(List.of(a[i], a[j], a[lo], a[hi]));
        return new ArrayList<>(distinct);
    }

    static List<List<Integer>> fourSum(int[] nums, int target) {
        int[] a = nums.clone();
        Arrays.sort(a);
        var out = new ArrayList<List<Integer>>();
        for (int i = 0; i < a.length - 3; i++) {
            if (i > 0 && a[i] == a[i - 1]) continue;
            for (int j = i + 1; j < a.length - 2; j++) {
                if (j > i + 1 && a[j] == a[j - 1]) continue;
                int lo = j + 1, hi = a.length - 1;
                while (lo < hi) {
                    long sum = (long) a[i] + a[j] + a[lo] + a[hi];
                    if (sum < target) lo++;
                    else if (sum > target) hi--;
                    else {
                        out.add(List.of(a[i], a[j], a[lo], a[hi]));
                        lo++;
                        hi--;
                        while (lo < hi && a[lo] == a[lo - 1]) lo++;
                        while (lo < hi && a[hi] == a[hi + 1]) hi--;
                    }
                }
            }
        }
        return out;
    }

    record Test(int[] nums, int target, List<List<Integer>> expected) {}

    static boolean same(List<List<Integer>> got, List<List<Integer>> expected) {
        return got.size() == expected.size() && new HashSet<>(got).containsAll(expected);
    }

    public static void main(String[] args) {
        Test[] tests = {
            new Test(new int[]{3, 0, 1, -1, 2, -2}, 2, List.of(List.of(-2, -1, 2, 3), List.of(-2, 0, 1, 3), List.of(-1, 0, 1, 2))),
            new Test(new int[]{1, 1, 1, 1, 1}, 4, List.of(List.of(1, 1, 1, 1))),
            new Test(new int[]{1, 2, 3}, 6, List.of()),
            new Test(new int[]{1000000000, 1000000000, 1000000000, 1000000000}, -294967296, List.of()),
            new Test(new int[]{-1000000000, -1000000000, -1000000000, -1000000000}, 294967296, List.of()),
            new Test(new int[]{-1000000000, 1000000000, -1000000000, 1000000000}, 0, List.of(List.of(-1000000000, -1000000000, 1000000000, 1000000000))),
            new Test(new int[]{1, 1, 2, 2, 3, 3}, 8, List.of(List.of(1, 1, 3, 3), List.of(1, 2, 2, 3))),
        };
        for (Test t : tests) {
            if (!same(brute(t.nums(), t.target()), t.expected()) ||
                !same(fourSum(t.nums(), t.target()), t.expected())) throw new AssertionError();
        }
        System.out.printf("%d/%d ca đúng%n", tests.length, tests.length);
    }
}
```
```javascript
import assert from "node:assert/strict";


function brute(nums, target) {
  const a = [...nums].sort((x, y) => x - y);
  const distinct = new Map();
  for (let i = 0; i < a.length - 3; i++) {
    for (let j = i + 1; j < a.length - 2; j++) {
      for (let lo = j + 1; lo < a.length - 1; lo++) {
        for (let hi = lo + 1; hi < a.length; hi++) {
          const q = [a[i], a[j], a[lo], a[hi]];
          if (q[0] + q[1] + q[2] + q[3] === target) distinct.set(q.join(","), q);
        }
      }
    }
  }
  return [...distinct.values()];
}

function fourSum(nums, target) {
  const a = [...nums].sort((x, y) => x - y);
  const out = [];
  for (let i = 0; i < a.length - 3; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;
    for (let j = i + 1; j < a.length - 2; j++) {
      if (j > i + 1 && a[j] === a[j - 1]) continue;
      let lo = j + 1;
      let hi = a.length - 1;
      while (lo < hi) {
        const sum = a[i] + a[j] + a[lo] + a[hi];
        if (sum < target) lo++;
        else if (sum > target) hi--;
        else {
          out.push([a[i], a[j], a[lo], a[hi]]);
          lo++;
          hi--;
          while (lo < hi && a[lo] === a[lo - 1]) lo++;
          while (lo < hi && a[hi] === a[hi + 1]) hi--;
        }
      }
    }
  }
  return out;
}

const tests = [
        [[3, 0, 1, -1, 2, -2], 2, [[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]]],
        [[1, 1, 1, 1, 1], 4, [[1, 1, 1, 1]]],
        [[1, 2, 3], 6, []],
        [[1000000000, 1000000000, 1000000000, 1000000000], -294967296, []],
        [[-1000000000, -1000000000, -1000000000, -1000000000], 294967296, []],
        [[-1000000000, 1000000000, -1000000000, 1000000000], 0, [[-1000000000, -1000000000, 1000000000, 1000000000]]],
        [[1, 1, 2, 2, 3, 3], 8, [[1, 1, 3, 3], [1, 2, 2, 3]]],
    ];
const canonical = (rows) => rows.map(q => q.join(",")).sort();
for (const [nums, target, expected] of tests) {
  assert.deepEqual(canonical(brute(nums, target)), canonical(expected));
  assert.deepEqual(canonical(fourSum(nums, target)), canonical(expected));
}
console.log(`${tests.length}/${tests.length} ca đúng`);
```
```php
<?php

function brute(array $a, int $target): array {
    sort($a, SORT_NUMERIC);
    $n = count($a);
    $distinct = [];
    for ($i = 0; $i < $n - 3; $i++) {
        for ($j = $i + 1; $j < $n - 2; $j++) {
            for ($lo = $j + 1; $lo < $n - 1; $lo++) {
                for ($hi = $lo + 1; $hi < $n; $hi++) {
                    $q = [$a[$i], $a[$j], $a[$lo], $a[$hi]];
                    if (array_sum($q) === $target) $distinct[implode(',', $q)] = $q;
                }
            }
        }
    }
    return array_values($distinct);
}

function fourSum(array $a, int $target): array {
    sort($a, SORT_NUMERIC);
    $n = count($a);
    $out = [];
    for ($i = 0; $i < $n - 3; $i++) {
        if ($i > 0 && $a[$i] === $a[$i - 1]) continue;
        for ($j = $i + 1; $j < $n - 2; $j++) {
            if ($j > $i + 1 && $a[$j] === $a[$j - 1]) continue;
            $lo = $j + 1;
            $hi = $n - 1;
            while ($lo < $hi) {
                $sum = $a[$i] + $a[$j] + $a[$lo] + $a[$hi];
                if ($sum < $target) $lo++;
                elseif ($sum > $target) $hi--;
                else {
                    $out[] = [$a[$i], $a[$j], $a[$lo], $a[$hi]];
                    $lo++;
                    $hi--;
                    while ($lo < $hi && $a[$lo] === $a[$lo - 1]) $lo++;
                    while ($lo < $hi && $a[$hi] === $a[$hi + 1]) $hi--;
                }
            }
        }
    }
    return $out;
}

if (PHP_INT_SIZE < 8) throw new RuntimeException("Run this example with 64-bit PHP.");
$tests = [
        [[3, 0, 1, -1, 2, -2], 2, [[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]]],
        [[1, 1, 1, 1, 1], 4, [[1, 1, 1, 1]]],
        [[1, 2, 3], 6, []],
        [[1000000000, 1000000000, 1000000000, 1000000000], -294967296, []],
        [[-1000000000, -1000000000, -1000000000, -1000000000], 294967296, []],
        [[-1000000000, 1000000000, -1000000000, 1000000000], 0, [[-1000000000, -1000000000, 1000000000, 1000000000]]],
        [[1, 1, 2, 2, 3, 3], 8, [[1, 1, 3, 3], [1, 2, 2, 3]]],
    ];
foreach ($tests as [$nums, $target, $expected]) {
    $first = brute($nums, $target);
    $second = fourSum($nums, $target);
    sort($first);
    sort($second);
    sort($expected);
    if ($first !== $expected || $second !== $expected) throw new RuntimeException("failed");
}
printf("%d/%d ca đúng\n", count($tests), count($tests));
```
```rust
use std::collections::HashSet;

fn sum(a: &[i32], i: usize, j: usize, lo: usize, hi: usize) -> i64 {
    i64::from(a[i]) + i64::from(a[j]) + i64::from(a[lo]) + i64::from(a[hi])
}

fn brute(nums: &[i32], target: i32) -> Vec<[i32; 4]> {
    let mut a = nums.to_vec();
    a.sort_unstable();
    let mut distinct = HashSet::new();
    for i in 0..a.len() {
        for j in i + 1..a.len() {
            for lo in j + 1..a.len() {
                for hi in lo + 1..a.len() {
                    if sum(&a, i, j, lo, hi) == i64::from(target) {
                        distinct.insert([a[i], a[j], a[lo], a[hi]]);
                    }
                }
            }
        }
    }
    distinct.into_iter().collect()
}

fn four_sum(nums: &[i32], target: i32) -> Vec<[i32; 4]> {
    let mut a = nums.to_vec();
    a.sort_unstable();
    let mut out = Vec::new();
    for i in 0..a.len().saturating_sub(3) {
        if i > 0 && a[i] == a[i - 1] {
            continue;
        }
        for j in i + 1..a.len().saturating_sub(2) {
            if j > i + 1 && a[j] == a[j - 1] {
                continue;
            }
            let (mut lo, mut hi) = (j + 1, a.len() - 1);
            while lo < hi {
                let total = sum(&a, i, j, lo, hi);
                if total < i64::from(target) {
                    lo += 1;
                } else if total > i64::from(target) {
                    hi -= 1;
                } else {
                    out.push([a[i], a[j], a[lo], a[hi]]);
                    lo += 1;
                    hi -= 1;
                    while lo < hi && a[lo] == a[lo - 1] {
                        lo += 1;
                    }
                    while lo < hi && a[hi] == a[hi + 1] {
                        hi -= 1;
                    }
                }
            }
        }
    }
    out
}

fn main() {
    let tests: [(&[i32], i32, &[[i32; 4]]); 7] = [
        (
            &[3, 0, 1, -1, 2, -2],
            2,
            &[[-2, -1, 2, 3], [-2, 0, 1, 3], [-1, 0, 1, 2]],
        ),
        (&[1, 1, 1, 1, 1], 4, &[[1, 1, 1, 1]]),
        (&[1, 2, 3], 6, &[]),
        (
            &[1000000000, 1000000000, 1000000000, 1000000000],
            -294967296,
            &[],
        ),
        (
            &[-1000000000, -1000000000, -1000000000, -1000000000],
            294967296,
            &[],
        ),
        (
            &[-1000000000, 1000000000, -1000000000, 1000000000],
            0,
            &[[-1000000000, -1000000000, 1000000000, 1000000000]],
        ),
        (&[1, 1, 2, 2, 3, 3], 8, &[[1, 1, 3, 3], [1, 2, 2, 3]]),
    ];
    for (nums, target, expected) in tests {
        let mut first = brute(nums, target);
        let mut second = four_sum(nums, target);
        let mut expected = expected.to_vec();
        first.sort_unstable();
        second.sort_unstable();
        expected.sort_unstable();
        assert_eq!(first, expected);
        assert_eq!(second, expected);
    }
    println!("{0}/{0} ca đúng", tests.len());
}
```

[TypeScript](../code/neetcode-4sum/quadruplets.ts) · [Python](../code/neetcode-4sum/quadruplets.py) · [Go](../code/neetcode-4sum/quadruplets.go) · [Java](../code/neetcode-4sum/quadruplets.java) · [JavaScript](../code/neetcode-4sum/quadruplets.js) · [PHP](../code/neetcode-4sum/quadruplets.php) · [Rust](../code/neetcode-4sum/quadruplets.rs)

```text
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- In Java, use `(long) a[i] + a[j] + a[lo] + a[hi]`. Assigning an all-`int` addition to a `long` variable still widens the result after overflow.
- Go uses `int64` and Rust uses `i64`. The PHP runner checks for a 64-bit platform because the range of `int` depends on the platform. JavaScript and TypeScript Number represent these sums exactly and use a numeric sort comparator.
- Skipping a duplicate `j` at `j=i+1` eliminates valid pairs of equal anchors. Five copies of 1 with target 4 should produce one quadruplet.
- The target and anchors can be either negative or positive. A positive-anchor stopping rule from zero-target 3Sum does not transfer directly.

## Self-check questions

> [!question]- Why can the scan drop lo when the sum is too small?
> With lo fixed, hi holds the largest remaining choice. Every smaller hi only decreases the sum or keeps it unchanged.

> [!question]- Why widen before adding?
> The operands determine how the addition runs. The destination type cannot restore a value lost to overflow.

## References

- Quadruplet constraints. [LeetCode 18](https://leetcode.com/problems/4sum/)
- Integer addition rules. [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.18.2) · [PHP Integer Types](https://www.php.net/manual/en/language.types.integer.php)
