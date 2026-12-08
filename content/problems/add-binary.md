---
title: "Add Binary"
description: "Cộng hai chuỗi nhị phân dài tới 10.000 bit bằng phép đặt tính cột: đi từ bit cuối, ghi bit thấp của tổng và mang bit cao sang cột kế."
date: 2026-12-08
tags: [algorithms, neetcode, bits, string, math]
type: problem
lc: 67
level: beginner
draft: false
sources:
  - https://leetcode.com/problems/add-binary/
  - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html#parseLong(java.lang.String,int)
  - https://pkg.go.dev/strconv#ParseInt
  - https://pkg.go.dev/math/big
---

> [!tldr] Đọc nhanh
> - Hai chuỗi dài tới 10.000 bit, nên **không đổi được sang số máy**: số 64 bit chỉ chứa 64 cột, còn `Number` của JavaScript chỉ đúng tuyệt đối tới 2⁵³.
> - Cộng như đặt tính ở tiểu học, nhưng ở cơ số 2: đi từ bit cuối của hai chuỗi, cộng hai bit và số nhớ, ghi `tổng & 1`, mang `tổng >> 1`. Số nhớ chỉ là 0 hoặc 1.
> - Vòng lặp chạy tới khi hết **cả hai chuỗi và số nhớ**, để `"1" + "1"` ra `"10"`. O(max(m, n)) thời gian.
> - Cách XOR và AND theo lượt của bài neo trong ga cũng đúng, nhưng chuỗi nhớ dài như `"11…1" + "1"` cần n + 1 lượt, mỗi lượt O(n). Với 10.000 bit, nó mất khoảng 400 ms, còn đặt tính cột dưới 1 ms.

> [!info] Bối cảnh
> Đây là bài LeetCode 67, thuộc [[posts/2026-12-01-neetcode-bit-manipulation|ga MISC-08: Thao tác bit]] trên **tuyến NeetCode: Kỹ thuật tổng hợp**. Bài neo của ga, [[problems/sum-of-two-integers|Sum of Two Integers]], cộng hai số trong một từ 32 bit bằng XOR và AND. Ở đây các số dài hơn mọi từ máy, nên mình quay về cộng từng cột trên chuỗi. Bạn chỉ cần biết vòng lặp và cách đọc một ký tự trong chuỗi.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - **Bit**: một chữ số nhị phân, 0 hoặc 1. Bit cuối chuỗi là bit thấp nhất, có trọng số 1.
> - [[concepts/carry-propagation|Carry Propagation]] (mang số nhớ) là quy trình cộng từng cột từ hàng thấp lên và mang phần dư sang cột kế.
> - [[concepts/bitwise-carry|Bitwise Carry]] tìm số nhớ của cả từ cùng lúc: XOR cho tổng tạm, AND rồi dịch trái cho số nhớ.
> - **Số máy**: kiểu số nguyên có bề rộng cố định như `int` 32 bit hay `long` 64 bit. Giá trị cần nhiều cột hơn thì tràn.
> - **Số nguyên lớn**: kiểu số không giới hạn bề rộng, như `BigInt` của JavaScript, `int` của Python, `math/big` của Go, `BigInteger` của Java.

## Hình dung trước: đặt tính cộng trên giấy ô ly

Ở tiểu học, mình cộng hai số bằng cách viết số này dưới số kia, thẳng cột bên phải. Bắt đầu từ cột đơn vị: cộng hai chữ số, viết hàng đơn vị của tổng, nhớ phần còn lại sang cột bên trái. Hết số này thì coi chữ số của nó là 0. Hết cả hai số mà vẫn còn nhớ thì viết thêm một chữ số ở đầu.

Ở cơ số 2, mọi thứ giống hệt, chỉ có bảng cộng ngắn hơn: `0 + 0 = 0`, `0 + 1 = 1`, `1 + 1 = 10` (viết 0, nhớ 1), và `1 + 1 + nhớ 1 = 11` (viết 1, nhớ 1).

| Đời thường | Khái niệm |
|---|---|
| Hai số viết thẳng cột bên phải | Hai chỉ số `i`, `j` bắt đầu ở cuối `a` và `b` |
| Một cột trên giấy | Một lượt của vòng lặp |
| Cộng hai chữ số và số nhớ | `sum = carry + a[i] + b[j]` |
| Viết hàng đơn vị của tổng | Ghi `sum & 1` |
| Nhớ sang cột trái | `carry = sum >> 1` |
| Hết một số thì coi như 0 | Bỏ qua chuỗi đã hết chỉ số |
| Viết thêm chữ số ở đầu | Vòng lặp chạy tiếp khi còn `carry` |

```mermaid
flowchart TB
  A["Đặt i, j ở bit cuối<br/>carry = 0"]
  B["Còn bit ở a hoặc b,<br/>hoặc còn carry?"]
  C["sum = carry + bit a<br/>+ bit b (thiếu thì 0)"]
  D["Ghi sum & 1<br/>carry = sum >> 1"]
  E["Lùi i, j một cột"]
  F["Đảo chuỗi đã ghi<br/>là kết quả"]
  A --> B
  B -- "còn" --> C --> D --> E --> B
  B -- "hết" --> F
```

## Vấn đề: cộng hai số quá dài cho mọi kiểu số máy

Cho hai chuỗi `a` và `b`, mỗi chuỗi dài từ 1 tới 10⁴ ký tự, chỉ gồm `0` và `1`. Không chuỗi nào có số 0 ở đầu, trừ chính chuỗi `"0"`. Trả về tổng của hai số, cũng dưới dạng chuỗi nhị phân không có số 0 ở đầu. [Đề gốc LeetCode 67](https://leetcode.com/problems/add-binary/)

Mình từng nghĩ chỉ cần đổi hai chuỗi sang số, cộng, rồi đổi ngược lại. Với chuỗi ngắn thì đúng. Nhưng 10⁴ bit là một số cỡ 10³⁰¹⁰, không kiểu số máy nào chứa nổi:
- JavaScript: `parseInt(s, 2)` trả `Number`, chỉ đúng tuyệt đối tới 2⁵³. Với 54 bit 1, nó làm tròn lên 2⁵⁴, nên `"11…1"` (54 bit) cộng `"0"` ra một chuỗi 55 ký tự sai.
- Java: `Long.parseLong(s, 2)` ném `NumberFormatException` khi giá trị vượt 2⁶³ − 1.
- Go: `strconv.ParseInt(s, 2, 64)` trả lỗi "value out of range".

Kiểu số nguyên lớn (`BigInt`, `int` của Python, `math/big`, `BigInteger`) giải được bài, nhưng PHP chỉ có nó qua phần mở rộng GMP hoặc BCMath, còn thư viện chuẩn của Rust không có. Bài này muốn mình tự cộng.

## Cơ chế

### Cách 1: XOR và AND theo lượt

Bài neo của ga cộng hai từ bằng cách lặp: tổng tạm là `x XOR y`, số nhớ là `(x AND y)` dịch trái một cột, tới khi số nhớ bằng 0 ([[concepts/bitwise-carry|Bitwise Carry]]). Cách này không cần từ máy: làm được trên mảng bit dài bao nhiêu cũng được.

- Đổi hai chuỗi thành mảng bit, ô 0 là bit thấp nhất. Mảng dài `max(m, n) + 1` ô, vì tổng chỉ dài hơn số dài nhất tối đa một bit.
- Mỗi lượt quét cả mảng: `sum[i] = x[i] ^ y[i]`, `carry[i + 1] = x[i] & y[i]`.
- Dừng khi mảng số nhớ toàn 0, bỏ các số 0 thừa ở đầu, đổi ngược ra chuỗi.

Mỗi lượt, bit 1 thấp nhất của số nhớ tiến lên ít nhất một cột, nên có tối đa n + 1 lượt, mỗi lượt O(n). Tổng là O(n²). Ca xấu nhất là `"11…1" + "1"`: số nhớ đi đúng một cột mỗi lượt, qua cả hàng bit 1.

Với bit ngẫu nhiên thì khác. Chuỗi nhớ dài nhất thường chỉ cỡ log₂ n cột. Đoạn đo bên dưới chạy 20 cặp ngẫu nhiên dài 10.000 bit, và cách 1 chỉ cần từ 11 tới 18 lượt (log₂ 10.000 ≈ 13,3).

### Cách 2: đặt tính cột

Đi từ cuối hai chuỗi với hai chỉ số `i`, `j` và một số nhớ `carry`:
1. `sum = carry`, cộng thêm bit `a[i]` nếu `i ≥ 0` và bit `b[j]` nếu `j ≥ 0`. `sum` nằm trong 0..3.
2. Ghi `sum & 1` (bit thấp), đặt `carry = sum >> 1` (bit cao, 0 hoặc 1).
3. Lùi `i`, `j`. Lặp khi còn `i ≥ 0`, `j ≥ 0` **hoặc** `carry > 0`.

Các bit được ghi từ thấp lên cao, nên cuối cùng phải đảo chuỗi đã ghi. Đây là [[concepts/carry-propagation|Carry Propagation]], giống [[problems/plus-one|Plus One]] và [[problems/add-two-numbers|Add Two Numbers]], chỉ đổi cơ số từ 10 sang 2.

Mỗi cột được xử lý đúng một lần: O(max(m, n)) thời gian, O(max(m, n)) cho chuỗi kết quả, O(1) bộ nhớ phụ ngoài nó.

Bảng dưới chạy cho `a = "1011"`, `b = "111"` (11 + 7):

| cột | bit a | bit b | carry vào | sum | ghi | carry ra |
|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 0 | 2 | 0 | 1 |
| 1 | 1 | 1 | 1 | 3 | 1 | 1 |
| 2 | 0 | 1 | 1 | 2 | 0 | 1 |
| 3 | 1 | (hết) | 1 | 2 | 0 | 1 |
| 4 | (hết) | (hết) | 1 | 1 | 1 | 0 |

Các bit đã ghi theo thứ tự là `0, 1, 0, 0, 1`. Đảo lại được `"10010"` = 18. Cột 4 chỉ có số nhớ, và nó là lý do điều kiện lặp phải có `carry > 0`.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Đổi sang số máy | O(n) | O(1), nhưng sai khi quá 53 hoặc 64 bit |
| XOR và AND theo lượt | O(n²) ca xấu nhất, O(n log n) điển hình | O(n) cho các mảng bit |
| Đặt tính cột | O(n) | O(1) ngoài kết quả |

### Đo: XOR và AND theo lượt so với đặt tính cột

Đoạn đo trong `solution.ts` trên Node 24, với `a` là n bit 1 và `b = "1"` (ca xấu nhất của cách 1):

| n | Số lượt của cách 1 | Cách 1 | Đặt tính cột |
|---|---|---|---|
| 2.000 | 2.001 | 27,7 ms | 0,02 ms |
| 5.000 | 5.001 | 99,8 ms | 0,06 ms |
| 10.000 | 10.001 | 416,4 ms | 0,13 ms |

Số lượt bằng đúng n + 1, và thời gian tăng theo n². Ở giới hạn của đề, cách 1 chậm hơn khoảng 3.000 lần.

## Ví dụ chạy được

[TypeScript](../code/neetcode-add-binary/solution.ts) · [Python](../code/neetcode-add-binary/solution.py) · [Go](../code/neetcode-add-binary/solution.go) · [Java](../code/neetcode-add-binary/solution.java) · [JavaScript](../code/neetcode-add-binary/solution.js) · [PHP](../code/neetcode-add-binary/solution.php) · [Rust](../code/neetcode-add-binary/solution.rs)

```ts
// Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
// Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
// Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
let rounds = 0
function addBinaryRounds(a: string, b: string): string {
    const len = Math.max(a.length, b.length) + 1 // tổng dài thêm tối đa một bit
    // mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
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
    while (top > 0 && x[top] === 0) top-- // bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
    let out = ""
    for (let i = top; i >= 0; i--) out += x[i]
    return out
}

// Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
// ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
function addBinary(a: string, b: string): string {
    const out: string[] = []
    let i = a.length - 1, j = b.length - 1, carry = 0
    while (i >= 0 || j >= 0 || carry > 0) {
        let sum = carry
        if (i >= 0) sum += a.charCodeAt(i--) - 48 // '0' có mã 48
        if (j >= 0) sum += b.charCodeAt(j--) - 48
        out.push(sum & 1 ? "1" : "0")
        carry = sum >> 1
    }
    return out.reverse().join("")
}
```

```python
# Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
# Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
# Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
def add_binary_rounds(a: str, b: str) -> str:
    size = max(len(a), len(b)) + 1  # tổng dài thêm tối đa một bit
    # mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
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
    while top > 0 and x[top] == 0:  # bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
        top -= 1
    return "".join(str(x[i]) for i in range(top, -1, -1))


# Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
# ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
def add_binary(a: str, b: str) -> str:
    out = []
    i, j, carry = len(a) - 1, len(b) - 1, 0
    while i >= 0 or j >= 0 or carry:
        total = carry
        if i >= 0:
            total += ord(a[i]) - 48  # '0' có mã 48
            i -= 1
        if j >= 0:
            total += ord(b[j]) - 48
            j -= 1
        out.append("1" if total & 1 else "0")
        carry = total >> 1
    return "".join(reversed(out))
```

```go
// Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
// Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
// Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
func addBinaryRounds(a, b string) string {
	size := max(len(a), len(b)) + 1 // tổng dài thêm tối đa một bit
	// mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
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
	for top > 0 && x[top] == 0 { // bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
		top--
	}
	out := make([]byte, 0, top+1)
	for i := top; i >= 0; i-- {
		out = append(out, '0'+x[i])
	}
	return string(out)
}

// Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
// ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
func addBinary(a, b string) string {
	out := make([]byte, 0, max(len(a), len(b))+1) // []byte, không cộng chuỗi trong vòng lặp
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
// Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
// Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
// Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
static String addBinaryRounds(String a, String b) {
    int size = Math.max(a.length(), b.length()) + 1; // tổng dài thêm tối đa một bit
    // mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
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
    while (top > 0 && x[top] == 0) top--; // bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
    StringBuilder sb = new StringBuilder();
    for (int i = top; i >= 0; i--) sb.append(x[i]);
    return sb.toString();
}

static boolean hasOne(int[] bits) {
    for (int bit : bits) if (bit == 1) return true;
    return false;
}

// Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
// ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
static String addBinary(String a, String b) {
    StringBuilder sb = new StringBuilder(); // không dùng String += trong vòng lặp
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
// Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
// Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
// Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
let rounds = 0
function addBinaryRounds(a, b) {
    const len = Math.max(a.length, b.length) + 1 // tổng dài thêm tối đa một bit
    // mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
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
    while (top > 0 && x[top] === 0) top-- // bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
    let out = ""
    for (let i = top; i >= 0; i--) out += x[i]
    return out
}

// Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
// ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
function addBinary(a, b) {
    const out = []
    let i = a.length - 1, j = b.length - 1, carry = 0
    while (i >= 0 || j >= 0 || carry > 0) {
        let sum = carry
        if (i >= 0) sum += a.charCodeAt(i--) - 48 // '0' có mã 48
        if (j >= 0) sum += b.charCodeAt(j--) - 48
        out.push(sum & 1 ? "1" : "0")
        carry = sum >> 1
    }
    return out.reverse().join("")
}
```

```php
<?php
// Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
// Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
// Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
function addBinaryRounds(string $a, string $b): string {
    $la = strlen($a);
    $lb = strlen($b);
    $size = max($la, $lb) + 1; // tổng dài thêm tối đa một bit
    // mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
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
    while ($top > 0 && $x[$top] === 0) $top--; // bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
    $out = '';
    for ($i = $top; $i >= 0; $i--) $out .= $x[$i];
    return $out;
}

// Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
// ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
function addBinary(string $a, string $b): string {
    $out = '';
    $i = strlen($a) - 1;
    $j = strlen($b) - 1;
    $carry = 0;
    while ($i >= 0 || $j >= 0 || $carry > 0) {
        $sum = $carry;
        if ($i >= 0) $sum += (int) $a[$i--]; // $a[$i] là chuỗi một ký tự, phải ép sang int
        if ($j >= 0) $sum += (int) $b[$j--];
        $out .= ($sum & 1) ? '1' : '0';
        $carry = $sum >> 1;
    }
    return strrev($out);
}
```

```rust
// Cách 1: cộng bằng XOR và AND theo lượt, như Sum of Two Integers nhưng trên mảng bit.
// Mỗi lượt: tổng tạm = x XOR y, số nhớ = (x AND y) dịch sang trái một cột.
// Lặp tới khi hết số nhớ. Chuỗi số nhớ dài thì cần tới n lượt, mỗi lượt O(n).
fn add_binary_rounds(a: &str, b: &str) -> String {
    let size = a.len().max(b.len()) + 1; // tổng dài thêm tối đa một bit
    // mảng bit đảo ngược: ô 0 là bit thấp nhất (ký tự cuối chuỗi)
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
        top -= 1; // bỏ số 0 thừa ở đầu, giữ lại ít nhất "0"
    }
    (0..=top).rev().map(|i| (b'0' + x[i]) as char).collect()
}

// Cách 2: đặt tính cột. Đi từ cuối hai chuỗi, cộng hai chữ số và số nhớ,
// ghi bit thấp của tổng, mang bit cao sang cột kế. Một lượt O(max(m, n)).
fn add_binary(a: &str, b: &str) -> String {
    let (a, b) = (a.as_bytes(), b.as_bytes());
    let mut out: Vec<u8> = Vec::with_capacity(a.len().max(b.len()) + 1);
    // i, j đếm số ký tự còn lại: usize không âm được, nên không dùng chỉ số i = len - 1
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

Mỗi file kiểm 9 ca. Tám ca cố định gồm `"0" + "0"`, `"1" + "1"`, hai chuỗi dài khác nhau, số nhớ lan qua cả chuỗi, một vế là `"0"`, và 70 bit 1 cộng 1, cho kết quả 71 bit, vượt mọi kiểu số nguyên 64 bit. Ca thứ chín sinh 300 cặp ngẫu nhiên dài tới 80 bit bằng cùng một bộ sinh số Park-Miller, và đòi hai cách cho cùng kết quả. Bản TypeScript, JavaScript, Python, Go và Java còn so với kiểu số nguyên lớn của ngôn ngữ đó. PHP và Rust không có kiểu này sẵn nên chỉ so hai cách với nhau. Kết quả của cả bảy ngôn ngữ:

```text
9/9 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên:

```text
n=2000: XOR/AND 2001 lượt, 27.7 ms; đặt tính cột 0.02 ms
n=5000: XOR/AND 5001 lượt, 99.8 ms; đặt tính cột 0.06 ms
n=10000: XOR/AND 10001 lượt, 416.4 ms; đặt tính cột 0.13 ms
ngẫu nhiên n=10000: số lượt từ 11 tới 18
```

## Hiểu lầm và bẫy hay gặp

- **Dừng vòng lặp khi hết hai chuỗi.** Thiếu điều kiện `carry > 0` thì `"1" + "1"` ra `"0"` thay vì `"10"`.
- **Đổi sang số máy.** Đúng với ca nhỏ nên dễ qua vài ví dụ rồi sai ở ca dài. JavaScript còn không báo lỗi: `parseInt` làm tròn âm thầm.
- **Quên đảo kết quả.** Các bit được ghi từ thấp lên cao. Trả chuỗi chưa đảo thì `"110" + "11"` ra `"1001"` đúng do trùng hợp (chuỗi đối xứng), nhưng `"1011" + "111"` ra `"01001"` thay vì `"10010"`.
- **Chèn vào đầu chuỗi ở mỗi bước.** Viết `out = bit + out` sao chép cả chuỗi mỗi lần, thành O(n²) ở hầu hết ngôn ngữ. Ghi vào cuối rồi đảo một lần.
- **Java: `String +=` trong vòng lặp.** Mỗi lần nối tạo một chuỗi mới. Dùng `StringBuilder` rồi `reverse()`.
- **Go: chỉ số chuỗi là byte.** `a[i] - '0'` cho một `byte`, phải ép sang `int` trước khi cộng với `carry`. Bản Go cũng ghép kết quả trong `[]byte` thay vì cộng chuỗi.
- **Rust: `usize` không âm được.** Viết `i = a.len() - 1` rồi lặp tới `i >= 0` không dùng được: điều kiện luôn đúng, và phép trừ dưới 0 gây panic ở bản debug. Bản Rust đếm số ký tự còn lại, giảm trước khi đọc.
- **PHP: `$a[$i]` là chuỗi một ký tự.** Phép `+` sẽ tự ép kiểu, nhưng với `declare(strict_types=1)` mình vẫn viết `(int)` cho rõ. `strrev` đảo chuỗi byte, an toàn vì chỉ có `0` và `1`.
- **Python: `int(a, 2) + int(b, 2)` là một lời giải hợp lệ.** Số nguyên Python không giới hạn, nên `bin(...)[2:]` cho đúng kết quả. Nó chỉ không dạy được cơ chế, và đổi sang ngôn ngữ khác thì không mang theo được.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao số nhớ trong phép cộng hai chuỗi nhị phân không bao giờ vượt quá 1?
> Tổng lớn nhất ở một cột là 1 + 1 + 1 = 3 = `11₂`. Bit cao của 3 là 1, nên số nhớ ra luôn là 0 hoặc 1. Từ đó tổng ở cột sau lại không vượt 3.

> [!question]- Tổng của một chuỗi m bit và một chuỗi n bit dài tối đa bao nhiêu bit?
> max(m, n) + 1. Hai số đều nhỏ hơn 2^max(m, n), nên tổng nhỏ hơn 2^(max(m, n) + 1). Đó là lý do cách 1 cấp đúng `max(m, n) + 1` ô.

> [!question]- Ở cách 1, vì sao `"1111" + "1"` cần đúng 5 lượt?
> Mỗi lượt, cột có hai bit 1 chỉ đẩy số nhớ lên đúng một cột. Số nhớ bắt đầu ở cột 0, đi qua cột 1, 2, 3, và lượt thứ năm đặt nó vào cột 4 rồi hết số nhớ. Kết quả là `"10000"`.

> [!question]- Nếu hai chuỗi được cho theo thứ tự ngược (bit thấp đứng đầu), lời giải đổi thế nào?
> Đi `i`, `j` từ 0 lên thay vì từ cuối xuống, và không cần đảo kết quả: các bit đã được ghi đúng thứ tự thấp trước. Cách đặt dữ liệu này giống Add Two Numbers, nơi danh sách liên kết giữ chữ số hàng đơn vị ở đầu.

## Tham khảo

- [LeetCode 67: Add Binary](https://leetcode.com/problems/add-binary/)
- [MDN: Number.MAX_SAFE_INTEGER](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER)
- [Java SE 21: Long.parseLong(String, int)](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Long.html#parseLong(java.lang.String,int))
- [Go: strconv.ParseInt](https://pkg.go.dev/strconv#ParseInt)
- [Go: package math/big](https://pkg.go.dev/math/big)
