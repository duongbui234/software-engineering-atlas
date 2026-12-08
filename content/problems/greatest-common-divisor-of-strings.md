---
title: "Greatest Common Divisor of Strings"
description: "Tìm chuỗi dài nhất mà lặp lại đúng số lần thì ra cả hai chuỗi: ghép hai chiều để biết có ước chung hay không, rồi lấy tiền tố dài bằng ước chung lớn nhất của hai độ dài."
date: 2026-12-08
tags: [algorithms, neetcode, math, string]
type: problem
lc: 1071
level: beginner
draft: false
sources:
  - https://leetcode.com/problems/greatest-common-divisor-of-strings/
  - https://mathcs.clarku.edu/~djoyce/java/elements/bookVII/propVII2.html
  - https://docs.python.org/3/library/sys.html#sys.getrecursionlimit
---

> [!tldr] Đọc nhanh
> - Chuỗi x **chia** chuỗi s khi s là x lặp lại một số lần. Bài hỏi x dài nhất chia được cả `str1` lẫn `str2`.
> - Có ước chung khi và chỉ khi `str1 + str2 == str2 + str1`. Nếu có, ước lớn nhất là tiền tố của `str1` dài `gcd(len1, len2)`. Một phép so sánh và một lần [[concepts/euclidean-algorithm|Euclid]] trên hai độ dài, O(m + n).
> - Cách dễ hình dung hơn là Euclid chạy thẳng trên chuỗi: chuỗi dài phải bắt đầu bằng chuỗi ngắn, cắt phần đó đi rồi lặp lại. Nó chính là lý do phép ghép hai chiều đúng.
> - Ước chung của hai chuỗi không phải tiền tố chung dài nhất: `"ABCABC"` và `"ABCD"` có tiền tố chung `"ABC"` nhưng không có ước chung nào.

> [!info] Bối cảnh
> Đây là bài LeetCode 1071, thuộc [[posts/2026-12-01-neetcode-arithmetic|ga MISC-07: Số học]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Ga này mượn phép tính trên số để giải bài trên chữ số. Bài này mượn ước chung lớn nhất của hai số để giải bài trên chuỗi. Bạn chỉ cần biết phép chia lấy dư, cách ghép và cắt chuỗi.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/euclidean-algorithm|Euclidean Algorithm]] tìm ước chung lớn nhất của hai số bằng cách thay `(a, b)` bằng `(b, a % b)` cho tới khi b bằng 0.
> - [[concepts/string-commutation|String Commutation]] (hai chuỗi giao hoán) là điều kiện `s + t == t + s`. Nó đúng khi và chỉ khi s và t cùng là một chuỗi gốc lặp lại.
> - **Ước của chuỗi**: x chia s khi `s = x + x + … + x`. Độ dài của x khi đó chia hết độ dài của s.
> - **Tiền tố** là đoạn đầu của chuỗi. Mọi ước của s đều là tiền tố của s.

## Hình dung trước: khuôn in hoa văn trên hai cuộn ruy băng

Một xưởng có hai cuộn ruy băng in hoa văn. Mỗi cuộn được in bằng cách đóng một con dấu liên tục từ đầu tới cuối, không chồng lên nhau và không chừa khoảng trống. Chủ xưởng muốn khắc một con dấu duy nhất, dài nhất có thể, mà đóng liên tục thì in ra đúng cả hai cuộn.

Một mẹo kiểm tra nhanh: nối cuộn 1 rồi cuộn 2, sau đó nối cuộn 2 rồi cuộn 1. Nếu hai dải dài này giống hệt nhau thì có con dấu chung. Khi đó con dấu dài nhất có chiều dài bằng ước chung lớn nhất của hai chiều dài cuộn.

| Đời thường | Khái niệm |
|---|---|
| Hai cuộn ruy băng | `str1`, `str2` |
| Con dấu | Chuỗi x cần tìm |
| Đóng dấu liên tục hết cuộn | x lặp lại k lần thành chuỗi |
| Chiều dài con dấu chia hết chiều dài cuộn | `len(x)` chia hết m và n |
| Nối 1 rồi 2, so với nối 2 rồi 1 | `str1 + str2 == str2 + str1` |
| Con dấu dài nhất | Tiền tố dài `gcd(m, n)` |
| Cắt một đoạn bằng cuộn ngắn khỏi đầu cuộn dài | Euclid trên chuỗi |

```mermaid
flowchart TB
  A["Nối 1 + 2 và 2 + 1"]
  B["Hai dải giống nhau?"]
  C["Không có con dấu chung:<br/>trả về chuỗi rỗng"]
  D["g = gcd(m, n)<br/>bằng Euclid trên hai số"]
  E["Con dấu: g ký tự<br/>đầu của cuộn 1"]
  A --> B
  B -- "khác" --> C
  B -- "giống" --> D --> E
```

## Vấn đề: chuỗi dài nhất chia được cả hai

Cho hai chuỗi `str1` và `str2`, mỗi chuỗi dài từ 1 tới 1.000 và chỉ gồm chữ in hoa tiếng Anh. Ta nói chuỗi t chia chuỗi s nếu s bằng t ghép với chính nó một hay nhiều lần. Trả về chuỗi x dài nhất chia được cả hai, hoặc chuỗi rỗng nếu không có. [Đề gốc LeetCode 1071](https://leetcode.com/problems/greatest-common-divisor-of-strings/)

Ví dụ `"ABABAB"` và `"ABAB"` có ước chung `"AB"`, vì `"ABABAB"` là `"AB"` ba lần và `"ABAB"` là `"AB"` hai lần. `"ABAB"` không chia `"ABABAB"`, vì 4 không chia hết 6. Còn `"LEET"` và `"CODE"` không có ước chung.

Mình từng nghĩ chỉ cần lấy tiền tố chung dài nhất. Với `"ABCABC"` và `"ABCD"`, tiền tố chung là `"ABC"`, nhưng `"ABC"` không lặp ra được `"ABCD"`. Ước phải dựng lại **toàn bộ** cả hai chuỗi, không chỉ khớp phần đầu.

## Cơ chế

### Cách 1: thử mọi độ dài

Một ước dài k phải là tiền tố dài k của `str1`, và k phải chia hết cả m lẫn n. Thử k từ `min(m, n)` giảm dần. Với mỗi k chia hết cả hai, lặp tiền tố đó `m / k` và `n / k` lần rồi so với hai chuỗi. Gặp k đầu tiên khớp thì trả về ngay, vì đó là ước dài nhất.

Chỉ những k là ước chung của m và n mới phải dựng chuỗi, mỗi lần tốn O(m + n). Số ước chung đó nhỏ, nhưng ca xấu vẫn được chặn bởi O(min(m, n) · (m + n)). Bộ nhớ O(m + n) cho chuỗi dựng lại.

### Cách 2: Euclid trên chuỗi

Giả sử `len(a) ≥ len(b)` và có ước chung x. Khi đó a và b đều là x lặp lại, nên b là tiền tố của a. Cắt b khỏi đầu a thì phần còn lại vẫn là x lặp lại. Vậy ước chung của `(a, b)` cũng là ước chung của `(a bỏ b ở đầu, b)`, và ngược lại. Đây đúng là bước `(a, b) → (a − b, b)` của [[concepts/euclidean-algorithm|thuật toán Euclid]] bản trừ, chỉ là trên chuỗi:

- nếu a không bắt đầu bằng b, không có ước chung, trả về chuỗi rỗng;
- nếu không, cắt b khỏi đầu a, đổi chỗ nếu a ngắn hơn b, rồi lặp;
- khi một chuỗi rỗng, chuỗi còn lại là ước chung lớn nhất.

Chạy tay với `"ABABAB"` và `"ABAB"`:

```mermaid
flowchart TB
  S["a = ABABAB, b = ABAB"]
  T1["a bắt đầu bằng b: cắt<br/>a = AB"]
  T2["a ngắn hơn: đổi chỗ<br/>a = ABAB, b = AB"]
  T3["cắt: a = AB"]
  T4["cắt: a rỗng"]
  R["trả về b = AB"]
  S --> T1 --> T2 --> T3 --> T4 --> R
```

Độ dài hai chuỗi đi đúng như Euclid trên `(6, 4)`: `(6, 4) → (2, 4) → (4, 2) → (2, 2) → (0, 2)`, và gcd là 2.

Chi phí phụ thuộc ngôn ngữ. Ở Python, JavaScript, Java và PHP, cắt chuỗi tạo chuỗi mới, nên mỗi bước tốn O(m + n) và ca xấu như `("A" × 1000, "A")` cần 1.000 bước, tổng O((m + n)²). Ở Go và Rust, cắt chuỗi chỉ dời điểm đầu mà không chép, nên mỗi bước chỉ tốn phép so `startsWith` dài `len(b)`, tổng O(m + n).

### Cách 3: ghép hai chiều rồi lấy gcd

Cách 2 cho một hệ quả gọn: **hai chuỗi có ước chung khi và chỉ khi `str1 + str2 == str2 + str1`**.

- **Chiều thuận.** Nếu `str1 = x^a` và `str2 = x^b` (x lặp a và b lần) thì cả hai cách ghép đều là `x^(a + b)`.
- **Chiều ngược.** Nếu `s + t == t + s` và `len(s) ≥ len(t)`, so phần đầu hai vế cho thấy t là tiền tố của s. Viết `s = t + r`, thay vào được `t + r + t == t + t + r`, bỏ t ở đầu thì `r + t == t + r`. Cặp `(r, t)` lại giao hoán và ngắn hơn. Lặp như Euclid cho tới khi một chuỗi rỗng; chuỗi kia là gốc chung. Đây là [[concepts/string-commutation|String Commutation]].

Biết có ước chung rồi thì lấy độ dài nào? Gọi w là gốc ngắn nhất của chuỗi. Mọi ước chung đều là w lặp lại, nên `len(w)` chia hết m và n, tức chia hết `g = gcd(m, n)`. Tiền tố dài g là w lặp `g / len(w)` lần, và vì g chia hết m và n, nó chia cả hai chuỗi. Không ước chung nào dài hơn g, vì độ dài của ước chung phải chia hết cả m và n. Vậy đáp án là `str1[0:g]`.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Thử mọi độ dài | O(min(m, n) · (m + n)) | O(m + n) |
| Euclid trên chuỗi | O((m + n)²) khi cắt có chép, O(m + n) khi không | O(m + n) |
| Ghép hai chiều rồi lấy gcd | O(m + n) | O(m + n) |

### Đo: nếu chuỗi dài hơn nhiều

Ở giới hạn thật (1.000 ký tự), cả ba cách đều xong dưới 1 ms. Để thấy độ phức tạp, đoạn đo trong `solution.ts` cho chuỗi dài m toàn chữ A và một chuỗi dài m gồm A nhưng đổi chữ cuối thành B. Cách 1 phải dựng lại chuỗi ở mọi độ dài là ước của m rồi mới biết là không có ước chung. 720.720 có 240 ước. Đo trên Node 24:

| m | Thử mọi độ dài | Ghép hai chiều |
|---|---|---|
| 5.040 | 0,7 ms | 0,01 ms |
| 55.440 | 2,2 ms | 0,01 ms |
| 720.720 | 112,9 ms | 1,02 ms |

## Ví dụ chạy được

[TypeScript](../code/neetcode-greatest-common-divisor-of-strings/solution.ts) · [Python](../code/neetcode-greatest-common-divisor-of-strings/solution.py) · [Go](../code/neetcode-greatest-common-divisor-of-strings/solution.go) · [Java](../code/neetcode-greatest-common-divisor-of-strings/solution.java) · [JavaScript](../code/neetcode-greatest-common-divisor-of-strings/solution.js) · [PHP](../code/neetcode-greatest-common-divisor-of-strings/solution.php) · [Rust](../code/neetcode-greatest-common-divisor-of-strings/solution.rs)

```ts
// Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
// và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
function gcdOfStringsBrute(str1: string, str2: string): string {
    for (let k = Math.min(str1.length, str2.length); k >= 1; k--) {
        if (str1.length % k !== 0 || str2.length % k !== 0) continue
        const base = str1.slice(0, k)
        if (base.repeat(str1.length / k) === str1 && base.repeat(str2.length / k) === str2) return base
    }
    return ""
}

// Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
// cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
function gcdOfStringsEuclid(str1: string, str2: string): string {
    let a = str1, b = str2
    while (a.length > 0 && b.length > 0) {
        if (a.length < b.length) [a, b] = [b, a]
        if (!a.startsWith(b)) return ""
        a = a.slice(b.length)
    }
    return a.length > 0 ? a : b
}

// Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
// Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
function gcdOfStrings(str1: string, str2: string): string {
    if (str1 + str2 !== str2 + str1) return ""
    const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y))
    return str1.slice(0, gcd(str1.length, str2.length))
}
```

```python
from math import gcd


# Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
# và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
def gcd_of_strings_brute(str1: str, str2: str) -> str:
    for k in range(min(len(str1), len(str2)), 0, -1):
        if len(str1) % k or len(str2) % k:
            continue
        base = str1[:k]
        if base * (len(str1) // k) == str1 and base * (len(str2) // k) == str2:
            return base
    return ""


# Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
# cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
def gcd_of_strings_euclid(str1: str, str2: str) -> str:
    a, b = str1, str2
    while a and b:
        if len(a) < len(b):
            a, b = b, a
        if not a.startswith(b):
            return ""
        a = a[len(b):]
    return a or b


# Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
# Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
def gcd_of_strings(str1: str, str2: str) -> str:
    if str1 + str2 != str2 + str1:
        return ""
    return str1[: gcd(len(str1), len(str2))]
```

```go
// Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
// và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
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

// Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
// cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
func gcdOfStringsEuclid(str1, str2 string) string {
	a, b := str1, str2
	for len(a) > 0 && len(b) > 0 {
		if len(a) < len(b) {
			a, b = b, a
		}
		if !strings.HasPrefix(a, b) {
			return ""
		}
		a = a[len(b):] // cắt chuỗi trong Go không chép, chỉ dời vị trí đầu
	}
	if len(a) > 0 {
		return a
	}
	return b
}

// Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
// Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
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
// Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
// và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
static String gcdOfStringsBrute(String str1, String str2) {
    for (int k = Math.min(str1.length(), str2.length()); k >= 1; k--) {
        if (str1.length() % k != 0 || str2.length() % k != 0) continue;
        String base = str1.substring(0, k);
        if (base.repeat(str1.length() / k).equals(str1) && base.repeat(str2.length() / k).equals(str2)) return base;
    }
    return "";
}

// Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
// cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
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

// Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
// Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
static String gcdOfStrings(String str1, String str2) {
    if (!(str1 + str2).equals(str2 + str1)) return ""; // == chỉ so địa chỉ hai đối tượng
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
// Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
// và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
function gcdOfStringsBrute(str1, str2) {
    for (let k = Math.min(str1.length, str2.length); k >= 1; k--) {
        if (str1.length % k !== 0 || str2.length % k !== 0) continue
        const base = str1.slice(0, k)
        if (base.repeat(str1.length / k) === str1 && base.repeat(str2.length / k) === str2) return base
    }
    return ""
}

// Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
// cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
function gcdOfStringsEuclid(str1, str2) {
    let a = str1, b = str2
    while (a.length > 0 && b.length > 0) {
        if (a.length < b.length) [a, b] = [b, a]
        if (!a.startsWith(b)) return ""
        a = a.slice(b.length)
    }
    return a.length > 0 ? a : b
}

// Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
// Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
function gcdOfStrings(str1, str2) {
    if (str1 + str2 !== str2 + str1) return ""
    const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y))
    return str1.slice(0, gcd(str1.length, str2.length))
}
```

```php
<?php
// Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
// và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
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

// Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
// cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
function gcdOfStringsEuclid(string $str1, string $str2): string {
    $a = $str1;
    $b = $str2;
    while ($a !== "" && $b !== "") {
        if (strlen($a) < strlen($b)) [$a, $b] = [$b, $a];
        if (!str_starts_with($a, $b)) return "";
        $a = substr($a, strlen($b));
    }
    return $a !== "" ? $a : $b; // so với "" chứ không viết if ($a): chuỗi "0" bị coi là false
}

// Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
// Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
function gcdOfStrings(string $str1, string $str2): string {
    if ($str1 . $str2 !== $str2 . $str1) return "";
    $x = strlen($str1);
    $y = strlen($str2);
    while ($y !== 0) [$x, $y] = [$y, $x % $y];
    return substr($str1, 0, $x);
}
```

```rust
// Cách 1: vét cạn. Thử mọi độ dài k từ lớn tới nhỏ. k phải chia hết cả hai độ dài,
// và lặp tiền tố dài k đúng số lần phải dựng lại được cả hai chuỗi.
fn gcd_of_strings_brute(str1: &str, str2: &str) -> String {
    let (m, n) = (str1.len(), str2.len());
    for k in (1..=m.min(n)).rev() {
        if m % k != 0 || n % k != 0 {
            continue;
        }
        let base = &str1[..k]; // cắt theo byte: đề chỉ có chữ in hoa ASCII
        if base.repeat(m / k) == str1 && base.repeat(n / k) == str2 {
            return base.to_string();
        }
    }
    String::new()
}

// Cách 2: Euclid trên chuỗi. Chuỗi dài phải bắt đầu bằng chuỗi ngắn;
// cắt bỏ phần đầu đó rồi lặp lại, giống thay (a, b) bằng (a − b, b).
fn gcd_of_strings_euclid(str1: &str, str2: &str) -> String {
    let (mut a, mut b) = (str1, str2);
    while !a.is_empty() && !b.is_empty() {
        if a.len() < b.len() {
            std::mem::swap(&mut a, &mut b);
        }
        match a.strip_prefix(b) {
            Some(rest) => a = rest, // chỉ mượn lại một đoạn, không chép
            None => return String::new(),
        }
    }
    if a.is_empty() { b.to_string() } else { a.to_string() }
}

// Cách 3: hai chuỗi có ước chung khi và chỉ khi ghép hai chiều cho cùng kết quả.
// Khi đó ước lớn nhất là tiền tố dài gcd(độ dài 1, độ dài 2).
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

Mỗi file kiểm 11 ca. Mười ca cố định gồm hai chuỗi bằng nhau, một chuỗi chia chuỗi kia, hai chuỗi cùng độ dài khác nhau, hai độ dài có gcd 1, gốc dài 5 ký tự, và cặp có tiền tố chung mà không có ước chung. Ca thứ mười một sinh 300 cặp bằng cùng một bộ sinh số Park-Miller ở mọi ngôn ngữ: lặp một gốc dài 1 tới 3 chữ A, B, rồi một phần ba số cặp bị đổi một chữ trong chuỗi thứ hai. Ba cách phải trả về cùng kết quả. Kết quả của cả bảy ngôn ngữ:

```text
11/11 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên trước dòng kết quả:

```text
m=5040: vét cạn 0.7 ms; ghép hai chiều 0.01 ms; khớp: true
m=55440: vét cạn 2.2 ms; ghép hai chiều 0.01 ms; khớp: true
m=720720: vét cạn 112.9 ms; ghép hai chiều 1.02 ms; khớp: true
11/11 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **Nhầm với tiền tố chung dài nhất.** `"ABCABC"` và `"ABCD"` có tiền tố chung `"ABC"` nhưng đáp án là chuỗi rỗng.
- **Chỉ xét độ dài.** `"ABAB"` và `"BABA"` cùng dài 4, gcd là 4, nhưng không có ước chung. Phải kiểm tra nội dung, và phép ghép hai chiều làm việc đó.
- **Chỉ kiểm tra một chuỗi.** Thấy tiền tố dài g lặp ra `str1` chưa đủ; nó còn phải lặp ra `str2`. Với `"AAAA"` và `"AB"`, tiền tố `"AA"` lặp ra `"AAAA"` nhưng `"AB"` thì không.
- **Trả về ước ngắn nhất thay vì dài nhất.** Với `"ABABABAB"` và `"ABAB"`, `"AB"` là ước chung nhưng `"ABAB"` dài hơn và cũng là ước chung. Phải lấy độ dài `gcd(8, 4) = 4`.
- **Python: viết Euclid trên chuỗi bằng đệ quy.** Với `("A" × 1000, "A")`, mỗi lần cắt thêm một tầng gọi, và lời gọi chạm giới hạn đệ quy mặc định 1.000 tầng, ném `RecursionError` dù vẫn nằm trong giới hạn của đề. Bản trên dùng vòng lặp.
- **Java: so chuỗi bằng `==`.** `==` so hai tham chiếu, không so nội dung. Hai chuỗi vừa ghép là hai đối tượng mới, nên `==` gần như luôn sai. Dùng `equals`.
- **PHP: viết `if ($a)` để hỏi chuỗi còn ký tự không.** Chuỗi `"0"` bị coi là false. Đề này chỉ có chữ in hoa nên không lộ ra, nhưng thói quen so `!== ""` an toàn hơn.
- **Rust: cắt `&str` theo chỉ số byte.** Giữa một ký tự nhiều byte thì `&s[..k]` panic. Ở đây chỉ có ASCII nên mỗi ký tự một byte, an toàn.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao "ABAB" và "BABA" không có ước chung dù cùng độ dài?
> Một ước chung phải là tiền tố của cả hai chuỗi, mà hai chuỗi bắt đầu bằng chữ khác nhau. Ghép hai chiều cũng cho thấy điều đó: `"ABABBABA"` khác `"BABAABAB"`.

> [!question]- Với "ABCABCABC" và "ABCABC", Euclid trên chuỗi đi qua những bước nào?
> Cắt `"ABCABC"` khỏi đầu chuỗi dài còn `"ABC"`. Đổi chỗ thành `("ABCABC", "ABC")`, cắt còn `("ABC", "ABC")`, cắt nữa còn `("", "ABC")`. Đáp án `"ABC"`, khớp với `gcd(9, 6) = 3`.

> [!question]- Đã biết str1 + str2 == str2 + str1, vì sao tiền tố dài gcd(m, n) chắc chắn chia cả hai?
> Cả hai chuỗi là cùng một gốc ngắn nhất w lặp lại, nên `len(w)` chia hết m và n, do đó chia hết g. Tiền tố dài g là w lặp `g / len(w)` lần, và vì g chia hết m và n nên lặp nó đủ lần sẽ ra từng chuỗi.

> [!question]- Đổi đề: tìm ước chung dài nhất của ba chuỗi. Lời giải đổi thế nào?
> Ghép từng cặp kề nhau theo hai chiều để chắc cả ba cùng một gốc, chẳng hạn kiểm tra `s1 + s2 == s2 + s1` và `s2 + s3 == s3 + s2`. Rồi lấy tiền tố dài `gcd(m1, m2, m3)`.

## Tham khảo

- [LeetCode 1071: Greatest Common Divisor of Strings](https://leetcode.com/problems/greatest-common-divisor-of-strings/)
- [Euclid, Elements, quyển VII, mệnh đề 2](https://mathcs.clarku.edu/~djoyce/java/elements/bookVII/propVII2.html)
- [Python: sys.getrecursionlimit](https://docs.python.org/3/library/sys.html#sys.getrecursionlimit)
