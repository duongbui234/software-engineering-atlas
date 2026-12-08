---
title: "Excel Sheet Column Title"
description: "Turn a column number into an Excel-style column name (A, Z, AA, ZY…), a base-26 system with no zero digit, so you subtract 1 before every remainder."
date: 2026-12-08
tags: [algorithms, neetcode, math, string]
type: problem
lc: 168
level: beginner
draft: false
lang: en
sources:
  - https://leetcode.com/problems/excel-sheet-column-title/
  - https://leetcode.com/problems/excel-sheet-column-number/
  - https://en.wikipedia.org/wiki/Bijective_numeration
---

> [!tldr] Quick read
> - An Excel column name is a number written in **base 26 with no zero digit**: A is 1, Z is 26, and after Z comes AA. Each letter is worth 1 to 26, not 0 to 25.
> - Because there is no zero digit, the familiar base conversion (`n % 26`, then `n / 26`) goes wrong at every multiple of 26. One subtraction fixes it: take `n − 1` before the remainder. The last letter is `'A' + (n − 1) % 26`, and the rest of the name is `(n − 1) / 26`.
> - The loop runs once per letter of the result. For n up to 2³¹ − 1 the longest name is `FXSHRXW`, 7 letters.
> - Counting column by column from A is also correct but takes n − 1 steps: at n = 10⁸ it needs 264 ms, while subtract-one needs 2 µs.

> [!info] Context
> This is LeetCode problem 168, at [[en/posts/2026-12-01-neetcode-arithmetic|station MISC-07: Arithmetic]] on **the NeetCode Line: Mixed Techniques**. This station splits a number into digits with quotient and remainder. This problem uses exactly that move, except the digit table starts at 1. You only need loops, the remainder operator and how to turn a letter into its character code.

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/digit-decomposition|Digit Decomposition]] splits a number into digits with remainder and quotient. This problem splits in base 26 instead of 10.
> - [[en/concepts/bijective-numeration|Bijective Numeration]] (a number system with no zero digit) writes numbers with digits from 1 to k. Every positive number has exactly one spelling, and only 0 is spelled by the empty string.
> - [[en/concepts/carry-propagation|Carry Propagation]] moves the overflow into the column on the left. Counting column by column uses it when a letter rolls past Z.
> - **ASCII code**: each uppercase letter has a number, `'A'` is 65 and `'Z'` is 90. The letter at position d (counting from 0) is `65 + d`.

## Picture it first: an odometer with no zero notch

Imagine a car's odometer, but each wheel prints only 26 notches, A to Z, with no blank notch. At first there is one wheel showing A. Each time the car moves one notch, the rightmost wheel turns one notch. When a wheel is at Z, it turns back to A and pushes the wheel on its left forward one notch. If there is no wheel on the left yet, a new wheel showing A is added.

The question: after counting to n, what does the odometer show? Turning notch by notch is sure to be right, but it takes n − 1 turns. To read it at once, I need to know which notch each wheel sits on without turning anything.

| Everyday life | Concept |
|---|---|
| One wheel of the odometer | One letter of the column name |
| Notches A to Z | Digits 1 to 26 |
| No blank notch | No zero digit |
| Z turns back to A and pushes the left wheel | Carry left on increment |
| A new wheel showing A | The name gets one letter longer |
| Turning notch by notch from the start | Approach 1, n − 1 increments |
| Reading each wheel's notch directly | Approach 2, subtract 1 then divide by 26 |

```mermaid
flowchart TB
  A["Which notch is the<br/>right wheel on?<br/>(n − 1) % 26"]
  B["Write letter 'A' + notch"]
  C["Drop the right wheel:<br/>n = (n − 1) / 26"]
  D["Is n > 0?"]
  E["Reverse the letters<br/>written: the name"]
  A --> B --> C --> D
  D -- "yes" --> A
  D -- "no" --> E
```

## The problem: column number to column name

Given an integer `columnNumber` with 1 ≤ columnNumber ≤ 2³¹ − 1, return that column's name in an Excel spreadsheet: column 1 is A, column 26 is Z, column 27 is AA, column 28 is AB, and so on. [Original problem: LeetCode 168](https://leetcode.com/problems/excel-sheet-column-title/)

I used to think this was just a conversion to base 26 followed by swapping digits for letters. Try 26: `26 % 26 = 0`, and digit 0 has no letter. If 0 becomes Z and I keep dividing, `26 / 26 = 1` adds an A, giving `AZ`. The right answer is `Z`. The reason is that this system has no zero digit: Z sits at position 26 and is still one letter, not "0 carry 1" as in decimal.

Counting names by length makes this clearer. There are 26 one-letter names (A…Z), 26² = 676 two-letter names (AA…ZZ), and 26³ three-letter names. So ZZ is column 26 + 676 = 702, and AAA is column 703.

## How it works

### Approach 1: count column by column

Keep the current name as an array of digits 0..25, starting at `[0]` (that is, A). Increment n − 1 times. Each increment walks right to left: a letter at Z goes back to A and the walk continues left; the first letter that is not Z goes up by one and the walk stops. If a carry is still left after the walk, put an A in front.

This follows the definition of column order directly, so it serves as the reference to check approach 2. An increment usually changes only the last letter, and only one in 26 increments carries, so the total cost is O(n) time. Memory is O(log n). For n near 2³¹ it is far too slow.

### Approach 2: base 26 with no zero digit

Write n as `n = d_k·26^k + … + d_1·26 + d_0` with each `d_i` from 1 to 26. The last letter is `d_0`. Because `d_0` lies in 1..26:

- `n = 26·q + d_0`, where q is the value of the rest of the name;
- `n − 1 = 26·q + (d_0 − 1)`, and `d_0 − 1` lies in 0..25.

So `(n − 1) % 26` gives exactly `d_0 − 1`, which makes the last letter `'A' + (n − 1) % 26`. And `(n − 1) / 26` (integer division) gives exactly q. Repeat with q until q is 0, then reverse the letters written. This is [[en/concepts/digit-decomposition|Digit Decomposition]] with one shift: subtract 1 to move digits 1..26 down to 0..25 before splitting.

By hand with n = 701:

| Round | n | n − 1 | (n − 1) % 26 | Letter | (n − 1) / 26 |
|---|---|---|---|---|---|
| 1 | 701 | 700 | 24 | Y | 26 |
| 2 | 26 | 25 | 25 | Z | 0 |

Reading backwards gives `ZY`. Check: Z·26 + Y = 26·26 + 25 = 701.

With n = 26, the first round gives `(26 − 1) % 26 = 25`, letter Z, then `25 / 26 = 0`, stop. Subtracting 1 is exactly what the usual base conversion is missing.

Each round divides n by 26, so the number of rounds equals the number of letters in the result, O(log₂₆ n). For n = 2³¹ − 1 that is 7 rounds, giving `FXSHRXW`. Memory is just the result string.

The reverse direction is LeetCode 171 (Excel Sheet Column Number): read left to right, `n = n·26 + (letter − 'A' + 1)`. The runnable files use it for a round-trip check.

| Approach | Time | Extra memory |
|---|---|---|
| Count column by column | O(n) | O(log n) |
| Subtract 1, divide by 26 | O(log n) | O(log n) for the result |

### Measurement: counting columns vs dividing by 26

The measurement block in `solution.ts`, on Node 24:

| n | Column name | Count column by column | Subtract 1, divide by 26 |
|---|---|---|---|
| 10⁶ | BDWGN | 2.7 ms | 0.8 µs |
| 10⁷ | UVXWJ | 26.8 ms | 1.2 µs |
| 10⁸ | HJUNYV | 264.0 ms | 1.9 µs |

Approach 1 grows linearly with n. At the limit 2³¹ − 1 it would need about 5.7 seconds, while approach 2 still takes 7 rounds.

## Runnable example

[TypeScript](../code/neetcode-excel-sheet-column-title/solution.ts) · [Python](../code/neetcode-excel-sheet-column-title/solution.py) · [Go](../code/neetcode-excel-sheet-column-title/solution.go) · [Java](../code/neetcode-excel-sheet-column-title/solution.java) · [JavaScript](../code/neetcode-excel-sheet-column-title/solution.js) · [PHP](../code/neetcode-excel-sheet-column-title/solution.php) · [Rust](../code/neetcode-excel-sheet-column-title/solution.rs)

```ts
// Approach 1: count like an odometer. Start at "A" and increment the column name n − 1 times.
// Each increment: a last letter other than Z moves up one; a Z wraps to A and carries left.
function convertToTitleCount(n: number): string {
    const s: number[] = [0] // 0 is A, 25 is Z
    for (let step = 1; step < n; step++) {
        let i = s.length - 1
        while (i >= 0 && s[i] === 25) {
            s[i] = 0
            i--
        }
        if (i < 0) s.unshift(0) // ZZ…Z → AA…A, add a letter at the front
        else s[i]++
    }
    return s.map(d => String.fromCharCode(65 + d)).join("")
}

// Approach 2: base 26 with no zero digit (digits run from 1 to 26).
// Subtract 1 before taking the remainder to shift the digit to 0..25, then divide by 26.
function convertToTitle(n: number): string {
    const out: string[] = []
    while (n > 0) {
        n-- // Z is 26: (26 − 1) % 26 = 25 → "Z", and 26 − 1 divided by 26 is 0, stop
        out.push(String.fromCharCode(65 + (n % 26)))
        n = Math.floor(n / 26)
    }
    return out.reverse().join("")
}

// The reverse direction (LeetCode 171), used for the round-trip check.
function titleToNumber(title: string): number {
    let n = 0
    for (const ch of title) n = n * 26 + (ch.charCodeAt(0) - 64)
    return n
}
```

```python
# Approach 1: count like an odometer. Start at "A" and increment the column name n − 1 times.
# Each increment: a last letter other than Z moves up one; a Z wraps to A and carries left.
def convert_to_title_count(n: int) -> str:
    s = [0]  # 0 is A, 25 is Z
    for _ in range(1, n):
        i = len(s) - 1
        while i >= 0 and s[i] == 25:
            s[i] = 0
            i -= 1
        if i < 0:
            s.insert(0, 0)  # ZZ…Z → AA…A, add a letter at the front
        else:
            s[i] += 1
    return "".join(chr(65 + d) for d in s)


# Approach 2: base 26 with no zero digit (digits run from 1 to 26).
# Subtract 1 before taking the remainder to shift the digit to 0..25, then divide by 26.
def convert_to_title(n: int) -> str:
    out = []
    while n > 0:
        n, r = divmod(n - 1, 26)  # Z is 26: divmod(25, 26) = (0, 25) → "Z", stop
        out.append(chr(65 + r))
    return "".join(reversed(out))


# The reverse direction (LeetCode 171), used for the round-trip check.
def title_to_number(title: str) -> int:
    n = 0
    for ch in title:
        n = n * 26 + (ord(ch) - 64)
    return n
```

```go
// Approach 1: count like an odometer. Start at "A" and increment the column name n − 1 times.
// Each increment: a last letter other than Z moves up one; a Z wraps to A and carries left.
func convertToTitleCount(n int) string {
	s := []byte{'A'}
	for step := 1; step < n; step++ {
		i := len(s) - 1
		for i >= 0 && s[i] == 'Z' {
			s[i] = 'A'
			i--
		}
		if i < 0 {
			s = append([]byte{'A'}, s...) // ZZ…Z → AA…A, add a letter at the front
		} else {
			s[i]++
		}
	}
	return string(s)
}

// Approach 2: base 26 with no zero digit (digits run from 1 to 26).
// Subtract 1 before taking the remainder to shift the digit to 0..25, then divide by 26.
func convertToTitle(n int) string {
	var out []byte
	for n > 0 {
		n-- // Z is 26: (26 − 1) % 26 = 25 → "Z", and 25 / 26 = 0, stop
		out = append(out, byte('A'+n%26))
		n /= 26
	}
	for i, j := 0, len(out)-1; i < j; i, j = i+1, j-1 {
		out[i], out[j] = out[j], out[i]
	}
	return string(out)
}

// The reverse direction (LeetCode 171), used for the round-trip check.
func titleToNumber(title string) int {
	n := 0
	for _, ch := range title {
		n = n*26 + int(ch-'A'+1)
	}
	return n
}
```

```java
// Approach 1: count like an odometer. Start at "A" and increment the column name n − 1 times.
// Each increment: a last letter other than Z moves up one; a Z wraps to A and carries left.
static String convertToTitleCount(int n) {
    StringBuilder s = new StringBuilder("A");
    for (int step = 1; step < n; step++) {
        int i = s.length() - 1;
        while (i >= 0 && s.charAt(i) == 'Z') {
            s.setCharAt(i, 'A');
            i--;
        }
        if (i < 0) s.insert(0, 'A'); // ZZ…Z → AA…A, add a letter at the front
        else s.setCharAt(i, (char) (s.charAt(i) + 1));
    }
    return s.toString();
}

// Approach 2: base 26 with no zero digit (digits run from 1 to 26).
// Subtract 1 before taking the remainder to shift the digit to 0..25, then divide by 26.
static String convertToTitle(int n) {
    StringBuilder out = new StringBuilder();
    while (n > 0) {
        n--; // Z is 26: (26 − 1) % 26 = 25 → "Z", and 25 / 26 = 0, stop
        out.append((char) ('A' + n % 26)); // without (char), append writes a number
        n /= 26;
    }
    return out.reverse().toString();
}

// The reverse direction (LeetCode 171), used for the round-trip check.
static int titleToNumber(String title) {
    int n = 0;
    for (char ch : title.toCharArray()) n = n * 26 + (ch - 'A' + 1);
    return n;
}
```

```js
// Approach 1: count like an odometer. Start at "A" and increment the column name n − 1 times.
// Each increment: a last letter other than Z moves up one; a Z wraps to A and carries left.
function convertToTitleCount(n) {
    const s = [0] // 0 is A, 25 is Z
    for (let step = 1; step < n; step++) {
        let i = s.length - 1
        while (i >= 0 && s[i] === 25) {
            s[i] = 0
            i--
        }
        if (i < 0) s.unshift(0) // ZZ…Z → AA…A, add a letter at the front
        else s[i]++
    }
    return s.map(d => String.fromCharCode(65 + d)).join("")
}

// Approach 2: base 26 with no zero digit (digits run from 1 to 26).
// Subtract 1 before taking the remainder to shift the digit to 0..25, then divide by 26.
function convertToTitle(n) {
    const out = []
    while (n > 0) {
        n-- // Z is 26: (26 − 1) % 26 = 25 → "Z", and 26 − 1 divided by 26 is 0, stop
        out.push(String.fromCharCode(65 + (n % 26)))
        n = Math.floor(n / 26) // JS's / gives a float, so round down
    }
    return out.reverse().join("")
}

// The reverse direction (LeetCode 171), used for the round-trip check.
function titleToNumber(title) {
    let n = 0
    for (const ch of title) n = n * 26 + (ch.charCodeAt(0) - 64)
    return n
}
```

```php
<?php
// Approach 1: count like an odometer. Start at "A" and increment the column name n − 1 times.
// Each increment: a last letter other than Z moves up one; a Z wraps to A and carries left.
function convertToTitleCount(int $n): string {
    $s = [0]; // 0 is A, 25 is Z
    for ($step = 1; $step < $n; $step++) {
        $i = count($s) - 1;
        while ($i >= 0 && $s[$i] === 25) {
            $s[$i] = 0;
            $i--;
        }
        if ($i < 0) array_unshift($s, 0); // ZZ…Z → AA…A, add a letter at the front
        else $s[$i]++;
    }
    return implode('', array_map(fn($d) => chr(65 + $d), $s));
}

// Approach 2: base 26 with no zero digit (digits run from 1 to 26).
// Subtract 1 before taking the remainder to shift the digit to 0..25, then divide by 26.
function convertToTitle(int $n): string {
    $out = '';
    while ($n > 0) {
        $n--; // Z is 26: (26 − 1) % 26 = 25 → "Z", and intdiv(25, 26) = 0, stop
        $out = chr(65 + $n % 26) . $out;
        $n = intdiv($n, 26); // $n / 26 gives a float, so the loop would not stop on time
    }
    return $out;
}

// The reverse direction (LeetCode 171), used for the round-trip check.
function titleToNumber(string $title): int {
    $n = 0;
    foreach (str_split($title) as $ch) $n = $n * 26 + (ord($ch) - 64);
    return $n;
}
```

```rust
// Approach 1: count like an odometer. Start at "A" and increment the column name n − 1 times.
// Each increment: a last letter other than Z moves up one; a Z wraps to A and carries left.
fn convert_to_title_count(n: i32) -> String {
    let mut s: Vec<u8> = vec![b'A'];
    for _ in 1..n {
        let mut i = s.len();
        while i > 0 && s[i - 1] == b'Z' {
            s[i - 1] = b'A';
            i -= 1;
        }
        if i == 0 {
            s.insert(0, b'A'); // ZZ…Z → AA…A, add a letter at the front
        } else {
            s[i - 1] += 1;
        }
    }
    String::from_utf8(s).unwrap()
}

// Approach 2: base 26 with no zero digit (digits run from 1 to 26).
// Subtract 1 before taking the remainder to shift the digit to 0..25, then divide by 26.
fn convert_to_title(column_number: i32) -> String {
    let mut n = column_number;
    let mut out: Vec<u8> = Vec::new();
    while n > 0 {
        n -= 1; // Z is 26: (26 − 1) % 26 = 25 → "Z", and 25 / 26 = 0, stop
        out.push(b'A' + (n % 26) as u8);
        n /= 26;
    }
    out.reverse();
    String::from_utf8(out).unwrap()
}

// The reverse direction (LeetCode 171), used for the round-trip check.
fn title_to_number(title: &str) -> i64 {
    title.bytes().fold(0i64, |n, ch| n * 26 + (ch - b'A' + 1) as i64)
}
```

Each file checks 12 cases. Ten fixed cases cover A, Z, AA, AB, AZ, ZY, ZZ, AAA, ZZZ and n = 2³¹ − 1. The eleventh compares approach 1 with approach 2 for every n from 1 to 5,000. The twelfth draws 300 random numbers up to 2³¹ − 1 with the same Park-Miller generator in every language, converts each to a name and back with the LeetCode 171 function, and requires the original number. Output in all seven languages:

```text
12/12 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurements above, before the result line:

```text
n=1000000: BDWGN; count column by column 2.7 ms; base 26 0.8 µs; match: true
n=10000000: UVXWJ; count column by column 26.8 ms; base 26 1.2 µs; match: true
n=100000000: HJUNYV; count column by column 264.0 ms; base 26 1.9 µs; match: true
12/12 cases passed
```

## Misconceptions and common traps

- **Taking the remainder before subtracting 1.** `n % 26` is 0 at every multiple of 26 (Z, AZ, ZZ…). Adding "0 means Z" without fixing the quotient turns 26 into `AZ` and 52 into `BZ`. Subtract 1 first, then take both the remainder and the quotient.
- **Subtracting 1 once at the start instead of every round.** Every letter lies in 1..26, so every round needs the shift. Subtracting only once turns n = 27 into `BA` instead of `AA`.
- **Forgetting to reverse.** The loop produces letters right to left. For 28, appending directly gives `BA` instead of `AB`.
- **Treating this as base 27 with an unused zero.** The zero-free system still has only 26 digits. Every positive number has exactly one name, and each name maps to exactly one number.
- **JavaScript and PHP: `/` gives a float.** `25 / 26` is 0.96, not 0, so the loop runs on and produces junk letters. Use `Math.floor` or `intdiv`.
- **Java: `append('A' + n % 26)` writes a number.** `'A' + int` has type `int`, so `StringBuilder` writes digits such as "90" instead of Z. Cast to `(char)`.
- **Python: `chr(64 + n % 26)` gives `@` when the remainder is 0.** It is the same missing-zero bug in another form.
- **Go: `'A' + n%26` has type `int`.** The constant `'A'` is untyped, so it takes on `n`'s type. Convert with `byte(...)` before appending to a `[]byte`. And `string(x)` with an `int` x gives the character with code x, not its digits, and `go vet` flags that line.
- **Overflow?** n is at most 2³¹ − 1, so `n − 1` cannot overflow. The LeetCode 171 inverse multiplies by 26 and adds; for `FXSHRXW` the result is exactly 2³¹ − 1, a tight fit for a 32-bit `int`, and any name after it overflows.

## Self-check questions

> [!question]- What is column 52 called, and why does n % 26 go wrong here?
> `(52 − 1) % 26 = 25` is Z, `(52 − 1) / 26 = 1` is A. The name is `AZ`. With `52 % 26 = 0` no letter matches 0, and if 0 becomes Z while still using `52 / 26 = 2`, the answer is `BZ`, which is wrong.

> [!question]- What column number is AAA, and why?
> There are 26 one-letter names and 26² = 676 two-letter names, 702 names in total before any three-letter name. AAA is the first three-letter name, so it is column 703. Directly: 1·26² + 1·26 + 1 = 703.

> [!question]- Why does (n − 1) / 26 give exactly the value of the rest of the name?
> Write `n = 26·q + d` with the last letter d in 1..26. Then `n − 1 = 26·q + (d − 1)` with `d − 1` in 0..25, so integer division gives exactly q and the remainder is `d − 1`.

> [!question]- If names used 10 letters A…J instead of 26, how would the solution change?
> Replace 26 with 10: the last letter is `'A' + (n − 1) % 10`, the rest is `(n − 1) / 10`. It is still a number system with no zero digit, in base 10.

## References

- [LeetCode 168: Excel Sheet Column Title](https://leetcode.com/problems/excel-sheet-column-title/)
- [LeetCode 171: Excel Sheet Column Number](https://leetcode.com/problems/excel-sheet-column-number/)
- [Wikipedia: Bijective numeration](https://en.wikipedia.org/wiki/Bijective_numeration)
