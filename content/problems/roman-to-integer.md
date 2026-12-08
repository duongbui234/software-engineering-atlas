---
title: "Roman to Integer"
description: "Đọc một chữ số La Mã thành số nguyên bằng một lượt quét: ký hiệu nào nhỏ hơn ký hiệu đứng ngay sau nó thì trừ, còn lại thì cộng."
date: 2026-12-08
tags: [algorithms, neetcode, math, string, hash-table]
type: problem
lc: 13
level: beginner
draft: false
sources:
  - https://leetcode.com/problems/roman-to-integer/
  - https://en.wikipedia.org/wiki/Roman_numerals#Standard_form
  - https://go.dev/ref/spec#Slice_expressions
  - https://doc.rust-lang.org/book/ch08-02-strings.html#indexing-into-strings
---

> [!tldr] Đọc nhanh
> - Chữ số La Mã **không** đếm theo vị trí như hệ thập phân. Mỗi ký hiệu có một giá trị cố định (I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000), và phần lớn chuỗi chỉ là tổng các giá trị đó.
> - Ngoại lệ duy nhất là **ký hiệu trừ**: một ký hiệu nhỏ đứng ngay trước một ký hiệu lớn hơn thì bị trừ đi. Chỉ có sáu cặp như vậy: IV, IX, XL, XC, CD, CM.
> - Lời giải gọn nhất là một lượt quét: ở mỗi ký hiệu, so với ký hiệu **kế bên phải**. Nhỏ hơn thì trừ, không thì cộng. O(n) thời gian, O(1) bộ nhớ.
> - Cách dựng sẵn bảng 3999 chuỗi rồi tra ngược cũng đúng, và còn bắt được chuỗi không hợp lệ. Nó chỉ làm được vì đề chặn giá trị ở 3999.

> [!info] Bối cảnh
> Đây là bài LeetCode 13, thuộc [[posts/2026-12-01-neetcode-arithmetic|ga MISC-07: Số học]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Các bài khác trong ga tách một con số thành từng chữ số để cộng, nhân hoặc đảo. Bài này đi theo chiều ngược lại: ghép các ký hiệu thành một số, và thứ tự của hai ký hiệu liền nhau quyết định cộng hay trừ. Bạn chỉ cần biết vòng lặp và cách tra một giá trị theo khóa.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Ký hiệu La Mã**: bảy chữ cái I, V, X, L, C, D, M, mỗi chữ mang một giá trị cố định.
> - **Hệ đếm theo vị trí**: hệ như thập phân, nơi chữ số 3 mang giá trị 3, 30 hay 300 tùy cột. Chữ số La Mã không như vậy.
> - [[concepts/subtractive-notation|Subtractive Notation]] (ký hiệu trừ) là quy ước viết 4 thành IV thay vì IIII: ký hiệu nhỏ đứng trước ký hiệu lớn hơn thì bị trừ.
> - [[concepts/hash-map|Hash Map]] là bảng tra từ khóa sang giá trị. Ở đây khóa là một ký hiệu hoặc một chuỗi La Mã.
> - **Dạng chuẩn**: cách viết mà đề bảo đảm. Mỗi cột thập phân được viết riêng, từ lớn tới nhỏ, và chỉ dùng sáu cặp trừ.

## Hình dung trước: thu ngân đếm một hàng tờ tiền

Một khách đặt lên quầy một hàng tờ tiền, xếp từ tờ lớn tới tờ nhỏ. Các mệnh giá là 1, 5, 10, 50, 100, 500 và 1000. Quầy này có một quy ước riêng: khi khách đặt một tờ nhỏ **ngay trước** một tờ lớn hơn, tờ nhỏ đó là phiếu bớt, nghĩa là "lấy tờ lớn kia nhưng bớt đi chừng này".

Thu ngân đọc từ trái sang phải. Ở mỗi tờ, thu ngân liếc sang tờ kế tiếp. Tờ kế lớn hơn thì tờ đang cầm là phiếu bớt và bị trừ. Ngược lại, tờ đang cầm được cộng vào tổng.

| Đời thường | Khái niệm |
|---|---|
| Hàng tờ tiền trên quầy | Chuỗi `s` |
| Mệnh giá của một tờ | Giá trị của một ký hiệu, như `VALUE['X'] = 10` |
| Xếp từ tờ lớn tới tờ nhỏ | Dạng chuẩn viết ký hiệu theo thứ tự giảm dần |
| Tờ nhỏ đứng ngay trước tờ lớn hơn | Cặp trừ: IV, IX, XL, XC, CD, CM |
| Liếc tờ kế trước khi cộng | So `s[i]` với `s[i + 1]` |
| Tổng tiền | Số nguyên trả về |

```mermaid
flowchart TB
  A["Cầm tờ thứ i"]
  B["Tờ kế tiếp<br/>lớn hơn tờ đang cầm?"]
  C["Có: phiếu bớt<br/>tổng −= mệnh giá"]
  D["Không: tiền thường<br/>tổng += mệnh giá"]
  E["Sang tờ i + 1"]
  A --> B
  B --> C --> E
  B --> D --> E
```

## Vấn đề: đọc chữ số La Mã thành số

Cho chuỗi `s` dài từ 1 tới 15 ký tự, chỉ gồm I, V, X, L, C, D, M. Đề bảo đảm `s` là một chữ số La Mã viết đúng dạng chuẩn, có giá trị từ 1 tới 3999. Trả về giá trị đó. [Đề gốc LeetCode 13](https://leetcode.com/problems/roman-to-integer/)

Giới hạn 15 ký tự không phải ngẫu nhiên. Số có chữ La Mã dài nhất trong khoảng này là 3888 = `MMMDCCCLXXXVIII`, đúng 15 ký hiệu.

Mình từng nghĩ chữ số La Mã cũng đọc theo cột như thập phân, nên định tách chuỗi thành nghìn, trăm, chục, đơn vị rồi tra từng phần. Cách đó làm được, nhưng phải biết chỗ cắt giữa các cột. Hóa ra không cần: chữ X luôn mang giá trị 10 dù nó đứng đâu. Điều duy nhất phụ thuộc vào vị trí là dấu của nó: cộng hay trừ, và dấu đó chỉ do **ký hiệu đứng ngay sau** quyết định.

## Cơ chế

### Cách 1: dựng sẵn bảng rồi tra ngược

Viết mọi số từ 1 tới 3999 sang chữ La Mã bằng cách tham lam: lấy ký hiệu hoặc cặp trừ lớn nhất còn vừa (M, CM, D, CD, C, XC, L, XL, X, IX, V, IV, I), lặp tới khi hết. Lưu 3999 chuỗi đó vào một [[concepts/hash-map|Hash Map]] từ chuỗi sang số, rồi mỗi lần hỏi chỉ việc tra.

- Dựng bảng: 3999 chuỗi, tổng độ dài đúng 30.000 ký tự, làm một lần.
- Mỗi lần tra: O(n) để băm chuỗi, n ≤ 15.
- Bộ nhớ: 3999 chuỗi.

Cách này có một điểm hơn hai cách sau: chuỗi không đúng dạng chuẩn, như `IIII` hay `IM`, không có trong bảng, nên hàm trả về −1 thay vì một con số sai. Nhưng nó chỉ khả thi vì miền giá trị nhỏ và bị chặn.

### Cách 2: nhìn trước hai ký tự

Đi từ trái sang phải. Ở vị trí i, xem hai ký tự `s[i..i+2]` có phải một trong sáu cặp trừ không. Phải thì cộng giá trị cả cặp (4, 9, 40, 90, 400, 900) và nhảy hai bước. Không thì cộng giá trị một ký hiệu và nhảy một bước. O(n) thời gian, O(1) bộ nhớ.

### Cách 3: so với ký hiệu kế bên phải

Cặp trừ luôn có dạng "nhỏ rồi lớn". Ngược lại, trong dạng chuẩn, mọi chỗ ký hiệu nhỏ đứng trước ký hiệu lớn hơn đều là một cặp trừ. Vì vậy không cần liệt kê sáu cặp. Ở mỗi ký hiệu, so giá trị của nó với ký hiệu ngay sau:
- nhỏ hơn thì **trừ** giá trị của nó;
- bằng hoặc lớn hơn, hoặc nó là ký hiệu cuối, thì **cộng**.

Cách này đúng vì `IV = −1 + 5 = 4`: trừ ký hiệu nhỏ rồi cộng ký hiệu lớn cho đúng giá trị của cặp. Đây là [[concepts/subtractive-notation|Subtractive Notation]] viết thành một phép so sánh. O(n) thời gian, O(1) bộ nhớ.

Bảng dưới chạy cho `CDXLIV`:

| i | ký hiệu | giá trị | ký hiệu kế | dấu | tổng sau bước |
|---|---|---|---|---|---|
| 0 | C | 100 | D (500) | − | −100 |
| 1 | D | 500 | X (10) | + | 400 |
| 2 | X | 10 | L (50) | − | 390 |
| 3 | L | 50 | I (1) | + | 440 |
| 4 | I | 1 | V (5) | − | 439 |
| 5 | V | 5 | hết chuỗi | + | **444** |

Tổng có thể âm giữa chừng, như −100 ở bước đầu. Điều đó không sao: ký hiệu lớn ngay sau luôn bù lại.

```mermaid
flowchart TB
  S["Chuỗi CDXLIV"]
  A["C trước D: −100"]
  B["D: +500, tổng 400"]
  C["X trước L: −10, tổng 390"]
  D["L: +50, tổng 440"]
  E["I trước V: −1, tổng 439"]
  F["V cuối chuỗi: +5<br/>kết quả 444"]
  S --> A --> B --> C --> D --> E --> F
```

| Cách | Thời gian mỗi lần đọc | Bộ nhớ phụ | Bắt được chuỗi sai dạng? |
|---|---|---|---|
| Bảng 3999 chuỗi | O(n) để băm, cộng một lần dựng bảng | 3999 chuỗi | Có |
| Nhìn trước hai ký tự | O(n) | O(1) | Không |
| So với ký hiệu kế | O(n) | O(1) | Không |

Với n ≤ 15, ba cách đều nhanh. Khác biệt thật nằm ở cột cuối: cách 2 và 3 tin vào lời hứa của đề rằng đầu vào đúng dạng chuẩn.

## Ví dụ chạy được

[TypeScript](../code/neetcode-roman-to-integer/solution.ts) · [Python](../code/neetcode-roman-to-integer/solution.py) · [Go](../code/neetcode-roman-to-integer/solution.go) · [Java](../code/neetcode-roman-to-integer/solution.java) · [JavaScript](../code/neetcode-roman-to-integer/solution.js) · [PHP](../code/neetcode-roman-to-integer/solution.php) · [Rust](../code/neetcode-roman-to-integer/solution.rs)

```ts
const VALUE: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }

// Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
// Chỉ làm được vì đề chặn giá trị ở 3999.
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

// Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
// thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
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

// Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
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

# Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
# Chỉ làm được vì đề chặn giá trị ở 3999.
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


# Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
# thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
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


# Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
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
// value tra theo byte: chuỗi La Mã chỉ có ký tự ASCII, nên s[i] là một ký hiệu.
var value = map[byte]int{'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}

// Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
// Chỉ làm được vì đề chặn giá trị ở 3999.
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

// Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
// thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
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

// Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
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

// Bảng 128 ô theo mã ASCII: tra bằng chỉ số mảng, không phải đóng hộp như HashMap.
static final int[] VALUE = new int[128];
static {
    VALUE['I'] = 1; VALUE['V'] = 5; VALUE['X'] = 10; VALUE['L'] = 50;
    VALUE['C'] = 100; VALUE['D'] = 500; VALUE['M'] = 1000;
}

// Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
// Chỉ làm được vì đề chặn giá trị ở 3999.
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

// Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
// thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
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

// Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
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

// Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
// Chỉ làm được vì đề chặn giá trị ở 3999.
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

// Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
// thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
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

// Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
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

// Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
// Chỉ làm được vì đề chặn giá trị ở 3999.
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

// Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
// thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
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

// Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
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
// String trong Rust không cho đánh chỉ số s[i]; đề chỉ có ký tự ASCII nên đọc theo byte.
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

// Cách 1: vét cạn. Viết sẵn mọi số từ 1 tới 3999 sang chữ La Mã, rồi tra ngược.
// Chỉ làm được vì đề chặn giá trị ở 3999.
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

// Cách 2: nhìn trước hai ký tự. Gặp một trong sáu cặp trừ (IV, IX, XL, XC, CD, CM)
// thì cộng giá trị cả cặp và nhảy hai bước, ngược lại cộng một ký hiệu.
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

// Cách 3: so với ký hiệu kế bên phải. Nhỏ hơn ký hiệu kế thì trừ, ngược lại cộng.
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

Mỗi file kiểm 9 ca. Tám ca cố định gồm một ký hiệu, hai cặp trừ đứng một mình, các số có cặp trừ ở nhiều cột như 444 và 890, năm 2026 và giá trị lớn nhất 3999. Ca thứ chín viết mọi số từ 1 tới 3999 sang chữ La Mã rồi đọc lại bằng cả ba cách, và đòi cả ba trả đúng số ban đầu. Kết quả của cả bảy ngôn ngữ:

```text
9/9 ca đúng
```

## Hiểu lầm và bẫy hay gặp

- **So với ký hiệu đứng trước thay vì đứng sau.** Dấu của một ký hiệu do ký hiệu **sau** nó quyết định. Nếu muốn quét từ phải sang trái, phải so với ký hiệu vừa đọc (bên phải), và trừ khi ký hiệu hiện tại nhỏ hơn nó.
- **Nghĩ cách 3 kiểm tra luôn tính hợp lệ.** Không. Với `IM` nó trả 999, với `IIX` nó trả 10, dù cả hai không phải dạng chuẩn (999 là `CMXCIX`, 8 là `VIII`). Dạng chuẩn chỉ cho I đứng trước V và X, X trước L và C, C trước D và M. Đề bảo đảm đầu vào đúng nên điều này không sai bài, nhưng muốn kiểm tra thì cần cách 1 hoặc một bước viết lại rồi so.
- **Nghĩ tổng tạm không bao giờ âm.** Với `CD`, tổng sau ký hiệu đầu là −100. Kiểu số không dấu sẽ hỏng ở đây.
- **TypeScript, JavaScript: đọc quá cuối chuỗi mà không báo lỗi.** `VALUE[s[i + 1]]` ở ký hiệu cuối là `undefined`, và `v < undefined` là `false`, nên ký hiệu cuối vẫn được cộng. Code chạy đúng nhờ may mắn. Bản trên vẫn viết điều kiện `i + 1 < s.length` cho rõ ý.
- **Go: `s[i:i+2]` ở ký tự cuối gây panic.** Biểu thức cắt chuỗi trong Go đòi chỉ số cuối không vượt độ dài. Python, TypeScript và PHP thì trả chuỗi ngắn hơn mà không báo lỗi. Bản Go kiểm tra `i+1 < len(s)` trước khi cắt.
- **Rust: không viết được `s[i]` với `&str`.** Rust không cho đánh chỉ số vào chuỗi vì một ký tự UTF-8 có thể dài nhiều byte. Đề chỉ có ký tự ASCII, nên bản Rust đọc `s.as_bytes()` và so theo byte.
- **Java: `HashMap<Character, Integer>` phải đóng hộp mỗi lần tra.** Bản Java dùng mảng `int[128]` theo mã ASCII. Bảng tra bằng chỉ số mảng không tạo đối tượng nào.
- **PHP: `$s[$i]` là chuỗi một ký tự, không phải mã số.** Nó dùng được làm khóa của mảng `VALUE`, nhưng đừng so nó trực tiếp với số.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao trong dạng chuẩn, mọi chỗ ký hiệu nhỏ đứng trước ký hiệu lớn hơn đều là cặp trừ?
> Dạng chuẩn viết ký hiệu theo thứ tự không tăng, trừ sáu cặp trừ. Vậy nếu thấy một ký hiệu nhỏ hơn ký hiệu ngay sau nó, thứ tự đã bị phá, và chỉ một cặp trừ mới được phá thứ tự như vậy.

> [!question]- Đọc MMCDXCIV bằng cách 3: những ký hiệu nào bị trừ, và kết quả là bao nhiêu?
> C (trước D), X (trước C) và I (trước V) bị trừ. Tổng là 1000 + 1000 − 100 + 500 − 10 + 100 − 1 + 5 = 2494.

> [!question]- Quét từ phải sang trái thì quy tắc đổi thế nào?
> Giữ giá trị của ký hiệu vừa đọc (ở bên phải). Ký hiệu hiện tại nhỏ hơn giá trị đó thì trừ, ngược lại cộng, rồi cập nhật giá trị vừa đọc. Cách này không cần nhìn trước, nên không có chỗ đọc quá cuối chuỗi.

> [!question]- Cách nào trong ba cách trả −1 cho chuỗi IIII, và vì sao?
> Chỉ cách 1. Bốn được viết theo dạng chuẩn là IV, nên IIII không nằm trong bảng 3999 chuỗi. Cách 2 và 3 cộng bốn lần 1 và trả 4.

## Tham khảo

- [LeetCode 13: Roman to Integer](https://leetcode.com/problems/roman-to-integer/)
- [Wikipedia: Roman numerals, Standard form](https://en.wikipedia.org/wiki/Roman_numerals#Standard_form)
- [The Go Programming Language Specification: Slice expressions](https://go.dev/ref/spec#Slice_expressions)
- [The Rust Programming Language: Indexing into Strings](https://doc.rust-lang.org/book/ch08-02-strings.html#indexing-into-strings)
