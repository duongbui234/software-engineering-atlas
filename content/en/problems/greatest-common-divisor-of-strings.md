---
title: "Greatest Common Divisor of Strings"
description: "Find the longest string that, repeated the right number of times, gives both strings: join them both ways to tell whether a common divisor exists, then take the prefix whose length is the gcd of the two lengths."
date: 2026-12-08
tags: [algorithms, neetcode, math, string]
type: problem
lc: 1071
level: beginner
draft: false
lang: en
sources:
  - https://leetcode.com/problems/greatest-common-divisor-of-strings/
  - https://mathcs.clarku.edu/~djoyce/java/elements/bookVII/propVII2.html
  - https://docs.python.org/3/library/sys.html#sys.getrecursionlimit
---

> [!tldr] Quick read
> - A string x **divides** a string s when s is x repeated some number of times. The problem asks for the longest x that divides both `str1` and `str2`.
> - A common divisor exists if and only if `str1 + str2 == str2 + str1`. If it does, the greatest one is the prefix of `str1` of length `gcd(len1, len2)`. One comparison and one run of [[en/concepts/euclidean-algorithm|Euclid]] on the two lengths, O(m + n).
> - An easier way to picture it is Euclid run directly on the strings: the longer string must start with the shorter one, cut that off and repeat. It is exactly why the two-way join works.
> - The common divisor of two strings is not their longest common prefix: `"ABCABC"` and `"ABCD"` share the prefix `"ABC"` but have no common divisor at all.

> [!info] Context
> This is LeetCode problem 1071, at [[en/posts/2026-12-01-neetcode-arithmetic|station MISC-07: Arithmetic]] on **the NeetCode Line: Mixed Techniques**. This station borrows arithmetic on numbers to solve problems on digits. This problem borrows the greatest common divisor of two numbers to solve a problem on strings. You only need the remainder operator and how to join and slice strings.

> [!abstract]- Quick glossary for this post (click to open)
> - [[en/concepts/euclidean-algorithm|Euclidean Algorithm]] finds the greatest common divisor of two numbers by replacing `(a, b)` with `(b, a % b)` until b is 0.
> - [[en/concepts/string-commutation|String Commutation]] (two strings commuting) is the condition `s + t == t + s`. It holds if and only if s and t are both the same root string repeated.
> - **Divisor of a string**: x divides s when `s = x + x + … + x`. Then the length of x divides the length of s.
> - **Prefix**: the opening part of a string. Every divisor of s is a prefix of s.

## Picture it first: a pattern stamp for two ribbon rolls

A workshop has two rolls of patterned ribbon. Each roll was printed by pressing one stamp again and again from start to end, with no overlap and no gaps. The owner wants to carve a single stamp, as long as possible, that prints both rolls exactly when pressed again and again.

A quick test: join roll 1 then roll 2, and separately join roll 2 then roll 1. If the two long strips are identical, a common stamp exists. The longest stamp then has a length equal to the greatest common divisor of the two roll lengths.

| Everyday life | Concept |
|---|---|
| Two ribbon rolls | `str1`, `str2` |
| The stamp | The string x to find |
| Stamping end to end over a roll | x repeated k times gives the string |
| Stamp length divides roll length | `len(x)` divides m and n |
| Join 1 then 2, compare with 2 then 1 | `str1 + str2 == str2 + str1` |
| The longest stamp | The prefix of length `gcd(m, n)` |
| Cut a piece the size of the short roll off the long one | Euclid on strings |

```mermaid
flowchart TB
  A["Join 1 + 2 and 2 + 1"]
  B["Same strip?"]
  C["No common stamp:<br/>return empty string"]
  D["g = gcd(m, n)<br/>by Euclid on numbers"]
  E["Stamp: first g<br/>characters of roll 1"]
  A --> B
  B -- "different" --> C
  B -- "same" --> D --> E
```

## The problem: the longest string dividing both

Given two strings `str1` and `str2`, each 1 to 1,000 characters long and made only of uppercase English letters. A string t divides a string s if s equals t joined with itself one or more times. Return the longest string x that divides both, or the empty string if there is none. [Original problem: LeetCode 1071](https://leetcode.com/problems/greatest-common-divisor-of-strings/)

For example, `"ABABAB"` and `"ABAB"` have the common divisor `"AB"`, because `"ABABAB"` is `"AB"` three times and `"ABAB"` is `"AB"` twice. `"ABAB"` does not divide `"ABABAB"`, since 4 does not divide 6. And `"LEET"` and `"CODE"` have no common divisor.

I used to think taking the longest common prefix was enough. For `"ABCABC"` and `"ABCD"` the common prefix is `"ABC"`, but repeating `"ABC"` never gives `"ABCD"`. A divisor has to rebuild **all** of both strings, not just match their beginnings.

## How it works

### Approach 1: try every length

A divisor of length k must be the length-k prefix of `str1`, and k must divide both m and n. Try k from `min(m, n)` downward. For each k that divides both, repeat that prefix `m / k` and `n / k` times and compare with the two strings. Return the first k that matches, since it is the longest divisor.

Only values of k that are common divisors of m and n need a string built, each costing O(m + n). There are few such divisors, but the worst case is still bounded by O(min(m, n) · (m + n)). Memory is O(m + n) for the rebuilt strings.

### Approach 2: Euclid on strings

Suppose `len(a) ≥ len(b)` and a common divisor x exists. Then a and b are both x repeated, so b is a prefix of a. Cutting b off the front of a leaves x repeated. So the common divisors of `(a, b)` are also the common divisors of `(a without its leading b, b)`, and vice versa. This is exactly the subtraction step `(a, b) → (a − b, b)` of the [[en/concepts/euclidean-algorithm|Euclidean algorithm]], just on strings:

- if a does not start with b, there is no common divisor, return the empty string;
- otherwise cut b off the front of a, swap if a is shorter than b, and repeat;
- when one string is empty, the other one is the greatest common divisor.

By hand with `"ABABAB"` and `"ABAB"`:

```mermaid
flowchart TB
  S["a = ABABAB, b = ABAB"]
  T1["a starts with b: cut<br/>a = AB"]
  T2["a is shorter: swap<br/>a = ABAB, b = AB"]
  T3["cut: a = AB"]
  T4["cut: a is empty"]
  R["return b = AB"]
  S --> T1 --> T2 --> T3 --> T4 --> R
```

The two lengths move exactly like Euclid on `(6, 4)`: `(6, 4) → (2, 4) → (4, 2) → (2, 2) → (0, 2)`, and the gcd is 2.

The cost depends on the language. In Python, JavaScript, Java and PHP, slicing creates a new string, so each step costs O(m + n), and a worst case like `("A" × 1000, "A")` needs 1,000 steps, O((m + n)²) in total. In Go and Rust, slicing only moves the start without copying, so each step costs just the `startsWith` comparison of length `len(b)`, O(m + n) in total.

### Approach 3: join both ways, then take the gcd

Approach 2 gives a neat consequence: **two strings have a common divisor if and only if `str1 + str2 == str2 + str1`**.

- **Forward.** If `str1 = x^a` and `str2 = x^b` (x repeated a and b times), both joins are `x^(a + b)`.
- **Backward.** If `s + t == t + s` and `len(s) ≥ len(t)`, comparing the beginnings of both sides shows t is a prefix of s. Write `s = t + r`; substituting gives `t + r + t == t + t + r`, and dropping the leading t leaves `r + t == t + r`. The pair `(r, t)` commutes again and is shorter. Repeat as in Euclid until one string is empty; the other is the common root. This is [[en/concepts/string-commutation|String Commutation]].

Once a common divisor is known to exist, which length do I take? Let w be the shortest root of the strings. Every common divisor is w repeated, so `len(w)` divides m and n, and therefore divides `g = gcd(m, n)`. The prefix of length g is w repeated `g / len(w)` times, and since g divides m and n, it divides both strings. No common divisor is longer than g, because a common divisor's length must divide both m and n. So the answer is `str1[0:g]`.

| Approach | Time | Extra memory |
|---|---|---|
| Try every length | O(min(m, n) · (m + n)) | O(m + n) |
| Euclid on strings | O((m + n)²) when slicing copies, O(m + n) when it does not | O(m + n) |
| Join both ways, then gcd | O(m + n) | O(m + n) |

### Measurement: if the strings were much longer

At the real limit (1,000 characters), all three approaches finish under 1 ms. To show the complexity, the measurement block in `solution.ts` uses a string of m A's and a string of m characters that is all A except a final B. Approach 1 has to rebuild the strings at every length that divides m before it learns there is no common divisor. 720,720 has 240 divisors. On Node 24:

| m | Try every length | Join both ways |
|---|---|---|
| 5,040 | 0.7 ms | 0.01 ms |
| 55,440 | 2.2 ms | 0.01 ms |
| 720,720 | 112.9 ms | 1.02 ms |

## Runnable example

[TypeScript](../code/neetcode-greatest-common-divisor-of-strings/solution.ts) · [Python](../code/neetcode-greatest-common-divisor-of-strings/solution.py) · [Go](../code/neetcode-greatest-common-divisor-of-strings/solution.go) · [Java](../code/neetcode-greatest-common-divisor-of-strings/solution.java) · [JavaScript](../code/neetcode-greatest-common-divisor-of-strings/solution.js) · [PHP](../code/neetcode-greatest-common-divisor-of-strings/solution.php) · [Rust](../code/neetcode-greatest-common-divisor-of-strings/solution.rs)

```ts
// Approach 1: brute force. Try every length k from largest to smallest. k must divide both lengths,
// and repeating the length-k prefix the right number of times must rebuild both strings.
function gcdOfStringsBrute(str1: string, str2: string): string {
    for (let k = Math.min(str1.length, str2.length); k >= 1; k--) {
        if (str1.length % k !== 0 || str2.length % k !== 0) continue
        const base = str1.slice(0, k)
        if (base.repeat(str1.length / k) === str1 && base.repeat(str2.length / k) === str2) return base
    }
    return ""
}

// Approach 2: Euclid on strings. The longer string must start with the shorter one;
// cut that prefix off and repeat, like replacing (a, b) with (a − b, b).
function gcdOfStringsEuclid(str1: string, str2: string): string {
    let a = str1, b = str2
    while (a.length > 0 && b.length > 0) {
        if (a.length < b.length) [a, b] = [b, a]
        if (!a.startsWith(b)) return ""
        a = a.slice(b.length)
    }
    return a.length > 0 ? a : b
}

// Approach 3: two strings have a common divisor if and only if joining them both ways gives the same result.
// Then the greatest divisor is the prefix of length gcd(length 1, length 2).
function gcdOfStrings(str1: string, str2: string): string {
    if (str1 + str2 !== str2 + str1) return ""
    const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y))
    return str1.slice(0, gcd(str1.length, str2.length))
}
```

```python
from math import gcd


# Approach 1: brute force. Try every length k from largest to smallest. k must divide both lengths,
# and repeating the length-k prefix the right number of times must rebuild both strings.
def gcd_of_strings_brute(str1: str, str2: str) -> str:
    for k in range(min(len(str1), len(str2)), 0, -1):
        if len(str1) % k or len(str2) % k:
            continue
        base = str1[:k]
        if base * (len(str1) // k) == str1 and base * (len(str2) // k) == str2:
            return base
    return ""


# Approach 2: Euclid on strings. The longer string must start with the shorter one;
# cut that prefix off and repeat, like replacing (a, b) with (a − b, b).
def gcd_of_strings_euclid(str1: str, str2: str) -> str:
    a, b = str1, str2
    while a and b:
        if len(a) < len(b):
            a, b = b, a
        if not a.startswith(b):
            return ""
        a = a[len(b):]
    return a or b


# Approach 3: two strings have a common divisor if and only if joining them both ways gives the same result.
# Then the greatest divisor is the prefix of length gcd(length 1, length 2).
def gcd_of_strings(str1: str, str2: str) -> str:
    if str1 + str2 != str2 + str1:
        return ""
    return str1[: gcd(len(str1), len(str2))]
```

```go
// Approach 1: brute force. Try every length k from largest to smallest. k must divide both lengths,
// and repeating the length-k prefix the right number of times must rebuild both strings.
func gcdOfStringsBrute(str1, str2 string) string {
	for k := min(len(str1), len(str2)); k >= 1; k-- {
		if len(str1)%k != 0 || len(str2)%k != 0 {
			continue
		}
		base := str1[:k]
		if strings.Repeat(base, len(str1)/k) == str1 && strings.Repeat(base, len(str2)/k) == str2 {
			return base
		}
	}
	return ""
}

// Approach 2: Euclid on strings. The longer string must start with the shorter one;
// cut that prefix off and repeat, like replacing (a, b) with (a − b, b).
func gcdOfStringsEuclid(str1, str2 string) string {
	a, b := str1, str2
	for len(a) > 0 && len(b) > 0 {
		if len(a) < len(b) {
			a, b = b, a
		}
		if !strings.HasPrefix(a, b) {
			return ""
		}
		a = a[len(b):] // slicing a Go string does not copy, it only moves the start
	}
	if len(a) > 0 {
		return a
	}
	return b
}

// Approach 3: two strings have a common divisor if and only if joining them both ways gives the same result.
// Then the greatest divisor is the prefix of length gcd(length 1, length 2).
func gcdOfStrings(str1, str2 string) string {
	if str1+str2 != str2+str1 {
		return ""
	}
	x, y := len(str1), len(str2)
	for y != 0 {
		x, y = y, x%y
	}
	return str1[:x]
}
```

```java
// Approach 1: brute force. Try every length k from largest to smallest. k must divide both lengths,
// and repeating the length-k prefix the right number of times must rebuild both strings.
static String gcdOfStringsBrute(String str1, String str2) {
    for (int k = Math.min(str1.length(), str2.length()); k >= 1; k--) {
        if (str1.length() % k != 0 || str2.length() % k != 0) continue;
        String base = str1.substring(0, k);
        if (base.repeat(str1.length() / k).equals(str1) && base.repeat(str2.length() / k).equals(str2)) return base;
    }
    return "";
}

// Approach 2: Euclid on strings. The longer string must start with the shorter one;
// cut that prefix off and repeat, like replacing (a, b) with (a − b, b).
static String gcdOfStringsEuclid(String str1, String str2) {
    String a = str1, b = str2;
    while (!a.isEmpty() && !b.isEmpty()) {
        if (a.length() < b.length()) {
            String t = a;
            a = b;
            b = t;
        }
        if (!a.startsWith(b)) return "";
        a = a.substring(b.length());
    }
    return a.isEmpty() ? b : a;
}

// Approach 3: two strings have a common divisor if and only if joining them both ways gives the same result.
// Then the greatest divisor is the prefix of length gcd(length 1, length 2).
static String gcdOfStrings(String str1, String str2) {
    if (!(str1 + str2).equals(str2 + str1)) return ""; // == only compares the two object references
    int x = str1.length(), y = str2.length();
    while (y != 0) {
        int t = x % y;
        x = y;
        y = t;
    }
    return str1.substring(0, x);
}
```

```js
// Approach 1: brute force. Try every length k from largest to smallest. k must divide both lengths,
// and repeating the length-k prefix the right number of times must rebuild both strings.
function gcdOfStringsBrute(str1, str2) {
    for (let k = Math.min(str1.length, str2.length); k >= 1; k--) {
        if (str1.length % k !== 0 || str2.length % k !== 0) continue
        const base = str1.slice(0, k)
        if (base.repeat(str1.length / k) === str1 && base.repeat(str2.length / k) === str2) return base
    }
    return ""
}

// Approach 2: Euclid on strings. The longer string must start with the shorter one;
// cut that prefix off and repeat, like replacing (a, b) with (a − b, b).
function gcdOfStringsEuclid(str1, str2) {
    let a = str1, b = str2
    while (a.length > 0 && b.length > 0) {
        if (a.length < b.length) [a, b] = [b, a]
        if (!a.startsWith(b)) return ""
        a = a.slice(b.length)
    }
    return a.length > 0 ? a : b
}

// Approach 3: two strings have a common divisor if and only if joining them both ways gives the same result.
// Then the greatest divisor is the prefix of length gcd(length 1, length 2).
function gcdOfStrings(str1, str2) {
    if (str1 + str2 !== str2 + str1) return ""
    const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y))
    return str1.slice(0, gcd(str1.length, str2.length))
}
```

```php
<?php
// Approach 1: brute force. Try every length k from largest to smallest. k must divide both lengths,
// and repeating the length-k prefix the right number of times must rebuild both strings.
function gcdOfStringsBrute(string $str1, string $str2): string {
    $m = strlen($str1);
    $n = strlen($str2);
    for ($k = min($m, $n); $k >= 1; $k--) {
        if ($m % $k !== 0 || $n % $k !== 0) continue;
        $base = substr($str1, 0, $k);
        if (str_repeat($base, intdiv($m, $k)) === $str1 && str_repeat($base, intdiv($n, $k)) === $str2) return $base;
    }
    return "";
}

// Approach 2: Euclid on strings. The longer string must start with the shorter one;
// cut that prefix off and repeat, like replacing (a, b) with (a − b, b).
function gcdOfStringsEuclid(string $str1, string $str2): string {
    $a = $str1;
    $b = $str2;
    while ($a !== "" && $b !== "") {
        if (strlen($a) < strlen($b)) [$a, $b] = [$b, $a];
        if (!str_starts_with($a, $b)) return "";
        $a = substr($a, strlen($b));
    }
    return $a !== "" ? $a : $b; // compare with "" instead of writing if ($a): the string "0" counts as false
}

// Approach 3: two strings have a common divisor if and only if joining them both ways gives the same result.
// Then the greatest divisor is the prefix of length gcd(length 1, length 2).
function gcdOfStrings(string $str1, string $str2): string {
    if ($str1 . $str2 !== $str2 . $str1) return "";
    $x = strlen($str1);
    $y = strlen($str2);
    while ($y !== 0) [$x, $y] = [$y, $x % $y];
    return substr($str1, 0, $x);
}
```

```rust
// Approach 1: brute force. Try every length k from largest to smallest. k must divide both lengths,
// and repeating the length-k prefix the right number of times must rebuild both strings.
fn gcd_of_strings_brute(str1: &str, str2: &str) -> String {
    let (m, n) = (str1.len(), str2.len());
    for k in (1..=m.min(n)).rev() {
        if m % k != 0 || n % k != 0 {
            continue;
        }
        let base = &str1[..k]; // slices by byte: the input is only ASCII uppercase letters
        if base.repeat(m / k) == str1 && base.repeat(n / k) == str2 {
            return base.to_string();
        }
    }
    String::new()
}

// Approach 2: Euclid on strings. The longer string must start with the shorter one;
// cut that prefix off and repeat, like replacing (a, b) with (a − b, b).
fn gcd_of_strings_euclid(str1: &str, str2: &str) -> String {
    let (mut a, mut b) = (str1, str2);
    while !a.is_empty() && !b.is_empty() {
        if a.len() < b.len() {
            std::mem::swap(&mut a, &mut b);
        }
        match a.strip_prefix(b) {
            Some(rest) => a = rest, // only re-borrows a slice, no copy
            None => return String::new(),
        }
    }
    if a.is_empty() { b.to_string() } else { a.to_string() }
}

// Approach 3: two strings have a common divisor if and only if joining them both ways gives the same result.
// Then the greatest divisor is the prefix of length gcd(length 1, length 2).
fn gcd_of_strings(str1: String, str2: String) -> String {
    if format!("{}{}", str1, str2) != format!("{}{}", str2, str1) {
        return String::new();
    }
    let (mut x, mut y) = (str1.len(), str2.len());
    while y != 0 {
        let t = x % y;
        x = y;
        y = t;
    }
    str1[..x].to_string()
}
```

Each file checks 11 cases. Ten fixed cases cover two equal strings, one string dividing the other, two different strings of the same length, two lengths with gcd 1, a 5-character root, and a pair with a common prefix but no common divisor. The eleventh case generates 300 pairs with the same Park-Miller generator in every language: a root of 1 to 3 letters from A and B is repeated, then one third of the pairs get one letter flipped in the second string. All three approaches must return the same result. Output in all seven languages:

```text
11/11 cases passed
```

*(Output labels translated; the files themselves print Vietnamese.)*

The TypeScript version also prints the measurements above, before the result line:

```text
m=5040: brute force 0.7 ms; join both ways 0.01 ms; match: true
m=55440: brute force 2.2 ms; join both ways 0.01 ms; match: true
m=720720: brute force 112.9 ms; join both ways 1.02 ms; match: true
11/11 cases passed
```

## Misconceptions and common traps

- **Confusing it with the longest common prefix.** `"ABCABC"` and `"ABCD"` share the prefix `"ABC"`, but the answer is the empty string.
- **Looking only at lengths.** `"ABAB"` and `"BABA"` are both 4 long, with gcd 4, yet they have no common divisor. The content has to be checked, and the two-way join does that.
- **Checking only one string.** A length-g prefix that rebuilds `str1` is not enough; it must also rebuild `str2`. With `"AAAA"` and `"AB"`, the prefix `"AA"` rebuilds `"AAAA"` but not `"AB"`.
- **Returning the shortest divisor instead of the longest.** For `"ABABABAB"` and `"ABAB"`, `"AB"` is a common divisor, but `"ABAB"` is longer and also a common divisor. Take length `gcd(8, 4) = 4`.
- **Python: writing Euclid on strings recursively.** With `("A" × 1000, "A")`, each cut adds a call frame, and the calls hit the default recursion limit of 1,000 frames, raising `RecursionError` even though the input is within the problem's limits. The version above uses a loop.
- **Java: comparing strings with `==`.** `==` compares two references, not content. Two freshly joined strings are two new objects, so `==` is almost always false. Use `equals`.
- **PHP: writing `if ($a)` to ask whether a string still has characters.** The string `"0"` counts as false. This problem has only uppercase letters so it never shows here, but comparing `!== ""` is the safer habit.
- **Rust: slicing `&str` by byte index.** Slicing in the middle of a multibyte character makes `&s[..k]` panic. Here everything is ASCII, one byte per character, so it is safe.

## Self-check questions

> [!question]- Why do "ABAB" and "BABA" have no common divisor even though they are the same length?
> A common divisor would be a prefix of both strings, and the two strings start with different letters. The two-way join shows it too: `"ABABBABA"` differs from `"BABAABAB"`.

> [!question]- For "ABCABCABC" and "ABCABC", which steps does Euclid on strings take?
> Cutting `"ABCABC"` off the front of the longer string leaves `"ABC"`. Swap to `("ABCABC", "ABC")`, cut to `("ABC", "ABC")`, cut again to `("", "ABC")`. The answer is `"ABC"`, matching `gcd(9, 6) = 3`.

> [!question]- Given str1 + str2 == str2 + str1, why does the prefix of length gcd(m, n) surely divide both?
> Both strings are the same shortest root w repeated, so `len(w)` divides m and n, and therefore divides g. The prefix of length g is w repeated `g / len(w)` times, and since g divides m and n, repeating it enough times gives each string.

> [!question]- Change the problem: find the longest common divisor of three strings. How does the solution change?
> Join each neighboring pair both ways to make sure all three share one root, for example by checking `s1 + s2 == s2 + s1` and `s2 + s3 == s3 + s2`. Then take the prefix of length `gcd(m1, m2, m3)`.

## References

- [LeetCode 1071: Greatest Common Divisor of Strings](https://leetcode.com/problems/greatest-common-divisor-of-strings/)
- [Euclid, Elements, Book VII, Proposition 2](https://mathcs.clarku.edu/~djoyce/java/elements/bookVII/propVII2.html)
- [Python: sys.getrecursionlimit](https://docs.python.org/3/library/sys.html#sys.getrecursionlimit)
