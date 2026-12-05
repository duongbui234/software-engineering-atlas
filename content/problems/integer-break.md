---
title: "Integer Break"
description: "Cắt n thành ít nhất hai số nguyên dương để tích lớn nhất, bằng DP theo mảnh đầu hoặc bằng lập luận chỉ dùng mảnh 2 và 3."
date: 2026-12-05
tags: [algorithms, neetcode, dynamic-programming, math]
type: problem
lc: 343
level: intermediate
draft: false
sources:
  - https://leetcode.com/problems/integer-break/
  - https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec19/
---

> [!tldr] Đọc nhanh
> - Gọi `dp[i]` là tích lớn nhất khi cắt i thành **ít nhất hai** mảnh. Chọn mảnh đầu j, phần còn lại `i − j` được **giữ nguyên** hoặc **cắt tiếp**: `dp[i] = max(j · max(i − j, dp[i − j]))`. O(n²) thời gian.
> - Bẫy chính nằm ở chữ "ít nhất hai mảnh". `dp[3] = 2` vì buộc phải cắt, nhưng một mảnh dài 3 nằm trong số lớn hơn vẫn đáng 3. Vì vậy phải lấy `max(i − j, dp[i − j])`.
> - Lập luận toán cho thấy chỉ cần mảnh 2 và 3, càng nhiều 3 càng tốt, tối đa hai mảnh 2. Từ đó có công thức theo `n mod 3`.
> - Vét cạn gọi đúng 2ⁿ⁻¹ lần: 537 triệu lời gọi và 2,6 giây ở n = 30. DP chỉ cần 435 phép so.

> [!info] Bối cảnh
> Bài LeetCode 343, thuộc [[posts/2026-11-27-neetcode-linear-dp|ga DP-01: Truy hồi một chiều]] trên **tuyến NeetCode: Quy hoạch động**. Các bài trước trong ga đọc một hai ô ngay trước. Bài này đọc **mọi** ô nhỏ hơn, và cần nói thật rõ ô i nghĩa là gì. Bạn chỉ cần biết vòng lặp lồng nhau và phép nhân.

> [!abstract]- Từ điển nhanh cho bài này (bấm để mở)
> - [[concepts/dp-state|Trạng thái DP]] là câu hỏi gắn với một chỉ số. Ở đây ô i trả lời "cắt i thành ít nhất hai mảnh thì tích lớn nhất bao nhiêu".
> - [[concepts/recurrence-relation|Truy hồi]] là công thức tính ô lớn từ ô nhỏ. Ở đây là lấy max theo mảnh đầu j.
> - [[concepts/memoization|Memoization]] ghi lại đáp án của từng i để không tính lại.
> - [[concepts/greedy-choice|Lựa chọn tham lam]] là chọn ngay phương án tốt nhất cục bộ và chứng minh nó không làm hỏng đáp án. Ở đây là "lấy mảnh 3 trước".
> - **`n mod 3`** là số dư khi chia n cho 3, nhận 0, 1 hoặc 2.

## Hình dung trước: cắt một cây gỗ để bán theo tích

Một xưởng có cây gỗ dài n mét. Quy định kỳ lạ của khách: giá trả bằng **tích** độ dài các khúc, và xưởng bắt buộc cưa ít nhất một nhát. Thợ cưa đứng trước câu hỏi: khúc đầu dài bao nhiêu, rồi phần còn lại có cưa nữa không.

| Đời thường | Khái niệm |
|---|---|
| Cây gỗ dài i mét | Số i |
| Giá tốt nhất khi phải cưa ít nhất một nhát | `dp[i]` |
| Khúc đầu dài j | Lựa chọn cuối của truy hồi |
| Phần còn lại để nguyên một khúc | Hạng `i − j` |
| Phần còn lại cưa tiếp | Hạng `dp[i − j]` |
| Sổ giá đã tính cho từng độ dài | Bảng DP |
| Mẹo thợ lành nghề: cưa toàn khúc 3 mét | Công thức theo `n mod 3` |

```mermaid
flowchart TB
  A["Cây gỗ dài i"]
  B["Thử khúc đầu j = 1 … i−1"]
  C["Phần còn lại i − j:<br/>để nguyên hay cưa tiếp?"]
  D["Lấy max(i − j, dp[i − j])"]
  E["Nhân với j, giữ giá lớn nhất"]
  F["Ghi dp[i]"]
  A --> B --> C --> D --> E --> F
```

## Vấn đề: cắt n để tích lớn nhất

Cho số nguyên n với 2 ≤ n ≤ 58. Viết n thành tổng của **ít nhất hai** số nguyên dương sao cho tích của chúng lớn nhất, rồi trả về tích đó. Chẳng hạn 8 = 3 + 3 + 2 cho tích 18, lớn hơn 4 + 4 (16) hay 2 + 2 + 2 + 2 (16). Với 2 thì chỉ có 1 + 1, tích 1. [Đề gốc LeetCode 343](https://leetcode.com/problems/integer-break/)

Ở n = 58, đáp án là 3¹⁸ · 4 = 1.549.681.956, vẫn vừa số nguyên có dấu 32 bit.

Mình từng nghĩ chia đôi là tốt nhất, vì 5 · 5 lớn hơn 9 · 1. Nhưng 10 = 3 + 3 + 4 cho 36, hơn hẳn 25. Cắt nhiều khúc vừa phải thắng cắt ít khúc to. Câu hỏi là vừa phải là bao nhiêu.

## Cơ chế

### Chốt trạng thái

Có hai câu hỏi dễ lẫn:
- "Tích lớn nhất khi cắt i thành **ít nhất hai** mảnh". Đây là đáp án của đề và là `dp[i]`.
- "Giá trị tốt nhất của một đoạn dài i nằm **bên trong** một số lớn hơn". Đoạn này được phép không cắt, nên giá trị là `max(i, dp[i])`.

Với i ≥ 4 thì `dp[i] ≥ i`, nên hai câu trùng nhau. Chúng khác nhau ở i = 2 và 3: `dp[2] = 1 < 2`, `dp[3] = 2 < 3`. Công thức chỉ đúng khi phần còn lại dùng câu thứ hai.

### Cách 1: vét cạn

Thử mọi mảnh đầu j từ 1 đến n − 1. Phần còn lại `n − j` hoặc để nguyên, hoặc gọi đệ quy:

```text
best(n) = max over j of  j · max(n − j, best(n − j))
```

Số lời gọi `C(n) = 1 + C(n−1) + … + C(1)`, với `C(1) = 1`, cho ra đúng `C(n) = 2ⁿ⁻¹`. Mỗi lời gọi tốn O(n) cho vòng lặp. Bộ nhớ là ngăn xếp sâu O(n).

### Cách 2: DP từ dưới lên

Mọi lời gọi `best(k)` cho cùng một kết quả, nên ghi lại theo k. Điền `dp[2], dp[3], …, dp[n]`; ô i đọc mọi ô nhỏ hơn:

```text
dp[i] = max over 1 ≤ j < i of  j · max(i − j, dp[i − j])
```

Tổng số phép so là 1 + 2 + … + (n − 1) = n(n − 1)/2. Thời gian O(n²), bộ nhớ O(n). Viết bằng memoization cũng cho cùng độ phức tạp. Khác các bài trước trong ga, ô i đọc **mọi** ô nhỏ hơn, nên không cuộn bộ nhớ xuống vài biến được.

### Cách 3: chỉ dùng mảnh 2 và 3

Xét một cách cắt tối ưu với n ≥ 4 và nhìn từng mảnh k:
- **Mảnh k ≥ 5 luôn nên cắt tiếp.** Tách k thành 2 và k − 2 cho tích `2(k − 2) = 2k − 4`, lớn hơn k khi k > 4.
- **Mảnh 4 có thể thay bằng 2 + 2.** Tích vẫn là 4, nên giả sử không có mảnh 4.
- **Mảnh 1 không bao giờ có lợi.** Gộp mảnh 1 vào một mảnh x khác cho `x + 1 > 1 · x`. Với n ≥ 4 luôn có mảnh khác để gộp.
- **Tối đa hai mảnh 2.** Ba mảnh 2 có tổng 6 và tích 8. Đổi thành hai mảnh 3 cùng tổng 6 cho tích 9.

Vậy cách cắt tối ưu chỉ gồm mảnh 3 và tối đa hai mảnh 2. Đặt `q = ⌊n / 3⌋`, `r = n mod 3`, thì phép đếm mảnh 2 quyết định công thức:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 8, "rankSpacing": 28, "padding": 6}}}%%
flowchart TB
  A["bước 1: n ≤ 3?<br/>có: trả n − 1 (bắt buộc cắt)"]
  B["bước 2: n mod 3 = 0?<br/>có: q mảnh 3, trả 3^q"]
  C["bước 3: n mod 3 = 1?<br/>có: q − 1 mảnh 3, hai mảnh 2,<br/>trả 3^(q−1) · 4"]
  D["còn lại, n mod 3 = 2:<br/>q mảnh 3, một mảnh 2,<br/>trả 3^q · 2"]
  A -- "không" --> B
  B -- "không" --> C
  C -- "không" --> D
```

Với dư 1, không để lại mảnh 1: đổi một cặp 3 + 1 thành 2 + 2, tích từ 3 lên 4. Lũy thừa tính bằng nhân lặp mất O(n), hoặc O(log n) với bình phương liên tiếp. Bộ nhớ O(1).

Lập luận này là một [[concepts/greedy-choice|lựa chọn tham lam]] có chứng minh: mỗi bước đổi mảnh trên không làm tích giảm, nên một cách tối ưu luôn có dạng chỉ gồm 3 và tối đa hai mảnh 2. Bộ kiểm trong code đối chiếu công thức với DP trên toàn miền 2..58.

| Cách | Thời gian | Bộ nhớ phụ |
|---|---|---|
| Vét cạn | 2ⁿ⁻¹ lời gọi | O(n) ngăn xếp |
| DP hoặc memoization | O(n²) | O(n) |
| Công thức mảnh 2 và 3 | O(log n) tới O(n) | O(1) |

### Đo: vét cạn so với DP

Đoạn đo trong `solution.ts` trên Node 24:

| n | Lời gọi của vét cạn | Thời gian | Phép so của DP |
|---|---|---|---|
| 20 | 524.288 | 3,7 ms | 190 |
| 25 | 16.777.216 | 78,3 ms | 300 |
| 30 | 536.870.912 | 2.576,7 ms | 435 |

Mỗi khi n tăng 5, vét cạn chậm 32 lần. Ở n = 58 nó cần 2⁵⁷ lời gọi, không thể chạy xong. DP ở n = 58 chỉ cần 1.653 phép so.

## Ví dụ chạy được

[TypeScript](../code/neetcode-integer-break/solution.ts) · [Python](../code/neetcode-integer-break/solution.py) · [Go](../code/neetcode-integer-break/solution.go) · [Java](../code/neetcode-integer-break/solution.java) · [JavaScript](../code/neetcode-integer-break/solution.js) · [PHP](../code/neetcode-integer-break/solution.php) · [Rust](../code/neetcode-integer-break/solution.rs)

```ts
// Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
function bruteForce(n: number): number {
    let best = 0
    for (let j = 1; j < n; j++) {
        best = Math.max(best, j * Math.max(n - j, bruteForce(n - j)))
    }
    return best
}

// Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
// Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
function integerBreakDp(n: number): number {
    const dp = new Array<number>(n + 1).fill(0)
    for (let i = 2; i <= n; i++) {
        for (let j = 1; j < i; j++) {
            dp[i] = Math.max(dp[i], j * Math.max(i - j, dp[i - j]))
        }
    }
    return dp[n]
}

// Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
function integerBreak(n: number): number {
    if (n <= 3) return n - 1 // bắt buộc cắt ít nhất một lần
    const q = Math.floor(n / 3)
    const r = n % 3
    if (r === 0) return 3 ** q
    if (r === 1) return 3 ** (q - 1) * 4 // đổi 3 + 1 thành 2 + 2
    return 3 ** q * 2
}
```

```python
# Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
def brute_force(n: int) -> int:
    best = 0
    for j in range(1, n):
        best = max(best, j * max(n - j, brute_force(n - j)))
    return best


# Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
# Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
def integer_break_dp(n: int) -> int:
    dp = [0] * (n + 1)
    for i in range(2, n + 1):
        for j in range(1, i):
            dp[i] = max(dp[i], j * max(i - j, dp[i - j]))
    return dp[n]


# Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
def integer_break(n: int) -> int:
    if n <= 3:
        return n - 1  # bắt buộc cắt ít nhất một lần
    q, r = divmod(n, 3)
    if r == 0:
        return 3 ** q
    if r == 1:
        return 3 ** (q - 1) * 4  # đổi 3 + 1 thành 2 + 2
    return 3 ** q * 2
```

```go
// Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
func bruteForce(n int) int {
	best := 0
	for j := 1; j < n; j++ {
		best = max(best, j*max(n-j, bruteForce(n-j)))
	}
	return best
}

// Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
// Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
func integerBreakDp(n int) int {
	dp := make([]int, n+1)
	for i := 2; i <= n; i++ {
		for j := 1; j < i; j++ {
			dp[i] = max(dp[i], j*max(i-j, dp[i-j]))
		}
	}
	return dp[n]
}

// Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
func integerBreak(n int) int {
	if n <= 3 {
		return n - 1 // bắt buộc cắt ít nhất một lần
	}
	q, r := n/3, n%3
	power := func(k int) int { // Go không có toán tử lũy thừa cho số nguyên
		p := 1
		for ; k > 0; k-- {
			p *= 3
		}
		return p
	}
	switch r {
	case 0:
		return power(q)
	case 1:
		return power(q-1) * 4 // đổi 3 + 1 thành 2 + 2
	default:
		return power(q) * 2
	}
}
```

```java
// Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
static int bruteForce(int n) {
    int best = 0;
    for (int j = 1; j < n; j++) {
        best = Math.max(best, j * Math.max(n - j, bruteForce(n - j)));
    }
    return best;
}

// Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
// Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
static int integerBreakDp(int n) {
    int[] dp = new int[n + 1];
    for (int i = 2; i <= n; i++) {
        for (int j = 1; j < i; j++) {
            dp[i] = Math.max(dp[i], j * Math.max(i - j, dp[i - j]));
        }
    }
    return dp[n];
}

// Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
static int integerBreak(int n) {
    if (n <= 3) return n - 1; // bắt buộc cắt ít nhất một lần
    int q = n / 3, r = n % 3;
    int power = 1;
    for (int k = 0; k < (r == 1 ? q - 1 : q); k++) power *= 3; // tránh Math.pow trả về double
    if (r == 0) return power;
    if (r == 1) return power * 4; // đổi 3 + 1 thành 2 + 2
    return power * 2;
}
```

```js
// Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
function bruteForce(n) {
    let best = 0
    for (let j = 1; j < n; j++) {
        best = Math.max(best, j * Math.max(n - j, bruteForce(n - j)))
    }
    return best
}

// Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
// Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
function integerBreakDp(n) {
    const dp = new Array(n + 1).fill(0)
    for (let i = 2; i <= n; i++) {
        for (let j = 1; j < i; j++) {
            dp[i] = Math.max(dp[i], j * Math.max(i - j, dp[i - j]))
        }
    }
    return dp[n]
}

// Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
function integerBreak(n) {
    if (n <= 3) return n - 1 // bắt buộc cắt ít nhất một lần
    const q = Math.floor(n / 3)
    const r = n % 3
    if (r === 0) return 3 ** q
    if (r === 1) return 3 ** (q - 1) * 4 // đổi 3 + 1 thành 2 + 2
    return 3 ** q * 2
}
```

```php
<?php
// Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
function bruteForce(int $n): int {
    $best = 0;
    for ($j = 1; $j < $n; $j++) {
        $best = max($best, $j * max($n - $j, bruteForce($n - $j)));
    }
    return $best;
}

// Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
// Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
function integerBreakDp(int $n): int {
    $dp = array_fill(0, $n + 1, 0);
    for ($i = 2; $i <= $n; $i++) {
        for ($j = 1; $j < $i; $j++) {
            $dp[$i] = max($dp[$i], $j * max($i - $j, $dp[$i - $j]));
        }
    }
    return $dp[$n];
}

// Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
function integerBreak(int $n): int {
    if ($n <= 3) return $n - 1; // bắt buộc cắt ít nhất một lần
    $q = intdiv($n, 3);
    $r = $n % 3;
    // Dùng intdiv: $n / 3 ra float, và 3 ** float trả float, trái với kiểu trả về int.
    if ($r === 0) return 3 ** $q;
    if ($r === 1) return 3 ** ($q - 1) * 4; // đổi 3 + 1 thành 2 + 2
    return 3 ** $q * 2;
}
```

```rust
// Cách 1: vét cạn. Chọn mảnh đầu j, phần còn lại n-j giữ nguyên hoặc cắt tiếp.
fn brute_force(n: i32) -> i32 {
    (1..n)
        .map(|j| j * (n - j).max(brute_force(n - j)))
        .max()
        .unwrap_or(0)
}

// Cách 2: DP. dp[i] = tích lớn nhất khi cắt i thành ít nhất hai mảnh.
// Phần còn lại i-j được giữ nguyên (i-j) hoặc cắt tiếp (dp[i-j]).
fn integer_break_dp(n: i32) -> i32 {
    let n = n as usize;
    let mut dp = vec![0i32; n + 1];
    for i in 2..=n {
        for j in 1..i {
            dp[i] = dp[i].max(j as i32 * ((i - j) as i32).max(dp[i - j]));
        }
    }
    dp[n]
}

// Cách 3: toán. Chỉ dùng mảnh 2 và 3, càng nhiều 3 càng tốt, không quá hai mảnh 2.
fn integer_break(n: i32) -> i32 {
    if n <= 3 {
        return n - 1; // bắt buộc cắt ít nhất một lần
    }
    let (q, r) = ((n / 3) as u32, n % 3);
    match r {
        0 => 3i32.pow(q),
        1 => 3i32.pow(q - 1) * 4, // đổi 3 + 1 thành 2 + 2
        _ => 3i32.pow(q) * 2,
    }
}
```

Mỗi file kiểm 7 ca. Sáu ca cố định gồm n = 2, 3, 4, 8, 10 và 58. Ca thứ bảy đòi DP và công thức khớp nhau trên cả miền 2..58, và vét cạn khớp với DP tới n = 20 (Python tới 18, PHP tới 16). Kết quả của cả bảy ngôn ngữ:

```text
7/7 ca đúng
```

Bản TypeScript in thêm số đo ở mục trên:

```text
n=20: vét cạn 524288 lời gọi, 3.7 ms; DP 190 phép so
n=25: vét cạn 16777216 lời gọi, 78.3 ms; DP 300 phép so
n=30: vét cạn 536870912 lời gọi, 2576.7 ms; DP 435 phép so
```

## Hiểu lầm và bẫy hay gặp

- **Dùng `dp[i − j]` mà quên để nguyên.** Kể cả khi đặt sẵn `dp[2] = 1`, `dp[3] = 2`, công thức `dp[i] = max(j · dp[i − j])` cho `dp[4] = 2` thay vì 4 và `dp[6] = 6` thay vì 9. Phần còn lại cần `max(i − j, dp[i − j])`.
- **Dùng `dp[j] · dp[i − j]` cho cả hai nửa.** Lỗi nặng hơn: buộc cả hai nửa phải cắt thêm. Với cùng hai ô cơ sở, nó cho `dp[4] = 1` và `dp[6] = 4`.
- **Quên rằng phải cắt ít nhất một lần.** Công thức "toàn mảnh 3" cho n = 3 trả 3, nhưng đáp án là 2 (1 + 2). Tương tự n = 2 phải trả 1.
- **Chia đôi theo trực giác.** 5 · 5 = 25 thua 3 · 3 · 4 = 36 ở n = 10.
- **Để mảnh 1 khi `n mod 3 = 1`.** `3^q · 1` thua `3^(q−1) · 4`. Ví dụ n = 10: 27 thua 36.
- **Java `Math.pow` trả `double`.** `(int) Math.pow(3, 18)` vẫn đúng ở đây, nhưng phép ép kiểu dễ che lỗi làm tròn với số mũ lớn. Bản Java nhân lặp bằng số nguyên.
- **PHP `$n / 3` ra số thực khi không chia hết.** `3 ** (10 / 3)` là số thực, và hàm khai báo trả `int` dưới `strict_types` ném `TypeError`. Lỗi chỉ hiện ở n không chia hết cho 3, nên dễ lọt bộ kiểm nhỏ. Dùng `intdiv($n, 3)`.
- **Go không có toán tử lũy thừa cho số nguyên.** `math.Pow` nhận và trả `float64`. Bản Go tự nhân lặp.
- **Rust `3i32.pow(q)` tràn thì panic ở bản debug.** Với n ≤ 58, đáp án lớn nhất là 3¹⁸ · 4 = 1.549.681.956 ở n = 58, vẫn vừa `i32`. Mở rộng giới hạn thì cần `i64` hoặc `checked_pow`.

## Câu hỏi tự kiểm tra

> [!question]- Vì sao dp[3] = 2 mà trong dp[6] phần còn lại dài 3 lại đáng 3?
> `dp[3]` trả lời "cắt 3 thành ít nhất hai mảnh". Khi 3 là phần còn lại của 6, nó đã là một mảnh của cách cắt 6, nên được để nguyên. Vì vậy công thức lấy `max(3, dp[3]) = 3`.

> [!question]- Vì sao không bao giờ cần mảnh dài 5 trở lên?
> Tách mảnh k ≥ 5 thành 2 và k − 2 cho tích `2k − 4 > k`. Cách cắt có mảnh đó nên không tối ưu.

> [!question]- n = 11 thì đáp án bao nhiêu, theo công thức?
> `11 = 3 · 3 + 2`, dư 2, nên tích là 3³ · 2 = 54.

> [!question]- Bản DP có cuộn xuống vài biến như Climbing Stairs được không?
> Không. Ô i đọc mọi ô từ 1 đến i − 1, nên phải giữ cả bảng. Muốn O(1) bộ nhớ thì dùng công thức.

## Tham khảo

- [LeetCode 343, Integer Break](https://leetcode.com/problems/integer-break/)
- [MIT 6.006, bài giảng về bài toán con và memoization](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec19/)
