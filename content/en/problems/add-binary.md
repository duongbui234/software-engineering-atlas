---
title: "Add Binary"
description: "Add two binary strings up to 10,000 bits long by column addition: start from the last bit, write the sum's low bit and carry its high bit to the next column."
date: 2026-12-08
tags: [algorithms, neetcode, bits, string, math]
type: problem
lc: 67
level: beginner
draft: false
lang: en
sources:
  - https://leetcode.com/problems/add-binary/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html#parseLong(java.lang.String,int)
  - https://pkg.go.dev/strconv#ParseInt
  - https://pkg.go.dev/math/big
---

> [!tldr] Quick read
> - Both strings can be 10,000 bits long, so they **can't be converted to machine numbers**: a 64-bit integer holds only 64 columns, and a JavaScript `Number` is exact only up to 2⁵³.
> - Add the way you learned in primary school, but in base 2: start at the last bit of both strings, add the two bits and the carry, write `sum & 1`, carry `sum >> 1`. The carry is only ever 0 or 1.
> - The loop runs until **both strings and the carry** are used up, so that `"1" + "1"` gives `"10"`. O(max(m, n)) time.
> - The XOR-and-AND rounds from this station's anchor problem are also correct, but a long carry chain such as `"11…1" + "1"` needs n + 1 rounds of O(n) each. At 10,000 bits it takes about 400 ms, while column addition stays under 1 ms.

> [!info] Context
> This is LeetCode problem 67, at [[en/posts/2026-12-01-neetcode-bit-manipulation|station MISC-08: Bit Manipulation]] on **the NeetCode Line: Mixed Techniques**. The station's anchor problem, [[en/problems/sum-of-two-integers|Sum of Two Integers]], adds two numbers inside a 32-bit word with XOR and AND. Here the numbers are longer than any machine word, so I go back to adding column by column on strings. You only need loops and reading one character of a string.

> [!abstract]- Quick glossary for this post (click to open)
> - **Bit**: one binary digit, 0 or 1. The last bit of the string is the lowest bit, with weight 1.
> - [[en/concepts/carry-propagation|Carry Propagation]] is the procedure of adding column by column from the lowest one up and carrying the overflow to the next column.
> - [[en/concepts/bitwise-carry|Bitwise Carry]] finds the carry for a whole word at once: XOR gives the partial sum, AND shifted left gives the carry.
> - **Machine number**: a fixed-width integer type such as a 32-bit `int` or a 64-bit `long`. A value that needs more columns overflows.
> - **Big integer**: an integer type with no width limit, such as JavaScript's `BigInt`, Python's `int`, Go's `math/big` and Java's `BigInteger`.

## Picture it first: column addition on squared paper

In primary school I added two numbers by writing one under the other, aligned on the right. Start at the units column: add the two digits, write the units digit of the sum, and carry the rest to the column on the left. When one number runs out, treat its digits as 0. When both run out but a carry is left, write one more digit at the front.

In base 2 everything is the same, only the addition table is shorter: `0 + 0 = 0`, `0 + 1 = 1`, `1 + 1 = 10` (write 0, carry 1), and `1 + 1 + carry 1 = 11` (write 1, carry 1).

| Everyday life | Concept |
|---|---|
| Two numbers aligned on the right | Two indexes `i`, `j` starting at the end of `a` and `b` |
| One column on the paper | One iteration of the loop |
| Adding two digits and the carry | `sum = carry + a[i] + b[j]` |
| Writing the units digit of the sum | Write `sum & 1` |
| Carrying to the left column | `carry = sum >> 1` |
| A number that ran out counts as 0 | Skip a string whose index is used up |
| Writing one more digit at the front | The loop goes on while `carry` is left |

```mermaid
flowchart TB
  A["Put i, j on the last bit<br/>carry = 0"]
  B["Bits left in a or b,<br/>or a carry left?"]
  C["sum = carry + bit of a<br/>+ bit of b (0 if none)"]
  D["Write sum & 1<br/>carry = sum >> 1"]
  E["Move i, j one column left"]
  F["Reverse what was written<br/>for the result"]
  A --> B
  B -- "yes" --> C --> D --> E --> B
  B -- "no" --> F
```

## The problem: adding two numbers too long for any machine type

You get two strings `a` and `b`, each 1 to 10⁴ characters long, made only of `0` and `1`. Neither has a leading zero, except the string `"0"` itself. Return the sum of the two numbers, also as a binary string with no leading zeros. [Original problem, LeetCode 67](https://leetcode.com/problems/add-binary/)

I used to think I only had to convert both strings to numbers, add them, and convert back. For short strings that's right. But 10⁴ bits is a number around 10³⁰¹⁰, and no machine type can hold it:
- JavaScript: `parseInt(s, 2)` returns a `Number`, exact only up to 2⁵³. With 54 one bits it rounds up to 2⁵⁴, so `"11…1"` (54 bits) plus `"0"` gives a wrong 55-character string.
- Java: `Long.parseLong(s, 2)` throws `NumberFormatException` when the value exceeds 2⁶³ − 1.
- Go: `strconv.ParseInt(s, 2, 64)` returns a "value out of range" error.

Big-integer types (`BigInt`, Python's `int`, `math/big`, `BigInteger`) solve the problem, but PHP only has one through the GMP or BCMath extensions, and Rust's standard library has none. This problem wants me to do the adding myself.

## How it works

### Approach 1: XOR and AND in rounds

The station's anchor problem adds two words in a loop: the partial sum is `x XOR y`, the carry is `(x AND y)` shifted left one column, until the carry is 0 ([[en/concepts/bitwise-carry|Bitwise Carry]]). This doesn't need a machine word: it works on a bit array of any length.

- Turn both strings into bit arrays, with slot 0 as the lowest bit. The arrays have `max(m, n) + 1` slots, because the sum is at most one bit longer than the longer number.
- Each round scans the whole array: `sum[i] = x[i] ^ y[i]`, `carry[i + 1] = x[i] & y[i]`.
- Stop when the carry array is all zeros, drop extra leading zeros, and turn it back into a string.

Each round moves the carry's lowest 1 bit at least one column up, so there are at most n + 1 rounds, each O(n). That's O(n²) in total. The worst case is `"11…1" + "1"`: the carry moves exactly one column per round, across the whole run of 1 bits.

Random bits are different. The longest carry chain is usually only about log₂ n columns. The measurement below runs 20 random pairs of 10,000 bits, and approach 1 needs only 11 to 18 rounds (log₂ 10,000 ≈ 13.3).

### Approach 2: column addition

Walk from the end of both strings with two indexes `i`, `j` and a carry `carry`:
1. `sum = carry`, plus bit `a[i]` if `i ≥ 0` and bit `b[j]` if `j ≥ 0`. `sum` is in 0..3.
2. Write `sum & 1` (the low bit) and set `carry = sum >> 1` (the high bit, 0 or 1).
3. Move `i`, `j` left. Repeat while `i ≥ 0`, `j ≥ 0` **or** `carry > 0`.

The bits are written from low to high, so the written string has to be reversed at the end. This is [[en/concepts/carry-propagation|Carry Propagation]], the same as [[en/problems/plus-one|Plus One]] and [[en/problems/add-two-numbers|Add Two Numbers]], with the base changed from 10 to 2.

Each column is handled exactly once: O(max(m, n)) time, O(max(m, n)) for the result string, and O(1) extra memory besides it.

The table below runs `a = "1011"`, `b = "111"` (11 + 7):

| column | bit of a | bit of b | carry in | sum | write | carry out |
|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 0 | 2 | 0 | 1 |
| 1 | 1 | 1 | 1 | 3 | 1 | 1 |
| 2 | 0 | 1 | 1 | 2 | 0 | 1 |
| 3 | 1 | (none) | 1 | 2 | 0 | 1 |
| 4 | (none) | (none) | 1 | 1 | 1 | 0 |

The bits written, in order, are `0, 1, 0, 0, 1`. Reversed, that's `"10010"` = 18. Column 4 holds only the carry, and it is the reason the loop condition needs `carry > 0`.

| Approach | Time | Extra memory |
|---|---|---|
| Convert to a machine number | O(n) | O(1), but wrong past 53 or 64 bits |
| XOR and AND in rounds | O(n²) worst case, O(n log n) typical | O(n) for the bit arrays |
| Column addition | O(n) | O(1) besides the result |

### Measured: XOR and AND rounds against column addition

The timing code in `solution.ts` on Node 24, with `a` as n one bits and `b = "1"` (approach 1's worst case):

| n | Rounds of approach 1 | Approach 1 | Column addition |
|---|---|---|---|
| 2,000 | 2,001 | 27.7 ms | 0.02 ms |
| 5,000 | 5,001 | 99.8 ms | 0.06 ms |
| 10,000 | 10,001 | 416.4 ms | 0.13 ms |

The round count is exactly n + 1, and the time grows as n². At the problem's limit, approach 1 is about 3,000 times slower.

## Runnable example

[TypeScript](../code/neetcode-add-binary/solution.ts) · [Python](../code/neetcode-add-binary/solution.py) · [Go](../code/neetcode-add-binary/solution.go) · [Java](../code/neetcode-add-binary/solution.java) · [JavaScript](../code/neetcode-add-binary/solution.js) · [PHP](../code/neetcode-add-binary/solution.php) · [Rust](../code/neetcode-add-binary/solution.rs)

```ts
// Approach 1: add with XOR and AND in rounds, like Sum of Two Integers but on bit arrays.
// Each round: partial sum = x XOR y, carry = (x AND y) shifted left one column.
// Repeat until no carry is left. A long carry chain needs up to n rounds, each O(n).
let rounds = 0
function addBinaryRounds(a: string, b: string): string {
    const len = Math.max(a.length, b.length) + 1 // the sum is at most one bit longer
    // reversed bit arrays: slot 0 is the lowest bit (the last character)
    let x = new Array<number>(len).fill(0)
    let y = new Array<number>(len).fill(0)
    for (let i = 0; i < a.length; i++) x[i] = a.charCodeAt(a.length - 1 - i) - 48
    for (let i = 0; i < b.length; i++) y[i] = b.charCodeAt(b.length - 1 - i) - 48
    rounds = 0
    while (y.some(bit => bit === 1)) {
        rounds++
        const sum = new Array<number>(len).fill(0)
        const carry = new Array<number>(len).fill(0)
        for (let i = 0; i < len; i++) {
            sum[i] = x[i] ^ y[i]
            if (i + 1 < len) carry[i + 1] = x[i] & y[i]
        }
        x = sum
        y = carry
    }
    let top = len - 1
    while (top > 0 && x[top] === 0) top-- // drop extra leading zeros, keep at least "0"
    let out = ""
    for (let i = top; i >= 0; i--) out += x[i]
    return out
}

// Approach 2: column addition. Walk from the end of both strings, add the two digits and the carry,
// write the sum's low bit, carry its high bit to the next column. One pass, O(max(m, n)).
function addBinary(a: string, b: string): string {
    const out: string[] = []
    let i = a.length - 1, j = b.length - 1, carry = 0
    while (i >= 0 || j >= 0 || carry > 0) {
        let sum = carry
        if (i >= 0) sum += a.charCodeAt(i--) - 48 // '0' has code 48
        if (j >= 0) sum += b.charCodeAt(j--) - 48
        out.push(sum & 1 ? "1" : "0")
        carry = sum >> 1
    }
    return out.reverse().join("")
}
```

```python
# Approach 1: add with XOR and AND in rounds, like Sum of Two Integers but on bit arrays.
# Each round: partial sum = x XOR y, carry = (x AND y) shifted left one column.
# Repeat until no carry is left. A long carry chain needs up to n rounds, each O(n).
def add_binary_rounds(a: str, b: str) -> str:
    size = max(len(a), len(b)) + 1  # the sum is at most one bit longer
    # reversed bit arrays: slot 0 is the lowest bit (the last character)
    x = [0] * size
    y = [0] * size
    for i, ch in enumerate(reversed(a)):
        x[i] = int(ch)
    for i, ch in enumerate(reversed(b)):
        y[i] = int(ch)
    while any(y):
        total = [x[i] ^ y[i] for i in range(size)]
        carry = [0] + [x[i] & y[i] for i in range(size - 1)]
        x, y = total, carry
    top = size - 1
    while top > 0 and x[top] == 0:  # drop extra leading zeros, keep at least "0"
        top -= 1
    return "".join(str(x[i]) for i in range(top, -1, -1))


# Approach 2: column addition. Walk from the end of both strings, add the two digits and the carry,
# write the sum's low bit, carry its high bit to the next column. One pass, O(max(m, n)).
def add_binary(a: str, b: str) -> str:
    out = []
    i, j, carry = len(a) - 1, len(b) - 1, 0
    while i >= 0 or j >= 0 or carry:
        total = carry
        if i >= 0:
            total += ord(a[i]) - 48  # '0' has code 48
            i -= 1
        if j >= 0:
            total += ord(b[j]) - 48
            j -= 1
        out.append("1" if total & 1 else "0")
        carry = total >> 1
    return "".join(reversed(out))
```

```go
// Approach 1: add with XOR and AND in rounds, like Sum of Two Integers but on bit arrays.
// Each round: partial sum = x XOR y, carry = (x AND y) shifted left one column.
// Repeat until no carry is left. A long carry chain needs up to n rounds, each O(n).
func addBinaryRounds(a, b string) string {
	size := max(len(a), len(b)) + 1 // the sum is at most one bit longer
	// reversed bit arrays: slot 0 is the lowest bit (the last character)
	x := make([]byte, size)
	y := make([]byte, size)
	for i := 0; i < len(a); i++ {
		x[i] = a[len(a)-1-i] - '0'
	}
	for i := 0; i < len(b); i++ {
		y[i] = b[len(b)-1-i] - '0'
	}
	hasCarry := func() bool {
		for _, bit := range y {
			if bit == 1 {
				return true
			}
		}
		return false
	}
	for hasCarry() {
		sum := make([]byte, size)
		carry := make([]byte, size)
		for i := 0; i < size; i++ {
			sum[i] = x[i] ^ y[i]
			if i+1 < size {
				carry[i+1] = x[i] & y[i]
			}
		}
		x, y = sum, carry
	}
	top := size - 1
	for top > 0 && x[top] == 0 { // drop extra leading zeros, keep at least "0"
		top--
	}
	out := make([]byte, 0, top+1)
	for i := top; i >= 0; i-- {
		out = append(out, '0'+x[i])
	}
	return string(out)
}

// Approach 2: column addition. Walk from the end of both strings, add the two digits and the carry,
// write the sum's low bit, carry its high bit to the next column. One pass, O(max(m, n)).
func addBinary(a, b string) string {
	out := make([]byte, 0, max(len(a), len(b))+1) // []byte, no string concatenation in the loop
	i, j, carry := len(a)-1, len(b)-1, 0
	for i >= 0 || j >= 0 || carry > 0 {
		sum := carry
		if i >= 0 {
			sum += int(a[i] - '0')
			i--
		}
		if j >= 0 {
			sum += int(b[j] - '0')
			j--
		}
		out = append(out, byte('0'+sum&1))
		carry = sum >> 1
	}
	for l, r := 0, len(out)-1; l < r; l, r = l+1, r-1 {
		out[l], out[r] = out[r], out[l]
	}
	return string(out)
}
```

```java
// Approach 1: add with XOR and AND in rounds, like Sum of Two Integers but on bit arrays.
// Each round: partial sum = x XOR y, carry = (x AND y) shifted left one column.
// Repeat until no carry is left. A long carry chain needs up to n rounds, each O(n).
static String addBinaryRounds(String a, String b) {
    int size = Math.max(a.length(), b.length()) + 1; // the sum is at most one bit longer
    // reversed bit arrays: slot 0 is the lowest bit (the last character)
    int[] x = new int[size], y = new int[size];
    for (int i = 0; i < a.length(); i++) x[i] = a.charAt(a.length() - 1 - i) - '0';
    for (int i = 0; i < b.length(); i++) y[i] = b.charAt(b.length() - 1 - i) - '0';
    while (hasOne(y)) {
        int[] sum = new int[size], carry = new int[size];
        for (int i = 0; i < size; i++) {
            sum[i] = x[i] ^ y[i];
            if (i + 1 < size) carry[i + 1] = x[i] & y[i];
        }
        x = sum;
        y = carry;
    }
    int top = size - 1;
    while (top > 0 && x[top] == 0) top--; // drop extra leading zeros, keep at least "0"
    StringBuilder sb = new StringBuilder();
    for (int i = top; i >= 0; i--) sb.append(x[i]);
    return sb.toString();
}

static boolean hasOne(int[] bits) {
    for (int bit : bits) if (bit == 1) return true;
    return false;
}

// Approach 2: column addition. Walk from the end of both strings, add the two digits and the carry,
// write the sum's low bit, carry its high bit to the next column. One pass, O(max(m, n)).
static String addBinary(String a, String b) {
    StringBuilder sb = new StringBuilder(); // no String += in the loop
    int i = a.length() - 1, j = b.length() - 1, carry = 0;
    while (i >= 0 || j >= 0 || carry > 0) {
        int sum = carry;
        if (i >= 0) sum += a.charAt(i--) - '0';
        if (j >= 0) sum += b.charAt(j--) - '0';
        sb.append((char) ('0' + (sum & 1)));
        carry = sum >> 1;
    }
    return sb.reverse().toString();
}
```

```js
// Approach 1: add with XOR and AND in rounds, like Sum of Two Integers but on bit arrays.
// Each round: partial sum = x XOR y, carry = (x AND y) shifted left one column.
// Repeat until no carry is left. A long carry chain needs up to n rounds, each O(n).
let rounds = 0
function addBinaryRounds(a, b) {
    const len = Math.max(a.length, b.length) + 1 // the sum is at most one bit longer
    // reversed bit arrays: slot 0 is the lowest bit (the last character)
    let x = new Array(len).fill(0)
    let y = new Array(len).fill(0)
    for (let i = 0; i < a.length; i++) x[i] = a.charCodeAt(a.length - 1 - i) - 48
    for (let i = 0; i < b.length; i++) y[i] = b.charCodeAt(b.length - 1 - i) - 48
    rounds = 0
    while (y.some(bit => bit === 1)) {
        rounds++
        const sum = new Array(len).fill(0)
        const carry = new Array(len).fill(0)
        for (let i = 0; i < len; i++) {
            sum[i] = x[i] ^ y[i]
            if (i + 1 < len) carry[i + 1] = x[i] & y[i]
        }
        x = sum
        y = carry
    }
    let top = len - 1
    while (top > 0 && x[top] === 0) top-- // drop extra leading zeros, keep at least "0"
    let out = ""
    for (let i = top; i >= 0; i--) out += x[i]
    return out
}

// Approach 2: column addition. Walk from the end of both strings, add the two digits and the carry,
// write the sum's low bit, carry its high bit to the next column. One pass, O(max(m, n)).
function addBinary(a, b) {
    const out = []
    let i = a.length - 1, j = b.length - 1, carry = 0
    while (i >= 0 || j >= 0 || carry > 0) {
        let sum = carry
        if (i >= 0) sum += a.charCodeAt(i--) - 48 // '0' has code 48
        if (j >= 0) sum += b.charCodeAt(j--) - 48
        out.push(sum & 1 ? "1" : "0")
        carry = sum >> 1
    }
    return out.reverse().join("")
}
```

```php
<?php
// Approach 1: add with XOR and AND in rounds, like Sum of Two Integers but on bit arrays.
// Each round: partial sum = x XOR y, carry = (x AND y) shifted left one column.
// Repeat until no carry is left. A long carry chain needs up to n rounds, each O(n).
function addBinaryRounds(string $a, string $b): string {
    $la = strlen($a);
    $lb = strlen($b);
    $size = max($la, $lb) + 1; // the sum is at most one bit longer
    // reversed bit arrays: slot 0 is the lowest bit (the last character)
    $x = array_fill(0, $size, 0);
    $y = array_fill(0, $size, 0);
    for ($i = 0; $i < $la; $i++) $x[$i] = (int) $a[$la - 1 - $i];
    for ($i = 0; $i < $lb; $i++) $y[$i] = (int) $b[$lb - 1 - $i];
    while (in_array(1, $y, true)) {
        $sum = array_fill(0, $size, 0);
        $carry = array_fill(0, $size, 0);
        for ($i = 0; $i < $size; $i++) {
            $sum[$i] = $x[$i] ^ $y[$i];
            if ($i + 1 < $size) $carry[$i + 1] = $x[$i] & $y[$i];
        }
        $x = $sum;
        $y = $carry;
    }
    $top = $size - 1;
    while ($top > 0 && $x[$top] === 0) $top--; // drop extra leading zeros, keep at least "0"
    $out = '';
    for ($i = $top; $i >= 0; $i--) $out .= $x[$i];
    return $out;
}

// Approach 2: column addition. Walk from the end of both strings, add the two digits and the carry,
// write the sum's low bit, carry its high bit to the next column. One pass, O(max(m, n)).
function addBinary(string $a, string $b): string {
    $out = '';
    $i = strlen($a) - 1;
    $j = strlen($b) - 1;
    $carry = 0;
    while ($i >= 0 || $j >= 0 || $carry > 0) {
        $sum = $carry;
        if ($i >= 0) $sum += (int) $a[$i--]; // $a[$i] is a one-character string, cast it to int
        if ($j >= 0) $sum += (int) $b[$j--];
        $out .= ($sum & 1) ? '1' : '0';
        $carry = $sum >> 1;
    }
    return strrev($out);
}
```

```rust
// Approach 1: add with XOR and AND in rounds, like Sum of Two Integers but on bit arrays.
// Each round: partial sum = x XOR y, carry = (x AND y) shifted left one column.
// Repeat until no carry is left. A long carry chain needs up to n rounds, each O(n).
fn add_binary_rounds(a: &str, b: &str) -> String {
    let size = a.len().max(b.len()) + 1; // the sum is at most one bit longer
    // reversed bit arrays: slot 0 is the lowest bit (the last character)
    let mut x = vec![0u8; size];
    let mut y = vec![0u8; size];
    for (i, ch) in a.bytes().rev().enumerate() {
        x[i] = ch - b'0';
    }
    for (i, ch) in b.bytes().rev().enumerate() {
        y[i] = ch - b'0';
    }
    while y.iter().any(|&bit| bit == 1) {
        let mut sum = vec![0u8; size];
        let mut carry = vec![0u8; size];
        for i in 0..size {
            sum[i] = x[i] ^ y[i];
            if i + 1 < size {
                carry[i + 1] = x[i] & y[i];
            }
        }
        x = sum;
        y = carry;
    }
    let mut top = size - 1;
    while top > 0 && x[top] == 0 {
        top -= 1; // drop extra leading zeros, keep at least "0"
    }
    (0..=top).rev().map(|i| (b'0' + x[i]) as char).collect()
}

// Approach 2: column addition. Walk from the end of both strings, add the two digits and the carry,
// write the sum's low bit, carry its high bit to the next column. One pass, O(max(m, n)).
fn add_binary(a: &str, b: &str) -> String {
    let (a, b) = (a.as_bytes(), b.as_bytes());
    let mut out: Vec<u8> = Vec::with_capacity(a.len().max(b.len()) + 1);
    // i, j count the characters left: usize can't go negative, so no i = len - 1 index
    let (mut i, mut j, mut carry) = (a.len(), b.len(), 0u8);
    while i > 0 || j > 0 || carry > 0 {
        let mut sum = carry;
        if i > 0 {
            i -= 1;
            sum += a[i] - b'0';
        }
        if j > 0 {
            j -= 1;
            sum += b[j] - b'0';
        }
        out.push(b'0' + (sum & 1));
        carry = sum >> 1;
    }
    out.reverse();
    String::from_utf8(out).unwrap()
}
```

Each file checks 9 cases. The eight fixed cases cover `"0" + "0"`, `"1" + "1"`, two strings of different lengths, a carry that ripples across the whole string, one side being `"0"`, and 70 one bits plus 1, whose 71-bit result exceeds every 64-bit integer type. The ninth case generates 300 random pairs up to 80 bits long with the same Park-Miller generator, and requires both approaches to agree. The TypeScript, JavaScript, Python, Go and Java versions also compare against that language's big-integer type. PHP and Rust have no such type built in, so they only compare the two approaches with each other. The result in all seven languages:

```text
9/9 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurements above:

```text
n=2000: XOR/AND 2001 rounds, 27.7 ms; column addition 0.02 ms
n=5000: XOR/AND 5001 rounds, 99.8 ms; column addition 0.06 ms
n=10000: XOR/AND 10001 rounds, 416.4 ms; column addition 0.13 ms
random n=10000: rounds from 11 to 18
```

## Misconceptions and common traps

- **Stopping the loop when both strings run out.** Without the `carry > 0` condition, `"1" + "1"` gives `"0"` instead of `"10"`.
- **Converting to a machine number.** It is right on small cases, so it passes a few examples and then fails on long ones. JavaScript doesn't even report an error: `parseInt` rounds silently.
- **Forgetting to reverse the result.** The bits are written from low to high. Returning the string unreversed gives `"1001"` for `"110" + "11"`, correct only by coincidence (the string is a palindrome), but `"01001"` instead of `"10010"` for `"1011" + "111"`.
- **Prepending to the string at every step.** Writing `out = bit + out` copies the whole string each time, which is O(n²) in most languages. Append, then reverse once.
- **Java: `String +=` in a loop.** Each concatenation creates a new string. Use a `StringBuilder`, then `reverse()`.
- **Go: string indexes are bytes.** `a[i] - '0'` gives a `byte`, which must be converted to `int` before adding it to `carry`. The Go version also builds the result in a `[]byte` instead of concatenating strings.
- **Rust: `usize` can't be negative.** Writing `i = a.len() - 1` and looping while `i >= 0` doesn't work: the condition is always true, and subtracting below 0 panics in a debug build. The Rust version counts the characters left and decrements before reading.
- **PHP: `$a[$i]` is a one-character string.** `+` would convert it automatically, but with `declare(strict_types=1)` I still write `(int)` to make it explicit. `strrev` reverses bytes, which is safe because the string holds only `0` and `1`.
- **Python: `int(a, 2) + int(b, 2)` is a valid solution.** Python integers have no limit, so `bin(...)[2:]` gives the right result. It just doesn't teach the mechanism, and it doesn't carry over to other languages.

## Self-check questions

> [!question]- Why does the carry when adding two binary strings never exceed 1?
> The largest sum in one column is 1 + 1 + 1 = 3 = `11₂`. The high bit of 3 is 1, so the carry out is always 0 or 1. The sum in the next column therefore never exceeds 3 either.

> [!question]- How many bits can the sum of an m-bit string and an n-bit string have at most?
> max(m, n) + 1. Both numbers are smaller than 2^max(m, n), so the sum is smaller than 2^(max(m, n) + 1). That is why approach 1 allocates exactly `max(m, n) + 1` slots.

> [!question]- In approach 1, why does `"1111" + "1"` take exactly 5 rounds?
> Each round, a column with two 1 bits pushes the carry up exactly one column. The carry starts at column 0, passes through columns 1, 2 and 3, and the fifth round puts it in column 4, leaving no carry. The result is `"10000"`.

> [!question]- If the strings came in reverse order (lowest bit first), how would the solution change?
> Walk `i`, `j` up from 0 instead of down from the end, and skip the final reverse: the bits are already written low first. This layout is the same as Add Two Numbers, where the linked list keeps the units digit at the head.

## References

- [LeetCode 67: Add Binary](https://leetcode.com/problems/add-binary/)
- [MDN: Number.MAX_SAFE_INTEGER](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER)
- [Java SE 21: Long.parseLong(String, int)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html#parseLong(java.lang.String,int))
- [Go: strconv.ParseInt](https://pkg.go.dev/strconv#ParseInt)
- [Go: package math/big](https://pkg.go.dev/math/big)
