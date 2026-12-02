---
title: "Baseball Game"
description: "Simulate a score sheet with a stack, where each operation only reads or changes the latest scores."
date: 2026-12-02
tags: [algorithms, neetcode, stack]
type: problem
level: beginner
draft: false
lc: 682
lang: en
sources:
  - https://leetcode.com/problems/baseball-game/
---

> [!tldr] Quick read
> - A stack holds the active scores in recording order. The top is the most recent score.
> - `C` removes the top. `D` and `+` read existing scores and **append** a new one.
> - Sum the remaining scores after processing all operations. Time and extra space are both O(n).

> [!info] Context
> LeetCode 682 belongs to [[en/posts/2026-11-23-neetcode-stack|station ARR-06: Stack]] on **the NeetCode line: Arrays and Strings**. I picture keeping a score sheet on a pile of cards. You need arrays and indices.

> [!abstract]- Quick glossary for this post (click to open)
> - A [[en/concepts/stack|stack]] gives you the most recently added value first.
> - The **top** is the last item still in the stack. A push adds to the top and a pop removes the top.

## Picture it first: a pile of score cards

I write two cards, `-4` and `6`. The `+` operation makes a new card holding `2`. Then `C` discards that card, leaving the first two scores.

| Everyday life | Concept |
|---|---|
| The pile of active cards | [[en/concepts/stack\|Stack]] |
| Write a card using the top one or two cards | Read the top, then push |
| Discard the last card | Pop the top |

```mermaid
flowchart TB
  A["Record -4 then 6"] --> B["Add a card with 2"]
  B --> C["C removes 2"]
  C --> D["-4 and 6 remain"]
```

## The problem: compute the final score

Process 1 to 1,000 operations on an empty score sheet. An integer from −30,000 to 30,000 is recorded directly. `+` records the sum of the last two scores, `D` records twice the last score, and `C` cancels the last score. The problem guarantees enough scores for each operation and signed 32-bit arithmetic. For example, `["-4","6","+","C"]` gives a total of `2`. [Original problem](https://leetcode.com/problems/baseball-game/)

## How it works

After each operation, `scores` contains exactly the active scores in recording order. With current length `n`, the newest score is at `n-1` and the preceding score is at `n-2`.

| Operation | Change to the score sheet |
|---|---|
| Number | Parse the token as an integer and append it. |
| `+` | Read `scores[n-2]` and `scores[n-1]`, then append their sum. |
| `D` | Read `scores[n-1]` and append twice its value. |
| `C` | Remove one entry from the end. |

Each row simulates one complete operation, preserving the invariant. After the final operation, sum the remaining entries. With `n` operations, processing and summing take O(n) time in total. The sheet can hold up to `n` scores, giving O(n) extra space.

## Runnable example

All seven versions test seven cases, including an empty final sheet, negative scores, consecutive additions, and a doubling sequence with a total close to a billion.

[TypeScript](../code/neetcode-baseball-game/solution.ts) · [Python](../code/neetcode-baseball-game/solution.py) · [Go](../code/neetcode-baseball-game/solution.go) · [Java](../code/neetcode-baseball-game/solution.java) · [JavaScript](../code/neetcode-baseball-game/solution.js) · [PHP](../code/neetcode-baseball-game/solution.php) · [Rust](../code/neetcode-baseball-game/solution.rs)

```ts
import { deepStrictEqual } from "node:assert";

function calPoints(operations: string[]): number {
  const scores: number[] = [];
  for (const op of operations) {
    const n = scores.length;
    if (op === "C") scores.pop();
    else if (op === "D") scores.push(2 * scores[n - 1]);
    else if (op === "+") scores.push(scores[n - 2] + scores[n - 1]);
    else scores.push(Number(op));
  }
  return scores.reduce((sum, score) => sum + score, 0);
}

const cases : [string[], number][] = [
  [["-4", "6", "+", "D", "C", "+"], 12],
  [["7", "C"], 0],
  [["-3", "D", "+"], -18],
  [["1", "2", "+", "+"], 11],
  [["3", "C", "-8", "D"], -24],
  [["0", "D", "C", "0", "+"], 0],
  [["30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"], 983010000],
];
for (const [input, expected] of cases) {
  deepStrictEqual(calPoints(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```py
def cal_points(operations):
    scores = []
    for op in operations:
        if op == "C":
            scores.pop()
        elif op == "D":
            scores.append(2 * scores[-1])
        elif op == "+":
            scores.append(scores[-2] + scores[-1])
        else:
            scores.append(int(op))
    return sum(scores)


cases = [
    (['-4', '6', '+', 'D', 'C', '+'], 12),
    (['7', 'C'], 0),
    (['-3', 'D', '+'], -18),
    (['1', '2', '+', '+'], 11),
    (['3', 'C', '-8', 'D'], -24),
    (['0', 'D', 'C', '0', '+'], 0),
    (['30000', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'], 983010000),
]
for given, expected in cases:
    assert cal_points(given) == expected, given
print(f"{len(cases)}/{len(cases)} ca đúng")
```

```go
package main

import (
	"fmt"
	"strconv"
)

func calPoints(operations []string) int {
	scores := make([]int, 0, len(operations))
	for _, op := range operations {
		n := len(scores)
		switch op {
		case "C":
			scores = scores[:n-1]
		case "D":
			scores = append(scores, 2*scores[n-1])
		case "+":
			scores = append(scores, scores[n-2]+scores[n-1])
		default:
			score, err := strconv.Atoi(op)
			if err != nil {
				panic(err)
			}
			scores = append(scores, score)
		}
	}
	sum := 0
	for _, score := range scores {
		sum += score
	}
	return sum
}

func main() {
	cases := []struct {
		input    []string
		expected int
	}{
		{[]string{"-4", "6", "+", "D", "C", "+"}, 12},
		{[]string{"7", "C"}, 0},
		{[]string{"-3", "D", "+"}, -18},
		{[]string{"1", "2", "+", "+"}, 11},
		{[]string{"3", "C", "-8", "D"}, -24},
		{[]string{"0", "D", "C", "0", "+"}, 0},
		{[]string{"30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"}, 983010000},
	}
	for _, c := range cases {
		if calPoints(c.input) != c.expected {
			panic(c)
		}
	}
	fmt.Printf("%d/%d ca đúng\n", len(cases), len(cases))
}
```

```java
import java.util.ArrayList;
import java.util.List;

class Solution {
    static int calPoints(String[] operations) {
        List<Integer> scores = new ArrayList<>();
        for (String op : operations) {
            int n = scores.size();
            switch (op) {
                case "C" -> scores.remove(n - 1);
                case "D" -> scores.add(2 * scores.get(n - 1));
                case "+" -> scores.add(scores.get(n - 2) + scores.get(n - 1));
                default -> scores.add(Integer.parseInt(op));
            }
        }
        int sum = 0;
        for (int score : scores) sum += score;
        return sum;
    }

    record Case(String[] input, int expected) {}

    public static void main(String[] args) {
        Case[] cases = {
            new Case(new String[]{"-4", "6", "+", "D", "C", "+"}, 12),
            new Case(new String[]{"7", "C"}, 0),
            new Case(new String[]{"-3", "D", "+"}, -18),
            new Case(new String[]{"1", "2", "+", "+"}, 11),
            new Case(new String[]{"3", "C", "-8", "D"}, -24),
            new Case(new String[]{"0", "D", "C", "0", "+"}, 0),
            new Case(new String[]{"30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"}, 983010000),
        };
        for (Case c : cases) {
            if (calPoints(c.input()) != c.expected()) throw new AssertionError(c);
        }
        System.out.printf("%d/%d ca đúng%n", cases.length, cases.length);
    }
}
```

```js
import { deepStrictEqual } from "node:assert";

function calPoints(operations) {
  const scores = [];
  for (const op of operations) {
    const n = scores.length;
    if (op === "C") scores.pop();
    else if (op === "D") scores.push(2 * scores[n - 1]);
    else if (op === "+") scores.push(scores[n - 2] + scores[n - 1]);
    else scores.push(Number(op));
  }
  return scores.reduce((sum, score) => sum + score, 0);
}

const cases = [
  [["-4", "6", "+", "D", "C", "+"], 12],
  [["7", "C"], 0],
  [["-3", "D", "+"], -18],
  [["1", "2", "+", "+"], 11],
  [["3", "C", "-8", "D"], -24],
  [["0", "D", "C", "0", "+"], 0],
  [["30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"], 983010000],
];
for (const [input, expected] of cases) {
  deepStrictEqual(calPoints(input), expected);
}
console.log(`${cases.length}/${cases.length} ca đúng`);
```

```php
<?php

function calPoints(array $operations): int {
    $scores = [];
    foreach ($operations as $op) {
        $n = count($scores);
        switch ($op) {
            case "C":
                array_pop($scores);
                break;
            case "D":
                $scores[] = 2 * $scores[$n - 1];
                break;
            case "+":
                $scores[] = $scores[$n - 2] + $scores[$n - 1];
                break;
            default:
                $scores[] = (int) $op;
        }
    }
    return array_sum($scores);
}

$cases = [
    [["-4", "6", "+", "D", "C", "+"], 12],
    [["7", "C"], 0],
    [["-3", "D", "+"], -18],
    [["1", "2", "+", "+"], 11],
    [["3", "C", "-8", "D"], -24],
    [["0", "D", "C", "0", "+"], 0],
    [["30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D"], 983010000],
];
foreach ($cases as [$input, $expected]) {
    if (calPoints($input) !== $expected) {
        throw new RuntimeException(json_encode($input));
    }
}
printf("%d/%d ca đúng\n", count($cases), count($cases));
```

```rs
fn cal_points(operations: &[&str]) -> i32 {
    let mut scores = Vec::with_capacity(operations.len());
    for &op in operations {
        let n = scores.len();
        match op {
            "C" => {
                scores.pop();
            }
            "D" => scores.push(2 * scores[n - 1]),
            "+" => scores.push(scores[n - 2] + scores[n - 1]),
            _ => scores.push(op.parse().expect("valid score")),
        }
    }
    scores.iter().sum()
}

fn main() {
    let cases: &[(&[&str], i32)] = &[
        (&["-4", "6", "+", "D", "C", "+"], 12),
        (&["7", "C"], 0),
        (&["-3", "D", "+"], -18),
        (&["1", "2", "+", "+"], 11),
        (&["3", "C", "-8", "D"], -24),
        (&["0", "D", "C", "0", "+"], 0),
        (
            &[
                "30000", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D", "D",
            ],
            983010000,
        ),
    ];
    for &(input, expected) in cases {
        assert_eq!(cal_points(input), expected);
    }
    println!("{}/{} ca đúng", cases.len(), cases.len());
}
```

```text
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- `D` appends a card, so the original score remains available to the next `+`.
- `+` only reads the two operands. Both still count toward the final total.
- On Java's `List<Integer>`, `remove(int)` removes by position. In the example, `n - 1` is an `int`.

## Self-check questions

> [!question]- With a sheet of `[9, -3]`, what do `D` and then `+` leave?
> `D` appends `-6`; `+` adds `-3` and `-6` and appends `-9`. The sheet is `[9, -3, -6, -9]`.

> [!question]- Does 8 affect the total after `["8","C","2","D"]`?
> `C` removed 8. The final sheet holds `[2, 4]`, for a total of 6.

## References

- [LeetCode 682: Baseball Game](https://leetcode.com/problems/baseball-game/)
