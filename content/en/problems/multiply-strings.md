---
title: "Multiply Strings"
description: "Multiply two decimal strings by hand, then accumulate products by column so carries need a single pass."
date: 2026-12-01
tags: [algorithms, neetcode, arithmetic]
level: intermediate
draft: false
type: problem
lc: 43
lang: en
sources:
  - https://leetcode.com/problems/multiply-strings/
  - https://gmplib.org/manual/Basecase-Multiplication.html
  - https://doc.rust-lang.org/std/primitive.str.html#method.bytes
  - https://www.php.net/manual/en/function.intdiv.php
---

> [!tldr] Quick read
> - The problem gives two strings of up to 200 digits each. Work with [[en/concepts/digit-decomposition|individual digits]] and use long multiplication.
> - Count positions from the ones column. Multiplying the digits at positions `i` and `j` contributes to column `i + j`.
> - Accumulate the products first, then [[en/concepts/carry-propagation|propagate carries]] from the lowest column to the highest in one pass. The solution takes O(mn) time and O(m + n) extra memory.

> [!info] Context
> This is LeetCode problem 43, part of [[en/posts/2026-12-01-neetcode-arithmetic|station MISC-07: Arithmetic]] on **the NeetCode line: Mixed Techniques**. I picture a sheet of graph paper wide enough for the long multiplication of two very large numbers. You only need single-digit multiplication, addition with carries, and arrays.

> [!abstract]- Quick glossary for this post (click to open)
> - The ones column has index 0 in these arrays, the tens column has index 1, and the hundreds column has index 2.
> - A partial product is the result of multiplying the first number by one digit of the second and shifting by that digit's place value.
> - Normalizing a column keeps the remainder after dividing by 10 and carries the integer quotient one column to the left.

## Picture it first: multiply on graph paper

I set up `41 × 27`. The row for 7 gives 287. The row for 2 in the tens column gives 820. Adding those rows gives 1107. If the paper has room for a single row, I can write the unnormalized products into the appropriate columns and handle carries later.

| Everyday life | Concept |
|---|---|
| Line up ones, tens, and hundreds | Digit positions counted from right to left |
| Shift the 820 row by one column relative to 287 | Partial product of a digit in the tens column |
| Write small products in the matching column | Accumulate digit-pair products |
| Move the tens part out of any column with 10 or more | Carry propagation |

```mermaid
flowchart TB
  A["41 × 27"] --> B["Ones row<br/>41 × 7 = 287"]
  B --> C["Tens row<br/>41 × 20 = 820"]
  C --> D["Add the rows<br/>1107"]
```

## The problem: multiply long numbers while keeping their digits

Each input represents a nonnegative integer with a string of 1 to 200 decimal digits. Zero is written as `"0"`, and all other strings start with a nonzero digit. Return the product as a string in the same format. The problem forbids parsing an entire input as an integer or using a big integer library. [Original problem: LeetCode 43](https://leetcode.com/problems/multiply-strings/)

Converting the entire string into a number was my first instinct with a calculator. Here the problem forbids it, and a product of up to 400 digits would also far exceed the capacity of ordinary integer types.

## How it works

### Direct approach: build and add every partial product

Let `x` be the longer string and `y` the shorter one. Visit digit `i` of `y`, starting at the ones column. Multiply all of `x` by that digit, carrying as in hand multiplication. Write the ones digit of the partial product in column `i` to shift the result by `i` places. Then add the new row to the running total.

For lengths m and n, this takes O(min(m, n) × (m + n)) time, equivalent to O(mn), since there is one row addition per digit of the shorter string. The total and current row occupy O(m + n) cells at any one time. The example creates a new row buffer each iteration.

### Main approach: accumulate by column, then carry

Digit `a` at position `i` stands for `a × 10ⁱ`. Digit `b` at position `j` stands for `b × 10ʲ`. Their product is `(a × b) × 10^(i+j)`, so for each pair I just add `a × b` to `digits[i + j]`. This is the distributive property of multiplication applied to individual digits. The array needs m + n cells since the inputs are less than 10ᵐ and 10ⁿ, so their product is less than 10^(m+n).

Walk from the lowest cell to the highest. If a cell contains `s`, move `s // 10` into the next cell and keep `s % 10`. This preserves the value of the entire array and finalizes the current digit because later steps only change higher cells. For `41 × 27`, the ones column gets 7, the tens column gets 28 + 2 = 30, and the hundreds column gets 8. Carrying turns `[7, 30, 8, 0]` into `[7, 0, 1, 1]`. Reading from the highest place down gives `"1107"`.

```mermaid
flowchart TB
  A["Column totals<br/>[7, 30, 8, 0]"] --> B["Tens keep 0<br/>Carry 3 to hundreds"]
  B --> C["Hundreds keep 1<br/>Carry 1 to thousands"]
  C --> D["Read from thousands<br/>1107"]
```

There are mn digit-pair multiplications and one O(m + n) normalization pass, so the total is O(mn) time and O(m + n) extra memory. The largest raw column is at most `200 × 81 = 16,200`. It can receive at most another 1,800 from carrying: if the total with carry is at most 18,000, the outgoing carry is at most 1,800. A 32-bit integer is therefore wide enough for each cell.

I added counters to the JavaScript implementations and ran them on two strings of 200 nines. Both produced a 400-digit result after **40,000** digit-pair multiplications. The row method normalized **120,000** cells in its multiplication and addition loops. The column method normalized **399** cells in its carry pass. I counted the remainders that finalize cells, so those numbers exclude allocation, character conversion, and string formatting.

## Runnable example

The tabs show the column approach. Each downloadable file includes both approaches and the same seven cases: a single digit on either side, a zero inside the product, multiplying by zero or one, a carry across several columns, and two inputs of maximum length.

```ts
function render(digits: number[]): string {
  while (digits.length > 1 && digits[digits.length - 1] === 0) digits.pop()
  return digits.reverse().join('')
}

function multiplyColumns(a: string, b: string): string {
  const digits = new Array(a.length + b.length).fill(0)
  for (let i = 0; i < a.length; i++) {
    const left = Number(a[a.length - 1 - i])
    for (let j = 0; j < b.length; j++) {
      digits[i + j] += left * Number(b[b.length - 1 - j])
    }
  }
  for (let k = 0; k < digits.length - 1; k++) {
    digits[k + 1] += Math.floor(digits[k] / 10)
    digits[k] %= 10
  }
  return render(digits)
}
```

```python
def render(digits):
    while len(digits) > 1 and digits[-1] == 0:
        digits.pop()
    return "".join(map(str, reversed(digits)))

def multiply_columns(a, b):
    digits = [0] * (len(a) + len(b))
    for i, left in enumerate(reversed(a)):
        for j, right in enumerate(reversed(b)):
            digits[i + j] += int(left) * int(right)
    for k in range(len(digits) - 1):
        carry, digits[k] = divmod(digits[k], 10)
        digits[k + 1] += carry
    return render(digits)
```

```go
func render(digits []int) string {
	end := len(digits) - 1
	for end > 0 && digits[end] == 0 {
		end--
	}
	answer := make([]byte, end+1)
	for k := end; k >= 0; k-- {
		answer[end-k] = byte(digits[k]) + '0'
	}
	return string(answer)
}

func multiplyColumns(a, b string) string {
	digits := make([]int, len(a)+len(b))
	for i := 0; i < len(a); i++ {
		left := int(a[len(a)-1-i] - '0')
		for j := 0; j < len(b); j++ {
			digits[i+j] += left * int(b[len(b)-1-j]-'0')
		}
	}
	for k := 0; k < len(digits)-1; k++ {
		digits[k+1] += digits[k] / 10
		digits[k] %= 10
	}
	return render(digits)
}
```

```java
static String render(int[] digits) {
    int end = digits.length - 1;
    while (end > 0 && digits[end] == 0) end--;
    StringBuilder answer = new StringBuilder(end + 1);
    for (int k = end; k >= 0; k--) answer.append((char) ('0' + digits[k]));
    return answer.toString();
}

static String multiplyColumns(String a, String b) {
    int[] digits = new int[a.length() + b.length()];
    for (int i = 0; i < a.length(); i++) {
        int left = a.charAt(a.length() - 1 - i) - '0';
        for (int j = 0; j < b.length(); j++) {
            digits[i + j] += left * (b.charAt(b.length() - 1 - j) - '0');
        }
    }
    for (int k = 0; k < digits.length - 1; k++) {
        digits[k + 1] += digits[k] / 10;
        digits[k] %= 10;
    }
    return render(digits);
}
```

```js
function render(digits) {
  while (digits.length > 1 && digits[digits.length - 1] === 0) digits.pop()
  return digits.reverse().join('')
}

function multiplyColumns(a, b) {
  const digits = new Array(a.length + b.length).fill(0)
  for (let i = 0; i < a.length; i++) {
    const left = Number(a[a.length - 1 - i])
    for (let j = 0; j < b.length; j++) {
      digits[i + j] += left * Number(b[b.length - 1 - j])
    }
  }
  for (let k = 0; k < digits.length - 1; k++) {
    digits[k + 1] += Math.floor(digits[k] / 10)
    digits[k] %= 10
  }
  return render(digits)
}
```

```php
function render(array $digits): string {
    while (count($digits) > 1 && $digits[count($digits) - 1] === 0) array_pop($digits);
    return implode('', array_reverse($digits));
}

function multiplyColumns(string $a, string $b): string {
    $digits = array_fill(0, strlen($a) + strlen($b), 0);
    for ($i = 0; $i < strlen($a); $i++) {
        $left = (int) $a[strlen($a) - 1 - $i];
        for ($j = 0; $j < strlen($b); $j++) {
            $digits[$i + $j] += $left * (int) $b[strlen($b) - 1 - $j];
        }
    }
    for ($k = 0; $k < count($digits) - 1; $k++) {
        $digits[$k + 1] += intdiv($digits[$k], 10);
        $digits[$k] %= 10;
    }
    return render($digits);
}
```

```rust
fn render(mut digits: Vec<u32>) -> String {
    while digits.len() > 1 && digits.last() == Some(&0) {
        digits.pop();
    }
    digits
        .iter()
        .rev()
        .map(|&d| char::from(b'0' + d as u8))
        .collect()
}

fn multiply_columns(a: &str, b: &str) -> String {
    let mut digits = vec![0; a.len() + b.len()];
    for (i, left) in a.bytes().rev().enumerate() {
        let left = u32::from(left - b'0');
        for (j, right) in b.bytes().rev().enumerate() {
            digits[i + j] += left * u32::from(right - b'0');
        }
    }
    for k in 0..digits.len() - 1 {
        digits[k + 1] += digits[k] / 10;
        digits[k] %= 10;
    }
    render(digits)
}
```

Download the source: [TypeScript](../code/neetcode-multiply-strings/product.ts) · [Python](../code/neetcode-multiply-strings/product.py) · [Go](../code/neetcode-multiply-strings/product.go) · [Java](../code/neetcode-multiply-strings/product.java) · [JavaScript](../code/neetcode-multiply-strings/product.js) · [PHP](../code/neetcode-multiply-strings/product.php) · [Rust](../code/neetcode-multiply-strings/product.rs).

Each language reports:

```text
7/7 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

## Misconceptions and common traps

- `i + j` works for positions counted from the **right**. The string stores its most significant digit first, so the examples read `a[a.length - 1 - i]` or use a reverse iterator.
- Parsing an entire input as an integer or `Number` hits representation limits and breaks the problem's rule. Converting individual digits to values from 0 to 9 is enough.
- Reading the columns before carrying would concatenate values larger than 9. After carrying, remove leading zeros while keeping at least one digit for the zero product.
- Java subtracts the character `'0'`, while Go and Rust read ASCII bytes. Widen to a suitable integer type before summing multiple digit products in a column. Rust uses `bytes()` because `str` is UTF-8 and the problem only allows ASCII digits. PHP uses `intdiv` for carry and `===` to check string results.

## Self-check questions

> [!question]- Where does multiplying 8 in the tens place by 7 in the hundreds place contribute?
> The index is 1 + 2 = 3. Add 56 to the thousands column before carrying.

> [!question]- Why normalize columns from lowest to highest?
> Each column sends its carry to the next higher column. By the time I reach a column, it has already received the complete carry from the lower columns.

> [!question]- Why are m + n cells always enough?
> For lengths m and n, the numbers are less than 10ᵐ and 10ⁿ. Their product is less than 10^(m+n), so it needs at most m + n digits.

## References

- [LeetCode 43: Multiply Strings](https://leetcode.com/problems/multiply-strings/)
- [GNU MP: basecase multiplication](https://gmplib.org/manual/Basecase-Multiplication.html)
- [Rust: iterate over a string's bytes](https://doc.rust-lang.org/std/primitive.str.html#method.bytes)
- [PHP: integer division](https://www.php.net/manual/en/function.intdiv.php)
