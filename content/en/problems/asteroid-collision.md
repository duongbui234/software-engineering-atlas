---
title: "Asteroid Collision"
description: "Keep the survivors on a stack and resolve chains of collisions at the top."
date: 2026-12-02
tags: [algorithms, neetcode, stack]
type: problem
level: intermediate
draft: false
lc: 735
lang: en
sources:
  - https://leetcode.com/problems/asteroid-collision/
---

> [!tldr] Quick read
> - Only a positive asteroid on the left and a negative one on the right move toward each other.
> - Keep the surviving prefix on a stack. The next asteroid can destroy several entries at the top.
> - Each asteroid enters and leaves the stack at most once. The whole scan takes O(n) time.

> [!info] Context
> LeetCode 735 belongs to [[en/posts/2026-11-23-neetcode-stack|station ARR-06: Stack]] on **the NeetCode line: Arrays and Strings**. I picture cars moving on a single rail. You need element order and the signs of integers.

> [!abstract]- Quick glossary for this post (click to open)
> - A **prefix** is the contiguous range from the start of the array to the current read boundary.
> - A [[en/concepts/stack|stack]] holds the nearest surviving asteroid at its top.
> - **Amortized analysis** counts work across many iterations. One iteration can remove several items, with total removals bounded by the number of items ever added.

## Picture it first: cars sharing a rail

Take `[-8, 2, 3, -5]`. The `-5` car arrives from the right, destroys `3`, then destroys `2`. The cars `-8` and `-5` both move left and keep that order.

| Everyday life | Concept |
|---|---|
| Only neighboring cars can collide directly | Check the new asteroid against the top |
| The winner keeps moving toward the next car | Loop to remove several top entries |
| The processed rail is settled after each turn | [[en/concepts/stack\|Stack]] of survivors |

```mermaid
flowchart TB
  A["Top is 3<br/>New asteroid is -5"] --> B["Remove 3"]
  B --> C["Remove 2"]
  C --> D["Top -8 moves left too<br/>Keep -5"]
```

## The problem: preserve the surviving order

The input holds 2 to 10,000 nonzero integers from −1,000 to 1,000. The sign gives direction, and the absolute value gives size. Asteroids move at equal speeds. On impact, the smaller asteroid breaks, and equally sized asteroids both break. Return survivors in their original order. For example, `[4,7,-7,-2]` leaves `[4]`. [Original problem](https://leetcode.com/problems/asteroid-collision/)

## How it works

### Rescan the list after each collision

Find adjacent elements with a positive value followed by a negative one. Remove the loser, or remove both for equal sizes, then scan again from the beginning. Any two adjacent pairs that can collide at once are disjoint, so resolving either pair first preserves the outcome. Each collision deletes at least one asteroid, giving at most O(n) scans. Finding the pair and shifting elements after deletion takes up to O(n) per pass, for O(n²) time and O(n) extra space for the copy.

### Keep the settled prefix on a stack

Before reading a new asteroid, the stack holds the settled result of the processed prefix. The new asteroid can hit the top only when it is negative and the top is positive. If the top is smaller, pop it and check the next top. For equal sizes, pop the top and discard the new asteroid. If the top is larger, discard the new asteroid. If the stack is empty or the pair moves apart, push the new asteroid.

Only the right edge changes, so after this iteration the stack is again settled. An asteroid is pushed once and can be popped at most once. That gives O(n) total time and O(n) extra space even when one iteration pops several tops.

I counted operations on 1,000 copies of `-1`, followed by 1,000 copies of `1`, then `-2`. Rescanning checked 1,501,500 adjacent pairs. The stack read 2,001 inputs and popped 1,000 times. These counts track different operations and illustrate the repeated work.

## Runnable example

All seven versions test both methods across nine cases, including ties, chains of collisions, left-side survival, and asteroids moving in the same direction.

[TypeScript](../code/neetcode-asteroid-collision/solution.ts) · [Python](../code/neetcode-asteroid-collision/solution.py) · [Go](../code/neetcode-asteroid-collision/solution.go) · [Java](../code/neetcode-asteroid-collision/solution.java) · [JavaScript](../code/neetcode-asteroid-collision/solution.js) · [PHP](../code/neetcode-asteroid-collision/solution.php) · [Rust](../code/neetcode-asteroid-collision/solution.rs)

```ts
import { deepStrictEqual } from "node:assert";

function collideByRescan(asteroids: number[]): number[] {
  const alive = [...asteroids];
  for (;;) {
    let i = 0;
    while (i + 1 < alive.length && !(alive[i] > 0 && alive[i + 1] < 0)) i++;
    if (i + 1 >= alive.length) return alive;
    const left = alive[i];
    const right = -alive[i + 1];
    if (left === right) alive.splice(i, 2);
    else alive.splice(left < right ? i : i + 1, 1);
  }
}

function asteroidCollision(asteroids: number[]): number[] {
  const alive: number[] = [];
  for (const asteroid of asteroids) {
    while (asteroid < 0 && alive.length && alive.at(-1)! > 0 && alive.at(-1)! < -asteroid) {
      alive.pop();
    }
    const top = alive.at(-1) ?? 0;
    if (asteroid > 0 || top <= 0) alive.push(asteroid);
    else if (top === -asteroid) alive.pop();
  }
  return alive;
}

const cases : [number[], number[]][] = [
  [[4, 7, -7, -2], [4]],
  [[-8, 2, 3, -5], [-8, -5]],
  [[6, -4, 3], [6, 3]],
  [[-6, 5], [-6, 5]],
  [[90, 3, 5, -9], [90]],
  [[2, 4, -9], [-9]],
  [[12, -12], []],
  [[-4, -2], [-4, -2]],
  [[1, 2, 3], [1, 2, 3]],
];
for (const [input, expected] of cases) {
  deepStrictEqual(asteroidCollision(input), expected);
  deepStrictEqual(collideByRescan(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```py
def collide_by_rescan(asteroids):
    alive = list(asteroids)
    while True:
        for i in range(len(alive) - 1):
            if alive[i] > 0 > alive[i + 1]:
                left, right = alive[i], -alive[i + 1]
                if left == right:
                    del alive[i:i + 2]
                else:
                    del alive[i if left < right else i + 1]
                break
        else:
            return alive


def asteroid_collision(asteroids):
    alive = []
    for asteroid in asteroids:
        while asteroid < 0 and alive and 0 < alive[-1] < -asteroid:
            alive.pop()
        top = alive[-1] if alive else 0
        if asteroid > 0 or top <= 0:
            alive.append(asteroid)
        elif top == -asteroid:
            alive.pop()
    return alive


cases = [
    ([4, 7, -7, -2], [4]),
    ([-8, 2, 3, -5], [-8, -5]),
    ([6, -4, 3], [6, 3]),
    ([-6, 5], [-6, 5]),
    ([90, 3, 5, -9], [90]),
    ([2, 4, -9], [-9]),
    ([12, -12], []),
    ([-4, -2], [-4, -2]),
    ([1, 2, 3], [1, 2, 3]),
]
for given, expected in cases:
    assert asteroid_collision(given) == expected, given
    assert collide_by_rescan(given) == expected, given
print(f"{len(cases)}/{len(cases)} ca đúng")
```

```go
package main

import (
	"fmt"
	"slices"
)

func collideByRescan(asteroids []int) []int {
	alive := slices.Clone(asteroids)
	for {
		i := 0
		for i+1 < len(alive) && !(alive[i] > 0 && alive[i+1] < 0) {
			i++
		}
		if i+1 >= len(alive) {
			return alive
		}
		left, right := alive[i], -alive[i+1]
		if left == right {
			alive = slices.Delete(alive, i, i+2)
		} else if left < right {
			alive = slices.Delete(alive, i, i+1)
		} else {
			alive = slices.Delete(alive, i+1, i+2)
		}
	}
}

func asteroidCollision(asteroids []int) []int {
	alive := make([]int, 0, len(asteroids))
	for _, asteroid := range asteroids {
		for asteroid < 0 && len(alive) > 0 && alive[len(alive)-1] > 0 && alive[len(alive)-1] < -asteroid {
			alive = alive[:len(alive)-1]
		}
		top := 0
		if len(alive) > 0 {
			top = alive[len(alive)-1]
		}
		if asteroid > 0 || top <= 0 {
			alive = append(alive, asteroid)
		} else if top == -asteroid {
			alive = alive[:len(alive)-1]
		}
	}
	return alive
}

func main() {
	cases := []struct {
		input    []int
		expected []int
	}{
		{[]int{4, 7, -7, -2}, []int{4}},
		{[]int{-8, 2, 3, -5}, []int{-8, -5}},
		{[]int{6, -4, 3}, []int{6, 3}},
		{[]int{-6, 5}, []int{-6, 5}},
		{[]int{90, 3, 5, -9}, []int{90}},
		{[]int{2, 4, -9}, []int{-9}},
		{[]int{12, -12}, []int{}},
		{[]int{-4, -2}, []int{-4, -2}},
		{[]int{1, 2, 3}, []int{1, 2, 3}},
	}
	for _, c := range cases {
		if !slices.Equal(asteroidCollision(c.input), c.expected) || !slices.Equal(collideByRescan(c.input), c.expected) {
			panic(c)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```

```java
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Solution {
    static int[] collideByRescan(int[] asteroids) {
        List<Integer> alive = new ArrayList<>();
        for (int asteroid : asteroids) alive.add(asteroid);
        while (true) {
            int i = 0;
            while (i + 1 < alive.size() && !(alive.get(i) > 0 && alive.get(i + 1) < 0)) i++;
            if (i + 1 >= alive.size()) return alive.stream().mapToInt(Integer::intValue).toArray();
            int left = alive.get(i), right = -alive.get(i + 1);
            if (left == right) {
                alive.remove(i + 1);
                alive.remove(i);
            } else {
                alive.remove(left < right ? i : i + 1);
            }
        }
    }

    static int[] asteroidCollision(int[] asteroids) {
        int[] alive = new int[asteroids.length];
        int size = 0;
        for (int asteroid : asteroids) {
            while (asteroid < 0 && size > 0 && 0 < alive[size - 1] && alive[size - 1] < -asteroid) size--;
            int top = size == 0 ? 0 : alive[size - 1];
            if (asteroid > 0 || top <= 0) alive[size++] = asteroid;
            else if (top == -asteroid) size--;
        }
        return Arrays.copyOf(alive, size);
    }

    record Case(int[] input, int[] expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new int[]{4, 7, -7, -2}, new int[]{4}),
            new Case(new int[]{-8, 2, 3, -5}, new int[]{-8, -5}),
            new Case(new int[]{6, -4, 3}, new int[]{6, 3}),
            new Case(new int[]{-6, 5}, new int[]{-6, 5}),
            new Case(new int[]{90, 3, 5, -9}, new int[]{90}),
            new Case(new int[]{2, 4, -9}, new int[]{-9}),
            new Case(new int[]{12, -12}, new int[]{}),
            new Case(new int[]{-4, -2}, new int[]{-4, -2}),
            new Case(new int[]{1, 2, 3}, new int[]{1, 2, 3}),
        };
        for (Case c : cases) {
            if (!Arrays.equals(asteroidCollision(c.input()), c.expected()) || !Arrays.equals(collideByRescan(c.input()), c.expected())) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```

```js
import { deepStrictEqual } from "node:assert";

function collideByRescan(asteroids) {
  const alive = [...asteroids];
  for (;;) {
    let i = 0;
    while (i + 1 < alive.length && !(alive[i] > 0 && alive[i + 1] < 0)) i++;
    if (i + 1 >= alive.length) return alive;
    const left = alive[i];
    const right = -alive[i + 1];
    if (left === right) alive.splice(i, 2);
    else alive.splice(left < right ? i : i + 1, 1);
  }
}

function asteroidCollision(asteroids) {
  const alive = [];
  for (const asteroid of asteroids) {
    while (asteroid < 0 && alive.length && alive.at(-1) > 0 && alive.at(-1) < -asteroid) {
      alive.pop();
    }
    const top = alive.at(-1) ?? 0;
    if (asteroid > 0 || top <= 0) alive.push(asteroid);
    else if (top === -asteroid) alive.pop();
  }
  return alive;
}

const cases = [
  [[4, 7, -7, -2], [4]],
  [[-8, 2, 3, -5], [-8, -5]],
  [[6, -4, 3], [6, 3]],
  [[-6, 5], [-6, 5]],
  [[90, 3, 5, -9], [90]],
  [[2, 4, -9], [-9]],
  [[12, -12], []],
  [[-4, -2], [-4, -2]],
  [[1, 2, 3], [1, 2, 3]],
];
for (const [input, expected] of cases) {
  deepStrictEqual(asteroidCollision(input), expected);
  deepStrictEqual(collideByRescan(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```php
<?php

function collideByRescan(array $asteroids): array {
    $alive = $asteroids;
    while (true) {
        $i = 0;
        while ($i + 1 < count($alive) && !($alive[$i] > 0 && $alive[$i + 1] < 0)) $i++;
        if ($i + 1 >= count($alive)) return $alive;
        $left = $alive[$i];
        $right = -$alive[$i + 1];
        if ($left === $right) array_splice($alive, $i, 2);
        else array_splice($alive, $left < $right ? $i : $i + 1, 1);
    }
}

function asteroidCollision(array $asteroids): array {
    $alive = [];
    foreach ($asteroids as $asteroid) {
        while ($asteroid < 0 && $alive && end($alive) > 0 && end($alive) < -$asteroid) {
            array_pop($alive);
        }
        $top = $alive ? end($alive) : 0;
        if ($asteroid > 0 || $top <= 0) $alive[] = $asteroid;
        elseif ($top === -$asteroid) array_pop($alive);
    }
    return $alive;
}

$cases = [
    [[4, 7, -7, -2], [4]],
    [[-8, 2, 3, -5], [-8, -5]],
    [[6, -4, 3], [6, 3]],
    [[-6, 5], [-6, 5]],
    [[90, 3, 5, -9], [90]],
    [[2, 4, -9], [-9]],
    [[12, -12], []],
    [[-4, -2], [-4, -2]],
    [[1, 2, 3], [1, 2, 3]],
];
foreach ($cases as [$input, $expected]) {
    if (asteroidCollision($input) !== $expected || collideByRescan($input) !== $expected) {
        throw new RuntimeException(json_encode($input));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```

```rs
fn collide_by_rescan(asteroids: &[i32]) -> Vec<i32> {
    let mut alive = asteroids.to_vec();
    while let Some(i) = alive.windows(2).position(|p| p[0] > 0 && p[1] < 0) {
        let left = alive[i];
        let right = -alive[i + 1];
        if left == right {
            alive.drain(i..i + 2);
        } else {
            alive.remove(if left < right { i } else { i + 1 });
        }
    }
    alive
}

fn asteroid_collision(asteroids: &[i32]) -> Vec<i32> {
    let mut alive = Vec::with_capacity(asteroids.len());
    for &asteroid in asteroids {
        while asteroid < 0 && matches!(alive.last(), Some(&top) if 0 < top && top < -asteroid) {
            alive.pop();
        }
        let top = alive.last().copied().unwrap_or(0);
        if asteroid > 0 || top <= 0 {
            alive.push(asteroid);
        } else if top == -asteroid {
            alive.pop();
        }
    }
    alive
}

fn main() {
    let cases: &[(&[i32], &[i32])] = &[
        (&[4, 7, -7, -2], &[4]),
        (&[-8, 2, 3, -5], &[-8, -5]),
        (&[6, -4, 3], &[6, 3]),
        (&[-6, 5], &[-6, 5]),
        (&[90, 3, 5, -9], &[90]),
        (&[2, 4, -9], &[-9]),
        (&[12, -12], &[]),
        (&[-4, -2], &[-4, -2]),
        (&[1, 2, 3], &[1, 2, 3]),
    ];
    for &(input, expected) in cases {
        assert_eq!(asteroid_collision(input), expected);
        assert_eq!(collide_by_rescan(input), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- The pair `[-6,5]` moves apart. Compare sizes after confirming the two directions approach.
- After popping a smaller entry, keep the new asteroid available for checking the next top.
- The code uses `0` for a missing top because the problem excludes it from the input. In Go, `slices.Equal` compares slices by element.

## Self-check questions

> [!question]- Why does `[2,4,-9]` leave only `[-9]`?
> `-9` destroys `4` first, then meets and destroys `2`.

> [!question]- After a tie, should the new asteroid be checked against the next top?
> Both asteroids broke, so move to the next input element.

## References

- [LeetCode 735: Asteroid Collision](https://leetcode.com/problems/asteroid-collision/)
