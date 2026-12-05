---
title: "Best Time to Buy and Sell Stock II"
description: "Trade as often as you like while holding at most one share: a two-label state machine gives the answer, and so does the sum of every rise between consecutive days."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, greedy]
type: problem
level: intermediate
draft: false
lc: 122
lang: en
sources:
  - https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/
  - https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/
  - https://jeffe.cs.illinois.edu/teaching/algorithms/book/Algorithms-JeffE.pdf
---

> [!tldr] Quick read
> - Each day I am in one of two states: **holding** one share or **empty-handed**. A [[en/concepts/state-machine-dp|state machine]] keeps the best profit for each state and updates it in O(1) per day, for O(n) time and O(1) memory overall.
> - There is no limit on the number of transactions, so the best profit equals **the sum of every rise** `max(0, p[i] − p[i−1])`. That is the one-line [[en/concepts/greedy-choice|greedy]] solution.
> - The reason: buying on day a and selling on day b earns exactly the sum of the day-to-day changes from a to b, and that sum is never more than the sum of the rises in that range. Transactions do not overlap, so adding them up still cannot exceed the sum of all the rises.
> - Brute force over every buy, sell or skip choice takes 2ⁿ⁺¹ − 1 calls: 33,554,431 calls for just 24 days.

> [!info] Context
> LeetCode 122 (Medium) belongs to [[en/posts/2026-11-27-neetcode-state-machine-dp|station DP-06: State Machines and Memoized Search]] on the **NeetCode Dynamic Programming line**. The station's anchor, [[en/problems/best-time-to-buy-and-sell-stock-with-cooldown|Best Time to Buy and Sell Stock with Cooldown]], needs three labels because you must rest a day after selling. This problem drops the rest day, so only two labels remain, and a greedy solution comes into view. [[en/problems/best-time-to-buy-and-sell-stock|The original problem]] allows only one trade. You only need arrays and loops.

> [!abstract]- Quick glossary for this post (click to open)
> - A **transaction** is one buy followed later by a sell. The problem allows selling and buying again on the same day.
> - [[en/concepts/state-machine-dp|State Machine DP]]: add a small label (holding or not) to the day index and write the rules for moving between labels.
> - [[en/concepts/rolling-state|Rolling state]]: keep only the previous day's numbers, because the next day never looks further back.
> - [[en/concepts/greedy-choice|Greedy]]: take the best-looking option at each step, which is correct only with an argument that proves it.
> - The **rise** between day i − 1 and day i is `p[i] − p[i−1]` when that number is positive.

## Picture it first: paid for every meter of climbing

Stock prices by day are like a mountain trail going up and down. I carry a backpack of goods and get paid for every meter I climb while wearing it, and lose money for every meter I descend still wearing it. I can put the backpack down or pick it up at any time, as long as I carry only one at a time. The smart hiker wears it on every uphill stretch and puts it down before every downhill one. The pay is the sum of every climb.

| Everyday life | Concept |
|---|---|
| The trail going up and down by day | the array `prices` |
| Wearing the backpack | the `hold` state |
| Backpack put down | the `cash` state |
| Picking it up, putting it down | buy (`−price`), sell (`+price`) |
| Only one backpack at a time | hold at most one share |
| Pay for every meter climbed | profit = sum of the rises |

```mermaid
flowchart TB
  C["empty-handed (cash)<br/>or stay put"]
  H["holding (hold)<br/>or stay put"]
  C -- "buy: minus today's price" --> H
  H -- "sell: plus today's price" --> C
```

## The problem: many trades, one share at a time

Given an array `prices` of length 1 to 3 · 10⁴, where `prices[i]` from 0 to 10⁴ is the price on day i. Each day you may buy or sell, but you hold at most one share at any time; you may sell and buy again on the same day. Return the maximum profit. Original problem: [LeetCode 122](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/).

My own example: `[3, 8, 2, 6, 7, 1]` gives 10: buy at 3 and sell at 8 (profit 5), buy at 2 and sell at 7 (profit 5). The falling sequence `[9, 7, 4, 1]` gives 0, because not buying is best.

I used to think I had to find "valley, peak" pairs and then choose among them. It turns out there is nothing to choose: with no limit on the number of transactions, every uphill stretch is worth taking and every downhill stretch is worth avoiding.

## How it works

### Approach 1: brute force over every choice

The function `go(day, holding)` returns the best profit from day `day` on. Each day has two branches: skip, or act (sell if holding, buy if empty-handed). The call tree has 2ⁿ⁺¹ − 1 nodes for n days. This is only useful as a correctness yardstick for short arrays.

### Approach 2: a two-label state machine

At the end of each day only two numbers matter:

- `hold`: the best profit if holding one share at the end of the day;
- `cash`: the best profit if empty-handed at the end of the day.

The transitions for today's price `p`, reading yesterday's values:

- `hold = max(hold, cash − p)`: keep holding, or buy today;
- `cash = max(cash, hold + p)`: stay empty-handed, or sell today.

Start with `hold = −prices[0]` (buy on the first day) and `cash = 0`. The answer is the final `cash`, because a share still held at the end earns nothing back. Two numbers per day give O(n) time and O(1) memory.

Compared with the cooldown problem: there, the "just sold" state cannot lead straight to "holding". Here there is no such constraint, so "just sold" and "empty-handed" merge into one label, `cash`.

### Approach 3: greedy, add every rise

```mermaid
flowchart TB
  A["3 → 8: +5, take"]
  B["8 → 2: −6, skip"]
  C["2 → 6: +4, take"]
  D["6 → 7: +1, take"]
  E["7 → 1: −6, skip"]
  F["total: 5 + 4 + 1 = 10"]
  A --> B --> C --> D --> E --> F
```

Why is the sum of the rises the best profit? Two halves:

1. **You cannot beat it.** A transaction buying on day a and selling on day b earns `p[b] − p[a]`, which equals the sum of the steps `p[i] − p[i−1]` for i from a + 1 to b. That sum is no more than the sum of the positive steps in the same range. Because you hold only one share at a time, the ranges (a, b] of different transactions do not overlap. Adding them up, the total profit is no more than the sum of all positive steps in the whole array.
2. **You can reach it.** For each day i with `p[i] > p[i−1]`, buy on day i − 1 and sell on day i. These transactions do not overlap (when two rising days are back to back, sell and buy again on the same day, or merge them into one valley-to-peak trade). The total profit is exactly the sum of the positive steps.

The two halves meet, so greedy is correct. This argument holds only because the number of transactions is unlimited: when the problem allows at most k transactions, you may have to drop small rises, and you go back to the state machine with an extra index k.

### Measurements

```text
brute force n=16: 131071 calls, 1.7 ms
brute force n=20: 2097151 calls, 10.7 ms
brute force n=24: 33554431 calls, 175.0 ms
state machine n=30000: 0.202 ms per run
greedy n=30000: 0.069 ms per run
```

*(Output labels translated; the files themselves print Vietnamese.)*

That is `node solution.ts --do` on Node 24, with random prices from 0 to 10⁴. The brute force's call count is exactly 2ⁿ⁺¹ − 1, so 30,000 days is out of the question. The state machine and greedy are both O(n); greedy was about three times faster in this run because it does one subtraction and one comparison per day.

## Runnable example

[TypeScript](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.ts) · [Python](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.py) · [Go](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.go) · [Java](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.java) · [JavaScript](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.js) · [PHP](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.php) · [Rust](../code/neetcode-best-time-to-buy-and-sell-stock-ii/solution.rs)

Each file runs all three approaches on six hand-written cases (the example above, a falling array, a rising array, one day, all zeros, a small up-and-down array), one combined case of 300 random arrays up to length 12 where the three approaches must agree, and one case of 30,000 days alternating 0 and 10,000 with answer 150,000,000 (the brute force skips this one). The TypeScript version has an extra `stats` parameter to count calls while measuring.

```ts
// Approach 1: brute force, each day either act (buy or sell) or skip.
function maxProfitBrute(prices: number[], stats = { calls: 0 }): number {
  const go = (day: number, holding: boolean): number => {
    stats.calls++
    if (day === prices.length) return 0
    const skip = go(day + 1, holding)
    const act = holding ? prices[day] + go(day + 1, false) : -prices[day] + go(day + 1, true)
    return Math.max(skip, act)
  }
  return go(0, false)
}

// Approach 2: a two-label state machine, holding a share or empty-handed.
function maxProfitStates(prices: number[]): number {
  let hold = -prices[0] // best profit if holding one share at the end of the day
  let cash = 0 // best profit if empty-handed at the end of the day
  for (const price of prices) {
    const prevHold = hold
    hold = Math.max(hold, cash - price)
    cash = Math.max(cash, prevHold + price)
  }
  return cash
}

// Approach 3: greedy, add every rise between two consecutive days.
function maxProfitGreedy(prices: number[]): number {
  let profit = 0
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1]
  }
  return profit
}
```

```python
# Approach 1: brute force, each day either act (buy or sell) or skip.
def max_profit_brute(prices: list[int]) -> int:
    def go(day: int, holding: bool) -> int:
        if day == len(prices):
            return 0
        skip = go(day + 1, holding)
        act = prices[day] + go(day + 1, False) if holding else -prices[day] + go(day + 1, True)
        return max(skip, act)

    return go(0, False)


# Approach 2: a two-label state machine, holding a share or empty-handed.
def max_profit_states(prices: list[int]) -> int:
    hold = -prices[0]  # best profit if holding one share at the end of the day
    cash = 0  # best profit if empty-handed at the end of the day
    for price in prices:
        hold, cash = max(hold, cash - price), max(cash, hold + price)
    return cash


# Approach 3: greedy, add every rise between two consecutive days.
def max_profit_greedy(prices: list[int]) -> int:
    return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))
```

```go
// Approach 1: brute force, each day either act (buy or sell) or skip.
func maxProfitBrute(prices []int) int {
	var goFrom func(day int, holding bool) int
	goFrom = func(day int, holding bool) int {
		if day == len(prices) {
			return 0
		}
		skip := goFrom(day+1, holding)
		var act int
		if holding {
			act = prices[day] + goFrom(day+1, false)
		} else {
			act = -prices[day] + goFrom(day+1, true)
		}
		return max(skip, act)
	}
	return goFrom(0, false)
}

// Approach 2: a two-label state machine, holding a share or empty-handed.
func maxProfitStates(prices []int) int {
	hold := -prices[0] // best profit if holding one share at the end of the day
	cash := 0          // best profit if empty-handed at the end of the day
	for _, price := range prices {
		hold, cash = max(hold, cash-price), max(cash, hold+price)
	}
	return cash
}

// Approach 3: greedy, add every rise between two consecutive days.
func maxProfitGreedy(prices []int) int {
	profit := 0
	for i := 1; i < len(prices); i++ {
		if prices[i] > prices[i-1] {
			profit += prices[i] - prices[i-1]
		}
	}
	return profit
}
```

```java
// Approach 1: brute force, each day either act (buy or sell) or skip.
static int maxProfitBrute(int[] prices) {
    return go(prices, 0, false);
}

static int go(int[] prices, int day, boolean holding) {
    if (day == prices.length) return 0;
    int skip = go(prices, day + 1, holding);
    int act = holding ? prices[day] + go(prices, day + 1, false)
                      : -prices[day] + go(prices, day + 1, true);
    return Math.max(skip, act);
}

// Approach 2: a two-label state machine, holding a share or empty-handed.
static int maxProfitStates(int[] prices) {
    int hold = -prices[0]; // best profit if holding one share at the end of the day
    int cash = 0;          // best profit if empty-handed at the end of the day
    for (int price : prices) {
        int prevHold = hold;
        hold = Math.max(hold, cash - price);
        cash = Math.max(cash, prevHold + price);
    }
    return cash;
}

// Approach 3: greedy, add every rise between two consecutive days.
static int maxProfitGreedy(int[] prices) {
    int profit = 0;
    for (int i = 1; i < prices.length; i++) {
        if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];
    }
    return profit;
}
```

```javascript
// Approach 1: brute force, each day either act (buy or sell) or skip.
function maxProfitBrute(prices) {
  const go = (day, holding) => {
    if (day === prices.length) return 0
    const skip = go(day + 1, holding)
    const act = holding ? prices[day] + go(day + 1, false) : -prices[day] + go(day + 1, true)
    return Math.max(skip, act)
  }
  return go(0, false)
}

// Approach 2: a two-label state machine, holding a share or empty-handed.
function maxProfitStates(prices) {
  let hold = -prices[0] // best profit if holding one share at the end of the day
  let cash = 0 // best profit if empty-handed at the end of the day
  for (const price of prices) {
    const prevHold = hold
    hold = Math.max(hold, cash - price)
    cash = Math.max(cash, prevHold + price)
  }
  return cash
}

// Approach 3: greedy, add every rise between two consecutive days.
function maxProfitGreedy(prices) {
  let profit = 0
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1]
  }
  return profit
}
```

```php
// Approach 1: brute force, each day either act (buy or sell) or skip.
function maxProfitBrute(array $prices): int
{
    $go = function (int $day, bool $holding) use (&$go, $prices): int {
        if ($day === count($prices)) return 0;
        $skip = $go($day + 1, $holding);
        $act = $holding ? $prices[$day] + $go($day + 1, false) : -$prices[$day] + $go($day + 1, true);
        return max($skip, $act);
    };
    return $go(0, false);
}

// Approach 2: a two-label state machine, holding a share or empty-handed.
function maxProfitStates(array $prices): int
{
    $hold = -$prices[0]; // best profit if holding one share at the end of the day
    $cash = 0;           // best profit if empty-handed at the end of the day
    foreach ($prices as $price) {
        [$hold, $cash] = [max($hold, $cash - $price), max($cash, $hold + $price)];
    }
    return $cash;
}

// Approach 3: greedy, add every rise between two consecutive days.
function maxProfitGreedy(array $prices): int
{
    $profit = 0;
    for ($i = 1; $i < count($prices); $i++) {
        if ($prices[$i] > $prices[$i - 1]) $profit += $prices[$i] - $prices[$i - 1];
    }
    return $profit;
}
```

```rust
// Approach 1: brute force, each day either act (buy or sell) or skip.
fn max_profit_brute(prices: &[i32]) -> i32 {
    fn go(prices: &[i32], day: usize, holding: bool) -> i32 {
        if day == prices.len() {
            return 0;
        }
        let skip = go(prices, day + 1, holding);
        let act = if holding {
            prices[day] + go(prices, day + 1, false)
        } else {
            -prices[day] + go(prices, day + 1, true)
        };
        skip.max(act)
    }
    go(prices, 0, false)
}

// Approach 2: a two-label state machine, holding a share or empty-handed.
fn max_profit_states(prices: &[i32]) -> i32 {
    let mut hold = -prices[0]; // best profit if holding one share at the end of the day
    let mut cash = 0; // best profit if empty-handed at the end of the day
    for &price in prices {
        (hold, cash) = (hold.max(cash - price), cash.max(hold + price));
    }
    cash
}

// Approach 3: greedy, add every rise between two consecutive days.
fn max_profit_greedy(prices: &[i32]) -> i32 {
    prices.windows(2).map(|w| (w[1] - w[0]).max(0)).sum()
}
```

```text
8/8 cases passed
```

## Misconceptions and common traps

- **"You have to find valley and peak pairs and choose."** With no limit on transactions there is nothing to choose: every uphill stretch is taken. Valley-to-peak is just a way of merging consecutive rises into one transaction, and it gives the same number.
- **"Trading every day breaks the rules."** The problem allows selling and buying again on the same day, and holding at most one share still holds. The sum of rises is only a number; the actual trades can be valley-to-peak ones.
- **Using greedy for the variants.** With a transaction fee, a cooldown or a limit of k trades, adding every rise is wrong. The state machine extends to those variants.
- **The order of updating the two variables.** In this problem, reading a new value by mistake does not change the answer, because buying and selling on the same day earns 0. In the cooldown problem, reading a new value by mistake would allow buying right after selling. Python, Go, PHP and Rust assign both variables at once (`hold, cash = …`); TypeScript, JavaScript and Java need a temporary variable.
- **Starting with `hold = 0`.** That pretends you hold a share for free. Use `−prices[0]` or negative infinity.
- **Overflow.** The largest profit is (3 · 10⁴ / 2) · 10⁴ = 1.5 · 10⁸, which fits in a 32-bit integer. In Rust, `i32` is enough; an overflowing addition would panic in a debug build rather than go silently wrong.

## Self-check questions

> [!question]- Why can one long transaction never earn more than the sum of the rises inside it?
> The profit of buying on day a and selling on day b equals the sum of every step from a to b, rises and falls alike. Dropping the falls (the negative steps) can only make the sum larger or keep it equal.

> [!question]- If the problem allowed at most two transactions, would greedy still be correct?
> No. For `[1, 5, 3, 9, 7, 8]`, the sum of the rises is 4 + 6 + 1 = 11, which takes three transactions. The best two transactions are buy at 1 sell at 5 and buy at 3 sell at 9, for 4 + 6 = 10. You need a state machine that also tracks how many transactions remain.

> [!question]- How does this problem's state machine differ from the cooldown one?
> The cooldown problem needs three labels, because "just sold" may not move straight to "holding". Without that constraint, "just sold" and "empty-handed" merge into one label, `cash`.

## References

- [Best Time to Buy and Sell Stock II (LeetCode 122)](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/)
- [Best Time to Buy and Sell Stock with Cooldown (LeetCode 309)](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/)
- [Jeff Erickson, *Algorithms*, chapter 4 (greedy algorithms)](https://jeffe.cs.illinois.edu/teaching/algorithms/book/Algorithms-JeffE.pdf)
