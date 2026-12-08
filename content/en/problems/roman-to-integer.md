---
title: "Roman to Integer"
description: "Read a Roman numeral as an integer in one scan: a symbol smaller than the one right after it is subtracted, every other symbol is added."
date: 2026-12-08
tags: [algorithms, neetcode, math, string, hash-table]
type: problem
lc: 13
level: beginner
draft: false
lang: en
sources:
  - https://leetcode.com/problems/roman-to-integer/
  - https://en.wikipedia.org/wiki/Roman_numerals#Standard_form
  - https://go.dev/ref/spec#Slice_expressions
  - https://doc.rust-lang.org/book/ch08-02-strings.html#indexing-into-strings
---

> [!tldr] Quick read
> - Roman numerals are **not** positional like decimal. Each symbol has a fixed value (I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000), and most of a numeral is just the sum of those values.
> - The only exception is **subtractive notation**: a small symbol right before a larger one is subtracted. There are only six such pairs: IV, IX, XL, XC, CD, CM.
> - The neatest solution is one scan: at each symbol, compare it with the symbol **to its right**. Smaller means subtract, otherwise add. O(n) time, O(1) memory.
> - Building a table of all 3999 numerals and looking the input up also works, and it even catches invalid strings. It is only possible because the problem caps the value at 3999.

> [!info] Context
> This is LeetCode problem 13, at [[en/posts/2026-12-01-neetcode-arithmetic|station MISC-07: Arithmetic]] on **the NeetCode Line: Mixed Techniques**. The other problems on this station split a number into digits to add, multiply or reverse them. This one goes the other way: it joins symbols into a number, and the order of two adjacent symbols decides between adding and subtracting. You only need loops and looking up a value by key.

> [!abstract]- Quick glossary for this post (click to open)
> - **Roman symbols**: the seven letters I, V, X, L, C, D, M, each with a fixed value.
> - **Positional numeral system**: a system like decimal, where the digit 3 means 3, 30 or 300 depending on its column. Roman numerals don't work that way.
> - [[en/concepts/subtractive-notation|Subtractive Notation]] is the convention of writing 4 as IV instead of IIII: a small symbol before a larger one is subtracted.
> - A [[en/concepts/hash-map|Hash Map]] is a lookup table from keys to values. Here the key is a symbol or a whole Roman string.
> - **Standard form**: the way of writing the problem guarantees. Each decimal column is written separately, from large to small, using only the six subtractive pairs.

## Picture it first: a cashier counting a row of banknotes

A customer lays a row of banknotes on the counter, from the largest note to the smallest. The denominations are 1, 5, 10, 50, 100, 500 and 1000. This counter has a house rule: when a customer puts a small note **right before** a larger one, the small note is a discount slip, meaning "take that larger note, minus this much".

The cashier reads from left to right. At each note, the cashier glances at the next one. If the next note is larger, the note in hand is a discount slip and gets subtracted. Otherwise the note in hand is added to the total.

| Everyday life | Concept |
|---|---|
| The row of notes on the counter | The string `s` |
| The denomination of one note | The value of one symbol, such as `VALUE['X'] = 10` |
| Laid from largest to smallest | Standard form writes symbols in decreasing order |
| A small note right before a larger one | A subtractive pair: IV, IX, XL, XC, CD, CM |
| Glancing at the next note before adding | Comparing `s[i]` with `s[i + 1]` |
| The total amount | The integer returned |

```mermaid
flowchart TB
  A["Hold note i"]
  B["Is the next note<br/>larger than this one?"]
  C["Yes: discount slip<br/>total −= value"]
  D["No: regular note<br/>total += value"]
  E["Move to note i + 1"]
  A --> B
  B --> C --> E
  B --> D --> E
```

## The problem: read a Roman numeral as a number

You get a string `s` of 1 to 15 characters, using only I, V, X, L, C, D, M. The problem guarantees that `s` is a Roman numeral in standard form with a value from 1 to 3999. Return that value. [Original problem, LeetCode 13](https://leetcode.com/problems/roman-to-integer/)

The 15-character limit is no accident. The longest numeral in this range is 3888 = `MMMDCCCLXXXVIII`, exactly 15 symbols.

I used to think Roman numerals were read by column like decimal, so I planned to split the string into thousands, hundreds, tens and units and look each part up. That works, but it needs to know where each column ends. It turns out I don't need that: X is always worth 10 wherever it stands. The only thing that depends on position is its sign, plus or minus, and that sign is decided only by the **symbol right after it**.

## How it works

### Approach 1: build a table, then look up

Write every number from 1 to 3999 as a Roman numeral greedily: take the largest symbol or subtractive pair that still fits (M, CM, D, CD, C, XC, L, XL, X, IX, V, IV, I), and repeat until nothing is left. Store those 3999 strings in a [[en/concepts/hash-map|Hash Map]] from string to number, and each query becomes a lookup.

- Building the table: 3999 strings, exactly 30,000 characters in total, done once.
- Each lookup: O(n) to hash the string, with n ≤ 15.
- Memory: 3999 strings.

This approach has one edge over the other two: a string that isn't in standard form, such as `IIII` or `IM`, is not in the table, so the function returns −1 instead of a wrong number. But it is only feasible because the range of values is small and bounded.

### Approach 2: look two characters ahead

Walk from left to right. At position i, check whether the two characters `s[i..i+2]` form one of the six subtractive pairs. If they do, add the whole pair's value (4, 9, 40, 90, 400, 900) and step two places. If not, add one symbol's value and step one place. O(n) time, O(1) memory.

### Approach 3: compare with the symbol to the right

A subtractive pair always looks like "small then large". Conversely, in standard form every spot where a small symbol stands before a larger one is a subtractive pair. So there is no need to list the six pairs. At each symbol, compare its value with the symbol right after it:
- smaller: **subtract** its value;
- equal or larger, or it is the last symbol: **add** it.

This works because `IV = −1 + 5 = 4`: subtracting the small symbol and then adding the large one gives exactly the pair's value. This is [[en/concepts/subtractive-notation|Subtractive Notation]] written as one comparison. O(n) time, O(1) memory.

The table below runs `CDXLIV`:

| i | symbol | value | next symbol | sign | total after the step |
|---|---|---|---|---|---|
| 0 | C | 100 | D (500) | − | −100 |
| 1 | D | 500 | X (10) | + | 400 |
| 2 | X | 10 | L (50) | − | 390 |
| 3 | L | 50 | I (1) | + | 440 |
| 4 | I | 1 | V (5) | − | 439 |
| 5 | V | 5 | end of string | + | **444** |

The total can be negative along the way, like −100 after the first step. That's fine: the larger symbol right after always makes up for it.

```mermaid
flowchart TB
  S["The string CDXLIV"]
  A["C before D: −100"]
  B["D: +500, total 400"]
  C["X before L: −10, total 390"]
  D["L: +50, total 440"]
  E["I before V: −1, total 439"]
  F["V is last: +5<br/>result 444"]
  S --> A --> B --> C --> D --> E --> F
```

| Approach | Time per read | Extra memory | Catches malformed strings? |
|---|---|---|---|
| Table of 3999 strings | O(n) to hash, plus building the table once | 3999 strings | Yes |
| Look two characters ahead | O(n) | O(1) | No |
| Compare with the next symbol | O(n) | O(1) | No |

With n ≤ 15, all three are fast. The real difference is the last column: approaches 2 and 3 trust the problem's promise that the input is in standard form.

## Runnable example

[TypeScript](../code/neetcode-roman-to-integer/solution.ts) · [Python](../code/neetcode-roman-to-integer/solution.py) · [Go](../code/neetcode-roman-to-integer/solution.go) · [Java](../code/neetcode-roman-to-integer/solution.java) · [JavaScript](../code/neetcode-roman-to-integer/solution.js) · [PHP](../code/neetcode-roman-to-integer/solution.php) · [Rust](../code/neetcode-roman-to-integer/solution.rs)

```ts
const VALUE: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }

// Approach 1: brute force. Write every number from 1 to 3999 as a Roman numeral, then look up in reverse.
// Only possible because the problem caps the value at 3999.
const PAIRS: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
]
function intToRoman(n: number): string {
    let out = ""
    for (const [v, sym] of PAIRS) {
        while (n >= v) { out += sym; n -= v }
    }
    return out
}
let table: Map<string, number> | null = null
function romanToIntTable(s: string): number {
    if (table === null) {
        table = new Map()
        for (let n = 1; n <= 3999; n++) table.set(intToRoman(n), n)
    }
    return table.get(s) ?? -1
}

// Approach 2: look two characters ahead. On one of the six subtractive pairs (IV, IX, XL, XC, CD, CM)
// add the whole pair's value and step two places, otherwise add one symbol.
const SUBTRACTIVE: Record<string, number> = { IV: 4, IX: 9, XL: 40, XC: 90, CD: 400, CM: 900 }
function romanToIntPairs(s: string): number {
    let total = 0
    let i = 0
    while (i < s.length) {
        const pair = SUBTRACTIVE[s.slice(i, i + 2)]
        if (pair !== undefined) { total += pair; i += 2 }
        else { total += VALUE[s[i]]; i += 1 }
    }
    return total
}

// Approach 3: compare with the symbol to the right. Smaller than the next symbol: subtract, otherwise add.
function romanToInt(s: string): number {
    let total = 0
    for (let i = 0; i < s.length; i++) {
        const v = VALUE[s[i]]
        if (i + 1 < s.length && v < VALUE[s[i + 1]]) total -= v
        else total += v
    }
    return total
}
```

```python
VALUE = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}

# Approach 1: brute force. Write every number from 1 to 3999 as a Roman numeral, then look up in reverse.
# Only possible because the problem caps the value at 3999.
PAIRS = [
    (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
    (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I"),
]


def int_to_roman(n: int) -> str:
    out = []
    for v, sym in PAIRS:
        while n >= v:
            out.append(sym)
            n -= v
    return "".join(out)


_table: dict[str, int] = {}


def roman_to_int_table(s: str) -> int:
    if not _table:
        for n in range(1, 4000):
            _table[int_to_roman(n)] = n
    return _table.get(s, -1)


# Approach 2: look two characters ahead. On one of the six subtractive pairs (IV, IX, XL, XC, CD, CM)
# add the whole pair's value and step two places, otherwise add one symbol.
SUBTRACTIVE = {"IV": 4, "IX": 9, "XL": 40, "XC": 90, "CD": 400, "CM": 900}


def roman_to_int_pairs(s: str) -> int:
    total, i = 0, 0
    while i < len(s):
        pair = SUBTRACTIVE.get(s[i:i + 2])
        if pair is not None:
            total += pair
            i += 2
        else:
            total += VALUE[s[i]]
            i += 1
    return total


# Approach 3: compare with the symbol to the right. Smaller than the next symbol: subtract, otherwise add.
def roman_to_int(s: str) -> int:
    total = 0
    for i, ch in enumerate(s):
        v = VALUE[ch]
        if i + 1 < len(s) and v < VALUE[s[i + 1]]:
            total -= v
        else:
            total += v
    return total
```

```go
// value is keyed by byte: a Roman string is ASCII only, so s[i] is one symbol.
var value = map[byte]int{'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}

// Approach 1: brute force. Write every number from 1 to 3999 as a Roman numeral, then look up in reverse.
// Only possible because the problem caps the value at 3999.
var pairVals = []int{1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1}
var pairSyms = []string{"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"}

func intToRoman(n int) string {
	var b strings.Builder
	for k, v := range pairVals {
		for n >= v {
			b.WriteString(pairSyms[k])
			n -= v
		}
	}
	return b.String()
}

var table map[string]int

func romanToIntTable(s string) int {
	if table == nil {
		table = make(map[string]int, 3999)
		for n := 1; n <= 3999; n++ {
			table[intToRoman(n)] = n
		}
	}
	if v, ok := table[s]; ok {
		return v
	}
	return -1
}

// Approach 2: look two characters ahead. On one of the six subtractive pairs (IV, IX, XL, XC, CD, CM)
// add the whole pair's value and step two places, otherwise add one symbol.
var subtractive = map[string]int{"IV": 4, "IX": 9, "XL": 40, "XC": 90, "CD": 400, "CM": 900}

func romanToIntPairs(s string) int {
	total, i := 0, 0
	for i < len(s) {
		if i+1 < len(s) {
			if v, ok := subtractive[s[i:i+2]]; ok {
				total += v
				i += 2
				continue
			}
		}
		total += value[s[i]]
		i++
	}
	return total
}

// Approach 3: compare with the symbol to the right. Smaller than the next symbol: subtract, otherwise add.
func romanToInt(s string) int {
	total := 0
	for i := 0; i < len(s); i++ {
		v := value[s[i]]
		if i+1 < len(s) && v < value[s[i+1]] {
			total -= v
		} else {
			total += v
		}
	}
	return total
}
```

```java
import java.util.HashMap;
import java.util.Map;

// A 128-slot table by ASCII code: an array index lookup, no boxing as with HashMap.
static final int[] VALUE = new int[128];
static {
    VALUE['I'] = 1; VALUE['V'] = 5; VALUE['X'] = 10; VALUE['L'] = 50;
    VALUE['C'] = 100; VALUE['D'] = 500; VALUE['M'] = 1000;
}

// Approach 1: brute force. Write every number from 1 to 3999 as a Roman numeral, then look up in reverse.
// Only possible because the problem caps the value at 3999.
static final int[] PAIR_VALS = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
static final String[] PAIR_SYMS = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};

static String intToRoman(int n) {
    StringBuilder sb = new StringBuilder();
    for (int k = 0; k < PAIR_VALS.length; k++) {
        while (n >= PAIR_VALS[k]) {
            sb.append(PAIR_SYMS[k]);
            n -= PAIR_VALS[k];
        }
    }
    return sb.toString();
}

static Map<String, Integer> table = null;

static int romanToIntTable(String s) {
    if (table == null) {
        table = new HashMap<>();
        for (int n = 1; n <= 3999; n++) table.put(intToRoman(n), n);
    }
    return table.getOrDefault(s, -1);
}

// Approach 2: look two characters ahead. On one of the six subtractive pairs (IV, IX, XL, XC, CD, CM)
// add the whole pair's value and step two places, otherwise add one symbol.
static final Map<String, Integer> SUBTRACTIVE = Map.of(
    "IV", 4, "IX", 9, "XL", 40, "XC", 90, "CD", 400, "CM", 900);

static int romanToIntPairs(String s) {
    int total = 0, i = 0;
    while (i < s.length()) {
        if (i + 1 < s.length()) {
            Integer pair = SUBTRACTIVE.get(s.substring(i, i + 2));
            if (pair != null) {
                total += pair;
                i += 2;
                continue;
            }
        }
        total += VALUE[s.charAt(i)];
        i++;
    }
    return total;
}

// Approach 3: compare with the symbol to the right. Smaller than the next symbol: subtract, otherwise add.
static int romanToInt(String s) {
    int total = 0;
    for (int i = 0; i < s.length(); i++) {
        int v = VALUE[s.charAt(i)];
        if (i + 1 < s.length() && v < VALUE[s.charAt(i + 1)]) total -= v;
        else total += v;
    }
    return total;
}
```

```js
const VALUE = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }

// Approach 1: brute force. Write every number from 1 to 3999 as a Roman numeral, then look up in reverse.
// Only possible because the problem caps the value at 3999.
const PAIRS = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
]
function intToRoman(n) {
    let out = ""
    for (const [v, sym] of PAIRS) {
        while (n >= v) { out += sym; n -= v }
    }
    return out
}
let table = null
function romanToIntTable(s) {
    if (table === null) {
        table = new Map()
        for (let n = 1; n <= 3999; n++) table.set(intToRoman(n), n)
    }
    return table.get(s) ?? -1
}

// Approach 2: look two characters ahead. On one of the six subtractive pairs (IV, IX, XL, XC, CD, CM)
// add the whole pair's value and step two places, otherwise add one symbol.
const SUBTRACTIVE = { IV: 4, IX: 9, XL: 40, XC: 90, CD: 400, CM: 900 }
function romanToIntPairs(s) {
    let total = 0
    let i = 0
    while (i < s.length) {
        const pair = SUBTRACTIVE[s.slice(i, i + 2)]
        if (pair !== undefined) { total += pair; i += 2 }
        else { total += VALUE[s[i]]; i += 1 }
    }
    return total
}

// Approach 3: compare with the symbol to the right. Smaller than the next symbol: subtract, otherwise add.
function romanToInt(s) {
    let total = 0
    for (let i = 0; i < s.length; i++) {
        const v = VALUE[s[i]]
        if (i + 1 < s.length && v < VALUE[s[i + 1]]) total -= v
        else total += v
    }
    return total
}
```

```php
<?php
const VALUE = ['I' => 1, 'V' => 5, 'X' => 10, 'L' => 50, 'C' => 100, 'D' => 500, 'M' => 1000];

// Approach 1: brute force. Write every number from 1 to 3999 as a Roman numeral, then look up in reverse.
// Only possible because the problem caps the value at 3999.
const PAIRS = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];

function intToRoman(int $n): string {
    $out = '';
    foreach (PAIRS as [$v, $sym]) {
        while ($n >= $v) {
            $out .= $sym;
            $n -= $v;
        }
    }
    return $out;
}

function romanToIntTable(string $s): int {
    static $table = null;
    if ($table === null) {
        $table = [];
        for ($n = 1; $n <= 3999; $n++) $table[intToRoman($n)] = $n;
    }
    return $table[$s] ?? -1;
}

// Approach 2: look two characters ahead. On one of the six subtractive pairs (IV, IX, XL, XC, CD, CM)
// add the whole pair's value and step two places, otherwise add one symbol.
const SUBTRACTIVE = ['IV' => 4, 'IX' => 9, 'XL' => 40, 'XC' => 90, 'CD' => 400, 'CM' => 900];

function romanToIntPairs(string $s): int {
    $total = 0;
    $i = 0;
    $n = strlen($s);
    while ($i < $n) {
        $pair = SUBTRACTIVE[substr($s, $i, 2)] ?? null;
        if ($pair !== null) {
            $total += $pair;
            $i += 2;
        } else {
            $total += VALUE[$s[$i]];
            $i += 1;
        }
    }
    return $total;
}

// Approach 3: compare with the symbol to the right. Smaller than the next symbol: subtract, otherwise add.
function romanToInt(string $s): int {
    $total = 0;
    $n = strlen($s);
    for ($i = 0; $i < $n; $i++) {
        $v = VALUE[$s[$i]];
        if ($i + 1 < $n && $v < VALUE[$s[$i + 1]]) $total -= $v;
        else $total += $v;
    }
    return $total;
}
```

```rust
// Rust strings don't allow s[i]; the input is ASCII only, so read it by byte.
fn value(b: u8) -> i32 {
    match b {
        b'I' => 1,
        b'V' => 5,
        b'X' => 10,
        b'L' => 50,
        b'C' => 100,
        b'D' => 500,
        b'M' => 1000,
        _ => 0,
    }
}

// Approach 1: brute force. Write every number from 1 to 3999 as a Roman numeral, then look up in reverse.
// Only possible because the problem caps the value at 3999.
const PAIRS: [(i32, &str); 13] = [
    (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
    (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I"),
];

fn int_to_roman(mut n: i32) -> String {
    let mut out = String::new();
    for &(v, sym) in PAIRS.iter() {
        while n >= v {
            out.push_str(sym);
            n -= v;
        }
    }
    out
}

fn build_table() -> HashMap<String, i32> {
    (1..=3999).map(|n| (int_to_roman(n), n)).collect()
}

fn roman_to_int_table(table: &HashMap<String, i32>, s: &str) -> i32 {
    *table.get(s).unwrap_or(&-1)
}

// Approach 2: look two characters ahead. On one of the six subtractive pairs (IV, IX, XL, XC, CD, CM)
// add the whole pair's value and step two places, otherwise add one symbol.
fn roman_to_int_pairs(s: &str) -> i32 {
    let b = s.as_bytes();
    let (mut total, mut i) = (0, 0);
    while i < b.len() {
        let pair = if i + 1 < b.len() {
            match (b[i], b[i + 1]) {
                (b'I', b'V') => 4,
                (b'I', b'X') => 9,
                (b'X', b'L') => 40,
                (b'X', b'C') => 90,
                (b'C', b'D') => 400,
                (b'C', b'M') => 900,
                _ => 0,
            }
        } else {
            0
        };
        if pair > 0 {
            total += pair;
            i += 2;
        } else {
            total += value(b[i]);
            i += 1;
        }
    }
    total
}

// Approach 3: compare with the symbol to the right. Smaller than the next symbol: subtract, otherwise add.
fn roman_to_int(s: &str) -> i32 {
    let b = s.as_bytes();
    let mut total = 0;
    for i in 0..b.len() {
        let v = value(b[i]);
        if i + 1 < b.len() && v < value(b[i + 1]) {
            total -= v;
        } else {
            total += v;
        }
    }
    total
}
```

Each file checks 9 cases. The eight fixed cases cover a single symbol, two subtractive pairs on their own, numbers with subtractive pairs in several columns such as 444 and 890, the year 2026, and the largest value 3999. The ninth case writes every number from 1 to 3999 as a Roman numeral, reads it back with all three approaches, and requires all three to return the original number. The result in all seven languages:

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- **Comparing with the previous symbol instead of the next one.** A symbol's sign is decided by the symbol **after** it. To scan right to left instead, compare with the symbol just read (on the right), and subtract when the current symbol is smaller than it.
- **Thinking approach 3 also checks validity.** It doesn't. It returns 999 for `IM` and 10 for `IIX`, though neither is in standard form (999 is `CMXCIX`, 8 is `VIII`). Standard form only lets I stand before V and X, X before L and C, and C before D and M. The problem guarantees valid input, so this doesn't break the solution, but checking validity needs approach 1 or a rewrite-and-compare step.
- **Thinking the running total is never negative.** For `CD`, the total after the first symbol is −100. An unsigned type would break here.
- **TypeScript, JavaScript: reading past the end without an error.** `VALUE[s[i + 1]]` at the last symbol is `undefined`, and `v < undefined` is `false`, so the last symbol is still added. The code works by luck. The version above still writes the `i + 1 < s.length` condition to make the intent clear.
- **Go: `s[i:i+2]` at the last character panics.** Go's slice expression requires the end index to stay within the length. Python, TypeScript and PHP return a shorter string without an error. The Go version checks `i+1 < len(s)` before slicing.
- **Rust: `s[i]` doesn't compile on a `&str`.** Rust doesn't allow indexing into a string, because a UTF-8 character can span several bytes. The input is ASCII only, so the Rust version reads `s.as_bytes()` and compares bytes.
- **Java: `HashMap<Character, Integer>` boxes on every lookup.** The Java version uses an `int[128]` array indexed by ASCII code. An array lookup creates no objects.
- **PHP: `$s[$i]` is a one-character string, not a character code.** It works as a key into the `VALUE` array, but don't compare it directly with a number.

## Self-check questions

> [!question]- Why, in standard form, is every spot where a small symbol precedes a larger one a subtractive pair?
> Standard form writes symbols in non-increasing order, except for the six subtractive pairs. So if a symbol is smaller than the one right after it, the order is broken, and only a subtractive pair is allowed to break it.

> [!question]- Read MMCDXCIV with approach 3: which symbols are subtracted, and what is the result?
> C (before D), X (before C) and I (before V) are subtracted. The total is 1000 + 1000 − 100 + 500 − 10 + 100 − 1 + 5 = 2494.

> [!question]- How does the rule change when scanning right to left?
> Keep the value of the symbol just read (on the right). If the current symbol is smaller than that value, subtract it, otherwise add it, then update the value just read. This version never looks ahead, so there is no way to read past the end.

> [!question]- Which of the three approaches returns −1 for IIII, and why?
> Only approach 1. Four in standard form is IV, so IIII isn't in the table of 3999 strings. Approaches 2 and 3 add 1 four times and return 4.

## References

- [LeetCode 13: Roman to Integer](https://leetcode.com/problems/roman-to-integer/)
- [Wikipedia: Roman numerals, Standard form](https://en.wikipedia.org/wiki/Roman_numerals#Standard_form)
- [The Go Programming Language Specification: Slice expressions](https://go.dev/ref/spec#Slice_expressions)
- [The Rust Programming Language: Indexing into Strings](https://doc.rust-lang.org/book/ch08-02-strings.html#indexing-into-strings)
